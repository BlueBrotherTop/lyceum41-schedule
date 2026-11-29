import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import {
  deleteScheduleChange,
  recalculateDate,
  saveManualScheduleChange,
} from "@/lib/repository";
import { CLASS_NAMES, type ChangeType, type ClassName } from "@/types/database";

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
      action?: "recalculate" | "override";
      date?: string;
      clearManualOverrides?: boolean;
      class_name?: ClassName;
      lesson_number?: number;
      change_type?: ChangeType;
      new_subject?: string | null;
      new_room?: string | null;
      new_teacher_id?: string | null;
      moved_from_lesson?: number | null;
      original_subject?: string | null;
      original_teacher_id?: string | null;
      note?: string | null;
    };

    if (!body.date || !/^\d{4}-\d{2}-\d{2}$/.test(body.date)) {
      return NextResponse.json({ error: "Некорректная дата" }, { status: 400 });
    }

    if (body.action === "recalculate") {
      const changes = await recalculateDate(
        body.date,
        Boolean(body.clearManualOverrides)
      );
      return NextResponse.json({ ok: true, changes });
    }

    if (
      !body.class_name ||
      !CLASS_NAMES.includes(body.class_name) ||
      !body.lesson_number ||
      body.lesson_number < 1 ||
      body.lesson_number > 7 ||
      !body.change_type
    ) {
      return NextResponse.json(
        { error: "Некорректные данные изменения" },
        { status: 400 }
      );
    }

    const saved = await saveManualScheduleChange({
      date: body.date,
      class_name: body.class_name,
      lesson_number: body.lesson_number,
      change_type: body.change_type,
      new_subject:
        body.change_type === "cancelled" || body.change_type === "gap"
          ? null
          : body.new_subject?.trim() || null,
      new_room:
        body.change_type === "cancelled" || body.change_type === "gap"
          ? null
          : body.new_room?.trim() || null,
      new_teacher_id:
        body.change_type === "cancelled" || body.change_type === "gap"
          ? null
          : body.new_teacher_id || null,
      moved_from_lesson: body.moved_from_lesson ?? null,
      original_subject: body.original_subject ?? null,
      original_teacher_id: body.original_teacher_id ?? null,
      is_manual_override: true,
      note: body.note?.trim() || "Изменено завучем вручную",
    });

    return NextResponse.json({ ok: true, change: saved });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Ошибка сохранения изменения";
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
    const date = searchParams.get("date") ?? "";
    const className = searchParams.get("className") as ClassName | null;
    const lessonNumber = Number(searchParams.get("lessonNumber"));

    if (!date || !className || !CLASS_NAMES.includes(className) || !lessonNumber) {
      return NextResponse.json({ error: "Некорректные параметры" }, { status: 400 });
    }

    await deleteScheduleChange(date, className, lessonNumber);
    return NextResponse.json({ ok: true });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Ошибка удаления изменения";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
