import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getIsoDayOfWeek, toIsoDateLocal } from "@/lib/date-utils";
import { buildClassDaySchedule } from "@/lib/recalculate";
import {
  getAbsencesForTeachers,
  getBellSchedule,
  getScheduleBase,
  getScheduleChangesForDates,
  getTeachersAll,
} from "@/lib/repository";
import { CLASS_NAMES, type ClassName } from "@/types/database";

export interface TeacherLessonItem {
  lesson_number: number;
  start_time: string;
  end_time: string;
  class_name: ClassName;
  subject: string;
  room: string | null;
  status: "normal" | "moved" | "replaced" | "manual" | "cancelled";
  moved_from_lesson: number | null;
  note: string | null;
}

export async function GET(request: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Требуется авторизация" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const date = searchParams.get("date") || toIsoDateLocal(new Date());
    const overrideTeacherId = searchParams.get("teacherId");

    let targetTeacherIds = user.teacher_ids;
    if (overrideTeacherId && user.role === "admin") {
      targetTeacherIds = [overrideTeacherId];
    }

    const [bellSchedule, teachers, scheduleBase, changes, absences] =
      await Promise.all([
        getBellSchedule(),
        getTeachersAll(),
        getScheduleBase(),
        getScheduleChangesForDates([date]),
        getAbsencesForTeachers(targetTeacherIds),
      ]);

    const idSet = new Set(targetTeacherIds);
    const dayOfWeek = getIsoDayOfWeek(date);
    const myLessons: TeacherLessonItem[] = [];

    if (dayOfWeek >= 1 && dayOfWeek <= 5 && idSet.size > 0) {
      for (const cls of CLASS_NAMES) {
        const day = buildClassDaySchedule({
          className: cls,
          date,
          scheduleBase,
          changes,
          teachers,
          bellSchedule,
        });

        for (const lesson of day.lessons) {
          if (lesson.status === "gap") continue;

          if (lesson.status === "cancelled") {
            // Показываем учителю отменённый урок только если это был его базовый урок
            const baseMatch = scheduleBase.find(
              (b) =>
                b.class_name === cls &&
                b.day_of_week === dayOfWeek &&
                b.lesson_number === lesson.lesson_number &&
                idSet.has(b.teacher_id)
            );
            if (baseMatch) {
              myLessons.push({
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
            continue;
          }

          if (lesson.teacher_id && idSet.has(lesson.teacher_id) && lesson.subject) {
            myLessons.push({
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

    myLessons.sort((a, b) => a.lesson_number - b.lesson_number);

    return NextResponse.json({
      user,
      date,
      dayOfWeek,
      bellSchedule,
      myLessons,
      absences,
      linkedTeachers: teachers.filter((t) => idSet.has(t.id)),
      allTeachers: user.role === "admin" ? teachers : undefined,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Ошибка загрузки кабинета";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
