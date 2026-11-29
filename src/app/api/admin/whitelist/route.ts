import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import {
  deleteAllowedEmail,
  getAllowedEmailsAdmin,
  upsertAllowedEmail,
} from "@/lib/repository";
import type { UserRole } from "@/types/database";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Требуется авторизация" }, { status: 401 });
  }
  if (user.role !== "admin") {
    return NextResponse.json({ error: "Только для администратора" }, { status: 403 });
  }
  const allowedEmails = await getAllowedEmailsAdmin();
  return NextResponse.json({ allowedEmails });
}

export async function POST(request: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Требуется авторизация" }, { status: 401 });
    }
    if (user.role !== "admin") {
      return NextResponse.json({ error: "Только для администратора" }, { status: 403 });
    }

    const body = (await request.json()) as {
      email?: string;
      role?: UserRole;
      teacher_id?: string | null;
      full_name?: string | null;
    };

    const email = (body.email ?? "").trim().toLowerCase();
    if (!email || !email.includes("@")) {
      return NextResponse.json({ error: "Укажите корректный email" }, { status: 400 });
    }

    const role: UserRole = body.role === "admin" ? "admin" : "teacher";
    const entry = await upsertAllowedEmail({
      email,
      role,
      teacher_id: body.teacher_id || null,
      full_name: body.full_name || null,
    });

    return NextResponse.json({ entry });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Ошибка сохранения белого списка";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Требуется авторизация" }, { status: 401 });
    }
    if (user.role !== "admin") {
      return NextResponse.json({ error: "Только для администратора" }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const email = (searchParams.get("email") ?? "").trim().toLowerCase();
    if (!email) {
      return NextResponse.json({ error: "Не указан email" }, { status: 400 });
    }
    if (email === user.email) {
      return NextResponse.json(
        { error: "Нельзя удалить свой собственный email администратора" },
        { status: 400 }
      );
    }

    await deleteAllowedEmail(email);
    return NextResponse.json({ ok: true });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Ошибка удаления email";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
