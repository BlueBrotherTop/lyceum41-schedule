import { NextRequest, NextResponse } from "next/server";
import {
  createSignedToken,
  getLocalOtpCookieName,
  LOCAL_SESSION_COOKIE,
  verifySignedToken,
} from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/env";
import { isEmailWhitelisted } from "@/lib/repository";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  try {
    if (isSupabaseConfigured()) {
      return NextResponse.json(
        { error: "В режиме Supabase подтверждение идёт через Supabase Auth" },
        { status: 400 }
      );
    }

    const body = (await request.json()) as { email?: string; token?: string };
    const email = (body.email ?? "").trim().toLowerCase();
    const code = (body.token ?? "").trim();

    if (!(await isEmailWhitelisted(email))) {
      return NextResponse.json(
        { error: "Доступ закрыт. Обратитесь к администратору" },
        { status: 403 }
      );
    }

    const rawOtp = request.cookies.get(getLocalOtpCookieName())?.value;
    const parsed = verifySignedToken<{ email: string; code: string }>(rawOtp);
    if (!parsed || parsed.email !== email || parsed.code !== code) {
      return NextResponse.json(
        { error: "Неверный или просроченный одноразовый код" },
        { status: 401 }
      );
    }

    const sessionToken = createSignedToken({
      email,
      exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
    });

    const response = NextResponse.json({ ok: true });
    response.cookies.delete(getLocalOtpCookieName());
    response.cookies.set(LOCAL_SESSION_COOKIE, sessionToken, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 7 * 24 * 60 * 60,
    });
    return response;
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Ошибка подтверждения кода";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE() {
  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabaseClient();
    await supabase.auth.signOut();
  }
  const response = NextResponse.json({ ok: true });
  response.cookies.delete(LOCAL_SESSION_COOKIE);
  response.cookies.delete(getLocalOtpCookieName());
  return response;
}
