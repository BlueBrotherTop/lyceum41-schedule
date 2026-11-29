import { redirect } from "next/navigation";
import type { TeacherLessonItem } from "@/app/api/teacher/schedule/route";
import { TeacherDashboardClient } from "@/components/TeacherDashboardClient";
import { TopNav } from "@/components/TopNav";
import { getSessionUser } from "@/lib/auth";
import { getIsoDayOfWeek, toIsoDateLocal } from "@/lib/date-utils";
import { isSupabaseConfigured } from "@/lib/env";
import { buildClassDaySchedule } from "@/lib/recalculate";
import {
  getAbsencesForTeachers,
  getBellSchedule,
  getScheduleBase,
  getScheduleChangesForDates,
  getTeachersAll,
} from "@/lib/repository";
import { CLASS_NAMES } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function TeacherPage() {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login");
  }

  const todayIso = toIsoDateLocal(new Date());
  const storageMode = isSupabaseConfigured() ? "supabase" : "local";

  const [bellSchedule, teachers, scheduleBase, changes, absences] =
    await Promise.all([
      getBellSchedule(),
      getTeachersAll(),
      getScheduleBase(),
      getScheduleChangesForDates([todayIso]),
      getAbsencesForTeachers(user.teacher_ids),
    ]);

  const idSet = new Set(user.teacher_ids);
  const dow = getIsoDayOfWeek(todayIso);
  const todayLessons: TeacherLessonItem[] = [];

  if (dow >= 1 && dow <= 5 && idSet.size > 0) {
    for (const cls of CLASS_NAMES) {
      const day = buildClassDaySchedule({
        className: cls,
        date: todayIso,
        scheduleBase,
        changes,
        teachers,
        bellSchedule,
      });
      for (const lesson of day.lessons) {
        if (lesson.status === "gap") continue;
        if (lesson.status === "cancelled") {
          const baseMatch = scheduleBase.find(
            (b) =>
              b.class_name === cls &&
              b.day_of_week === dow &&
              b.lesson_number === lesson.lesson_number &&
              idSet.has(b.teacher_id)
          );
          if (baseMatch) {
            todayLessons.push({
              lesson_number: lesson.lesson_number,
              start_time: lesson.start_time,
              end_time: lesson.end_time,
              class_name: cls,
              subject: baseMatch.subject,
              room: baseMatch.room,
              status: "cancelled",
              moved_from_lesson: null,
              note: lesson.note,
            });
          }
        } else if (
          lesson.teacher_id &&
          idSet.has(lesson.teacher_id) &&
          lesson.subject
        ) {
          todayLessons.push({
            lesson_number: lesson.lesson_number,
            start_time: lesson.start_time,
            end_time: lesson.end_time,
            class_name: cls,
            subject: lesson.subject,
            room: lesson.room,
            status: lesson.status,
            moved_from_lesson: lesson.moved_from_lesson,
            note: lesson.note,
          });
        }
      }
    }
  }

  todayLessons.sort((a, b) => a.lesson_number - b.lesson_number);

  return (
    <div className="min-h-screen bg-white">
      <TopNav user={user} storageMode={storageMode} />
      <TeacherDashboardClient
        initialUser={user}
        initialTodayIso={todayIso}
        initialTodayLessons={todayLessons}
        initialAbsences={absences}
        bellSchedule={bellSchedule}
        linkedTeachers={teachers.filter((t) => idSet.has(t.id))}
        allTeachers={user.role === "admin" ? teachers : []}
        scheduleBase={scheduleBase}
      />
    </div>
  );
}
