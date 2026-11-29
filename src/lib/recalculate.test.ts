import { describe, expect, it } from "vitest";
import {
  buildClassDaySchedule,
  recalculateDaySchedule,
} from "@/lib/recalculate";
import {
  DEFAULT_BELL_SCHEDULE,
  SEED_SCHEDULE_BASE,
  SEED_TEACHERS,
} from "@/lib/seed-data";
import type { AbsenceRow, ScheduleChangeRow, TeacherRow } from "@/types/database";

// Понедельник: 2026-11-30 (day_of_week = 1)
const MONDAY = "2026-11-30";
// Вторник: 2026-12-01 (day_of_week = 2)
const TUESDAY = "2026-12-01";
// Среда: 2026-12-02 (day_of_week = 3)
const WEDNESDAY = "2026-12-02";

function findTeacherId(subject: string, room: string | null): string {
  const t = SEED_TEACHERS.find(
    (x) => x.subject === subject && (x.room ?? null) === room
  );
  if (!t) throw new Error(`Teacher not found: ${subject} / ${room}`);
  return t.id;
}

describe("Алгоритм пересчёта расписания", () => {
  it("Правило 2: при снятии 1-го урока класс приходит ко 2-му уроку без замен", () => {
    // В 5А в среду 1-й урок: История (каб. 21). Отсутствует только на 1-м уроке.
    const histId = findTeacherId("История", "21");
    const absences: AbsenceRow[] = [
      {
        id: "abs-1",
        teacher_id: histId,
        date: WEDNESDAY,
        lesson_numbers: [1],
        is_full_day: false,
        reason: null,
      },
    ];

    const changes = recalculateDaySchedule({
      date: WEDNESDAY,
      scheduleBase: SEED_SCHEDULE_BASE,
      teachers: SEED_TEACHERS,
      absences,
    });

    const day5A = buildClassDaySchedule({
      className: "5А",
      date: WEDNESDAY,
      scheduleBase: SEED_SCHEDULE_BASE,
      changes: changes.map((c, idx) => ({ ...c, id: `ch-${idx}` })),
      teachers: SEED_TEACHERS,
      bellSchedule: DEFAULT_BELL_SCHEDULE,
    });

    expect(day5A.late_start_lesson).toBe(2);
    expect(day5A.early_finish_after).toBeNull();
    const slot1 = day5A.lessons.find((l) => l.lesson_number === 1);
    expect(slot1?.status).toBe("cancelled");
    expect(slot1?.subject).toBeNull();
  });

  it("Правило 3: при снятии последнего урока класс уходит домой раньше", () => {
    // В 5А в понедельник 6-й (последний) урок: Физкультура.
    const peId = findTeacherId("Физкультура", null);
    const absences: AbsenceRow[] = [
      {
        id: "abs-2",
        teacher_id: peId,
        date: MONDAY,
        lesson_numbers: [6],
        is_full_day: false,
        reason: null,
      },
    ];

    const changes = recalculateDaySchedule({
      date: MONDAY,
      scheduleBase: SEED_SCHEDULE_BASE,
      teachers: SEED_TEACHERS,
      absences,
    });

    const day5A = buildClassDaySchedule({
      className: "5А",
      date: MONDAY,
      scheduleBase: SEED_SCHEDULE_BASE,
      changes: changes.map((c, idx) => ({ ...c, id: `ch-${idx}` })),
      teachers: SEED_TEACHERS,
      bellSchedule: DEFAULT_BELL_SCHEDULE,
    });

    expect(day5A.late_start_lesson).toBeNull();
    expect(day5A.early_finish_after).toBe(5);
    const slot6 = day5A.lessons.find((l) => l.lesson_number === 6);
    expect(slot6?.status).toBe("cancelled");
  });

  it("Правило 4 (Шаг 1): окно в середине дня закрывается переносом последнего урока, если учитель свободен", () => {
    // В 5А во вторник: 1 География(1), 2 Математика(3), 3 Русский(2), 4 Английский(8/9), 5 Литература(2), 6 Труд(20).
    // Если отсутствует Английский (8/9) на 4-м уроке, проверяем Труд(20) на 4-м уроке во вторник:
    // Во вторник на 4-м уроке Труд(20) свободен у всех классов -> перенос с 6-го на 4-й, уходят после 5-го!
    const engId = findTeacherId("Английский язык", "8/9");
    const absences: AbsenceRow[] = [
      {
        id: "abs-3",
        teacher_id: engId,
        date: TUESDAY,
        lesson_numbers: [4],
        is_full_day: false,
        reason: null,
      },
    ];

    const changes = recalculateDaySchedule({
      date: TUESDAY,
      scheduleBase: SEED_SCHEDULE_BASE,
      teachers: SEED_TEACHERS,
      absences,
    });

    const day5A = buildClassDaySchedule({
      className: "5А",
      date: TUESDAY,
      scheduleBase: SEED_SCHEDULE_BASE,
      changes: changes.map((c, idx) => ({ ...c, id: `ch-${idx}` })),
      teachers: SEED_TEACHERS,
      bellSchedule: DEFAULT_BELL_SCHEDULE,
    });

    const slot4 = day5A.lessons.find((l) => l.lesson_number === 4);
    const slot6 = day5A.lessons.find((l) => l.lesson_number === 6);
    expect(slot4?.status).toBe("moved");
    expect(slot4?.subject).toBe("Труд");
    expect(slot4?.moved_from_lesson).toBe(6);
    expect(slot6?.status).toBe("cancelled");
    expect(day5A.early_finish_after).toBe(5);
  });

  it("Правило 4 (Шаг 2): если последний урок перенести нельзя, ставится замена лёгким предметом", () => {
    // В 5Б в понедельник: 1 Разговоры, 2 Математика(9), 3 История(21), 4 Труд(20), 5 Русский(2), 6 Литература(2).
    // Отсутствует История(21) на 3-м уроке.
    // Последний урок (6: Литература каб. 2) нельзя перенести на 3-й, т.к. каб. 2 занят в 5В на 3-м уроке!
    // На 3-м уроке в понедельник Труд(20) занят в 6В, Физкультура занята в 6Б, а ИЗО — свободно!
    const histId = findTeacherId("История", "21");
    const absences: AbsenceRow[] = [
      {
        id: "abs-4",
        teacher_id: histId,
        date: MONDAY,
        lesson_numbers: [3],
        is_full_day: false,
        reason: null,
      },
    ];

    const changes = recalculateDaySchedule({
      date: MONDAY,
      scheduleBase: SEED_SCHEDULE_BASE,
      teachers: SEED_TEACHERS,
      absences,
    });

    const day5B = buildClassDaySchedule({
      className: "5Б",
      date: MONDAY,
      scheduleBase: SEED_SCHEDULE_BASE,
      changes: changes.map((c, idx) => ({ ...c, id: `ch-${idx}` })),
      teachers: SEED_TEACHERS,
      bellSchedule: DEFAULT_BELL_SCHEDULE,
    });

    const slot3 = day5B.lessons.find((l) => l.lesson_number === 3);
    expect(slot3?.status).toBe("replaced");
    expect(slot3?.subject).toBe("ИЗО");
    expect(day5B.early_finish_after).toBeNull();
  });

  it("Правило 4 (Шаг 3): если ни перенести, ни заменить лёгким предметом нельзя — остаётся «Окно / Самоподготовка»", () => {
    // У 5Б в понедельник на 3-м уроке: История(21) отсутствует, Литература(2) занята в 5В,
    // Труд(20) занят в 6В, Физкультура занята в 6Б. Если ещё и учителя ИЗО отсутствуют — остаётся gap!
    const histId = findTeacherId("История", "21");
    const izoTeachers = SEED_TEACHERS.filter((t) => t.subject === "ИЗО");
    const absences: AbsenceRow[] = [
      {
        id: "abs-hist",
        teacher_id: histId,
        date: MONDAY,
        lesson_numbers: [3],
        is_full_day: false,
        reason: null,
      },
      ...izoTeachers.map((t, idx) => ({
        id: `abs-izo-${idx}`,
        teacher_id: t.id,
        date: MONDAY,
        lesson_numbers: [3],
        is_full_day: false,
        reason: null,
      })),
    ];

    const changes = recalculateDaySchedule({
      date: MONDAY,
      scheduleBase: SEED_SCHEDULE_BASE,
      teachers: SEED_TEACHERS,
      absences,
    });

    const day5B = buildClassDaySchedule({
      className: "5Б",
      date: MONDAY,
      scheduleBase: SEED_SCHEDULE_BASE,
      changes: changes.map((c, idx) => ({ ...c, id: `ch-${idx}` })),
      teachers: SEED_TEACHERS,
      bellSchedule: DEFAULT_BELL_SCHEDULE,
    });

    const slot3 = day5B.lessons.find((l) => l.lesson_number === 3);
    expect(slot3?.status).toBe("gap");
    expect(slot3?.note).toContain("Окно");
  });

  it("Объединение учителей по общему email: отсутствие по одному предмету снимает все предметы этого учителя", () => {
    const rus23Id = findTeacherId("Русский язык", "23");
    const lit23Id = findTeacherId("Литература", "23");
    const customTeachers: TeacherRow[] = SEED_TEACHERS.map((t) =>
      t.id === rus23Id || t.id === lit23Id
        ? { ...t, email: "petrova@lyceum41.ru", full_name: "Петрова А.В." }
        : t
    );

    const absences: AbsenceRow[] = [
      {
        id: "abs-email",
        teacher_id: rus23Id,
        date: TUESDAY,
        lesson_numbers: [1, 2, 3, 4, 5, 6, 7],
        is_full_day: true,
        reason: "Болезнь",
      },
    ];

    const changes = recalculateDaySchedule({
      date: TUESDAY,
      scheduleBase: SEED_SCHEDULE_BASE,
      teachers: customTeachers,
      absences,
    });

    // В 7А во вторник 7-й урок Литература (23), должен быть снят несмотря на то, что отсутствие оформлено на rus23Id
    const ch7A7 = changes.find(
      (c) => c.class_name === "7А" && c.lesson_number === 7
    );
    expect(ch7A7?.change_type).toBe("cancelled");
  });

  it("Сохраняет ручные правки завуча при повторном автопересчёте", () => {
    const histId = findTeacherId("История", "21");
    const muzId = findTeacherId("Музыка", "9");
    const manualOverride: ScheduleChangeRow = {
      id: "man-1",
      date: MONDAY,
      class_name: "5Б",
      lesson_number: 3,
      change_type: "manual",
      new_subject: "Музыка",
      new_room: "9",
      new_teacher_id: muzId,
      moved_from_lesson: null,
      original_subject: "История",
      original_teacher_id: histId,
      is_manual_override: true,
      note: "Назначено завучем",
    };

    const changes = recalculateDaySchedule({
      date: MONDAY,
      scheduleBase: SEED_SCHEDULE_BASE,
      teachers: SEED_TEACHERS,
      absences: [
        {
          id: "abs-m",
          teacher_id: histId,
          date: MONDAY,
          lesson_numbers: [3],
          is_full_day: false,
          reason: null,
        },
      ],
      existingManualChanges: [manualOverride],
    });

    const slot5B3 = changes.find(
      (c) => c.class_name === "5Б" && c.lesson_number === 3
    );
    expect(slot5B3?.is_manual_override).toBe(true);
    expect(slot5B3?.new_subject).toBe("Музыка");
  });
});
