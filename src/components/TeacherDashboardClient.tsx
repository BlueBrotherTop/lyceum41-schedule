"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  CalendarOff,
  CheckCircle2,
  Clock,
  Loader2,
  Trash2,
} from "lucide-react";
import type { TeacherLessonItem } from "@/app/api/teacher/schedule/route";
import {
  addDaysIso,
  DAY_NAMES_FULL,
  formatRuDate,
  getIsoDayOfWeek,
  getNextSchoolDate,
  getRuOrdinalGenitive,
  timeToMinutes,
} from "@/lib/date-utils";
import type {
  AbsenceRow,
  AuthSessionUser,
  BellScheduleRow,
  ScheduleBaseRow,
  ScheduleChangeRow,
  TeacherRow,
} from "@/types/database";

interface TeacherDashboardClientProps {
  initialUser: AuthSessionUser;
  initialTodayIso: string;
  initialTodayLessons: TeacherLessonItem[];
  initialAbsences: AbsenceRow[];
  bellSchedule: BellScheduleRow[];
  linkedTeachers: TeacherRow[];
  allTeachers?: TeacherRow[];
  scheduleBase: ScheduleBaseRow[];
}

export function TeacherDashboardClient({
  initialUser,
  initialTodayIso,
  initialTodayLessons,
  initialAbsences,
  bellSchedule,
  linkedTeachers,
  allTeachers = [],
  scheduleBase,
}: TeacherDashboardClientProps) {
  const [selectedTeacherId, setSelectedTeacherId] = useState<string>(
    initialUser.teacher_id ?? allTeachers[0]?.id ?? ""
  );
  const [viewDate, setViewDate] = useState<string>(initialTodayIso);
  const [lessons, setLessons] =
    useState<TeacherLessonItem[]>(initialTodayLessons);
  const [todayLessons, setTodayLessons] =
    useState<TeacherLessonItem[]>(initialTodayLessons);
  const [absences, setAbsences] = useState<AbsenceRow[]>(initialAbsences);
  const [loadingLessons, setLoadingLessons] = useState(false);

  // Форма «Меня не будет»
  const [absenceOpen, setAbsenceOpen] = useState(false);
  const [absenceDate, setAbsenceDate] = useState<string>(() =>
    getNextSchoolDate(initialTodayIso)
  );
  const [isFullDay, setIsFullDay] = useState(true);
  const [selectedLessons, setSelectedLessons] = useState<number[]>([
    1, 2, 3, 4, 5, 6, 7,
  ]);
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "ok" | "error";
    text: string;
  } | null>(null);

  const [nowMinutes, setNowMinutes] = useState<number>(() => {
    const d = new Date();
    return d.getHours() * 60 + d.getMinutes();
  });

  useEffect(() => {
    const id = setInterval(() => {
      const d = new Date();
      setNowMinutes(d.getHours() * 60 + d.getMinutes());
    }, 30_000);
    return () => clearInterval(id);
  }, []);

  const refreshData = useCallback(
    async (targetViewDate: string, teacherIdParam?: string) => {
      setLoadingLessons(true);
      try {
        const tQuery =
          initialUser.role === "admin" && teacherIdParam
            ? `&teacherId=${encodeURIComponent(teacherIdParam)}`
            : "";

        const [viewRes, todayRes] = await Promise.all([
          fetch(`/api/teacher/schedule?date=${targetViewDate}${tQuery}`, {
            cache: "no-store",
          }),
          targetViewDate === initialTodayIso
            ? Promise.resolve(null)
            : fetch(`/api/teacher/schedule?date=${initialTodayIso}${tQuery}`, {
                cache: "no-store",
              }),
        ]);

        if (viewRes.ok) {
          const vj = (await viewRes.json()) as {
            myLessons: TeacherLessonItem[];
            absences: AbsenceRow[];
          };
          setLessons(vj.myLessons);
          setAbsences(vj.absences);
          if (targetViewDate === initialTodayIso) {
            setTodayLessons(vj.myLessons);
          }
        }
        if (todayRes && todayRes.ok) {
          const tj = (await todayRes.json()) as {
            myLessons: TeacherLessonItem[];
          };
          setTodayLessons(tj.myLessons);
        }
      } finally {
        setLoadingLessons(false);
      }
    },
    [initialUser.role, initialTodayIso]
  );

  useEffect(() => {
    refreshData(viewDate, selectedTeacherId);
  }, [viewDate, selectedTeacherId, refreshData]);

  // Логика блока «Сейчас и дальше»
  const nowAndNext = useMemo(() => {
    const todayDow = getIsoDayOfWeek(initialTodayIso);
    if (todayDow > 5) {
      return {
        currentLabel: "Выходной день",
        currentDetail: "Уроков сегодня нет",
        isWindow: false,
        nextLesson: null as TeacherLessonItem | null,
      };
    }

    const activeLessons = todayLessons.filter((l) => l.status !== "cancelled");
    const activeSlot = bellSchedule.find((b) => {
      const s = timeToMinutes(b.start_time);
      const e = timeToMinutes(b.end_time);
      return nowMinutes >= s && nowMinutes <= e;
    });

    const currentLesson = activeSlot
      ? activeLessons.find(
          (l) => l.lesson_number === activeSlot.lesson_number
        ) ?? null
      : null;

    const nextLesson =
      activeLessons.find((l) => {
        const startMin = timeToMinutes(l.start_time);
        return startMin > nowMinutes;
      }) ?? null;

    if (currentLesson) {
      const roomText = currentLesson.room
        ? `каб. ${currentLesson.room}`
        : currentLesson.subject === "Физкультура"
          ? "Спортзал"
          : "";
      return {
        currentLabel: `Идёт ${currentLesson.lesson_number}-й урок`,
        currentDetail: [
          `${currentLesson.class_name} класс`,
          currentLesson.subject,
          roomText,
        ]
          .filter(Boolean)
          .join(" · "),
        isWindow: false,
        nextLesson,
      };
    }

    if (activeSlot && activeLessons.length > 0) {
      return {
        currentLabel: "Сейчас окно",
        currentDetail: `Идёт ${activeSlot.lesson_number}-й урок (${activeSlot.start_time}–${activeSlot.end_time}), вы свободны`,
        isWindow: true,
        nextLesson,
      };
    }

    if (nextLesson) {
      return {
        currentLabel: "Сейчас окно / перемена",
        currentDetail: "До начала следующего урока",
        isWindow: true,
        nextLesson,
      };
    }

    return {
      currentLabel:
        activeLessons.length > 0 ? "Уроки на сегодня завершены" : "Сегодня уроков нет",
      currentDetail:
        activeLessons.length > 0
          ? "Все ваши уроки по расписанию прошли"
          : "В этот день по графику уроков нет",
      isWindow: false,
      nextLesson: null,
    };
  }, [bellSchedule, initialTodayIso, nowMinutes, todayLessons]);

  // Базовые уроки выбранного учителя на дату отсутствия (подсказка рядом с чекбоксами)
  const absenceDayPreview = useMemo(() => {
    const dow = getIsoDayOfWeek(absenceDate);
    if (dow < 1 || dow > 5) return new Map<number, ScheduleBaseRow[]>();
    const activeIds =
      initialUser.role === "admin" && selectedTeacherId
        ? new Set([selectedTeacherId])
        : new Set(initialUser.teacher_ids);

    const map = new Map<number, ScheduleBaseRow[]>();
    for (const row of scheduleBase) {
      if (row.day_of_week === dow && activeIds.has(row.teacher_id)) {
        if (!map.has(row.lesson_number)) map.set(row.lesson_number, []);
        map.get(row.lesson_number)!.push(row);
      }
    }
    return map;
  }, [absenceDate, initialUser.role, initialUser.teacher_ids, scheduleBase, selectedTeacherId]);

  const toggleLessonNumber = (num: number) => {
    setIsFullDay(false);
    setSelectedLessons((prev) =>
      prev.includes(num) ? prev.filter((x) => x !== num) : [...prev, num].sort((a, b) => a - b)
    );
  };

  const handleSubmitAbsence = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/absences", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date: absenceDate,
          isFullDay,
          lessonNumbers: isFullDay ? [1, 2, 3, 4, 5, 6, 7] : selectedLessons,
          reason,
          ...(initialUser.role === "admin" && selectedTeacherId
            ? { teacherId: selectedTeacherId }
            : {}),
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        changes?: ScheduleChangeRow[];
        error?: string;
      };
      if (!res.ok || !data.ok) {
        setFeedback({
          type: "error",
          text: data.error || "Не удалось сохранить отсутствие",
        });
        return;
      }

      const affectedClasses = Array.from(
        new Set((data.changes ?? []).map((c) => c.class_name))
      ).join(", ");
      setFeedback({
        type: "ok",
        text: affectedClasses
          ? `Отсутствие сохранено. Расписание пересчитано (затронуты классы: ${affectedClasses}).`
          : "Отсутствие сохранено. Расписание на эту дату пересчитано.",
      });
      setAbsenceOpen(false);
      setReason("");
      await refreshData(viewDate, selectedTeacherId);
    } catch {
      setFeedback({ type: "error", text: "Ошибка сети при сохранении" });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteAbsence = async (id: string) => {
    setFeedback(null);
    const res = await fetch(`/api/absences?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setFeedback({
        type: "ok",
        text: "Заявка об отсутствии отменена, расписание пересчитано.",
      });
      await refreshData(viewDate, selectedTeacherId);
    }
  };

  const activeTeacherNames = useMemo(() => {
    if (initialUser.role === "admin" && selectedTeacherId) {
      return allTeachers
        .filter((t) => t.id === selectedTeacherId)
        .map((t) => t.full_name);
    }
    return linkedTeachers.map((t) => t.full_name);
  }, [allTeachers, initialUser.role, linkedTeachers, selectedTeacherId]);

  return (
    <main className="mx-auto max-w-2xl px-4 py-6">
      {/* Заголовок и привязка учителя */}
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-[#0F172A]">
            Кабинет учителя
          </h1>
          <p className="mt-0.5 text-sm text-[#64748B]">
            {activeTeacherNames.length > 0
              ? activeTeacherNames.join(" · ")
              : initialUser.full_name || initialUser.email}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setAbsenceOpen((v) => !v)}
          data-testid="toggle-absence-btn"
          className="inline-flex items-center gap-2 rounded-md bg-[#2563EB] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#1D4ED8]"
        >
          <CalendarOff className="h-4 w-4" />
          <span>Меня не будет</span>
        </button>
      </div>

      {initialUser.role === "admin" && allTeachers.length > 0 && (
        <div className="mb-5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3">
          <label
            htmlFor="admin-teacher-select"
            className="mb-1 block text-xs font-medium text-[#64748B]"
          >
            Просмотр от имени учителя (режим завуча)
          </label>
          <select
            id="admin-teacher-select"
            value={selectedTeacherId}
            onChange={(e) => setSelectedTeacherId(e.target.value)}
            className="w-full rounded-md border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
          >
            {allTeachers.map((t) => (
              <option key={t.id} value={t.id}>
                {t.full_name} — {t.subject}
                {t.room ? ` (каб. ${t.room})` : ""}
              </option>
            ))}
          </select>
        </div>
      )}

      {feedback && (
        <div
          data-testid="teacher-feedback"
          className={[
            "mb-5 flex items-start gap-2 rounded-lg border px-4 py-3 text-sm",
            feedback.type === "ok"
              ? "border-[#BFDBFE] bg-[#EFF6FF] text-[#1E40AF]"
              : "border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]",
          ].join(" ")}
        >
          {feedback.type === "ok" ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]" />
          ) : (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Форма «Меня не будет» */}
      {absenceOpen && (
        <section
          data-testid="absence-form"
          className="mb-6 rounded-lg border border-[#2563EB] bg-white p-4"
        >
          <h2 className="text-base font-semibold text-[#0F172A]">
            Отметить отсутствие
          </h2>
          <p className="mt-1 text-xs text-[#64748B]">
            После подтверждения расписание всех затронутых классов пересчитается
            автоматически.
          </p>

          <form onSubmit={handleSubmitAbsence} className="mt-4 space-y-4">
            <div>
              <label
                htmlFor="absence-date"
                className="mb-1 block text-xs font-medium text-[#0F172A]"
              >
                Дата отсутствия
              </label>
              <input
                id="absence-date"
                type="date"
                required
                value={absenceDate}
                onChange={(e) => setAbsenceDate(e.target.value)}
                className="w-full rounded-md border border-[#E2E8F0] bg-white px-3 py-2 font-mono text-sm text-[#0F172A] tabular-nums focus:border-[#2563EB] focus:outline-none"
              />
            </div>

            <div className="rounded-md border border-[#E2E8F0] bg-[#F8FAFC] p-3">
              <label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-[#0F172A]">
                <input
                  type="checkbox"
                  checked={isFullDay}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setIsFullDay(checked);
                    if (checked) setSelectedLessons([1, 2, 3, 4, 5, 6, 7]);
                  }}
                  className="h-4 w-4 rounded border-[#CBD5E1] text-[#2563EB] focus:ring-[#2563EB]"
                />
                <span>Весь учебный день (1–7 уроки)</span>
              </label>

              <div className="mt-3 grid grid-cols-1 gap-1.5 border-t border-[#E2E8F0] pt-3">
                {[1, 2, 3, 4, 5, 6, 7].map((num) => {
                  const baseAtSlot = absenceDayPreview.get(num) ?? [];
                  const bell = bellSchedule.find((b) => b.lesson_number === num);
                  const checked = isFullDay || selectedLessons.includes(num);
                  return (
                    <label
                      key={num}
                      className="flex cursor-pointer items-center justify-between rounded px-2 py-1.5 text-sm hover:bg-white"
                    >
                      <div className="flex items-center gap-2.5">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleLessonNumber(num)}
                          data-testid={`absence-lesson-${num}`}
                          className="h-4 w-4 rounded border-[#CBD5E1] text-[#2563EB]"
                        />
                        <span className="font-mono text-xs font-semibold text-[#0F172A] tabular-nums">
                          {num}-й урок
                        </span>
                        {bell && (
                          <span className="font-mono text-xs text-[#64748B] tabular-nums">
                            {bell.start_time}
                          </span>
                        )}
                      </div>
                      <span className="text-xs text-[#475569]">
                        {baseAtSlot.length > 0
                          ? baseAtSlot
                              .map((b) => `${b.class_name} (${b.subject})`)
                              .join(", ")
                          : "—"}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>

            <div>
              <label
                htmlFor="absence-reason"
                className="mb-1 block text-xs font-medium text-[#0F172A]"
              >
                Причина (необязательно)
              </label>
              <input
                id="absence-reason"
                type="text"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Например: больничный, курсы, олимпиада"
                className="w-full rounded-md border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-2">
              <button
                type="submit"
                disabled={submitting}
                data-testid="submit-absence-btn"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-md bg-[#2563EB] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#1D4ED8] disabled:opacity-50"
              >
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <span>Подтвердить отсутствие</span>
                )}
              </button>
              <button
                type="button"
                onClick={() => setAbsenceOpen(false)}
                className="rounded-md border border-[#E2E8F0] bg-white px-4 py-2.5 text-sm font-medium text-[#475569] hover:bg-[#F8FAFC]"
              >
                Отмена
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Блок «Сейчас и дальше» */}
      <section
        data-testid="now-and-next"
        className="mb-6 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-4"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#64748B]">
            <Clock className="h-4 w-4 text-[#2563EB]" />
            <span>Сейчас и дальше</span>
          </div>
          <span className="font-mono text-xs text-[#64748B] tabular-nums">
            {formatRuDate(initialTodayIso)}
          </span>
        </div>

        <div className="mt-3 rounded-md border border-[#E2E8F0] bg-white p-3.5">
          <div
            className={[
              "text-sm font-semibold",
              nowAndNext.isWindow ? "text-[#2563EB]" : "text-[#0F172A]",
            ].join(" ")}
          >
            {nowAndNext.currentLabel}
          </div>
          <div className="mt-1 text-sm text-[#475569]">
            {nowAndNext.currentDetail}
          </div>

          {nowAndNext.nextLesson && (
            <div className="mt-3 border-t border-[#E2E8F0] pt-2.5 text-xs text-[#475569]">
              <span className="font-semibold text-[#0F172A]">Дальше: </span>
              <span className="font-mono tabular-nums">
                {nowAndNext.nextLesson.lesson_number}-й урок (
                {nowAndNext.nextLesson.start_time})
              </span>{" "}
              · {nowAndNext.nextLesson.class_name} класс ·{" "}
              {nowAndNext.nextLesson.subject}
              {nowAndNext.nextLesson.room
                ? ` · каб. ${nowAndNext.nextLesson.room}`
                : nowAndNext.nextLesson.subject === "Физкультура"
                  ? " · Спортзал"
                  : ""}
            </div>
          )}
        </div>
      </section>

      {/* Блок «Мои уроки» */}
      <section className="mb-6 overflow-hidden rounded-lg border border-[#E2E8F0] bg-white">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3">
          <h2 className="text-sm font-semibold text-[#0F172A]">Мои уроки</h2>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setViewDate(initialTodayIso)}
              className={[
                "rounded px-2.5 py-1 text-xs font-medium",
                viewDate === initialTodayIso
                  ? "bg-[#2563EB] text-white"
                  : "border border-[#E2E8F0] bg-white text-[#475569]",
              ].join(" ")}
            >
              Сегодня
            </button>
            <button
              type="button"
              onClick={() => setViewDate(addDaysIso(initialTodayIso, 1))}
              className={[
                "rounded px-2.5 py-1 text-xs font-medium",
                viewDate === addDaysIso(initialTodayIso, 1)
                  ? "bg-[#2563EB] text-white"
                  : "border border-[#E2E8F0] bg-white text-[#475569]",
              ].join(" ")}
            >
              Завтра
            </button>
            <input
              type="date"
              value={viewDate}
              onChange={(e) => e.target.value && setViewDate(e.target.value)}
              className="rounded border border-[#E2E8F0] bg-white px-2 py-1 font-mono text-xs text-[#0F172A] tabular-nums"
            />
          </div>
        </div>

        <div className="border-b border-[#E2E8F0] px-4 py-2 text-xs text-[#64748B]">
          {DAY_NAMES_FULL[getIsoDayOfWeek(viewDate)]}, {formatRuDate(viewDate)}
          {loadingLessons && " · обновление…"}
        </div>

        <div className="divide-y divide-[#E2E8F0]">
          {lessons.length === 0 ? (
            <div className="px-4 py-8 text-center text-sm text-[#64748B]">
              На выбранную дату уроков нет.
            </div>
          ) : (
            lessons.map((item) => (
              <div
                key={`${item.lesson_number}-${item.class_name}`}
                className="flex items-center justify-between gap-3 px-4 py-3"
              >
                <div className="flex items-start gap-3">
                  <div className="flex flex-col items-center pt-0.5">
                    <span className="flex h-6 w-6 items-center justify-center rounded border border-[#E2E8F0] bg-[#F8FAFC] font-mono text-xs font-semibold text-[#0F172A] tabular-nums">
                      {item.lesson_number}
                    </span>
                    <span className="mt-1 font-mono text-[10px] text-[#64748B] tabular-nums">
                      {item.start_time}
                    </span>
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded bg-[#F8FAFC] border border-[#E2E8F0] px-1.5 py-0.5 text-xs font-semibold text-[#0F172A]">
                        {item.class_name}
                      </span>
                      <span
                        className={[
                          "text-sm font-medium",
                          item.status === "cancelled"
                            ? "text-[#64748B] line-through"
                            : "text-[#0F172A]",
                        ].join(" ")}
                      >
                        {item.subject}
                      </span>
                      {item.status === "moved" && item.moved_from_lesson && (
                        <span className="rounded border border-[#BFDBFE] bg-[#EFF6FF] px-1.5 py-0.5 text-[11px] font-medium text-[#2563EB]">
                          Перенос с{" "}
                          {getRuOrdinalGenitive(item.moved_from_lesson)} урока
                        </span>
                      )}
                      {item.status === "replaced" && (
                        <span className="rounded border border-[#BFDBFE] bg-[#EFF6FF] px-1.5 py-0.5 text-[11px] font-medium text-[#2563EB]">
                          Замена
                        </span>
                      )}
                      {item.status === "cancelled" && (
                        <span className="rounded border border-[#E2E8F0] bg-[#F8FAFC] px-1.5 py-0.5 text-[11px] text-[#64748B]">
                          Снят
                        </span>
                      )}
                    </div>
                    <div className="mt-0.5 font-mono text-[11px] text-[#64748B] tabular-nums">
                      {item.start_time} – {item.end_time}
                    </div>
                  </div>
                </div>

                {(item.room || item.subject === "Физкультура") && (
                  <span className="shrink-0 rounded border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-0.5 font-mono text-xs text-[#0F172A] tabular-nums">
                    {item.room ? `каб. ${item.room}` : "Спортзал"}
                  </span>
                )}
              </div>
            ))
          )}
        </div>
      </section>

      {/* Оформленные отсутствия */}
      {absences.length > 0 && (
        <section className="overflow-hidden rounded-lg border border-[#E2E8F0] bg-white">
          <div className="border-b border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3">
            <h2 className="text-sm font-semibold text-[#0F172A]">
              Мои заявки об отсутствии
            </h2>
          </div>
          <div className="divide-y divide-[#E2E8F0]">
            {absences.map((a) => (
              <div
                key={a.id}
                className="flex items-center justify-between gap-3 px-4 py-3 text-sm"
              >
                <div>
                  <div className="font-medium text-[#0F172A]">
                    <span className="font-mono tabular-nums">{a.date}</span> ·{" "}
                    {a.is_full_day
                      ? "Весь день"
                      : `Уроки: ${a.lesson_numbers.join(", ")}`}
                  </div>
                  {a.reason && (
                    <div className="text-xs text-[#64748B]">{a.reason}</div>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteAbsence(a.id)}
                  className="inline-flex items-center gap-1 rounded border border-[#E2E8F0] bg-white px-2.5 py-1 text-xs font-medium text-[#475569] hover:border-[#FECACA] hover:text-[#B91C1C]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Отменить</span>
                </button>
              </div>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
