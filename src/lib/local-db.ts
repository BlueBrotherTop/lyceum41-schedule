import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import {
  DEFAULT_BELL_SCHEDULE,
  DEFAULT_LOCAL_ALLOWED_EMAILS,
  SEED_SCHEDULE_BASE,
  SEED_TEACHERS,
} from "@/lib/seed-data";
import type {
  AbsenceRow,
  AccessRequestRow,
  AllowedEmailRow,
  BellScheduleRow,
  ScheduleBaseRow,
  ScheduleChangeRow,
  TeacherRow,
} from "@/types/database";

export interface LocalDatabaseState {
  bell_schedule: BellScheduleRow[];
  teachers: TeacherRow[];
  allowed_emails: AllowedEmailRow[];
  schedule_base: ScheduleBaseRow[];
  absences: AbsenceRow[];
  schedule_changes: ScheduleChangeRow[];
  access_requests?: AccessRequestRow[];
}

const DB_FILE_PATH = path.join(process.cwd(), ".local-db.json");

function buildInitialState(): LocalDatabaseState {
  const teachers = SEED_TEACHERS.map((t) => {
    const match = DEFAULT_LOCAL_ALLOWED_EMAILS.find(
      (a) => a.teacher_id === t.id
    );
    return match ? { ...t, email: match.email } : { ...t };
  });

  return {
    bell_schedule: DEFAULT_BELL_SCHEDULE.map((b) => ({ ...b })),
    teachers,
    allowed_emails: DEFAULT_LOCAL_ALLOWED_EMAILS.map((a) => ({ ...a })),
    schedule_base: SEED_SCHEDULE_BASE.map((s) => ({ ...s })),
    absences: [],
    schedule_changes: [],
  };
}

let memoryFallback: LocalDatabaseState | null = null;

export function readLocalDb(): LocalDatabaseState {
  try {
    if (fs.existsSync(DB_FILE_PATH)) {
      const raw = fs.readFileSync(DB_FILE_PATH, "utf-8");
      const parsed = JSON.parse(raw) as LocalDatabaseState;
      if (parsed && Array.isArray(parsed.teachers) && Array.isArray(parsed.schedule_base)) {
        return parsed;
      }
    }
    const init = buildInitialState();
    fs.writeFileSync(DB_FILE_PATH, JSON.stringify(init, null, 2), "utf-8");
    return init;
  } catch {
    if (!memoryFallback) {
      memoryFallback = buildInitialState();
    }
    return memoryFallback;
  }
}

export function writeLocalDb(state: LocalDatabaseState): void {
  memoryFallback = state;
  try {
    fs.writeFileSync(DB_FILE_PATH, JSON.stringify(state, null, 2), "utf-8");
  } catch {
    // Fallback на память при read-only ФС
  }
}

export function resetLocalDb(): LocalDatabaseState {
  const init = buildInitialState();
  writeLocalDb(init);
  return init;
}

export function newUuid(): string {
  return crypto.randomUUID();
}
