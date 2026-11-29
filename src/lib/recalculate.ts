import {
  CLASS_NAMES,
  type AbsenceRow,
  type BellScheduleRow,
  type ClassDaySchedule,
  type ClassName,
  type EffectiveLesson,
  type ScheduleBaseRow,
  type ScheduleChangeRow,
  type TeacherRow,
} from "@/types/database";
import { getIsoDayOfWeek } from "@/lib/date-utils";

export interface RecalculateDayInput {
  date: string;
  scheduleBase: ScheduleBaseRow[];
  teachers: TeacherRow[];
  absences: AbsenceRow[];
  existingManualChanges?: ScheduleChangeRow[];
}

export type NewScheduleChange = Omit<ScheduleChangeRow, "id" | "updated_at">;

interface WorkingSlot {
  lesson_number: number;
  subject: string | null;
  room: string | null;
  teacher_id: string | null;
  status: "normal" | "absent" | "moved" | "replaced" | "gap" | "manual" | "cancelled";
  moved_from_lesson: number | null;
  original_subject: string | null;
  original_teacher_id: string | null;
  locked: boolean;
  note: string | null;
}

function normalizeEmail(email: string | null | undefined): string {
  return (email ?? "").trim().toLowerCase();
}

function isSinglePhysicalRoom(room: string | null | undefined): boolean {
  const r = (room ?? "").trim();
  return r.length > 0 && !r.includes("/");
}

/**
 * Определяет, являются ли две записи в teachers одним учителем (по id или общему email).
 */
function buildAbsentPredicate(
  teachers: TeacherRow[],
  absences: AbsenceRow[]
): (teacherId: string | null, lessonNumber: number) => boolean {
  const teacherById = new Map(teachers.map((t) => [t.id, t]));
  const emailToTeacherIds = new Map<string, Set<string>>();

  for (const t of teachers) {
    const em = normalizeEmail(t.email);
    if (em) {
      if (!emailToTeacherIds.has(em)) {
        emailToTeacherIds.set(em, new Set());
      }
      emailToTeacherIds.get(em)!.add(t.id);
    }
  }

  // teacher_id -> set of absent lesson_numbers
  const absentMap = new Map<string, Set<number>>();
  const markTeacherLessons = (tid: string, lessons: number[], isFull: boolean) => {
    if (!absentMap.has(tid)) absentMap.set(tid, new Set());
    const set = absentMap.get(tid)!;
    const nums = isFull ? [1, 2, 3, 4, 5, 6, 7] : lessons;
    for (const n of nums) set.add(n);
  };

  for (const abs of absences) {
    markTeacherLessons(abs.teacher_id, abs.lesson_numbers, abs.is_full_day);
    const t = teacherById.get(abs.teacher_id);
    const em = normalizeEmail(t?.email);
    if (em && emailToTeacherIds.has(em)) {
      for (const peerId of emailToTeacherIds.get(em)!) {
        markTeacherLessons(peerId, abs.lesson_numbers, abs.is_full_day);
      }
    }
  }

  return (teacherId: string | null, lessonNumber: number) => {
    if (!teacherId) return false;
    return absentMap.get(teacherId)?.has(lessonNumber) ?? false;
  };
}

/**
 * Проверяет конфликт занятости учителя / кабинета в указанном слоте across всех 10 классов.
 */
function isTeacherOrRoomBusyAtSlot(
  candidateTeacherId: string,
  candidateRoom: string | null,
  targetLesson: number,
  excludeClassName: ClassName,
  working: Map<ClassName, Map<number, WorkingSlot>>,
  teacherById: Map<string, TeacherRow>
): boolean {
  const candTeacher = teacherById.get(candidateTeacherId);
  const candEmail = normalizeEmail(candTeacher?.email);
  const candSingleRoom = isSinglePhysicalRoom(candidateRoom)
    ? candidateRoom!.trim()
    : null;

  for (const cls of CLASS_NAMES) {
    if (cls === excludeClassName) continue;
    const slot = working.get(cls)?.get(targetLesson);
    if (!slot) continue;
    if (slot.status === "absent" || slot.status === "cancelled" || slot.status === "gap") {
      continue;
    }

    if (slot.teacher_id) {
      if (slot.teacher_id === candidateTeacherId) return true;
      const peerEmail = normalizeEmail(teacherById.get(slot.teacher_id)?.email);
      if (candEmail && peerEmail && candEmail === peerEmail) return true;
    }

    if (
      candSingleRoom &&
      isSinglePhysicalRoom(slot.room) &&
      slot.room!.trim() === candSingleRoom
    ) {
      return true;
    }
  }

  return false;
}

/**
 * Для Шага 2 (заглушка лёгким предметом):
 * проверяет, не ведёт ли этот учитель (или другой учитель того же лёгкого предмета без уникального email)
 * урок в другом классе в этом слоте.
 */
function isLightTeacherAvailableAtSlot(
  lightTeacher: TeacherRow,
  targetLesson: number,
  className: ClassName,
  working: Map<ClassName, Map<number, WorkingSlot>>,
  teacherById: Map<string, TeacherRow>,
  isTeacherAbsentAt: (teacherId: string | null, lessonNumber: number) => boolean
): boolean {
  if (isTeacherAbsentAt(lightTeacher.id, targetLesson)) {
    return false;
  }

  if (
    isTeacherOrRoomBusyAtSlot(
      lightTeacher.id,
      lightTeacher.room,
      targetLesson,
      className,
      working,
      teacherById
    )
  ) {
    return false;
  }

  // Если на разные кабинеты ИЗО ещё не проставлены разные email,
  // считаем, что один преподаватель лёгкого предмета не может вести два параллельных урока ИЗО/Труда/Физры одновременно.
  const candEmail = normalizeEmail(lightTeacher.email);
  for (const cls of CLASS_NAMES) {
    if (cls === className) continue;
    const slot = working.get(cls)?.get(targetLesson);
    if (!slot) continue;
    if (slot.status === "absent" || slot.status === "cancelled" || slot.status === "gap") {
      continue;
    }
    if (slot.subject === lightTeacher.subject) {
      const otherEmail = slot.teacher_id
        ? normalizeEmail(teacherById.get(slot.teacher_id)?.email)
        : "";
      if (!candEmail || !otherEmail || candEmail === otherEmail) {
        return false;
      }
    }
  }

  return true;
}

/**
 * Алгоритм автоматического пересчёта расписания на конкретную дату:
 * 1. Уроки отсутствующих учителей помечаются как снятые.
 * 2. Снятый 1-й урок (и подряд идущие с начала дня) просто убирается — сдвиг начала дня без замен.
 * 3. Снятый последний урок (и подряд идущие с конца дня) просто убирается — уходят домой раньше.
 * 4. Для «окна» в середине дня:
 *    - Шаг 1: попытка перенести последний урок этого класса на место окна (если учитель свободен).
 *    - Шаг 2: если перенос невозможен, поставить свободного учителя лёгкого предмета (Труд, Физкультура, ИЗО).
 *    - Шаг 3: иначе оставить «Окно / Самоподготовка» для ручного решения завуча.
 */
export function recalculateDaySchedule(
  input: RecalculateDayInput
): NewScheduleChange[] {
  const { date, scheduleBase, teachers, absences, existingManualChanges = [] } =
    input;
  const dayOfWeek = getIsoDayOfWeek(date);
  if (dayOfWeek < 1 || dayOfWeek > 5) {
    return [];
  }

  const teacherById = new Map(teachers.map((t) => [t.id, t]));
  const isTeacherAbsentAt = buildAbsentPredicate(teachers, absences);

  const baseByClass = new Map<ClassName, Map<number, ScheduleBaseRow>>();
  for (const cls of CLASS_NAMES) {
    baseByClass.set(cls, new Map());
  }
  for (const row of scheduleBase) {
    if (row.day_of_week === dayOfWeek) {
      baseByClass.get(row.class_name)?.set(row.lesson_number, row);
    }
  }

  const manualMap = new Map<string, ScheduleChangeRow>();
  for (const ch of existingManualChanges) {
    if (ch.date === date && ch.is_manual_override) {
      manualMap.set(`${ch.class_name}:${ch.lesson_number}`, ch);
    }
  }

  const working = new Map<ClassName, Map<number, WorkingSlot>>();
  const removedNotes = new Map<
    string,
    {
      original_subject: string | null;
      original_teacher_id: string | null;
      note: string;
    }
  >();

  for (const cls of CLASS_NAMES) {
    const classSlots = new Map<number, WorkingSlot>();
    const baseSlots = baseByClass.get(cls)!;

    for (let lesson = 1; lesson <= 7; lesson++) {
      const base = baseSlots.get(lesson);
      const manual = manualMap.get(`${cls}:${lesson}`);

      if (manual) {
        classSlots.set(lesson, {
          lesson_number: lesson,
          subject: manual.new_subject,
          room: manual.new_room,
          teacher_id: manual.new_teacher_id,
          status:
            manual.change_type === "cancelled"
              ? "cancelled"
              : manual.change_type === "gap"
                ? "gap"
                : manual.change_type === "moved"
                  ? "moved"
                  : manual.change_type === "replaced"
                    ? "replaced"
                    : "manual",
          moved_from_lesson: manual.moved_from_lesson,
          original_subject: manual.original_subject ?? base?.subject ?? null,
          original_teacher_id:
            manual.original_teacher_id ?? base?.teacher_id ?? null,
          locked: true,
          note: manual.note,
        });
        continue;
      }

      if (!base) continue;

      const absent = isTeacherAbsentAt(base.teacher_id, lesson);
      classSlots.set(lesson, {
        lesson_number: lesson,
        subject: base.subject,
        room: base.room,
        teacher_id: base.teacher_id,
        status: absent ? "absent" : "normal",
        moved_from_lesson: null,
        original_subject: base.subject,
        original_teacher_id: base.teacher_id,
        locked: false,
        note: null,
      });
    }

    working.set(cls, classSlots);
  }

  const trimLeadingAbsences = (cls: ClassName) => {
    const slots = working.get(cls)!;
    const nums = Array.from(slots.keys()).sort((a, b) => a - b);
    for (const num of nums) {
      const slot = slots.get(num)!;
      if (slot.locked || slot.status !== "absent") {
        // Если на начале дня стоит уже отменённый вручную урок, считаем что ведущие пустоты продолжаются
        if (slot.status === "cancelled") continue;
        break;
      }
      removedNotes.set(`${cls}:${num}`, {
        original_subject: slot.original_subject,
        original_teacher_id: slot.original_teacher_id,
        note: "1-й урок снят (сдвиг начала занятий)",
      });
      slots.delete(num);
    }
  };

  const trimTrailingAbsences = (cls: ClassName) => {
    const slots = working.get(cls)!;
    const nums = Array.from(slots.keys()).sort((a, b) => b - a);
    for (const num of nums) {
      const slot = slots.get(num)!;
      if (slot.locked || slot.status !== "absent") {
        if (slot.status === "cancelled") continue;
        break;
      }
      removedNotes.set(`${cls}:${num}`, {
        original_subject: slot.original_subject,
        original_teacher_id: slot.original_teacher_id,
        note: "Последний урок снят",
      });
      slots.delete(num);
    }
  };

  // Шаг А: убрать краевые отмены (начало и конец дня) для всех классов
  for (const cls of CLASS_NAMES) {
    trimLeadingAbsences(cls);
    trimTrailingAbsences(cls);
  }

  // Список учителей лёгких предметов (приоритет: Труд -> Физкультура -> ИЗО)
  const lightPriority: Record<string, number> = {
    Труд: 1,
    Физкультура: 2,
    ИЗО: 3,
  };
  const lightTeachers = teachers
    .filter((t) => t.is_light_subject)
    .sort((a, b) => {
      const pa = lightPriority[a.subject] ?? 9;
      const pb = lightPriority[b.subject] ?? 9;
      if (pa !== pb) return pa - pb;
      return (a.room ?? "").localeCompare(b.room ?? "", "ru");
    });

  // Шаг Б: разрешаем внутренние «окна»
  for (const cls of CLASS_NAMES) {
    const slots = working.get(cls)!;

    // Проходим по возрастанию слотов, пока есть внутренние absent-слоты
    for (let safety = 0; safety < 7; safety++) {
      const sortedNums = Array.from(slots.keys()).sort((a, b) => a - b);
      const gapNum = sortedNums.find((n) => slots.get(n)?.status === "absent");
      if (gapNum === undefined) break;

      const gapSlot = slots.get(gapNum)!;

      // Определяем последний актуальный (не снятый) урок этого класса
      const activeNums = Array.from(slots.keys())
        .filter((n) => {
          const st = slots.get(n)?.status;
          return st !== "absent" && st !== "cancelled" && st !== "gap";
        })
        .sort((a, b) => b - a);

      const lastActiveNum = activeNums.find((n) => n > gapNum);
      let moved = false;

      // Шаг 1 (Сдвиг с конца дня)
      if (lastActiveNum !== undefined) {
        const lastSlot = slots.get(lastActiveNum)!;
        if (
          !lastSlot.locked &&
          lastSlot.teacher_id &&
          !isTeacherAbsentAt(lastSlot.teacher_id, gapNum) &&
          !isTeacherOrRoomBusyAtSlot(
            lastSlot.teacher_id,
            lastSlot.room,
            gapNum,
            cls,
            working,
            teacherById
          )
        ) {
          const originLesson = lastSlot.moved_from_lesson ?? lastActiveNum;
          slots.set(gapNum, {
            lesson_number: gapNum,
            subject: lastSlot.subject,
            room: lastSlot.room,
            teacher_id: lastSlot.teacher_id,
            status: "moved",
            moved_from_lesson: originLesson,
            original_subject: gapSlot.original_subject,
            original_teacher_id: gapSlot.original_teacher_id,
            locked: false,
            note: `Перенос с ${originLesson}-го урока`,
          });

          removedNotes.set(`${cls}:${lastActiveNum}`, {
            original_subject: lastSlot.original_subject,
            original_teacher_id: lastSlot.original_teacher_id,
            note: `Перенесён на ${gapNum}-й урок`,
          });
          slots.delete(lastActiveNum);
          trimTrailingAbsences(cls);
          moved = true;
        }
      }

      if (moved) continue;

      // Шаг 2 (Заглушка лёгким предметом: Труд, Физкультура, ИЗО)
      const subjectsAlreadyInDay = new Set(
        Array.from(slots.values())
          .filter((s) => s.status !== "absent" && s.status !== "cancelled" && s.status !== "gap")
          .map((s) => s.subject)
          .filter((s): s is string => Boolean(s))
      );

      const availableLights = lightTeachers.filter((lt) =>
        isLightTeacherAvailableAtSlot(
          lt,
          gapNum,
          cls,
          working,
          teacherById,
          isTeacherAbsentAt
        )
      );

      // Предпочитаем лёгкий предмет, которого ещё не было у класса сегодня
      const pickedLight =
        availableLights.find((lt) => !subjectsAlreadyInDay.has(lt.subject)) ??
        availableLights[0] ??
        null;

      if (pickedLight) {
        slots.set(gapNum, {
          lesson_number: gapNum,
          subject: pickedLight.subject,
          room: pickedLight.room,
          teacher_id: pickedLight.id,
          status: "replaced",
          moved_from_lesson: null,
          original_subject: gapSlot.original_subject,
          original_teacher_id: gapSlot.original_teacher_id,
          locked: false,
          note: `Замена вместо: ${gapSlot.original_subject ?? "урока"}`,
        });
        continue;
      }

      // Шаг 3 (Окно / Самоподготовка)
      slots.set(gapNum, {
        lesson_number: gapNum,
        subject: null,
        room: null,
        teacher_id: null,
        status: "gap",
        moved_from_lesson: null,
        original_subject: gapSlot.original_subject,
        original_teacher_id: gapSlot.original_teacher_id,
        locked: false,
        note: "Окно / Самоподготовка",
      });
    }
  }

  // Формируем список изменений для сохранения в schedule_changes
  const changes: NewScheduleChange[] = [];

  for (const cls of CLASS_NAMES) {
    const baseSlots = baseByClass.get(cls)!;
    const finalSlots = working.get(cls)!;

    for (let lesson = 1; lesson <= 7; lesson++) {
      const manual = manualMap.get(`${cls}:${lesson}`);
      if (manual) {
        changes.push({
          date,
          class_name: cls,
          lesson_number: lesson,
          change_type: manual.change_type,
          new_subject: manual.new_subject,
          new_room: manual.new_room,
          new_teacher_id: manual.new_teacher_id,
          moved_from_lesson: manual.moved_from_lesson,
          original_subject: manual.original_subject,
          original_teacher_id: manual.original_teacher_id,
          is_manual_override: true,
          note: manual.note,
        });
        continue;
      }

      const base = baseSlots.get(lesson);
      const current = finalSlots.get(lesson);
      const removed = removedNotes.get(`${cls}:${lesson}`);

      if (removed && !current) {
        changes.push({
          date,
          class_name: cls,
          lesson_number: lesson,
          change_type: "cancelled",
          new_subject: null,
          new_room: null,
          new_teacher_id: null,
          moved_from_lesson: null,
          original_subject: removed.original_subject,
          original_teacher_id: removed.original_teacher_id,
          is_manual_override: false,
          note: removed.note,
        });
        continue;
      }

      if (current && current.status !== "normal") {
        changes.push({
          date,
          class_name: cls,
          lesson_number: lesson,
          change_type:
            current.status === "moved"
              ? "moved"
              : current.status === "replaced"
                ? "replaced"
                : current.status === "gap"
                  ? "gap"
                  : current.status === "cancelled"
                    ? "cancelled"
                    : "manual",
          new_subject: current.subject,
          new_room: current.room,
          new_teacher_id: current.teacher_id,
          moved_from_lesson: current.moved_from_lesson,
          original_subject: current.original_subject ?? base?.subject ?? null,
          original_teacher_id:
            current.original_teacher_id ?? base?.teacher_id ?? null,
          is_manual_override: false,
          note: current.note,
        });
      }
    }
  }

  return changes;
}

/**
 * Собирает готовое дневное расписание класса, объединяя базовое расписание, звонки и изменения на дату.
 */
export function buildClassDaySchedule(params: {
  className: ClassName;
  date: string;
  scheduleBase: ScheduleBaseRow[];
  changes: ScheduleChangeRow[];
  teachers: TeacherRow[];
  bellSchedule: BellScheduleRow[];
}): ClassDaySchedule {
  const { className, date, scheduleBase, changes, teachers, bellSchedule } =
    params;
  const dayOfWeek = getIsoDayOfWeek(date);
  const teacherById = new Map(teachers.map((t) => [t.id, t]));
  const bellByLesson = new Map(bellSchedule.map((b) => [b.lesson_number, b]));

  if (dayOfWeek < 1 || dayOfWeek > 5) {
    return {
      class_name: className,
      date,
      day_of_week: dayOfWeek,
      is_weekend: true,
      base_first_lesson: null,
      base_last_lesson: null,
      effective_first_lesson: null,
      effective_last_lesson: null,
      late_start_lesson: null,
      early_finish_after: null,
      lessons: [],
    };
  }

  const baseForClass = scheduleBase
    .filter((r) => r.class_name === className && r.day_of_week === dayOfWeek)
    .sort((a, b) => a.lesson_number - b.lesson_number);

  const changesForClass = new Map<number, ScheduleChangeRow>();
  for (const c of changes) {
    if (c.date === date && c.class_name === className) {
      changesForClass.set(c.lesson_number, c);
    }
  }

  const baseNumbers = baseForClass.map((b) => b.lesson_number);
  const baseFirst = baseNumbers.length > 0 ? Math.min(...baseNumbers) : null;
  const baseLast = baseNumbers.length > 0 ? Math.max(...baseNumbers) : null;

  const allLessonNumbers = new Set<number>([
    ...baseNumbers,
    ...Array.from(changesForClass.keys()),
  ]);

  const lessons: EffectiveLesson[] = [];
  for (const num of Array.from(allLessonNumbers).sort((a, b) => a - b)) {
    const base = baseForClass.find((b) => b.lesson_number === num);
    const ch = changesForClass.get(num);
    const bell = bellByLesson.get(num) ?? {
      lesson_number: num,
      start_time: "",
      end_time: "",
    };

    const origTeacher = base
      ? teacherById.get(base.teacher_id)
      : ch?.original_teacher_id
        ? teacherById.get(ch.original_teacher_id)
        : undefined;

    if (!ch) {
      if (!base) continue;
      const teacher = teacherById.get(base.teacher_id);
      lessons.push({
        lesson_number: num,
        start_time: bell.start_time,
        end_time: bell.end_time,
        status: "normal",
        subject: base.subject,
        room: base.room,
        teacher_id: base.teacher_id,
        teacher_name: teacher?.full_name ?? null,
        moved_from_lesson: null,
        original_subject: base.subject,
        original_room: base.room,
        original_teacher_name: teacher?.full_name ?? null,
        is_manual_override: false,
        note: null,
      });
      continue;
    }

    const newTeacher = ch.new_teacher_id
      ? teacherById.get(ch.new_teacher_id)
      : undefined;

    lessons.push({
      lesson_number: num,
      start_time: bell.start_time,
      end_time: bell.end_time,
      status: ch.change_type,
      subject: ch.new_subject,
      room: ch.new_room,
      teacher_id: ch.new_teacher_id,
      teacher_name: newTeacher?.full_name ?? null,
      moved_from_lesson: ch.moved_from_lesson,
      original_subject: ch.original_subject ?? base?.subject ?? null,
      original_room: base?.room ?? null,
      original_teacher_name: origTeacher?.full_name ?? null,
      is_manual_override: ch.is_manual_override,
      note: ch.note,
    });
  }

  // Активные слоты (включая «Окно», так как класс остаётся в школе до последнего урока)
  const attendedNums = lessons
    .filter((l) => l.status !== "cancelled")
    .map((l) => l.lesson_number);

  const effectiveFirst =
    attendedNums.length > 0 ? Math.min(...attendedNums) : null;
  const effectiveLast =
    attendedNums.length > 0 ? Math.max(...attendedNums) : null;

  const lateStart =
    baseFirst !== null &&
    effectiveFirst !== null &&
    effectiveFirst > baseFirst
      ? effectiveFirst
      : null;

  const earlyFinish =
    baseLast !== null && effectiveLast !== null && effectiveLast < baseLast
      ? effectiveLast
      : null;

  return {
    class_name: className,
    date,
    day_of_week: dayOfWeek,
    is_weekend: false,
    base_first_lesson: baseFirst,
    base_last_lesson: baseLast,
    effective_first_lesson: effectiveFirst,
    effective_last_lesson: effectiveLast,
    late_start_lesson: lateStart,
    early_finish_after: earlyFinish,
    lessons,
  };
}
