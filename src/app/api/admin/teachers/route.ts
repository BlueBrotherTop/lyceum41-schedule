import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import {
  createTeacher,
  getTeachersAll,
  updateTeacher,
  upsertAllowedEmail,
} from "@/lib/repository";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Требуется авторизация" }, { status: 401 });
  }
  if (user.role !== "admin") {
    return NextResponse.json({ error: "Только для администратора" }, { status: 403 });
  }
  const teachers = await getTeachersAll();
  return NextResponse.json({ teachers });
}

export async function PATCH(request: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Требуется авторизация" }, { status: 401 });
    }
    if (user.role !== "admin") {
      return NextResponse.json({ error: "Только для администратора" }, { status: 403 });
    }

    const body = (await request.json()) as {
      id?: string;
      full_name?: string;
      subject?: string;
      room?: string | null;
      email?: string | null;
      is_light_subject?: boolean;
      addToWhitelist?: boolean;
    };

    if (!body.id) {
      return NextResponse.json({ error: "Не указан id учителя" }, { status: 400 });
    }

    const updated = await updateTeacher(body.id, {
      ...(body.full_name !== undefined ? { full_name: body.full_name } : {}),
      ...(body.subject !== undefined ? { subject: body.subject } : {}),
      ...(body.room !== undefined ? { room: body.room } : {}),
      ...(body.email !== undefined ? { email: body.email } : {}),
      ...(body.is_light_subject !== undefined
        ? { is_light_subject: body.is_light_subject }
        : {}),
    });

    if (body.addToWhitelist && updated.email) {
      await upsertAllowedEmail({
        email: updated.email,
        role: "teacher",
        teacher_id: updated.id,
        full_name: updated.full_name,
      });
    }

    return NextResponse.json({ teacher: updated });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Ошибка обновления учителя";
    return NextResponse.json({ error: message }, { status: 500 });
  }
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
      full_name?: string;
      subject?: string;
      room?: string | null;
      email?: string | null;
      is_light_subject?: boolean;
    };

    if (!body.full_name?.trim() || !body.subject?.trim()) {
      return NextResponse.json(
        { error: "Укажите ФИО/название и предмет" },
        { status: 400 }
      );
    }

    const created = await createTeacher({
      full_name: body.full_name,
      subject: body.subject,
      room: body.room ?? null,
      email: body.email ?? null,
      is_light_subject: Boolean(body.is_light_subject),
    });

    if (created.email) {
      await upsertAllowedEmail({
        email: created.email,
        role: "teacher",
        teacher_id: created.id,
        full_name: created.full_name,
      });
    }

    return NextResponse.json({ teacher: created });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Ошибка создания учителя";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
