import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import {
  createSignedToken,
  getLocalOtpCookieName,
} from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/env";
import { isEmailWhitelisted } from "@/lib/repository";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as { email?: string };
    const email = (body.email ?? "").trim().toLowerCase();

    if (!email || !email.includes("@")) {
      return NextResponse.json(
        { error: "Введите корректный адрес электронной почты" },
        { status: 400 }
      );
    }

    const allowed = await isEmailWhitelisted(email);
    if (!allowed) {
      return NextResponse.json(
        {
          allowed: false,
          error: "Доступ закрыт. Обратитесь к администратору",
        },
        { status: 403 }
      );
    }

    if (isSupabaseConfigured()) {
      return NextResponse.json({
        allowed: true,
        mode: "supabase",
      });
    }

    // Локальный режим (без подключения Supabase): генерируем 6-значный код и сохраняем в HttpOnly signed cookie
    const code = String(crypto.randomInt(100000, 999999));
    const token = createSignedToken({
      email,
      code,
      exp: Date.now() + 10 * 60 * 1000,
    });

    const response = NextResponse.json({
      allowed: true,
      mode: "local",
      devHintCode: code,
    });
    response.cookies.set(getLocalOtpCookieName(), token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 600,
    });
    return response;
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Ошибка проверки доступа";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
