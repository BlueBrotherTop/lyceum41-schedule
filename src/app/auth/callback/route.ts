import { NextRequest, NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/env";
import {
  getAllowedEmailEntry,
  upsertPendingAccessRequest,
} from "@/lib/repository";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");

  if (!isSupabaseConfigured() || !code) {
    return NextResponse.redirect(`${origin}/login`);
  }

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase.auth.exchangeCodeForSession(code);
  if (error || !data.user?.email) {
    return NextResponse.redirect(`${origin}/login?error=auth_failed`);
  }

  const allowed = await getAllowedEmailEntry(data.user.email);
  if (!allowed) {
    const meta = (data.user.user_metadata ?? {}) as Record<string, unknown>;
    const fullName =
      typeof meta.full_name === "string"
        ? meta.full_name
        : typeof meta.name === "string"
        ? meta.name
        : null;
    const avatarUrl =
      typeof meta.avatar_url === "string"
        ? meta.avatar_url
        : typeof meta.picture === "string"
        ? meta.picture
        : null;

    await upsertPendingAccessRequest({
      email: data.user.email,
      full_name: fullName,
      avatar_url: avatarUrl,
    });
    await supabase.auth.signOut();
    return NextResponse.redirect(
      `${origin}/login?pending=1&email=${encodeURIComponent(data.user.email)}`
    );
  }

  return NextResponse.redirect(
    `${origin}${allowed.role === "admin" ? "/admin" : "/teacher"}`
  );
}
