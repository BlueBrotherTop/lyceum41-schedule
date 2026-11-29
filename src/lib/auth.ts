import crypto from "node:crypto";
import { cookies } from "next/headers";
import { isSupabaseConfigured } from "@/lib/env";
import { getAllowedEmailEntry, getTeachersAll } from "@/lib/repository";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { AuthSessionUser } from "@/types/database";

export const LOCAL_SESSION_COOKIE = "lyceum_local_session";
const LOCAL_OTP_COOKIE = "lyceum_local_otp";

function getLocalSessionSecret(): string {
  return (
    process.env.LOCAL_AUTH_SECRET ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    "lyceum41-local-dev-secret-key"
  );
}

function signPayload(payloadB64: string): string {
  return crypto
    .createHmac("sha256", getLocalSessionSecret())
    .update(payloadB64)
    .digest("base64url");
}

export function createSignedToken(data: Record<string, unknown>): string {
  const payloadB64 = Buffer.from(JSON.stringify(data), "utf-8").toString(
    "base64url"
  );
  const sig = signPayload(payloadB64);
  return `${payloadB64}.${sig}`;
}

export function verifySignedToken<T extends Record<string, unknown>>(
  token: string | undefined
): T | null {
  if (!token || !token.includes(".")) return null;
  const [payloadB64, sig] = token.split(".");
  if (!payloadB64 || !sig) return null;
  const expectedSig = signPayload(payloadB64);
  try {
    const a = Buffer.from(sig);
    const b = Buffer.from(expectedSig);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
    const parsed = JSON.parse(
      Buffer.from(payloadB64, "base64url").toString("utf-8")
    ) as T & { exp?: number };
    if (parsed.exp && Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function getSessionUser(): Promise<AuthSessionUser | null> {
  if (!isSupabaseConfigured()) {
    const cookieStore = await cookies();
    const raw = cookieStore.get(LOCAL_SESSION_COOKIE)?.value;
    const parsed = verifySignedToken<{ email: string }>(raw);
    if (!parsed?.email) return null;
    return resolveUserProfile(parsed.email, "local");
  }

  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();
  if (error || !user?.email) return null;

  return resolveUserProfile(user.email, "supabase");
}

async function resolveUserProfile(
  email: string,
  mode: "supabase" | "local"
): Promise<AuthSessionUser | null> {
  const cleanEmail = email.trim().toLowerCase();
  const allowed = await getAllowedEmailEntry(cleanEmail);
  if (!allowed) return null;

  const teachers = await getTeachersAll();
  const matchedIds = new Set<string>();
  if (allowed.teacher_id) {
    matchedIds.add(allowed.teacher_id);
  }
  for (const t of teachers) {
    if (t.email && t.email.trim().toLowerCase() === cleanEmail) {
      matchedIds.add(t.id);
    }
  }

  const teacherIds = Array.from(matchedIds);
  const primaryTeacher = teacherIds[0]
    ? teachers.find((t) => t.id === teacherIds[0])
    : null;

  return {
    email: cleanEmail,
    role: allowed.role,
    teacher_id: teacherIds[0] ?? null,
    teacher_ids: teacherIds,
    full_name: allowed.full_name ?? primaryTeacher?.full_name ?? null,
    mode,
  };
}

export function getLocalOtpCookieName(): string {
  return LOCAL_OTP_COOKIE;
}
