import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import {
  deleteAbsenceAndRecalculate,
  getAbsencesForDate,
  getAbsencesForTeachers,
  saveAbsenceAndRecalculate,
} from "@/lib/repository";

export async function GET(request: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Требуется авторизация" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const date = searchParams.get("date");

    if (user.role === "admin" && date) {
      const absences = await getAbsencesForDate(date);
      return NextResponse.json({ absences });
    }

    const absences = await getAbsencesForTeachers(user.teacher_ids);
    return NextResponse.json({ absences });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Ошибка загрузки отсутствий";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Требуется авторизация" }, { status: 401 });
    }

    const body = (await request.json()) as {
      date?: string;
      isFullDay?: boolean;
      lessonNumbers?: number[];
      teacherId?: string;
      reason?: string;
    };

    const date = (body.date ?? "").trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return NextResponse.json({ error: "Некорректная дата" }, { status: 400 });
    }

    let targetTeacherIds = user.teacher_ids;
    if (body.teacherId) {
      if (user.role !== "admin" && !user.teacher_ids.includes(body.teacherId)) {
        return NextResponse.json({ error: "Нет прав на этого учителя" }, { status: 403 });
      }
      targetTeacherIds = [body.teacherId];
    }

    if (targetTeacherIds.length === 0) {
      return NextResponse.json(
        {
          error:
            "Ваш аккаунт не привязан к карточке учителя в расписании. Обратитесь к завучу.",
        },
        { status: 400 }
      );
    }

    const result = await saveAbsenceAndRecalculate({
      teacherIds: targetTeacherIds,
      date,
      lessonNumbers: body.lessonNumbers ?? [],
      isFullDay: Boolean(body.isFullDay),
      reason: body.reason ?? null,
    });

    return NextResponse.json({ ok: true, changes: result.changes });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Ошибка сохранения отсутствия";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Требуется авторизация" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Не указан id записи" }, { status: 400 });
    }

    const res = await deleteAbsenceAndRecalculate({
      absenceId: id,
      allowedTeacherIds: user.teacher_ids,
      isAdmin: user.role === "admin",
    });

    return NextResponse.json({ ok: true, ...res });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Ошибка отмены отсутствия";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
