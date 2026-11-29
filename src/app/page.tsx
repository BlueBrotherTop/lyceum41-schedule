import { PublicScheduleClient } from "@/components/PublicScheduleClient";
import { TopNav } from "@/components/TopNav";
import { getSessionUser } from "@/lib/auth";
import { getSchoolWeekDates, toIsoDateLocal } from "@/lib/date-utils";
import { isSupabaseConfigured } from "@/lib/env";
import { buildClassDaySchedule } from "@/lib/recalculate";
import {
  getBellSchedule,
  getScheduleBase,
  getScheduleChangesForDates,
  getTeachersPublic,
} from "@/lib/repository";
import type { TeacherRow } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const todayIso = toIsoDateLocal(new Date());
  const weekDates = getSchoolWeekDates(todayIso);
  const allDates = Array.from(new Set([todayIso, ...weekDates]));

  const [user, bellSchedule, teachersPublic, scheduleBase, changes] =
    await Promise.all([
      getSessionUser(),
      getBellSchedule(),
      getTeachersPublic(),
      getScheduleBase(),
      getScheduleChangesForDates(allDates),
    ]);

  const teachersRows: TeacherRow[] = teachersPublic.map((t) => ({
    ...t,
    email: null,
  }));

  const initialClass = "5А" as const;
  const initialTodaySchedule = buildClassDaySchedule({
    className: initialClass,
    date: todayIso,
    scheduleBase,
    changes,
    teachers: teachersRows,
    bellSchedule,
  });

  const initialWeekSchedules = weekDates.map((d) =>
    buildClassDaySchedule({
      className: initialClass,
      date: d,
      scheduleBase,
      changes,
      teachers: teachersRows,
      bellSchedule,
    })
  );

  const storageMode = isSupabaseConfigured() ? "supabase" : "local";

  return (
    <div className="min-h-screen bg-white">
      <TopNav user={user} storageMode={storageMode} />
      <PublicScheduleClient
        initialClassName={initialClass}
        initialTodayIso={todayIso}
        initialTodaySchedule={initialTodaySchedule}
        initialWeekSchedules={initialWeekSchedules}
        bellSchedule={bellSchedule}
      />
    </div>
  );
}
