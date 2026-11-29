import { NextRequest, NextResponse } from "next/server";
import {
  getSchoolWeekDates,
  toIsoDateLocal,
} from "@/lib/date-utils";
import { isSupabaseConfigured } from "@/lib/env";
import { buildClassDaySchedule } from "@/lib/recalculate";
import {
  getBellSchedule,
  getScheduleBase,
  getScheduleChangesForDates,
  getTeachersPublic,
} from "@/lib/repository";
import { CLASS_NAMES, type ClassName, type TeacherRow } from "@/types/database";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const classParam = searchParams.get("className") || "5А";
    const mode = searchParams.get("mode") === "week" ? "week" : "day";
    const dateParam = searchParams.get("date") || toIsoDateLocal(new Date());

    const [bellSchedule, teachersPublic, scheduleBase] = await Promise.all([
      getBellSchedule(),
      getTeachersPublic(),
      getScheduleBase(),
    ]);

    const teachersAsRows: TeacherRow[] = teachersPublic.map((t) => ({
      ...t,
      email: null,
    }));

    const weekDates = getSchoolWeekDates(dateParam);
    const targetDates = mode === "week" ? weekDates : [dateParam];
    const changes = await getScheduleChangesForDates(targetDates);

    if (classParam === "ALL") {
      const days = CLASS_NAMES.map((cls) =>
        buildClassDaySchedule({
          className: cls,
          date: dateParam,
          scheduleBase,
          changes,
          teachers: teachersAsRows,
          bellSchedule,
        })
      );
      return NextResponse.json({
        mode,
        date: dateParam,
        weekDates,
        bellSchedule,
        teachers: teachersPublic,
        days,
        storageMode: isSupabaseConfigured() ? "supabase" : "local",
      });
    }

    const className = (CLASS_NAMES.includes(classParam as ClassName)
      ? classParam
      : "5А") as ClassName;

    const days = targetDates.map((d) =>
      buildClassDaySchedule({
        className,
        date: d,
        scheduleBase,
        changes,
        teachers: teachersAsRows,
        bellSchedule,
      })
    );

    return NextResponse.json({
      mode,
      className,
      date: dateParam,
      weekDates,
      bellSchedule,
      teachers: teachersPublic,
      days,
      storageMode: isSupabaseConfigured() ? "supabase" : "local",
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Ошибка загрузки расписания";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
