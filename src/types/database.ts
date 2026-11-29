export const CLASS_NAMES = [
  "5А",
  "5Б",
  "5В",
  "6А",
  "6Б",
  "6В",
  "7А",
  "7Б",
  "7В",
  "7Г",
] as const;

export type ClassName = (typeof CLASS_NAMES)[number];

export type UserRole = "teacher" | "admin";

export type ChangeType =
  | "cancelled"
  | "moved"
  | "replaced"
  | "gap"
  | "manual";

export interface BellScheduleRow {
  lesson_number: number;
  start_time: string;
  end_time: string;
}

export interface TeacherRow {
  id: string;
  slug: string | null;
  full_name: string;
  subject: string;
  room: string | null;
  email: string | null;
  is_light_subject: boolean;
  created_at?: string;
}

export interface PublicTeacher {
  id: string;
  slug: string | null;
  full_name: string;
  subject: string;
  room: string | null;
  is_light_subject: boolean;
}

export interface AllowedEmailRow {
  email: string;
  role: UserRole;
  teacher_id: string | null;
  full_name: string | null;
  created_at?: string;
}

export interface ScheduleBaseRow {
  id: string;
  class_name: ClassName;
  day_of_week: number; // 1 = Пн .. 5 = Пт
  lesson_number: number; // 1 .. 7
  subject: string;
  room: string | null;
  teacher_id: string;
}

export interface AbsenceRow {
  id: string;
  teacher_id: string;
  date: string; // YYYY-MM-DD
  lesson_numbers: number[];
  is_full_day: boolean;
  reason: string | null;
  created_by?: string | null;
  created_at?: string;
}

export interface ScheduleChangeRow {
  id: string;
  date: string; // YYYY-MM-DD
  class_name: ClassName;
  lesson_number: number;
  change_type: ChangeType;
  new_subject: string | null;
  new_room: string | null;
  new_teacher_id: string | null;
  moved_from_lesson: number | null;
  original_subject: string | null;
  original_teacher_id: string | null;
  is_manual_override: boolean;
  note: string | null;
  updated_at?: string;
}

export type EffectiveLessonStatus =
  | "normal"
  | "moved"
  | "replaced"
  | "gap"
  | "manual"
  | "cancelled";

export interface EffectiveLesson {
  lesson_number: number;
  start_time: string;
  end_time: string;
  status: EffectiveLessonStatus;
  subject: string | null;
  room: string | null;
  teacher_id: string | null;
  teacher_name: string | null;
  moved_from_lesson: number | null;
  original_subject: string | null;
  original_room: string | null;
  original_teacher_name: string | null;
  is_manual_override: boolean;
  note: string | null;
}

export interface AccessRequestRow {
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  status: "pending" | "rejected";
  created_at?: string;
}

export interface ClassDaySchedule {
  class_name: ClassName;
  date: string;
  day_of_week: number;
  is_weekend: boolean;
  base_first_lesson: number | null;
  base_last_lesson: number | null;
  effective_first_lesson: number | null;
  effective_last_lesson: number | null;
  late_start_lesson: number | null; // e.g., 2 when 1st lesson was cancelled
  early_finish_after: number | null; // e.g., 5 when last lesson was removed/shifted
  lessons: EffectiveLesson[];
}

export interface AuthSessionUser {
  email: string;
  role: UserRole;
  teacher_id: string | null;
  teacher_ids: string[];
  full_name: string | null;
  mode: "supabase" | "local";
}
