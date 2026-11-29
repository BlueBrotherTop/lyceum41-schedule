import Link from "next/link";
import { redirect } from "next/navigation";
import { AdminDashboardClient } from "@/components/AdminDashboardClient";
import { TopNav } from "@/components/TopNav";
import { getSessionUser } from "@/lib/auth";
import { getNextSchoolDate, toIsoDateLocal } from "@/lib/date-utils";
import { isSupabaseConfigured } from "@/lib/env";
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

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login");
  }

  const storageMode = isSupabaseConfigured() ? "supabase" : "local";

  if (user.role !== "admin") {
    return (
      <div className="min-h-screen bg-white">
        <TopNav user={user} storageMode={storageMode} />
        <main className="mx-auto max-w-lg px-4 py-16 text-center">
          <h1 className="text-lg font-semibold text-[#0F172A]">
            Доступ ограничен
          </h1>
          <p className="mt-2 text-sm text-[#64748B]">
            Панель завуча доступна только пользователям с ролью администратора.
          </p>
          <Link
            href="/teacher"
            className="mt-5 inline-block rounded-md bg-[#2563EB] px-4 py-2 text-sm font-medium text-white"
          >
            Перейти в кабинет учителя
          </Link>
        </main>
      </div>
    );
  }

  const defaultDate = getNextSchoolDate(toIsoDateLocal(new Date()));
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
    getScheduleChangesForDates([defaultDate]),
    getAbsencesForDate(defaultDate),
  ]);

  const daySchedules = CLASS_NAMES.map((cls) =>
    buildClassDaySchedule({
      className: cls,
      date: defaultDate,
      scheduleBase,
      changes,
      teachers,
      bellSchedule,
    })
  );

  return (
    <div className="min-h-screen bg-white">
      <TopNav user={user} storageMode={storageMode} />
      <AdminDashboardClient
        initialDate={defaultDate}
        initialBellSchedule={bellSchedule}
        initialTeachers={teachers}
        initialAllowedEmails={allowedEmails}
        initialAccessRequests={accessRequests}
        initialScheduleBase={scheduleBase}
        initialChanges={changes}
        initialAbsences={absences}
        initialDaySchedules={daySchedules}
      />
    </div>
  );
}
