import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getNextSchoolDate, toIsoDateLocal } from "@/lib/date-utils";
import { buildClassDaySchedule } from "@/lib/recalculate";
import {
  getAbsencesForDate,
  getAccessRequestsAdmin,
  getAllowedEmailsAdmin,
  getBellSchedule,
  getScheduleBase,
  getScheduleChangesForDates,
  getTeachersAll,
} from "@/lib/repository";
import { CLASS_NAMES } from "@/types/database";

export async function GET(request: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Требуется авторизация" }, { status: 401 });
    }
    if (user.role !== "admin") {
      return NextResponse.json(
        { error: "Доступ только для администратора (завуча)" },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const defaultDate = getNextSchoolDate(toIsoDateLocal(new Date()));
    const date = searchParams.get("date") || defaultDate;

    const [
      bellSchedule,
      teachers,
      allowedEmails,
      accessRequests,
      scheduleBase,
      changes,
      absences,
    ] = await Promise.all([
      getBellSchedule(),
      getTeachersAll(),
      getAllowedEmailsAdmin(),
      getAccessRequestsAdmin(),
      getScheduleBase(),
      getScheduleChangesForDates([date]),
      getAbsencesForDate(date),
    ]);

    const daySchedules = CLASS_NAMES.map((cls) =>
      buildClassDaySchedule({
        className: cls,
        date,
        scheduleBase,
        changes,
        teachers,
        bellSchedule,
      })
    );

    return NextResponse.json({
      date,
      bellSchedule,
      teachers,
      allowedEmails,
      accessRequests,
      scheduleBase,
      changes,
      absences,
      daySchedules,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Ошибка загрузки панели завуча";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
