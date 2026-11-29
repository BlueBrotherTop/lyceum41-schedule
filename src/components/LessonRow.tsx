import { getRuOrdinalGenitive } from "@/lib/date-utils";
import type { EffectiveLesson } from "@/types/database";

interface LessonRowProps {
  lesson: EffectiveLesson;
  isCurrent?: boolean;
  compact?: boolean;
}

export function LessonRow({
  lesson,
  isCurrent = false,
  compact = false,
}: LessonRowProps) {
  const isGap = lesson.status === "gap";
  const isCancelled = lesson.status === "cancelled";
  const roomLabel = lesson.room
    ? `каб. ${lesson.room}`
    : lesson.subject === "Физкультура"
      ? "Спортзал"
      : null;

  return (
    <div
      className={[
        "flex items-start justify-between border-b border-[#E2E8F0] last:border-b-0",
        compact ? "gap-2 px-2.5 py-2" : "gap-3 px-4 py-3",
        isCurrent ? "bg-[#EFF6FF]/60" : isGap ? "bg-[#FFFBEB]/60" : "bg-white",
      ].join(" ")}
    >
      <div className={["flex items-start min-w-0", compact ? "gap-2" : "gap-3"].join(" ")}>
        <div className="flex flex-col items-center shrink-0 pt-0.5">
          <span
            className={[
              "flex h-6 w-6 items-center justify-center rounded font-mono text-xs font-semibold tabular-nums",
              isCurrent
                ? "bg-[#2563EB] text-white"
                : "border border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A]",
            ].join(" ")}
          >
            {lesson.lesson_number}
          </span>
          {lesson.start_time && (
            <span className="mt-1 font-mono text-[10px] leading-none text-[#64748B] tabular-nums">
              {lesson.start_time}
            </span>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            {isGap ? (
              <span className="text-sm font-medium text-[#B45309]">
                Окно / Самоподготовка
              </span>
            ) : isCancelled ? (
              <span className="text-sm text-[#64748B] line-through">
                {lesson.original_subject || "Урок снят"}
              </span>
            ) : (
              <span
                className={[
                  "text-sm font-medium text-[#0F172A]",
                  compact ? "leading-snug" : "",
                ].join(" ")}
              >
                {lesson.subject}
              </span>
            )}

            {isCurrent && (
              <span className="inline-flex items-center rounded bg-[#2563EB] px-1.5 py-0.5 text-[10px] font-medium text-white">
                Сейчас
              </span>
            )}

            {lesson.status === "moved" && lesson.moved_from_lesson && (
              <span className="inline-flex items-center rounded border border-[#BFDBFE] bg-[#EFF6FF] px-1.5 py-0.5 text-[11px] font-medium text-[#2563EB]">
                Перенос с {getRuOrdinalGenitive(lesson.moved_from_lesson)} урока
              </span>
            )}

            {lesson.status === "replaced" && (
              <span className="inline-flex items-center rounded border border-[#BFDBFE] bg-[#EFF6FF] px-1.5 py-0.5 text-[11px] font-medium text-[#2563EB]">
                Замена
              </span>
            )}

            {lesson.status === "manual" && (
              <span className="inline-flex items-center rounded border border-[#BFDBFE] bg-[#EFF6FF] px-1.5 py-0.5 text-[11px] font-medium text-[#2563EB]">
                Правка завуча
              </span>
            )}

            {isCancelled && (
              <span className="inline-flex items-center rounded border border-[#E2E8F0] bg-[#F8FAFC] px-1.5 py-0.5 text-[11px] font-medium text-[#64748B]">
                Урок снят
              </span>
            )}
          </div>

          {!compact && (lesson.status === "moved" || lesson.status === "replaced" || isGap) && lesson.original_subject && (
            <div className="mt-0.5 text-xs text-[#64748B]">
              Вместо: {lesson.original_subject}
            </div>
          )}

          {!compact && lesson.start_time && lesson.end_time && (
            <div className="mt-0.5 font-mono text-[11px] text-[#64748B] tabular-nums">
              {lesson.start_time} – {lesson.end_time}
            </div>
          )}
        </div>
      </div>

      <div className="shrink-0 text-right">
        {!isCancelled && !isGap && roomLabel && (
          <span
            className={[
              "inline-block rounded border border-[#E2E8F0] bg-[#F8FAFC] font-mono font-medium text-[#0F172A] tabular-nums",
              compact ? "px-1.5 py-0.5 text-[11px]" : "px-2 py-0.5 text-xs",
            ].join(" ")}
          >
            {roomLabel}
          </span>
        )}
      </div>
    </div>
  );
}
