import React from "react";
import {
  DAY_NAMES_FULL,
  formatLateStartLabel,
  formatRuDateShort,
  getRuOrdinalGenitive,
} from "@/lib/date-utils";
import type {
  BellScheduleRow,
  ClassDaySchedule,
  ClassName,
} from "@/types/database";

interface ScheduleExportCardProps {
  classNameValue: ClassName;
  weekDays: ClassDaySchedule[];
  bellSchedule: BellScheduleRow[];
}

export const ScheduleExportCard = React.forwardRef<
  HTMLDivElement,
  ScheduleExportCardProps
>(function ScheduleExportCard({ classNameValue, weekDays, bellSchedule }, ref) {
  const firstDate = weekDays[0]?.date;
  const lastDate = weekDays[weekDays.length - 1]?.date;
  const periodLabel =
    firstDate && lastDate
      ? `${formatRuDateShort(firstDate)} – ${formatRuDateShort(lastDate)}`
      : "";

  return (
    <div
      ref={ref}
      style={{ width: "1180px", backgroundColor: "#FFFFFF", color: "#0F172A" }}
      className="border border-[#E2E8F0] p-7 font-sans"
    >
      {/* Шапка карточки */}
      <div className="flex items-end justify-between border-b border-[#E2E8F0] pb-4">
        <div>
          <div className="text-xs font-medium text-[#64748B]">
            МБОУ «Лицей №41» · Младший корпус
          </div>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight text-[#0F172A]">
            Расписание уроков — {classNameValue} класс
          </h2>
        </div>
        <div className="text-right">
          <div className="inline-block rounded-md border border-[#BFDBFE] bg-[#EFF6FF] px-3 py-1 font-mono text-sm font-semibold text-[#2563EB] tabular-nums">
            Неделя: {periodLabel}
          </div>
        </div>
      </div>

      {/* Полоса звонков */}
      <div className="mt-4 flex flex-wrap items-center gap-2 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2">
        <span className="mr-1 text-xs font-semibold text-[#0F172A]">
          Звонки:
        </span>
        {bellSchedule.map((b) => (
          <span
            key={b.lesson_number}
            className="inline-flex items-center gap-1 rounded border border-[#E2E8F0] bg-white px-2 py-0.5 font-mono text-[11px] text-[#475569] tabular-nums"
          >
            <strong className="text-[#0F172A]">{b.lesson_number}:</strong>
            {b.start_time}–{b.end_time}
          </span>
        ))}
      </div>

      {/* Сетка Пн-Пт */}
      <div className="mt-4 grid grid-cols-5 gap-3">
        {weekDays.map((day) => {
          const visibleLessons = day.lessons.filter((l) => {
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

          return (
            <div
              key={day.date}
              className="flex flex-col rounded-md border border-[#E2E8F0] bg-white"
            >
              <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2">
                <span className="text-xs font-semibold text-[#0F172A]">
                  {DAY_NAMES_FULL[day.day_of_week]}
                </span>
                <span className="font-mono text-[11px] text-[#64748B] tabular-nums">
                  {formatRuDateShort(day.date)}
                </span>
              </div>

              {day.late_start_lesson !== null && (
                <div className="border-b border-[#BFDBFE] bg-[#EFF6FF] px-2.5 py-1.5 text-[11px] font-semibold text-[#2563EB]">
                  {formatLateStartLabel(day.late_start_lesson)}
                </div>
              )}

              <div className="flex-1 divide-y divide-[#E2E8F0]">
                {visibleLessons.length === 0 ? (
                  <div className="px-3 py-6 text-center text-xs text-[#64748B]">
                    Уроков нет
                  </div>
                ) : (
                  visibleLessons.map((l) => (
                    <div key={l.lesson_number} className="px-2.5 py-2">
                      <div className="flex items-start justify-between gap-1.5">
                        <div className="flex items-start gap-1.5 min-w-0">
                          <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border border-[#E2E8F0] bg-[#F8FAFC] font-mono text-[10px] font-semibold text-[#0F172A] tabular-nums">
                            {l.lesson_number}
                          </span>
                          <div className="min-w-0">
                            <div className="text-[12px] font-medium leading-tight text-[#0F172A]">
                              {l.status === "gap"
                                ? "Окно / Самоподготовка"
                                : l.subject || "Урок снят"}
                            </div>
                            {l.status === "moved" && l.moved_from_lesson && (
                              <div className="mt-1 inline-block rounded border border-[#BFDBFE] bg-[#EFF6FF] px-1.5 py-0.5 text-[10px] font-medium text-[#2563EB]">
                                Перенос с {getRuOrdinalGenitive(l.moved_from_lesson)}
                              </div>
                            )}
                            {l.status === "replaced" && (
                              <div className="mt-1 inline-block rounded border border-[#BFDBFE] bg-[#EFF6FF] px-1.5 py-0.5 text-[10px] font-medium text-[#2563EB]">
                                Замена
                              </div>
                            )}
                            {l.status === "manual" && (
                              <div className="mt-1 inline-block rounded border border-[#BFDBFE] bg-[#EFF6FF] px-1.5 py-0.5 text-[10px] font-medium text-[#2563EB]">
                                Изменение
                              </div>
                            )}
                            {l.status === "gap" && (
                              <div className="mt-1 inline-block rounded border border-[#FDE68A] bg-[#FFFBEB] px-1.5 py-0.5 text-[10px] font-medium text-[#B45309]">
                                Окно
                              </div>
                            )}
                          </div>
                        </div>

                        {l.status !== "cancelled" &&
                          l.status !== "gap" &&
                          (l.room || l.subject === "Физкультура") && (
                            <span className="shrink-0 font-mono text-[10px] text-[#64748B] tabular-nums">
                              {l.room ? `к.${l.room}` : "зал"}
                            </span>
                          )}
                      </div>
                    </div>
                  ))
                )}
              </div>

              {day.early_finish_after !== null && (
                <div className="border-t border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1.5 text-[11px] font-medium text-[#475569]">
                  После {getRuOrdinalGenitive(day.early_finish_after)} урока домой
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
});
