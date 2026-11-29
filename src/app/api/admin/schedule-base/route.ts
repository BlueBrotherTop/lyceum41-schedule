import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import {
  deleteScheduleBaseSlot,
  upsertScheduleBaseSlot,
} from "@/lib/repository";
import { CLASS_NAMES, type ClassName } from "@/types/database";

export async function PUT(request: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Требуется авторизация" }, { status: 401 });
    }
    if (user.role !== "admin") {
      return NextResponse.json({ error: "Только для администратора" }, { status: 403 });
    }

    const body = (await request.json()) as {
      class_name?: ClassName;
      day_of_week?: number;
      lesson_number?: number;
      subject?: string;
      room?: string | null;
      teacher_id?: string;
    };

    if (
      !body.class_name ||
      !CLASS_NAMES.includes(body.class_name) ||
      !body.day_of_week ||
      body.day_of_week < 1 ||
      body.day_of_week > 5 ||
      !body.lesson_number ||
      body.lesson_number < 1 ||
      body.lesson_number > 7 ||
      !body.subject?.trim() ||
      !body.teacher_id
    ) {
      return NextResponse.json(
        { error: "Заполните класс, день, номер урока, предмет и учителя" },
        { status: 400 }
      );
    }

    const row = await upsertScheduleBaseSlot({
      class_name: body.class_name,
      day_of_week: body.day_of_week,
      lesson_number: body.lesson_number,
      subject: body.subject.trim(),
      room: body.room?.trim() || null,
      teacher_id: body.teacher_id,
    });

    return NextResponse.json({ slot: row });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Ошибка редактирования базы";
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
    const className = searchParams.get("className") as ClassName | null;
    const dayOfWeek = Number(searchParams.get("dayOfWeek"));
    const lessonNumber = Number(searchParams.get("lessonNumber"));

    if (
      !className ||
      !CLASS_NAMES.includes(className) ||
      !dayOfWeek ||
      !lessonNumber
    ) {
      return NextResponse.json({ error: "Некорректные параметры" }, { status: 400 });
    }

    await deleteScheduleBaseSlot(className, dayOfWeek, lessonNumber);
    return NextResponse.json({ ok: true });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Ошибка удаления урока из базы";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
