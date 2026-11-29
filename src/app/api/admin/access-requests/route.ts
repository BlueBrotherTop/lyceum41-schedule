import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import {
  deleteAccessRequest,
  deleteSupabaseAuthUserByEmail,
  updateTeacher,
  upsertAllowedEmail,
} from "@/lib/repository";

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
      action?: "approve" | "reject";
      email?: string;
      teacher_id?: string | null;
      full_name?: string | null;
    };

    const email = (body.email ?? "").trim().toLowerCase();
    if (!email || !email.includes("@")) {
      return NextResponse.json({ error: "Некорректный email" }, { status: 400 });
    }

    if (body.action === "reject") {
      await deleteAccessRequest(email);
      await deleteSupabaseAuthUserByEmail(email);
      return NextResponse.json({ ok: true });
    }

    if (body.action === "approve") {
      const teacherId = body.teacher_id || null;
      const entry = await upsertAllowedEmail({
        email,
        role: "teacher",
        teacher_id: teacherId,
        full_name: body.full_name?.trim() || null,
      });

      if (teacherId) {
        await updateTeacher(teacherId, {
          email,
          ...(body.full_name?.trim() ? { full_name: body.full_name.trim() } : {}),
        });
      }

      await deleteAccessRequest(email);
      return NextResponse.json({ ok: true, entry });
    }

    return NextResponse.json({ error: "Неизвестное действие" }, { status: 400 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Ошибка обработки заявки";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
