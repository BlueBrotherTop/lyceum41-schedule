import {
  hasServiceRoleKey,
  isSupabaseConfigured,
} from "@/lib/env";
import { newUuid, readLocalDb, writeLocalDb } from "@/lib/local-db";
import { recalculateDaySchedule } from "@/lib/recalculate";
import {
  createAdminSupabaseClient,
  createServerSupabaseClient,
} from "@/lib/supabase/server";
import type {
  AbsenceRow,
  AccessRequestRow,
  AllowedEmailRow,
  BellScheduleRow,
  ClassName,
  PublicTeacher,
  ScheduleBaseRow,
  ScheduleChangeRow,
  TeacherRow,
} from "@/types/database";

async function getWriteSupabaseClient() {
  if (hasServiceRoleKey()) {
    return createAdminSupabaseClient();
  }
  return createServerSupabaseClient();
}

export async function getBellSchedule(): Promise<BellScheduleRow[]> {
  if (!isSupabaseConfigured()) {
    return [...readLocalDb().bell_schedule].sort(
      (a, b) => a.lesson_number - b.lesson_number
    );
  }
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("bell_schedule")
    .select("lesson_number, start_time, end_time")
    .order("lesson_number", { ascending: true });
  if (error) throw new Error(error.message);
  return (data ?? []) as BellScheduleRow[];
}

export async function getTeachersPublic(): Promise<PublicTeacher[]> {
  if (!isSupabaseConfigured()) {
    return readLocalDb().teachers.map((t) => ({
      id: t.id,
      slug: t.slug,
      full_name: t.full_name,
      subject: t.subject,
      room: t.room,
      is_light_subject: t.is_light_subject,
    }));
  }
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("teachers")
    .select("id, slug, full_name, subject, room, is_light_subject")
    .order("subject", { ascending: true });
  if (error) throw new Error(error.message);
  return (data ?? []) as PublicTeacher[];
}

export async function getTeachersAll(): Promise<TeacherRow[]> {
  if (!isSupabaseConfigured()) {
    return readLocalDb().teachers;
  }
  const supabase = await getWriteSupabaseClient();
  const { data, error } = await supabase
    .from("teachers")
    .select("id, slug, full_name, subject, room, email, is_light_subject, created_at")
    .order("subject", { ascending: true });
  if (error) throw new Error(error.message);
  return (data ?? []) as TeacherRow[];
}

export async function getScheduleBase(): Promise<ScheduleBaseRow[]> {
  if (!isSupabaseConfigured()) {
    return readLocalDb().schedule_base;
  }
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("schedule_base")
    .select("id, class_name, day_of_week, lesson_number, subject, room, teacher_id");
  if (error) throw new Error(error.message);
  return (data ?? []) as ScheduleBaseRow[];
}

export async function getScheduleChangesForDates(
  dates: string[]
): Promise<ScheduleChangeRow[]> {
  if (dates.length === 0) return [];
  if (!isSupabaseConfigured()) {
    const dateSet = new Set(dates);
    return readLocalDb().schedule_changes.filter((c) => dateSet.has(c.date));
  }
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("schedule_changes")
    .select(
      "id, date, class_name, lesson_number, change_type, new_subject, new_room, new_teacher_id, moved_from_lesson, original_subject, original_teacher_id, is_manual_override, note, updated_at"
    )
    .in("date", dates);
  if (error) throw new Error(error.message);
  return (data ?? []) as ScheduleChangeRow[];
}

export async function getAbsencesForDate(date: string): Promise<AbsenceRow[]> {
  if (!isSupabaseConfigured()) {
    return readLocalDb().absences.filter((a) => a.date === date);
  }
  const supabase = await getWriteSupabaseClient();
  const { data, error } = await supabase
    .from("absences")
    .select("id, teacher_id, date, lesson_numbers, is_full_day, reason, created_by, created_at")
    .eq("date", date);
  if (error) throw new Error(error.message);
  return (data ?? []) as AbsenceRow[];
}

export async function getAbsencesForTeachers(
  teacherIds: string[]
): Promise<AbsenceRow[]> {
  if (teacherIds.length === 0) return [];
  if (!isSupabaseConfigured()) {
    const idSet = new Set(teacherIds);
    return readLocalDb()
      .absences.filter((a) => idSet.has(a.teacher_id))
      .sort((a, b) => b.date.localeCompare(a.date));
  }
  const supabase = await getWriteSupabaseClient();
  const { data, error } = await supabase
    .from("absences")
    .select("id, teacher_id, date, lesson_numbers, is_full_day, reason, created_by, created_at")
    .in("teacher_id", teacherIds)
    .order("date", { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []) as AbsenceRow[];
}

export async function isEmailWhitelisted(email: string): Promise<boolean> {
  const clean = email.trim().toLowerCase();
  if (!clean) return false;
  if (!isSupabaseConfigured()) {
    return readLocalDb().allowed_emails.some(
      (a) => a.email.trim().toLowerCase() === clean
    );
  }
  if (hasServiceRoleKey()) {
    const admin = createAdminSupabaseClient();
    const { data, error } = await admin
      .from("allowed_emails")
      .select("email")
      .ilike("email", clean)
      .maybeSingle();
    if (error) throw new Error(error.message);
    return Boolean(data);
  }
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase.rpc("is_email_whitelisted", {
    p_email: clean,
  });
  if (error) throw new Error(error.message);
  return Boolean(data);
}

export async function getAllowedEmailEntry(
  email: string
): Promise<AllowedEmailRow | null> {
  const clean = email.trim().toLowerCase();
  if (!clean) return null;
  if (!isSupabaseConfigured()) {
    return (
      readLocalDb().allowed_emails.find(
        (a) => a.email.trim().toLowerCase() === clean
      ) ?? null
    );
  }
  const supabase = await getWriteSupabaseClient();
  const { data, error } = await supabase
    .from("allowed_emails")
    .select("email, role, teacher_id, full_name, created_at")
    .ilike("email", clean)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return (data as AllowedEmailRow | null) ?? null;
}

export async function getAllowedEmailsAdmin(): Promise<AllowedEmailRow[]> {
  if (!isSupabaseConfigured()) {
    return [...readLocalDb().allowed_emails].sort((a, b) =>
      a.email.localeCompare(b.email)
    );
  }
  const supabase = await getWriteSupabaseClient();
  const { data, error } = await supabase
    .from("allowed_emails")
    .select("email, role, teacher_id, full_name, created_at")
    .order("email", { ascending: true });
  if (error) throw new Error(error.message);
  return (data ?? []) as AllowedEmailRow[];
}

export async function upsertAllowedEmail(
  entry: AllowedEmailRow
): Promise<AllowedEmailRow> {
  const normalized: AllowedEmailRow = {
    email: entry.email.trim().toLowerCase(),
    role: entry.role,
    teacher_id: entry.teacher_id || null,
    full_name: entry.full_name?.trim() || null,
  };
  if (!isSupabaseConfigured()) {
    const db = readLocalDb();
    const idx = db.allowed_emails.findIndex(
      (a) => a.email.trim().toLowerCase() === normalized.email
    );
    if (idx >= 0) {
      db.allowed_emails[idx] = { ...db.allowed_emails[idx], ...normalized };
    } else {
      db.allowed_emails.push(normalized);
    }
    if (normalized.teacher_id) {
      const t = db.teachers.find((x) => x.id === normalized.teacher_id);
      if (t) {
        t.email = normalized.email;
        if (normalized.full_name) t.full_name = normalized.full_name;
      }
    }
    writeLocalDb(db);
    return normalized;
  }

  const supabase = await getWriteSupabaseClient();
  const { data, error } = await supabase
    .from("allowed_emails")
    .upsert(normalized, { onConflict: "email" })
    .select("email, role, teacher_id, full_name, created_at")
    .single();
  if (error) throw new Error(error.message);

  if (normalized.teacher_id) {
    await supabase
      .from("teachers")
      .update({
        email: normalized.email,
        ...(normalized.full_name ? { full_name: normalized.full_name } : {}),
      })
      .eq("id", normalized.teacher_id);
  }

  return data as AllowedEmailRow;
}

export async function deleteAllowedEmail(email: string): Promise<void> {
  const clean = email.trim().toLowerCase();
  if (!isSupabaseConfigured()) {
    const db = readLocalDb();
    db.allowed_emails = db.allowed_emails.filter(
      (a) => a.email.trim().toLowerCase() !== clean
    );
    writeLocalDb(db);
    return;
  }
  const supabase = await getWriteSupabaseClient();
  const { error } = await supabase
    .from("allowed_emails")
    .delete()
    .ilike("email", clean);
  if (error) throw new Error(error.message);
}

export async function updateTeacher(
  id: string,
  patch: Partial<
    Pick<TeacherRow, "full_name" | "subject" | "room" | "email" | "is_light_subject">
  >
): Promise<TeacherRow> {
  const cleanPatch = {
    ...patch,
    ...(patch.email !== undefined
      ? { email: patch.email ? patch.email.trim().toLowerCase() : null }
      : {}),
    ...(patch.room !== undefined
      ? { room: patch.room ? patch.room.trim() : null }
      : {}),
  };

  if (!isSupabaseConfigured()) {
    const db = readLocalDb();
    const idx = db.teachers.findIndex((t) => t.id === id);
    if (idx < 0) throw new Error("Учитель не найден");
    db.teachers[idx] = { ...db.teachers[idx], ...cleanPatch };
    writeLocalDb(db);
    return db.teachers[idx];
  }

  const supabase = await getWriteSupabaseClient();
  const { data, error } = await supabase
    .from("teachers")
    .update(cleanPatch)
    .eq("id", id)
    .select("id, slug, full_name, subject, room, email, is_light_subject, created_at")
    .single();
  if (error) throw new Error(error.message);
  return data as TeacherRow;
}

export async function createTeacher(
  input: Omit<TeacherRow, "id" | "slug" | "created_at">
): Promise<TeacherRow> {
  const payload = {
    full_name: input.full_name.trim(),
    subject: input.subject.trim(),
    room: input.room?.trim() || null,
    email: input.email?.trim().toLowerCase() || null,
    is_light_subject: Boolean(input.is_light_subject),
  };

  if (!isSupabaseConfigured()) {
    const db = readLocalDb();
    const created: TeacherRow = {
      id: newUuid(),
      slug: null,
      ...payload,
    };
    db.teachers.push(created);
    writeLocalDb(db);
    return created;
  }

  const supabase = await getWriteSupabaseClient();
  const { data, error } = await supabase
    .from("teachers")
    .insert(payload)
    .select("id, slug, full_name, subject, room, email, is_light_subject, created_at")
    .single();
  if (error) throw new Error(error.message);
  return data as TeacherRow;
}

export async function upsertScheduleBaseSlot(
  slot: Omit<ScheduleBaseRow, "id">
): Promise<ScheduleBaseRow> {
  if (!isSupabaseConfigured()) {
    const db = readLocalDb();
    const idx = db.schedule_base.findIndex(
      (s) =>
        s.class_name === slot.class_name &&
        s.day_of_week === slot.day_of_week &&
        s.lesson_number === slot.lesson_number
    );
    if (idx >= 0) {
      db.schedule_base[idx] = { ...db.schedule_base[idx], ...slot };
      writeLocalDb(db);
      return db.schedule_base[idx];
    }
    const created: ScheduleBaseRow = { id: newUuid(), ...slot };
    db.schedule_base.push(created);
    writeLocalDb(db);
    return created;
  }

  const supabase = await getWriteSupabaseClient();
  const { data, error } = await supabase
    .from("schedule_base")
    .upsert(slot, { onConflict: "class_name,day_of_week,lesson_number" })
    .select("id, class_name, day_of_week, lesson_number, subject, room, teacher_id")
    .single();
  if (error) throw new Error(error.message);
  return data as ScheduleBaseRow;
}

export async function deleteScheduleBaseSlot(
  className: ClassName,
  dayOfWeek: number,
  lessonNumber: number
): Promise<void> {
  if (!isSupabaseConfigured()) {
    const db = readLocalDb();
    db.schedule_base = db.schedule_base.filter(
      (s) =>
        !(
          s.class_name === className &&
          s.day_of_week === dayOfWeek &&
          s.lesson_number === lessonNumber
        )
    );
    writeLocalDb(db);
    return;
  }
  const supabase = await getWriteSupabaseClient();
  const { error } = await supabase
    .from("schedule_base")
    .delete()
    .eq("class_name", className)
    .eq("day_of_week", dayOfWeek)
    .eq("lesson_number", lessonNumber);
  if (error) throw new Error(error.message);
}

export async function recalculateDate(
  date: string,
  clearManualOverrides = false
): Promise<ScheduleChangeRow[]> {
  if (!isSupabaseConfigured()) {
    const db = readLocalDb();
    const existingManual = clearManualOverrides
      ? []
      : db.schedule_changes.filter(
          (c) => c.date === date && c.is_manual_override
        );
    const dayAbsences = db.absences.filter((a) => a.date === date);
    const computed = recalculateDaySchedule({
      date,
      scheduleBase: db.schedule_base,
      teachers: db.teachers,
      absences: dayAbsences,
      existingManualChanges: existingManual,
    });

    const newRows: ScheduleChangeRow[] = computed.map((c) => {
      const prevManual = existingManual.find(
        (m) =>
          m.class_name === c.class_name && m.lesson_number === c.lesson_number
      );
      return {
        ...c,
        id: prevManual?.id ?? newUuid(),
        updated_at: new Date().toISOString(),
      };
    });

    db.schedule_changes = [
      ...db.schedule_changes.filter((c) => c.date !== date),
      ...newRows,
    ];
    writeLocalDb(db);
    return newRows;
  }

  const supabase = await getWriteSupabaseClient();
  const [teachersRes, baseRes, absRes, changesRes] = await Promise.all([
    supabase
      .from("teachers")
      .select("id, slug, full_name, subject, room, email, is_light_subject"),
    supabase
      .from("schedule_base")
      .select("id, class_name, day_of_week, lesson_number, subject, room, teacher_id"),
    supabase
      .from("absences")
      .select("id, teacher_id, date, lesson_numbers, is_full_day, reason")
      .eq("date", date),
    supabase
      .from("schedule_changes")
      .select(
        "id, date, class_name, lesson_number, change_type, new_subject, new_room, new_teacher_id, moved_from_lesson, original_subject, original_teacher_id, is_manual_override, note"
      )
      .eq("date", date),
  ]);

  if (teachersRes.error) throw new Error(teachersRes.error.message);
  if (baseRes.error) throw new Error(baseRes.error.message);
  if (absRes.error) throw new Error(absRes.error.message);
  if (changesRes.error) throw new Error(changesRes.error.message);

  const existingManual = clearManualOverrides
    ? []
    : ((changesRes.data ?? []) as ScheduleChangeRow[]).filter(
        (c) => c.is_manual_override
      );

  const computed = recalculateDaySchedule({
    date,
    scheduleBase: (baseRes.data ?? []) as ScheduleBaseRow[],
    teachers: (teachersRes.data ?? []) as TeacherRow[],
    absences: (absRes.data ?? []) as AbsenceRow[],
    existingManualChanges: existingManual,
  });

  // Удаляем автоматические записи на дату (и ручные, если clearManualOverrides)
  const delQuery = supabase.from("schedule_changes").delete().eq("date", date);
  const { error: delErr } = clearManualOverrides
    ? await delQuery
    : await delQuery.eq("is_manual_override", false);
  if (delErr) throw new Error(delErr.message);

  const toInsert = computed.filter((c) => !c.is_manual_override);
  if (toInsert.length > 0) {
    const { error: insErr } = await supabase
      .from("schedule_changes")
      .upsert(toInsert, { onConflict: "date,class_name,lesson_number" });
    if (insErr) throw new Error(insErr.message);
  }

  const { data: finalData, error: finalErr } = await supabase
    .from("schedule_changes")
    .select(
      "id, date, class_name, lesson_number, change_type, new_subject, new_room, new_teacher_id, moved_from_lesson, original_subject, original_teacher_id, is_manual_override, note, updated_at"
    )
    .eq("date", date);
  if (finalErr) throw new Error(finalErr.message);
  return (finalData ?? []) as ScheduleChangeRow[];
}

export async function saveAbsenceAndRecalculate(params: {
  teacherIds: string[];
  date: string;
  lessonNumbers: number[];
  isFullDay: boolean;
  reason?: string | null;
  userId?: string | null;
}): Promise<{ changes: ScheduleChangeRow[] }> {
  const { teacherIds, date, lessonNumbers, isFullDay, reason, userId } = params;
  const nums = isFullDay
    ? [1, 2, 3, 4, 5, 6, 7]
    : Array.from(new Set(lessonNumbers))
        .filter((n) => n >= 1 && n <= 7)
        .sort((a, b) => a - b);

  if (nums.length === 0) {
    throw new Error("Выберите хотя бы один урок или отметьте «Весь день»");
  }

  if (!isSupabaseConfigured()) {
    const db = readLocalDb();
    for (const tid of teacherIds) {
      const idx = db.absences.findIndex(
        (a) => a.teacher_id === tid && a.date === date
      );
      const row: AbsenceRow = {
        id: idx >= 0 ? db.absences[idx].id : newUuid(),
        teacher_id: tid,
        date,
        lesson_numbers: nums,
        is_full_day: isFullDay,
        reason: reason?.trim() || null,
        created_by: userId ?? null,
        created_at: new Date().toISOString(),
      };
      if (idx >= 0) db.absences[idx] = row;
      else db.absences.push(row);
    }
    writeLocalDb(db);
    const changes = await recalculateDate(date, false);
    return { changes };
  }

  const supabase = await getWriteSupabaseClient();
  const rows = teacherIds.map((tid) => ({
    teacher_id: tid,
    date,
    lesson_numbers: nums,
    is_full_day: isFullDay,
    reason: reason?.trim() || null,
    created_by: userId ?? null,
  }));

  const { error } = await supabase
    .from("absences")
    .upsert(rows, { onConflict: "teacher_id,date" });
  if (error) throw new Error(error.message);

  const changes = await recalculateDate(date, false);
  return { changes };
}

export async function deleteAbsenceAndRecalculate(params: {
  absenceId: string;
  allowedTeacherIds?: string[];
  isAdmin?: boolean;
}): Promise<{ date: string; changes: ScheduleChangeRow[] }> {
  const { absenceId, allowedTeacherIds = [], isAdmin = false } = params;

  if (!isSupabaseConfigured()) {
    const db = readLocalDb();
    const target = db.absences.find((a) => a.id === absenceId);
    if (!target) throw new Error("Запись об отсутствии не найдена");
    if (!isAdmin && !allowedTeacherIds.includes(target.teacher_id)) {
      throw new Error("Недостаточно прав для удаления");
    }
    // Если у учителя несколько связанных teacher_id (по общему email), удаляем все его отсутствия на эту дату
    const removeSet = isAdmin
      ? new Set([target.teacher_id])
      : new Set(allowedTeacherIds);
    db.absences = db.absences.filter(
      (a) => !(a.date === target.date && removeSet.has(a.teacher_id))
    );
    writeLocalDb(db);
    const changes = await recalculateDate(target.date, false);
    return { date: target.date, changes };
  }

  const supabase = await getWriteSupabaseClient();
  const { data: target, error: findErr } = await supabase
    .from("absences")
    .select("id, teacher_id, date")
    .eq("id", absenceId)
    .maybeSingle();
  if (findErr) throw new Error(findErr.message);
  if (!target) throw new Error("Запись об отсутствии не найдена");
  if (!isAdmin && !allowedTeacherIds.includes(target.teacher_id)) {
    throw new Error("Недостаточно прав для удаления");
  }

  const idsToRemove = isAdmin ? [target.teacher_id] : allowedTeacherIds;
  const { error: delErr } = await supabase
    .from("absences")
    .delete()
    .eq("date", target.date)
    .in("teacher_id", idsToRemove);
  if (delErr) throw new Error(delErr.message);

  const changes = await recalculateDate(target.date, false);
  return { date: target.date, changes };
}

export async function saveManualScheduleChange(
  input: Omit<ScheduleChangeRow, "id" | "updated_at">
): Promise<ScheduleChangeRow> {
  const payload = {
    ...input,
    is_manual_override: true,
    updated_at: new Date().toISOString(),
  };

  if (!isSupabaseConfigured()) {
    const db = readLocalDb();
    const idx = db.schedule_changes.findIndex(
      (c) =>
        c.date === payload.date &&
        c.class_name === payload.class_name &&
        c.lesson_number === payload.lesson_number
    );
    const row: ScheduleChangeRow = {
      ...payload,
      id: idx >= 0 ? db.schedule_changes[idx].id : newUuid(),
    };
    if (idx >= 0) db.schedule_changes[idx] = row;
    else db.schedule_changes.push(row);
    writeLocalDb(db);
    return row;
  }

  const supabase = await getWriteSupabaseClient();
  const { data, error } = await supabase
    .from("schedule_changes")
    .upsert(payload, { onConflict: "date,class_name,lesson_number" })
    .select(
      "id, date, class_name, lesson_number, change_type, new_subject, new_room, new_teacher_id, moved_from_lesson, original_subject, original_teacher_id, is_manual_override, note, updated_at"
    )
    .single();
  if (error) throw new Error(error.message);
  return data as ScheduleChangeRow;
}

export async function deleteScheduleChange(
  date: string,
  className: ClassName,
  lessonNumber: number
): Promise<void> {
  if (!isSupabaseConfigured()) {
    const db = readLocalDb();
    db.schedule_changes = db.schedule_changes.filter(
      (c) =>
        !(
          c.date === date &&
          c.class_name === className &&
          c.lesson_number === lessonNumber
        )
    );
    writeLocalDb(db);
    return;
  }

  const supabase = await getWriteSupabaseClient();
  const { error } = await supabase
    .from("schedule_changes")
    .delete()
    .eq("date", date)
    .eq("class_name", className)
    .eq("lesson_number", lessonNumber);
  if (error) throw new Error(error.message);
}

export async function getAccessRequestsAdmin(): Promise<AccessRequestRow[]> {
  if (!isSupabaseConfigured()) {
    return (readLocalDb().access_requests ?? []).filter(
      (r) => r.status === "pending"
    );
  }
  const supabase = await getWriteSupabaseClient();
  const { data, error } = await supabase
    .from("access_requests")
    .select("email, full_name, avatar_url, status, created_at")
    .eq("status", "pending")
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []) as AccessRequestRow[];
}

export async function upsertPendingAccessRequest(input: {
  email: string;
  full_name?: string | null;
  avatar_url?: string | null;
}): Promise<AccessRequestRow> {
  const cleanEmail = input.email.trim().toLowerCase();
  if (!isSupabaseConfigured()) {
    const db = readLocalDb();
    const list = db.access_requests ?? [];
    const existing = list.find((r) => r.email === cleanEmail);
    const row: AccessRequestRow = {
      email: cleanEmail,
      full_name: input.full_name?.trim() || existing?.full_name || null,
      avatar_url: input.avatar_url || existing?.avatar_url || null,
      status: "pending",
      created_at: existing?.created_at || new Date().toISOString(),
    };
    db.access_requests = [
      row,
      ...list.filter((r) => r.email !== cleanEmail),
    ];
    writeLocalDb(db);
    return row;
  }

  const supabase = await getWriteSupabaseClient();
  const { data, error } = await supabase
    .from("access_requests")
    .upsert(
      {
        email: cleanEmail,
        full_name: input.full_name?.trim() || null,
        avatar_url: input.avatar_url || null,
        status: "pending",
      },
      { onConflict: "email" }
    )
    .select("email, full_name, avatar_url, status, created_at")
    .single();
  if (error) throw new Error(error.message);
  return data as AccessRequestRow;
}

export async function deleteAccessRequest(email: string): Promise<void> {
  const cleanEmail = email.trim().toLowerCase();
  if (!isSupabaseConfigured()) {
    const db = readLocalDb();
    db.access_requests = (db.access_requests ?? []).filter(
      (r) => r.email !== cleanEmail
    );
    writeLocalDb(db);
    return;
  }

  const supabase = await getWriteSupabaseClient();
  const { error } = await supabase
    .from("access_requests")
    .delete()
    .eq("email", cleanEmail);
  if (error) throw new Error(error.message);
}

export async function deleteSupabaseAuthUserByEmail(
  email: string
): Promise<void> {
  if (!isSupabaseConfigured() || !hasServiceRoleKey()) return;
  try {
    const cleanEmail = email.trim().toLowerCase();
    const admin = createAdminSupabaseClient();
    const { data } = await admin.auth.admin.listUsers({
      page: 1,
      perPage: 1000,
    });
    const match = data?.users?.find(
      (u) => u.email?.trim().toLowerCase() === cleanEmail
    );
    if (match) {
      await admin.auth.admin.deleteUser(match.id);
    }
  } catch {
    // Игнорируем, если удаление из auth.users не удалось
  }
}
