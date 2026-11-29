"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { toPng } from "html-to-image";
import {
  ArrowRight,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  Info,
  Loader2,
} from "lucide-react";
import { LessonRow } from "@/components/LessonRow";
import { ScheduleExportCard } from "@/components/ScheduleExportCard";
import {
  addDaysIso,
  DAY_NAMES_FULL,
  formatLateStartLabel,
  formatRuDate,
  formatRuDateShort,
  getIsoDayOfWeek,
  getRuOrdinalGenitive,
  getSchoolWeekDates,
  timeToMinutes,
  toIsoDateLocal,
} from "@/lib/date-utils";
import type {
  BellScheduleRow,
  ClassDaySchedule,
  ClassName,
} from "@/types/database";

type ViewMode = "today" | "tomorrow" | "week" | "custom";

interface PublicScheduleClientProps {
  initialClassName: ClassName;
  initialTodayIso: string;
  initialTodaySchedule: ClassDaySchedule;
  initialWeekSchedules: ClassDaySchedule[];
  bellSchedule: BellScheduleRow[];
}

const PARALLEL_GROUPS: { label: string; classes: ClassName[] }[] = [
  { label: "5-е", classes: ["5А", "5Б", "5В"] },
  { label: "6-е", classes: ["6А", "6Б", "6В"] },
  { label: "7-е", classes: ["7А", "7Б", "7В", "7Г"] },
];

export function PublicScheduleClient({
  initialClassName,
  initialTodayIso,
  initialTodaySchedule,
  initialWeekSchedules,
  bellSchedule,
}: PublicScheduleClientProps) {
  const [selectedClass, setSelectedClass] =
    useState<ClassName>(initialClassName);
  const [viewMode, setViewMode] = useState<ViewMode>("today");
  const [todayIso] = useState<string>(initialTodayIso);
  const [customDate, setCustomDate] = useState<string>(initialTodayIso);
  const [weekAnchorIso, setWeekAnchorIso] = useState<string>(initialTodayIso);

  const [daySchedule, setDaySchedule] =
    useState<ClassDaySchedule>(initialTodaySchedule);
  const [weekSchedules, setWeekSchedules] =
    useState<ClassDaySchedule[]>(initialWeekSchedules);
  const [loading, setLoading] = useState<boolean>(false);
  const [exporting, setExporting] = useState<boolean>(false);
  const [exportNote, setExportNote] = useState<string | null>(null);
  const [nowMinutes, setNowMinutes] = useState<number>(() => {
    const d = new Date();
    return d.getHours() * 60 + d.getMinutes();
  });

  const exportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const id = setInterval(() => {
      const d = new Date();
      setNowMinutes(d.getHours() * 60 + d.getMinutes());
    }, 30_000);
    return () => clearInterval(id);
  }, []);

  const activeDayDate = useMemo(() => {
    if (viewMode === "today") return todayIso;
    if (viewMode === "tomorrow") return addDaysIso(todayIso, 1);
    return customDate;
  }, [viewMode, todayIso, customDate]);

  useEffect(() => {
    let cancelled = false;
    const fetchSchedule = async () => {
      setLoading(true);
      try {
        const targetDay =
          viewMode === "week" ? weekAnchorIso : activeDayDate;
        const [dayRes, weekRes] = await Promise.all([
          viewMode !== "week"
            ? fetch(
                `/api/schedule?className=${encodeURIComponent(selectedClass)}&date=${targetDay}&mode=day`,
                { cache: "no-store" }
              )
            : Promise.resolve(null),
          fetch(
            `/api/schedule?className=${encodeURIComponent(selectedClass)}&date=${viewMode === "week" ? weekAnchorIso : activeDayDate}&mode=week`,
            { cache: "no-store" }
          ),
        ]);

        if (cancelled) return;

        if (dayRes && dayRes.ok) {
          const dj = (await dayRes.json()) as { days: ClassDaySchedule[] };
          if (dj.days?.[0]) setDaySchedule(dj.days[0]);
        }
        if (weekRes.ok) {
          const wj = (await weekRes.json()) as { days: ClassDaySchedule[] };
          if (wj.days) setWeekSchedules(wj.days);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchSchedule();
    return () => {
      cancelled = true;
    };
  }, [selectedClass, viewMode, activeDayDate, weekAnchorIso]);

  const currentLessonNumber = useMemo(() => {
    const active = bellSchedule.find((b) => {
      const s = timeToMinutes(b.start_time);
      const e = timeToMinutes(b.end_time);
      return nowMinutes >= s && nowMinutes <= e;
    });
    return active?.lesson_number ?? null;
  }, [bellSchedule, nowMinutes]);

  const handleDownloadPng = async () => {
    if (!exportRef.current) return;
    setExporting(true);
    setExportNote(null);
    try {
      // Если пользователь смотрит на день, убеждаемся что неделя соответствует этому дню
      const dataUrl = await toPng(exportRef.current, {
        pixelRatio: 2,
        backgroundColor: "#FFFFFF",
        cacheBust: true,
      });
      const link = document.createElement("a");
      link.download = `${selectedClass}_raspisanie.png`;
      link.href = dataUrl;
      link.click();
      setExportNote(`Сохранено: ${selectedClass}_raspisanie.png`);
      setTimeout(() => setExportNote(null), 3500);
    } catch {
      setExportNote("Не удалось сформировать PNG");
    } finally {
      setExporting(false);
    }
  };

  const renderVisibleLessons = (day: ClassDaySchedule) =>
    day.lessons.filter((l) => {
      if (l.status !== "cancelled") return true;
      if (
        day.effective_first_lesson !== null &&
        l.lesson_number < day.effective_first_lesson
      ) {
        return false;
      }
      if (
        day.effective_last_lesson !== null &&
        l.lesson_number > day.effective_last_lesson
      ) {
        return false;
      }
      return true;
    });

  const handleJumpToMonday = () => {
    const monday = getSchoolWeekDates(activeDayDate)[0];
    setWeekAnchorIso(monday);
    setViewMode("week");
  };

  const weekDatesLabel = useMemo(() => {
    if (weekSchedules.length < 5) return "";
    return `${formatRuDateShort(weekSchedules[0].date)} – ${formatRuDateShort(
      weekSchedules[4].date
    )}`;
  }, [weekSchedules]);

  return (
    <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      {/* Панель управления */}
      <section className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          {/* Переключатель классов */}
          <div className="flex flex-col gap-2">
            <span className="text-xs font-medium text-[#64748B]">
              Выберите класс
            </span>
            <div className="flex flex-wrap items-center gap-2">
              {PARALLEL_GROUPS.map((group) => (
                <div
                  key={group.label}
                  className="inline-flex items-center rounded-md border border-[#E2E8F0] bg-white p-0.5"
                >
                  {group.classes.map((cls) => {
                    const active = selectedClass === cls;
                    return (
                      <button
                        key={cls}
                        type="button"
                        onClick={() => setSelectedClass(cls)}
                        data-testid={`class-btn-${cls}`}
                        className={[
                          "rounded px-2.5 py-1 text-sm font-medium transition-colors",
                          active
                            ? "bg-[#2563EB] text-white"
                            : "text-[#0F172A] hover:bg-[#F8FAFC]",
                        ].join(" ")}
                      >
                        {cls}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>

          {/* Режимы и экспорт */}
          <div className="flex flex-wrap items-end gap-3">
            <div className="flex flex-col gap-2">
              <span className="text-xs font-medium text-[#64748B]">
                Режим просмотра
              </span>
              <div className="inline-flex rounded-md border border-[#E2E8F0] bg-white p-0.5">
                {(
                  [
                    { id: "today", label: "На сегодня" },
                    { id: "tomorrow", label: "На завтра" },
                    { id: "week", label: "Вся неделя" },
                  ] as const
                ).map((tab) => {
                  const active = viewMode === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                      setViewMode(tab.id);
                      if (tab.id === "today") setCustomDate(todayIso);
                      if (tab.id === "tomorrow")
                        setCustomDate(addDaysIso(todayIso, 1));
                    }}
                      data-testid={`mode-${tab.id}`}
                      className={[
                        "rounded px-3 py-1.5 text-sm font-medium whitespace-nowrap",
                        active
                          ? "bg-[#2563EB] text-white"
                          : "text-[#475569] hover:text-[#0F172A] hover:bg-[#F8FAFC]",
                      ].join(" ")}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {viewMode === "week" ? (
              <div className="flex items-center gap-1 rounded-md border border-[#E2E8F0] bg-white px-1.5 py-1">
                <button
                  type="button"
                  aria-label="Предыдущая неделя"
                  onClick={() => setWeekAnchorIso(addDaysIso(weekAnchorIso, -7))}
                  className="rounded p-1 text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A]"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="px-2 font-mono text-xs font-medium text-[#0F172A] tabular-nums">
                  {weekDatesLabel}
                </span>
                <button
                  type="button"
                  aria-label="Следующая неделя"
                  onClick={() => setWeekAnchorIso(addDaysIso(weekAnchorIso, 7))}
                  className="rounded p-1 text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A]"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                <label
                  htmlFor="schedule-date-picker"
                  className="text-xs font-medium text-[#64748B]"
                >
                  Дата
                </label>
                <input
                  id="schedule-date-picker"
                  type="date"
                  value={activeDayDate}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (!val) return;
                    setCustomDate(val);
                    setWeekAnchorIso(val);
                    if (val === todayIso) setViewMode("today");
                    else if (val === addDaysIso(todayIso, 1))
                      setViewMode("tomorrow");
                    else setViewMode("custom");
                  }}
                  className="rounded-md border border-[#E2E8F0] bg-white px-2.5 py-1.5 font-mono text-xs text-[#0F172A] tabular-nums focus:border-[#2563EB] focus:outline-none"
                />
              </div>
            )}

            <button
              type="button"
              onClick={handleDownloadPng}
              disabled={exporting || weekSchedules.length === 0}
              data-testid="download-png-btn"
              className="inline-flex items-center gap-2 rounded-md border border-[#E2E8F0] bg-white px-3.5 py-2 text-sm font-medium text-[#0F172A] transition-colors hover:border-[#2563EB] hover:text-[#2563EB] disabled:opacity-50"
            >
              {exporting ? (
                <Loader2 className="h-4 w-4 animate-spin text-[#2563EB]" />
              ) : (
                <Download className="h-4 w-4 text-[#2563EB]" />
              )}
              <span>Скачать PNG</span>
            </button>
          </div>
        </div>

        {exportNote && (
          <div className="mt-3 text-xs font-medium text-[#2563EB]">
            {exportNote}
          </div>
        )}
      </section>

      {/* Основной контент */}
      {viewMode !== "week" ? (
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Карточка расписания на день */}
          <section className="lg:col-span-2">
            <div className="overflow-hidden rounded-lg border border-[#E2E8F0] bg-white">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3">
                <div className="flex items-center gap-2.5">
                  <span className="rounded bg-[#2563EB] px-2 py-0.5 text-sm font-semibold text-white">
                    {selectedClass}
                  </span>
                  <div>
                    <h1 className="text-base font-semibold text-[#0F172A]">
                      {DAY_NAMES_FULL[getIsoDayOfWeek(daySchedule.date)]},{" "}
                      {formatRuDate(daySchedule.date)}
                    </h1>
                  </div>
                </div>

                {loading && (
                  <span className="inline-flex items-center gap-1 text-xs text-[#64748B]">
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Обновление…
                  </span>
                )}
              </div>

              {daySchedule.is_weekend ? (
                <div className="px-6 py-10 text-center">
                  <CalendarDays className="mx-auto h-8 w-8 text-[#64748B]" />
                  <h2 className="mt-3 text-base font-semibold text-[#0F172A]">
                    Выходной день
                  </h2>
                  <p className="mt-1 text-sm text-[#64748B]">
                    В {DAY_NAMES_FULL[daySchedule.day_of_week].toLowerCase()} в
                    младшем корпусе уроков нет.
                  </p>
                  <div className="mt-4 flex flex-wrap justify-center gap-2">
                    <button
                      type="button"
                      onClick={handleJumpToMonday}
                      className="inline-flex items-center gap-1.5 rounded-md bg-[#2563EB] px-3.5 py-2 text-sm font-medium text-white hover:bg-[#1D4ED8]"
                    >
                      <span>Открыть учебную неделю</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  {/* Заметная синяя плашка при отмене 1-го урока */}
                  {daySchedule.late_start_lesson !== null && (
                    <div
                      data-testid="late-start-banner"
                      className="flex items-center gap-2 border-b border-[#BFDBFE] bg-[#2563EB] px-4 py-2.5 text-sm font-medium text-white"
                    >
                      <Info className="h-4 w-4 shrink-0" />
                      <span>
                        {formatLateStartLabel(daySchedule.late_start_lesson)}
                      </span>
                    </div>
                  )}

                  {/* Обычный сдвиг начала (например, во вторник у 6Б базово со 2-го) */}
                  {daySchedule.late_start_lesson === null &&
                    daySchedule.base_first_lesson !== null &&
                    daySchedule.base_first_lesson > 1 && (
                      <div className="border-b border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2 text-xs text-[#64748B]">
                        По основному расписанию начало занятий с{" "}
                        {getRuOrdinalGenitive(daySchedule.base_first_lesson)}{" "}
                        урока
                      </div>
                    )}

                  <div>
                    {renderVisibleLessons(daySchedule).length === 0 ? (
                      <div className="px-4 py-8 text-center text-sm text-[#64748B]">
                        На этот день уроки отменены или не заданы.
                      </div>
                    ) : (
                      renderVisibleLessons(daySchedule).map((lesson) => (
                        <LessonRow
                          key={lesson.lesson_number}
                          lesson={lesson}
                          isCurrent={
                            daySchedule.date === toIsoDateLocal(new Date()) &&
                            currentLessonNumber === lesson.lesson_number &&
                            lesson.status !== "cancelled" &&
                            lesson.status !== "gap"
                          }
                        />
                      ))
                    )}
                  </div>

                  {/* Пометка раннего окончания дня */}
                  {daySchedule.early_finish_after !== null && (
                    <div
                      data-testid="early-finish-banner"
                      className="flex items-center justify-between border-t border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2.5 text-sm font-medium text-[#0F172A]"
                    >
                      <span>
                        После{" "}
                        {getRuOrdinalGenitive(daySchedule.early_finish_after)}{" "}
                        урока домой
                      </span>
                      <span className="text-xs text-[#64748B]">
                        Сокращённый день
                      </span>
                    </div>
                  )}
                </>
              )}
            </div>
          </section>

          {/* Правая колонка: Расписание звонков */}
          <aside className="space-y-4">
            <div className="rounded-lg border border-[#E2E8F0] bg-white">
              <div className="flex items-center gap-2 border-b border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3">
                <Clock className="h-4 w-4 text-[#2563EB]" />
                <h2 className="text-sm font-semibold text-[#0F172A]">
                  Расписание звонков
                </h2>
              </div>
              <div className="divide-y divide-[#E2E8F0]">
                {bellSchedule.map((bell) => {
                  const isNow =
                    currentLessonNumber === bell.lesson_number &&
                    daySchedule.date === toIsoDateLocal(new Date());
                  return (
                    <div
                      key={bell.lesson_number}
                      className={[
                        "flex items-center justify-between px-4 py-2.5 text-sm",
                        isNow ? "bg-[#EFF6FF]" : "bg-white",
                      ].join(" ")}
                    >
                      <span className="font-medium text-[#0F172A]">
                        {bell.lesson_number}-й урок
                      </span>
                      <span
                        className={[
                          "font-mono text-xs tabular-nums",
                          isNow
                            ? "font-semibold text-[#2563EB]"
                            : "text-[#475569]",
                        ].join(" ")}
                      >
                        {bell.start_time} – {bell.end_time}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-4 text-xs leading-relaxed text-[#475569]">
              <div className="font-semibold text-[#0F172A]">
                Подсказка для учеников и родителей
              </div>
              <p className="mt-1">
                Нажмите «Скачать PNG», чтобы сохранить карточку расписания
                класса на всю неделю с актуальными заменами для отправки в
                классный чат.
              </p>
            </div>
          </aside>
        </div>
      ) : (
        /* Режим «Вся неделя» */
        <section className="mt-6">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-5">
            {weekSchedules.map((day) => {
              const visible = renderVisibleLessons(day);
              const isTodayCard = day.date === toIsoDateLocal(new Date());
              return (
                <div
                  key={day.date}
                  data-testid={`week-day-${day.day_of_week}`}
                  className={[
                    "flex flex-col overflow-hidden rounded-lg border bg-white",
                    isTodayCard
                      ? "border-[#2563EB]"
                      : "border-[#E2E8F0]",
                  ].join(" ")}
                >
                  <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2.5">
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-semibold text-[#0F172A]">
                        {DAY_NAMES_FULL[day.day_of_week]}
                      </span>
                      {isTodayCard && (
                        <span className="rounded bg-[#2563EB] px-1.5 py-0.5 text-[10px] font-medium text-white">
                          Сегодня
                        </span>
                      )}
                    </div>
                    <span className="font-mono text-xs text-[#64748B] tabular-nums">
                      {formatRuDateShort(day.date)}
                    </span>
                  </div>

                  {day.late_start_lesson !== null && (
                    <div className="border-b border-[#BFDBFE] bg-[#2563EB] px-3 py-1.5 text-xs font-medium text-white">
                      {formatLateStartLabel(day.late_start_lesson)}
                    </div>
                  )}

                  <div className="flex-1">
                    {visible.length === 0 ? (
                      <div className="px-3 py-6 text-center text-xs text-[#64748B]">
                        Уроков нет
                      </div>
                    ) : (
                      visible.map((lesson) => (
                        <LessonRow
                          key={lesson.lesson_number}
                          lesson={lesson}
                          compact
                          isCurrent={
                            isTodayCard &&
                            currentLessonNumber === lesson.lesson_number &&
                            lesson.status !== "cancelled" &&
                            lesson.status !== "gap"
                          }
                        />
                      ))
                    )}
                  </div>

                  {day.early_finish_after !== null && (
                    <div className="border-t border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs font-medium text-[#0F172A]">
                      После {getRuOrdinalGenitive(day.early_finish_after)}{" "}
                      урока домой
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Скрытый контейнер высокого разрешения для экспорта PNG */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -left-[9999px] top-0 opacity-100"
      >
        <ScheduleExportCard
          ref={exportRef}
          classNameValue={selectedClass}
          weekDays={weekSchedules}
          bellSchedule={bellSchedule}
        />
      </div>
    </main>
  );
}
