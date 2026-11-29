"use client";

import { useCallback, useMemo, useState } from "react";
import {
  AlertTriangle,
  CalendarOff,
  CheckCircle2,
  Edit3,
  Loader2,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  Trash2,
  Users,
} from "lucide-react";
import {
  DAY_NAMES_FULL,
  formatLateStartLabel,
  formatRuDate,
  getIsoDayOfWeek,
  getRuOrdinalGenitive,
} from "@/lib/date-utils";
import {
  CLASS_NAMES,
  type AbsenceRow,
  type AllowedEmailRow,
  type BellScheduleRow,
  type ChangeType,
  type ClassDaySchedule,
  type ClassName,
  type ScheduleBaseRow,
  type ScheduleChangeRow,
  type AccessRequestRow,
  type TeacherRow,
  type UserRole,
} from "@/types/database";

type AdminTab = "changes" | "whitelist" | "base";

interface AdminDashboardClientProps {
  initialDate: string;
  initialBellSchedule: BellScheduleRow[];
  initialTeachers: TeacherRow[];
  initialAllowedEmails: AllowedEmailRow[];
  initialAccessRequests?: AccessRequestRow[];
  initialScheduleBase: ScheduleBaseRow[];
  initialChanges: ScheduleChangeRow[];
  initialAbsences: AbsenceRow[];
  initialDaySchedules: ClassDaySchedule[];
}

export function AdminDashboardClient({
  initialDate,
  initialBellSchedule,
  initialTeachers,
  initialAllowedEmails,
  initialAccessRequests = [],
  initialScheduleBase,
  initialChanges,
  initialAbsences,
  initialDaySchedules,
}: AdminDashboardClientProps) {
  const [tab, setTab] = useState<AdminTab>("changes");
  const [selectedDate, setSelectedDate] = useState(initialDate);
  const [teachers, setTeachers] = useState<TeacherRow[]>(initialTeachers);
  const [allowedEmails, setAllowedEmails] =
    useState<AllowedEmailRow[]>(initialAllowedEmails);
  const [accessRequests, setAccessRequests] = useState<AccessRequestRow[]>(
    initialAccessRequests
  );
  const [requestTeacherMap, setRequestTeacherMap] = useState<
    Record<string, string>
  >({});
  const [scheduleBase, setScheduleBase] =
    useState<ScheduleBaseRow[]>(initialScheduleBase);
  const [changes, setChanges] = useState<ScheduleChangeRow[]>(initialChanges);
  const [absences, setAbsences] = useState<AbsenceRow[]>(initialAbsences);
  const [daySchedules, setDaySchedules] =
    useState<ClassDaySchedule[]>(initialDaySchedules);

  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{
    type: "ok" | "error";
    text: string;
  } | null>(null);

  // Редактор изменения урока (вкладка 1)
  const [editingChange, setEditingChange] = useState<{
    class_name: ClassName;
    lesson_number: number;
    change_type: ChangeType;
    new_subject: string;
    new_room: string;
    new_teacher_id: string;
    moved_from_lesson: string;
    original_subject: string | null;
    original_teacher_id: string | null;
    note: string;
  } | null>(null);

  // Быстрая отметка отсутствия завучем
  const [absenceFormOpen, setAbsenceFormOpen] = useState(false);
  const [absTeacherId, setAbsTeacherId] = useState<string>(
    initialTeachers[0]?.id ?? ""
  );
  const [absFullDay, setAbsFullDay] = useState(true);
  const [absLessons, setAbsLessons] = useState<number[]>([1, 2, 3, 4, 5, 6, 7]);
  const [absReason, setAbsReason] = useState("");

  // Белый список (вкладка 2)
  const [newWlEmail, setNewWlEmail] = useState("");
  const [newWlRole, setNewWlRole] = useState<UserRole>("teacher");
  const [newWlTeacherId, setNewWlTeacherId] = useState("");
  const [newWlName, setNewWlName] = useState("");

  // Справочник учителей (вкладка 2)
  const [teacherSearch, setTeacherSearch] = useState("");
  const [editingTeacher, setEditingTeacher] = useState<TeacherRow | null>(null);
  const [syncWhitelistOnTeacherSave, setSyncWhitelistOnTeacherSave] =
    useState(true);

  // Редактор базового расписания (вкладка 3)
  const [baseClass, setBaseClass] = useState<ClassName>("5А");
  const [editingBaseCell, setEditingBaseCell] = useState<{
    day_of_week: number;
    lesson_number: number;
    subject: string;
    room: string;
    teacher_id: string;
  } | null>(null);

  const teacherById = useMemo(
    () => new Map(teachers.map((t) => [t.id, t])),
    [teachers]
  );

  const loadOverview = useCallback(async (dateToLoad: string) => {
    setLoading(true);
    try {
      const res = await fetch(
        `/api/admin/overview?date=${encodeURIComponent(dateToLoad)}`,
        { cache: "no-store" }
      );
      if (!res.ok) return;
      const data = (await res.json()) as {
        teachers: TeacherRow[];
        allowedEmails: AllowedEmailRow[];
        accessRequests?: AccessRequestRow[];
        scheduleBase: ScheduleBaseRow[];
        changes: ScheduleChangeRow[];
        absences: AbsenceRow[];
        daySchedules: ClassDaySchedule[];
      };
      setTeachers(data.teachers);
      setAllowedEmails(data.allowedEmails);
      setAccessRequests(data.accessRequests ?? []);
      setScheduleBase(data.scheduleBase);
      setChanges(data.changes);
      setAbsences(data.absences);
      setDaySchedules(data.daySchedules);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleAccessRequestAction = async (
    req: AccessRequestRow,
    action: "approve" | "reject"
  ) => {
    setStatusMsg(null);
    const teacherId = requestTeacherMap[req.email] || null;
    const res = await fetch("/api/admin/access-requests", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action,
        email: req.email,
        teacher_id: teacherId,
        full_name: req.full_name,
      }),
    });
    const data = (await res.json()) as { ok?: boolean; error?: string };
    if (!res.ok) {
      setStatusMsg({
        type: "error",
        text: data.error || "Ошибка обработки заявки",
      });
      return;
    }
    setStatusMsg({
      type: "ok",
      text:
        action === "approve"
          ? `Учитель ${req.email} одобрен`
          : `Заявка ${req.email} отклонена и удалена`,
    });
    await loadOverview(selectedDate);
  };

  const handleDateChange = async (nextDate: string) => {
    if (!nextDate) return;
    setSelectedDate(nextDate);
    setEditingChange(null);
    await loadOverview(nextDate);
  };

  const handleRecalculate = async (clearManualOverrides = false) => {
    setStatusMsg(null);
    setLoading(true);
    try {
      const res = await fetch("/api/admin/changes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "recalculate",
          date: selectedDate,
          clearManualOverrides,
        }),
      });
      if (!res.ok) {
        const d = (await res.json()) as { error?: string };
        setStatusMsg({
          type: "error",
          text: d.error || "Ошибка пересчёта",
        });
        return;
      }
      await loadOverview(selectedDate);
      setStatusMsg({
        type: "ok",
        text: clearManualOverrides
          ? "Ручные правки сброшены, день пересчитан заново."
          : "Расписание на дату пересчитано автоматически.",
      });
    } finally {
      setLoading(false);
    }
  };

  const openChangeEditor = (
    cls: ClassName,
    lessonNum: number,
    existing?: ScheduleChangeRow
  ) => {
    const dow = getIsoDayOfWeek(selectedDate);
    const base = scheduleBase.find(
      (b) =>
        b.class_name === cls &&
        b.day_of_week === dow &&
        b.lesson_number === lessonNum
    );
    setEditingChange({
      class_name: cls,
      lesson_number: lessonNum,
      change_type: existing?.change_type ?? "manual",
      new_subject: existing?.new_subject ?? base?.subject ?? "",
      new_room: existing?.new_room ?? base?.room ?? "",
      new_teacher_id: existing?.new_teacher_id ?? base?.teacher_id ?? "",
      moved_from_lesson: existing?.moved_from_lesson
        ? String(existing.moved_from_lesson)
        : "",
      original_subject: existing?.original_subject ?? base?.subject ?? null,
      original_teacher_id:
        existing?.original_teacher_id ?? base?.teacher_id ?? null,
      note: existing?.note ?? "Правка завуча",
    });
  };

  const handleSaveManualChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingChange) return;
    setStatusMsg(null);
    setLoading(true);
    try {
      const res = await fetch("/api/admin/changes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "override",
          date: selectedDate,
          class_name: editingChange.class_name,
          lesson_number: editingChange.lesson_number,
          change_type: editingChange.change_type,
          new_subject: editingChange.new_subject || null,
          new_room: editingChange.new_room || null,
          new_teacher_id: editingChange.new_teacher_id || null,
          moved_from_lesson: editingChange.moved_from_lesson
            ? Number(editingChange.moved_from_lesson)
            : null,
          original_subject: editingChange.original_subject,
          original_teacher_id: editingChange.original_teacher_id,
          note: editingChange.note,
        }),
      });
      if (!res.ok) {
        const d = (await res.json()) as { error?: string };
        setStatusMsg({ type: "error", text: d.error || "Ошибка сохранения" });
        return;
      }
      setEditingChange(null);
      await loadOverview(selectedDate);
      setStatusMsg({ type: "ok", text: "Изменение сохранено вручную." });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteChange = async (cls: ClassName, lessonNumber: number) => {
    setStatusMsg(null);
    const res = await fetch(
      `/api/admin/changes?date=${encodeURIComponent(
        selectedDate
      )}&className=${encodeURIComponent(cls)}&lessonNumber=${lessonNumber}`,
      { method: "DELETE" }
    );
    if (res.ok) {
      await loadOverview(selectedDate);
      setStatusMsg({
        type: "ok",
        text: `Изменение для ${cls} (${lessonNumber}-й урок) снято.`,
      });
    }
  };

  const handleAdminAddAbsence = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!absTeacherId) return;
    setStatusMsg(null);
    setLoading(true);
    try {
      const res = await fetch("/api/absences", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date: selectedDate,
          teacherId: absTeacherId,
          isFullDay: absFullDay,
          lessonNumbers: absFullDay ? [1, 2, 3, 4, 5, 6, 7] : absLessons,
          reason: absReason,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setStatusMsg({
          type: "error",
          text: data.error || "Ошибка добавления отсутствия",
        });
        return;
      }
      setAbsenceFormOpen(false);
      setAbsReason("");
      await loadOverview(selectedDate);
      setStatusMsg({
        type: "ok",
        text: "Отсутствие учителя добавлено, расписание пересчитано.",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAbsence = async (id: string) => {
    setStatusMsg(null);
    const res = await fetch(`/api/absences?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      await loadOverview(selectedDate);
      setStatusMsg({ type: "ok", text: "Отсутствие удалено, день пересчитан." });
    }
  };

  // Whitelist handlers
  const handleAddWhitelist = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);
    const res = await fetch("/api/admin/whitelist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: newWlEmail,
        role: newWlRole,
        teacher_id: newWlTeacherId || null,
        full_name: newWlName || null,
      }),
    });
    const d = (await res.json()) as { error?: string };
    if (!res.ok) {
      setStatusMsg({ type: "error", text: d.error || "Ошибка добавления" });
      return;
    }
    setNewWlEmail("");
    setNewWlTeacherId("");
    setNewWlName("");
    await loadOverview(selectedDate);
    setStatusMsg({ type: "ok", text: "Email добавлен в белый список." });
  };

  const handleDeleteWhitelist = async (email: string) => {
    setStatusMsg(null);
    const res = await fetch(
      `/api/admin/whitelist?email=${encodeURIComponent(email)}`,
      { method: "DELETE" }
    );
    const d = (await res.json()) as { error?: string };
    if (!res.ok) {
      setStatusMsg({ type: "error", text: d.error || "Ошибка удаления" });
      return;
    }
    await loadOverview(selectedDate);
    setStatusMsg({ type: "ok", text: `Email ${email} удалён из белого списка.` });
  };

  // Teacher save
  const handleSaveTeacher = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTeacher) return;
    setStatusMsg(null);
    const res = await fetch("/api/admin/teachers", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: editingTeacher.id,
        full_name: editingTeacher.full_name,
        subject: editingTeacher.subject,
        room: editingTeacher.room,
        email: editingTeacher.email,
        is_light_subject: editingTeacher.is_light_subject,
        addToWhitelist: syncWhitelistOnTeacherSave,
      }),
    });
    if (!res.ok) {
      const d = (await res.json()) as { error?: string };
      setStatusMsg({ type: "error", text: d.error || "Ошибка сохранения" });
      return;
    }
    setEditingTeacher(null);
    await loadOverview(selectedDate);
    setStatusMsg({ type: "ok", text: "Карточка учителя обновлена." });
  };

  // Base schedule editor
  const handleSaveBaseCell = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBaseCell) return;
    setStatusMsg(null);
    const res = await fetch("/api/admin/schedule-base", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        class_name: baseClass,
        day_of_week: editingBaseCell.day_of_week,
        lesson_number: editingBaseCell.lesson_number,
        subject: editingBaseCell.subject,
        room: editingBaseCell.room || null,
        teacher_id: editingBaseCell.teacher_id,
      }),
    });
    if (!res.ok) {
      const d = (await res.json()) as { error?: string };
      setStatusMsg({ type: "error", text: d.error || "Ошибка сохранения" });
      return;
    }
    setEditingBaseCell(null);
    await loadOverview(selectedDate);
    setStatusMsg({ type: "ok", text: "Базовое расписание обновлено." });
  };

  const handleDeleteBaseCell = async () => {
    if (!editingBaseCell) return;
    setStatusMsg(null);
    const res = await fetch(
      `/api/admin/schedule-base?className=${encodeURIComponent(
        baseClass
      )}&dayOfWeek=${editingBaseCell.day_of_week}&lessonNumber=${
        editingBaseCell.lesson_number
      }`,
      { method: "DELETE" }
    );
    if (res.ok) {
      setEditingBaseCell(null);
      await loadOverview(selectedDate);
      setStatusMsg({ type: "ok", text: "Урок убран из базового расписания." });
    }
  };

  const filteredTeachers = useMemo(() => {
    const q = teacherSearch.trim().toLowerCase();
    if (!q) return teachers;
    return teachers.filter(
      (t) =>
        t.full_name.toLowerCase().includes(q) ||
        t.subject.toLowerCase().includes(q) ||
        (t.room ?? "").toLowerCase().includes(q) ||
        (t.email ?? "").toLowerCase().includes(q)
    );
  }, [teacherSearch, teachers]);

  const gapCount = changes.filter((c) => c.change_type === "gap").length;
  const movedCount = changes.filter((c) => c.change_type === "moved").length;
  const replacedCount = changes.filter(
    (c) => c.change_type === "replaced" || c.change_type === "manual"
  ).length;

  return (
    <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      {/* Шапка панели завуча */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4 border-b border-[#E2E8F0] pb-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-[#0F172A]">
            Панель завуча
          </h1>
          <p className="mt-0.5 text-sm text-[#64748B]">
            Управление заменами, белым списком учителей и эталонным расписанием
          </p>
        </div>

        <div className="inline-flex rounded-md border border-[#E2E8F0] bg-[#F8FAFC] p-0.5">
          {(
            [
              { id: "changes", label: "Замены и пересчёт" },
              { id: "whitelist", label: "Белый список и учителя" },
              { id: "base", label: "Базовое расписание" },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              data-testid={`admin-tab-${item.id}`}
              className={[
                "rounded px-3 py-1.5 text-sm font-medium transition-colors",
                tab === item.id
                  ? "bg-[#2563EB] text-white"
                  : "text-[#475569] hover:text-[#0F172A]",
              ].join(" ")}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {statusMsg && (
        <div
          data-testid="admin-status"
          className={[
            "mb-5 flex items-center gap-2 rounded-md border px-4 py-2.5 text-sm",
            statusMsg.type === "ok"
              ? "border-[#BFDBFE] bg-[#EFF6FF] text-[#1E40AF]"
              : "border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]",
          ].join(" ")}
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{statusMsg.text}</span>
        </div>
      )}

      {/* ВКЛАДКА 1: ЗАМЕНЫ И ПЕРЕСЧЁТ */}
      {tab === "changes" && (
        <div className="space-y-6">
          <section className="flex flex-wrap items-end justify-between gap-3 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-4">
            <div className="flex flex-wrap items-end gap-3">
              <div>
                <label
                  htmlFor="admin-date-picker"
                  className="mb-1 block text-xs font-medium text-[#64748B]"
                >
                  Учебная дата
                </label>
                <input
                  id="admin-date-picker"
                  type="date"
                  value={selectedDate}
                  onChange={(e) => handleDateChange(e.target.value)}
                  className="rounded-md border border-[#E2E8F0] bg-white px-3 py-1.5 font-mono text-sm text-[#0F172A] tabular-nums focus:border-[#2563EB] focus:outline-none"
                />
              </div>
              <div className="pb-1 text-sm font-medium text-[#0F172A]">
                {DAY_NAMES_FULL[getIsoDayOfWeek(selectedDate)]},{" "}
                {formatRuDate(selectedDate)}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setAbsenceFormOpen((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-medium text-[#0F172A] hover:border-[#2563EB]"
              >
                <CalendarOff className="h-3.5 w-3.5 text-[#2563EB]" />
                <span>Добавить отсутствие</span>
              </button>
              <button
                type="button"
                onClick={() => handleRecalculate(false)}
                disabled={loading}
                className="inline-flex items-center gap-1.5 rounded-md bg-[#2563EB] px-3 py-2 text-xs font-medium text-white hover:bg-[#1D4ED8] disabled:opacity-50"
              >
                {loading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <RefreshCw className="h-3.5 w-3.5" />
                )}
                <span>Пересчитать</span>
              </button>
              <button
                type="button"
                onClick={() => handleRecalculate(true)}
                disabled={loading}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-medium text-[#475569] hover:text-[#0F172A]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Сбросить ручные правки</span>
              </button>
            </div>
          </section>

          {/* Форма добавления отсутствия завучем */}
          {absenceFormOpen && (
            <form
              onSubmit={handleAdminAddAbsence}
              className="rounded-lg border border-[#2563EB] bg-white p-4 space-y-3"
            >
              <div className="text-sm font-semibold text-[#0F172A]">
                Отметить отсутствие учителя на {formatRuDate(selectedDate)}
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#64748B]">
                    Учитель (предмет + кабинет)
                  </label>
                  <select
                    value={absTeacherId}
                    onChange={(e) => setAbsTeacherId(e.target.value)}
                    className="w-full rounded-md border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#0F172A]"
                  >
                    {teachers.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.full_name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#64748B]">
                    Причина
                  </label>
                  <input
                    type="text"
                    value={absReason}
                    onChange={(e) => setAbsReason(e.target.value)}
                    placeholder="Например: больничный"
                    className="w-full rounded-md border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#0F172A]"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <label className="flex items-center gap-2 text-sm font-medium text-[#0F172A]">
                  <input
                    type="checkbox"
                    checked={absFullDay}
                    onChange={(e) => setAbsFullDay(e.target.checked)}
                    className="h-4 w-4 rounded"
                  />
                  <span>Весь день</span>
                </label>
                {!absFullDay && (
                  <div className="flex flex-wrap items-center gap-2">
                    {[1, 2, 3, 4, 5, 6, 7].map((n) => (
                      <label
                        key={n}
                        className="inline-flex items-center gap-1 rounded border border-[#E2E8F0] px-2 py-1 font-mono text-xs"
                      >
                        <input
                          type="checkbox"
                          checked={absLessons.includes(n)}
                          onChange={() =>
                            setAbsLessons((prev) =>
                              prev.includes(n)
                                ? prev.filter((x) => x !== n)
                                : [...prev, n].sort((a, b) => a - b)
                            )
                          }
                        />
                        <span>{n}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex gap-2">
                <button
                  type="submit"
                  className="rounded-md bg-[#2563EB] px-4 py-1.5 text-sm font-medium text-white"
                >
                  Сохранить и пересчитать
                </button>
                <button
                  type="button"
                  onClick={() => setAbsenceFormOpen(false)}
                  className="rounded-md border border-[#E2E8F0] px-3 py-1.5 text-sm text-[#475569]"
                >
                  Отмена
                </button>
              </div>
            </form>
          )}

          {/* Сводка */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-lg border border-[#E2E8F0] bg-white p-3">
              <div className="text-xs text-[#64748B]">Отсутствуют учителей</div>
              <div className="mt-1 font-mono text-xl font-semibold text-[#0F172A] tabular-nums">
                {absences.length}
              </div>
            </div>
            <div className="rounded-lg border border-[#E2E8F0] bg-white p-3">
              <div className="text-xs text-[#64748B]">Переносов с конца</div>
              <div className="mt-1 font-mono text-xl font-semibold text-[#2563EB] tabular-nums">
                {movedCount}
              </div>
            </div>
            <div className="rounded-lg border border-[#E2E8F0] bg-white p-3">
              <div className="text-xs text-[#64748B]">Замен и правок</div>
              <div className="mt-1 font-mono text-xl font-semibold text-[#0F172A] tabular-nums">
                {replacedCount}
              </div>
            </div>
            <div className="rounded-lg border border-[#E2E8F0] bg-white p-3">
              <div className="text-xs text-[#64748B]">Требуют внимания (Окна)</div>
              <div
                className={[
                  "mt-1 font-mono text-xl font-semibold tabular-nums",
                  gapCount > 0 ? "text-[#B45309]" : "text-[#0F172A]",
                ].join(" ")}
              >
                {gapCount}
              </div>
            </div>
          </div>

          {/* Активные отсутствия на дату */}
          {absences.length > 0 && (
            <section className="rounded-lg border border-[#E2E8F0] bg-white">
              <div className="border-b border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2.5 text-sm font-semibold text-[#0F172A]">
                Отсутствующие учителя на {formatRuDate(selectedDate)}
              </div>
              <div className="divide-y divide-[#E2E8F0]">
                {absences.map((a) => {
                  const t = teacherById.get(a.teacher_id);
                  return (
                    <div
                      key={a.id}
                      className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm"
                    >
                      <div>
                        <span className="font-medium text-[#0F172A]">
                          {t?.full_name || a.teacher_id}
                        </span>
                        <span className="ml-2 font-mono text-xs text-[#64748B] tabular-nums">
                          {a.is_full_day
                            ? "Весь день"
                            : `Уроки: ${a.lesson_numbers.join(", ")}`}
                        </span>
                        {a.reason && (
                          <span className="ml-2 text-xs text-[#64748B]">
                            ({a.reason})
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteAbsence(a.id)}
                        className="inline-flex items-center gap-1 rounded border border-[#E2E8F0] px-2 py-1 text-xs text-[#475569] hover:text-[#B91C1C]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Снять</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Модальный / встроенный редактор изменения */}
          {editingChange && (
            <form
              onSubmit={handleSaveManualChange}
              data-testid="manual-change-editor"
              className="rounded-lg border border-[#2563EB] bg-[#F8FAFC] p-4 space-y-3"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-[#0F172A]">
                  Ручное редактирование: {editingChange.class_name} ·{" "}
                  {editingChange.lesson_number}-й урок
                </h3>
                <button
                  type="button"
                  onClick={() => setEditingChange(null)}
                  className="text-xs text-[#64748B] hover:text-[#0F172A]"
                >
                  Закрыть
                </button>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#64748B]">
                    Тип изменения
                  </label>
                  <select
                    value={editingChange.change_type}
                    onChange={(e) =>
                      setEditingChange({
                        ...editingChange,
                        change_type: e.target.value as ChangeType,
                      })
                    }
                    className="w-full rounded-md border border-[#E2E8F0] bg-white px-2.5 py-2 text-sm"
                  >
                    <option value="manual">Ручная замена</option>
                    <option value="replaced">Замена</option>
                    <option value="moved">Перенос</option>
                    <option value="cancelled">Урок снят</option>
                    <option value="gap">Окно / Самоподготовка</option>
                  </select>
                </div>

                {editingChange.change_type !== "cancelled" &&
                  editingChange.change_type !== "gap" && (
                    <>
                      <div>
                        <label className="mb-1 block text-xs font-medium text-[#64748B]">
                          Учитель
                        </label>
                        <select
                          value={editingChange.new_teacher_id}
                          onChange={(e) => {
                            const t = teacherById.get(e.target.value);
                            setEditingChange({
                              ...editingChange,
                              new_teacher_id: e.target.value,
                              new_subject: t
                                ? t.subject
                                : editingChange.new_subject,
                              new_room: t?.room ?? editingChange.new_room,
                            });
                          }}
                          className="w-full rounded-md border border-[#E2E8F0] bg-white px-2.5 py-2 text-sm"
                        >
                          <option value="">— выбрать —</option>
                          {teachers.map((t) => (
                            <option key={t.id} value={t.id}>
                              {t.full_name}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="mb-1 block text-xs font-medium text-[#64748B]">
                          Предмет
                        </label>
                        <input
                          type="text"
                          value={editingChange.new_subject}
                          onChange={(e) =>
                            setEditingChange({
                              ...editingChange,
                              new_subject: e.target.value,
                            })
                          }
                          className="w-full rounded-md border border-[#E2E8F0] bg-white px-2.5 py-2 text-sm"
                        />
                      </div>

                      <div>
                        <label className="mb-1 block text-xs font-medium text-[#64748B]">
                          Кабинет
                        </label>
                        <input
                          type="text"
                          value={editingChange.new_room}
                          onChange={(e) =>
                            setEditingChange({
                              ...editingChange,
                              new_room: e.target.value,
                            })
                          }
                          placeholder="Напр. 23"
                          className="w-full rounded-md border border-[#E2E8F0] bg-white px-2.5 py-2 font-mono text-sm"
                        />
                      </div>
                    </>
                  )}
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {editingChange.change_type === "moved" && (
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#64748B]">
                      Перенос с урока №
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={7}
                      value={editingChange.moved_from_lesson}
                      onChange={(e) =>
                        setEditingChange({
                          ...editingChange,
                          moved_from_lesson: e.target.value,
                        })
                      }
                      className="w-full rounded-md border border-[#E2E8F0] bg-white px-2.5 py-2 font-mono text-sm"
                    />
                  </div>
                )}
                <div className="sm:col-span-1">
                  <label className="mb-1 block text-xs font-medium text-[#64748B]">
                    Примечание
                  </label>
                  <input
                    type="text"
                    value={editingChange.note}
                    onChange={(e) =>
                      setEditingChange({
                        ...editingChange,
                        note: e.target.value,
                      })
                    }
                    className="w-full rounded-md border border-[#E2E8F0] bg-white px-2.5 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="submit"
                  data-testid="save-manual-change-btn"
                  className="inline-flex items-center gap-1.5 rounded-md bg-[#2563EB] px-4 py-2 text-sm font-medium text-white hover:bg-[#1D4ED8]"
                >
                  <Save className="h-4 w-4" />
                  <span>Сохранить правку</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleDeleteChange(
                      editingChange.class_name,
                      editingChange.lesson_number
                    );
                    setEditingChange(null);
                  }}
                  className="rounded-md border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#475569] hover:text-[#B91C1C]"
                >
                  Вернуть базовый урок
                </button>
              </div>
            </form>
          )}

          {/* Таблица изменений на выбранную дату */}
          <section className="overflow-hidden rounded-lg border border-[#E2E8F0] bg-white">
            <div className="border-b border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3">
              <h2 className="text-sm font-semibold text-[#0F172A]">
                Список всех изменений на {formatRuDate(selectedDate)}
              </h2>
            </div>

            {changes.length === 0 ? (
              <div className="px-4 py-8 text-center text-sm text-[#64748B]">
                На выбранную дату изменений нет — все классы занимаются по
                базовому расписанию.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-medium text-[#64748B]">
                    <tr>
                      <th className="px-4 py-2.5">Класс</th>
                      <th className="px-4 py-2.5">Урок</th>
                      <th className="px-4 py-2.5">Было по базе</th>
                      <th className="px-4 py-2.5">Стало</th>
                      <th className="px-4 py-2.5">Статус</th>
                      <th className="px-4 py-2.5 text-right">Действия</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {changes
                      .slice()
                      .sort((a, b) =>
                        a.class_name === b.class_name
                          ? a.lesson_number - b.lesson_number
                          : CLASS_NAMES.indexOf(a.class_name) -
                            CLASS_NAMES.indexOf(b.class_name)
                      )
                      .map((ch) => (
                        <tr key={ch.id} className="hover:bg-[#F8FAFC]">
                          <td className="px-4 py-2.5 font-semibold text-[#0F172A]">
                            {ch.class_name}
                          </td>
                          <td className="px-4 py-2.5 font-mono text-xs tabular-nums">
                            {ch.lesson_number}-й
                          </td>
                          <td className="px-4 py-2.5 text-[#64748B]">
                            {ch.original_subject || "—"}
                          </td>
                          <td className="px-4 py-2.5 font-medium text-[#0F172A]">
                            {ch.change_type === "cancelled"
                              ? "Снят"
                              : ch.change_type === "gap"
                                ? "Окно / Самоподготовка"
                                : `${ch.new_subject || "—"}${
                                    ch.new_room ? ` (каб. ${ch.new_room})` : ""
                                  }`}
                          </td>
                          <td className="px-4 py-2.5">
                            {ch.change_type === "gap" ? (
                              <span className="inline-flex items-center gap-1 rounded border border-[#FDE68A] bg-[#FFFBEB] px-2 py-0.5 text-xs font-medium text-[#B45309]">
                                <AlertTriangle className="h-3 w-3" />
                                Окно
                              </span>
                            ) : ch.change_type === "moved" ? (
                              <span className="inline-block rounded border border-[#BFDBFE] bg-[#EFF6FF] px-2 py-0.5 text-xs font-medium text-[#2563EB]">
                                Перенос с{" "}
                                {ch.moved_from_lesson
                                  ? getRuOrdinalGenitive(ch.moved_from_lesson)
                                  : "?"}
                              </span>
                            ) : ch.change_type === "replaced" ? (
                              <span className="inline-block rounded border border-[#BFDBFE] bg-[#EFF6FF] px-2 py-0.5 text-xs font-medium text-[#2563EB]">
                                Замена
                              </span>
                            ) : ch.change_type === "manual" ? (
                              <span className="inline-block rounded border border-[#BFDBFE] bg-[#EFF6FF] px-2 py-0.5 text-xs font-medium text-[#2563EB]">
                                Ручная правка
                              </span>
                            ) : (
                              <span className="inline-block rounded border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-0.5 text-xs text-[#64748B]">
                                Отменён
                              </span>
                            )}
                            {ch.is_manual_override && (
                              <span className="ml-1.5 text-[11px] text-[#64748B]">
                                (закреплено)
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-2.5 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() =>
                                openChangeEditor(
                                  ch.class_name,
                                  ch.lesson_number,
                                  ch
                                )
                              }
                              className="mr-2 inline-flex items-center gap-1 rounded border border-[#E2E8F0] bg-white px-2 py-1 text-xs font-medium text-[#0F172A] hover:border-[#2563EB]"
                            >
                              <Edit3 className="h-3 w-3" />
                              <span>Изменить</span>
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleDeleteChange(
                                  ch.class_name,
                                  ch.lesson_number
                                )
                              }
                              className="inline-flex items-center rounded border border-[#E2E8F0] bg-white px-2 py-1 text-xs text-[#64748B] hover:text-[#B91C1C]"
                            >
                              Сбросить
                            </button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* Сетка всех 10 классов для наглядного обзора завуча */}
          <section>
            <h2 className="mb-3 text-sm font-semibold text-[#0F172A]">
              Сводная сетка классов на {formatRuDate(selectedDate)} (нажмите на
              урок для ручной правки)
            </h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {daySchedules.map((day) => (
                <div
                  key={day.class_name}
                  className="overflow-hidden rounded-lg border border-[#E2E8F0] bg-white"
                >
                  <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2">
                    <span className="text-sm font-semibold text-[#0F172A]">
                      {day.class_name}
                    </span>
                    {day.late_start_lesson && (
                      <span className="rounded bg-[#2563EB] px-1.5 py-0.5 text-[10px] font-medium text-white">
                        с {day.late_start_lesson}-го
                      </span>
                    )}
                  </div>
                  {day.late_start_lesson && (
                    <div className="border-b border-[#BFDBFE] bg-[#EFF6FF] px-2.5 py-1 text-[11px] font-medium text-[#2563EB]">
                      {formatLateStartLabel(day.late_start_lesson)}
                    </div>
                  )}
                  <div className="divide-y divide-[#E2E8F0]">
                    {day.lessons.map((l) => {
                      const changeRow = changes.find(
                        (c) =>
                          c.class_name === day.class_name &&
                          c.lesson_number === l.lesson_number
                      );
                      return (
                        <button
                          key={l.lesson_number}
                          type="button"
                          onClick={() =>
                            openChangeEditor(
                              day.class_name,
                              l.lesson_number,
                              changeRow
                            )
                          }
                          className={[
                            "flex w-full items-center justify-between gap-2 px-2.5 py-1.5 text-left text-xs transition-colors hover:bg-[#F8FAFC]",
                            l.status === "gap"
                              ? "bg-[#FFFBEB]"
                              : l.status === "moved" ||
                                  l.status === "replaced" ||
                                  l.status === "manual"
                                ? "bg-[#EFF6FF]/60"
                                : "",
                          ].join(" ")}
                        >
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span className="font-mono text-[11px] font-semibold text-[#64748B] tabular-nums">
                              {l.lesson_number}.
                            </span>
                            <span
                              className={[
                                "truncate",
                                l.status === "cancelled"
                                  ? "text-[#94A3B8] line-through"
                                  : l.status === "gap"
                                    ? "font-medium text-[#B45309]"
                                    : "text-[#0F172A]",
                              ].join(" ")}
                            >
                              {l.status === "gap"
                                ? "Окно"
                                : l.subject || l.original_subject || "Снят"}
                            </span>
                          </div>
                          {l.room && l.status !== "cancelled" && (
                            <span className="shrink-0 font-mono text-[10px] text-[#64748B] tabular-nums">
                              {l.room}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                  {day.early_finish_after && (
                    <div className="border-t border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 text-[11px] text-[#475569]">
                      После {getRuOrdinalGenitive(day.early_finish_after)} урока
                      домой
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* ВКЛАДКА 2: БЕЛЫЙ СПИСОК И УЧИТЕЛЯ */}
      {tab === "whitelist" && (
        <div className="space-y-6">
          {accessRequests.length > 0 && (
            <section className="rounded-lg border border-[#BFDBFE] bg-[#EFF6FF]">
              <div className="flex items-center justify-between border-b border-[#BFDBFE] px-4 py-3">
                <h2 className="text-sm font-semibold text-[#1E3A8A]">
                  Новые заявки на доступ через Google ({accessRequests.length})
                </h2>
              </div>
              <div className="divide-y divide-[#DBEAFE]">
                {accessRequests.map((req) => (
                  <div
                    key={req.email}
                    className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm"
                  >
                    <div>
                      <div className="font-medium text-[#0F172A]">
                        {req.full_name || req.email}
                      </div>
                      <div className="text-xs text-[#475569]">{req.email}</div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={requestTeacherMap[req.email] ?? ""}
                        onChange={(e) =>
                          setRequestTeacherMap((prev) => ({
                            ...prev,
                            [req.email]: e.target.value,
                          }))
                        }
                        className="rounded-md border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs text-[#0F172A]"
                      >
                        <option value="">Выберите предмет/кабинет...</option>
                        {teachers.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.full_name}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => handleAccessRequestAction(req, "approve")}
                        className="rounded-md bg-[#2563EB] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#1D4ED8]"
                      >
                        Одобрить
                      </button>
                      <button
                        type="button"
                        onClick={() => handleAccessRequestAction(req, "reject")}
                        className="rounded-md border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-medium text-[#DC2626] hover:bg-[#FEF2F2]"
                      >
                        Отклонить
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Белый список email */}
          <section className="rounded-lg border border-[#E2E8F0] bg-white">
            <div className="flex items-center gap-2 border-b border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3">
              <Users className="h-4 w-4 text-[#2563EB]" />
              <h2 className="text-sm font-semibold text-[#0F172A]">
                Белый список доступа (Whitelist)
              </h2>
            </div>

            <form
              onSubmit={handleAddWhitelist}
              className="grid grid-cols-1 gap-3 border-b border-[#E2E8F0] bg-[#F8FAFC]/50 p-4 sm:grid-cols-5"
            >
              <input
                type="email"
                required
                value={newWlEmail}
                onChange={(e) => setNewWlEmail(e.target.value)}
                placeholder="email@school.ru"
                data-testid="whitelist-email-input"
                className="rounded-md border border-[#E2E8F0] bg-white px-3 py-2 text-sm"
              />
              <select
                value={newWlRole}
                onChange={(e) => setNewWlRole(e.target.value as UserRole)}
                className="rounded-md border border-[#E2E8F0] bg-white px-3 py-2 text-sm"
              >
                <option value="teacher">Учитель</option>
                <option value="admin">Завуч (admin)</option>
              </select>
              <select
                value={newWlTeacherId}
                onChange={(e) => setNewWlTeacherId(e.target.value)}
                className="rounded-md border border-[#E2E8F0] bg-white px-3 py-2 text-sm"
              >
                <option value="">Без привязки к предмету</option>
                {teachers.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.full_name}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={newWlName}
                onChange={(e) => setNewWlName(e.target.value)}
                placeholder="ФИО (необязательно)"
                className="rounded-md border border-[#E2E8F0] bg-white px-3 py-2 text-sm"
              />
              <button
                type="submit"
                data-testid="whitelist-add-btn"
                className="inline-flex items-center justify-center gap-1.5 rounded-md bg-[#2563EB] px-4 py-2 text-sm font-medium text-white hover:bg-[#1D4ED8]"
              >
                <Plus className="h-4 w-4" />
                <span>Добавить</span>
              </button>
            </form>

            <div className="divide-y divide-[#E2E8F0]">
              {allowedEmails.map((entry) => {
                const t = entry.teacher_id
                  ? teacherById.get(entry.teacher_id)
                  : undefined;
                return (
                  <div
                    key={entry.email}
                    className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 text-sm"
                  >
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-mono text-xs font-medium text-[#0F172A]">
                        {entry.email}
                      </span>
                      <span
                        className={[
                          "rounded px-2 py-0.5 text-[11px] font-medium",
                          entry.role === "admin"
                            ? "border border-[#BFDBFE] bg-[#EFF6FF] text-[#2563EB]"
                            : "border border-[#E2E8F0] bg-[#F8FAFC] text-[#475569]",
                        ].join(" ")}
                      >
                        {entry.role === "admin" ? "Завуч" : "Учитель"}
                      </span>
                      {(entry.full_name || t) && (
                        <span className="text-xs text-[#475569]">
                          {entry.full_name || t?.full_name}
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => handleDeleteWhitelist(entry.email)}
                      className="inline-flex items-center gap-1 rounded border border-[#E2E8F0] px-2 py-1 text-xs text-[#64748B] hover:text-[#B91C1C]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Удалить</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Справочник учителей (Предмет + Кабинет) */}
          <section className="rounded-lg border border-[#E2E8F0] bg-white">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3">
              <div>
                <h2 className="text-sm font-semibold text-[#0F172A]">
                  Справочник учителей ({teachers.length})
                </h2>
                <p className="text-xs text-[#64748B]">
                  Укажите реальное ФИО и email вместо заглушек «Предмет + Кабинет»
                </p>
              </div>
              <div className="relative w-full sm:w-64">
                <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-[#64748B]" />
                <input
                  type="text"
                  value={teacherSearch}
                  onChange={(e) => setTeacherSearch(e.target.value)}
                  placeholder="Поиск по предмету или каб."
                  className="w-full rounded-md border border-[#E2E8F0] bg-white py-1.5 pl-8 pr-3 text-sm"
                />
              </div>
            </div>

            {editingTeacher && (
              <form
                onSubmit={handleSaveTeacher}
                className="border-b border-[#2563EB] bg-[#EFF6FF]/40 p-4 space-y-3"
              >
                <div className="text-sm font-semibold text-[#0F172A]">
                  Редактирование: {editingTeacher.full_name}
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
                  <input
                    type="text"
                    required
                    value={editingTeacher.full_name}
                    onChange={(e) =>
                      setEditingTeacher({
                        ...editingTeacher,
                        full_name: e.target.value,
                      })
                    }
                    placeholder="ФИО учителя"
                    className="rounded-md border border-[#E2E8F0] bg-white px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    required
                    value={editingTeacher.subject}
                    onChange={(e) =>
                      setEditingTeacher({
                        ...editingTeacher,
                        subject: e.target.value,
                      })
                    }
                    placeholder="Предмет"
                    className="rounded-md border border-[#E2E8F0] bg-white px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    value={editingTeacher.room ?? ""}
                    onChange={(e) =>
                      setEditingTeacher({
                        ...editingTeacher,
                        room: e.target.value,
                      })
                    }
                    placeholder="Кабинет"
                    className="rounded-md border border-[#E2E8F0] bg-white px-3 py-2 font-mono text-sm"
                  />
                  <input
                    type="email"
                    value={editingTeacher.email ?? ""}
                    onChange={(e) =>
                      setEditingTeacher({
                        ...editingTeacher,
                        email: e.target.value,
                      })
                    }
                    placeholder="Email учителя"
                    className="rounded-md border border-[#E2E8F0] bg-white px-3 py-2 text-sm"
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-4">
                    <label className="flex items-center gap-2 text-xs font-medium text-[#0F172A]">
                      <input
                        type="checkbox"
                        checked={editingTeacher.is_light_subject}
                        onChange={(e) =>
                          setEditingTeacher({
                            ...editingTeacher,
                            is_light_subject: e.target.checked,
                          })
                        }
                      />
                      <span>Лёгкий предмет (доступен для автозамены)</span>
                    </label>
                    <label className="flex items-center gap-2 text-xs font-medium text-[#0F172A]">
                      <input
                        type="checkbox"
                        checked={syncWhitelistOnTeacherSave}
                        onChange={(e) =>
                          setSyncWhitelistOnTeacherSave(e.target.checked)
                        }
                      />
                      <span>Автоматически добавить email в белый список</span>
                    </label>
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="submit"
                      className="rounded-md bg-[#2563EB] px-4 py-1.5 text-sm font-medium text-white"
                    >
                      Сохранить
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingTeacher(null)}
                      className="rounded-md border border-[#E2E8F0] bg-white px-3 py-1.5 text-sm text-[#475569]"
                    >
                      Отмена
                    </button>
                  </div>
                </div>
              </form>
            )}

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-medium text-[#64748B]">
                  <tr>
                    <th className="px-4 py-2.5">ФИО / Заглушка</th>
                    <th className="px-4 py-2.5">Предмет</th>
                    <th className="px-4 py-2.5">Каб.</th>
                    <th className="px-4 py-2.5">Email</th>
                    <th className="px-4 py-2.5">Лёгкий</th>
                    <th className="px-4 py-2.5 text-right">Действие</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {filteredTeachers.map((t) => (
                    <tr key={t.id} className="hover:bg-[#F8FAFC]">
                      <td className="px-4 py-2 font-medium text-[#0F172A]">
                        {t.full_name}
                      </td>
                      <td className="px-4 py-2 text-[#475569]">{t.subject}</td>
                      <td className="px-4 py-2 font-mono text-xs tabular-nums">
                        {t.room || "—"}
                      </td>
                      <td className="px-4 py-2 font-mono text-xs text-[#475569]">
                        {t.email || "не задан"}
                      </td>
                      <td className="px-4 py-2 text-xs">
                        {t.is_light_subject ? (
                          <span className="rounded border border-[#BFDBFE] bg-[#EFF6FF] px-1.5 py-0.5 text-[#2563EB]">
                            Да
                          </span>
                        ) : (
                          <span className="text-[#94A3B8]">Нет</span>
                        )}
                      </td>
                      <td className="px-4 py-2 text-right">
                        <button
                          type="button"
                          onClick={() => setEditingTeacher(t)}
                          className="inline-flex items-center gap-1 rounded border border-[#E2E8F0] bg-white px-2.5 py-1 text-xs font-medium text-[#0F172A] hover:border-[#2563EB]"
                        >
                          <Edit3 className="h-3 w-3" />
                          <span>Править</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* ВКЛАДКА 3: БАЗОВОЕ РАСПИСАНИЕ */}
      {tab === "base" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-4">
            <div className="flex flex-wrap items-center gap-1.5">
              {CLASS_NAMES.map((cls) => (
                <button
                  key={cls}
                  type="button"
                  onClick={() => {
                    setBaseClass(cls);
                    setEditingBaseCell(null);
                  }}
                  className={[
                    "rounded px-3 py-1.5 text-sm font-medium",
                    baseClass === cls
                      ? "bg-[#2563EB] text-white"
                      : "border border-[#E2E8F0] bg-white text-[#0F172A]",
                  ].join(" ")}
                >
                  {cls}
                </button>
              ))}
            </div>
            <span className="text-xs text-[#64748B]">
              Нажмите на любую ячейку, чтобы изменить предмет, кабинет или учителя
            </span>
          </div>

          {editingBaseCell && (
            <form
              onSubmit={handleSaveBaseCell}
              className="rounded-lg border border-[#2563EB] bg-white p-4 space-y-3"
            >
              <div className="flex items-center justify-between">
                <div className="text-sm font-semibold text-[#0F172A]">
                  {baseClass} · {DAY_NAMES_FULL[editingBaseCell.day_of_week]} ·{" "}
                  {editingBaseCell.lesson_number}-й урок
                </div>
                <button
                  type="button"
                  onClick={() => setEditingBaseCell(null)}
                  className="text-xs text-[#64748B]"
                >
                  Закрыть
                </button>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#64748B]">
                    Учитель (из справочника)
                  </label>
                  <select
                    required
                    value={editingBaseCell.teacher_id}
                    onChange={(e) => {
                      const t = teacherById.get(e.target.value);
                      setEditingBaseCell({
                        ...editingBaseCell,
                        teacher_id: e.target.value,
                        subject: t ? t.subject : editingBaseCell.subject,
                        room: t?.room ?? "",
                      });
                    }}
                    className="w-full rounded-md border border-[#E2E8F0] bg-white px-3 py-2 text-sm"
                  >
                    <option value="">— выбрать —</option>
                    {teachers.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.full_name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#64748B]">
                    Предмет
                  </label>
                  <input
                    type="text"
                    required
                    value={editingBaseCell.subject}
                    onChange={(e) =>
                      setEditingBaseCell({
                        ...editingBaseCell,
                        subject: e.target.value,
                      })
                    }
                    className="w-full rounded-md border border-[#E2E8F0] bg-white px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#64748B]">
                    Кабинет
                  </label>
                  <input
                    type="text"
                    value={editingBaseCell.room}
                    onChange={(e) =>
                      setEditingBaseCell({
                        ...editingBaseCell,
                        room: e.target.value,
                      })
                    }
                    className="w-full rounded-md border border-[#E2E8F0] bg-white px-3 py-2 font-mono text-sm"
                  />
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  type="submit"
                  className="rounded-md bg-[#2563EB] px-4 py-1.5 text-sm font-medium text-white"
                >
                  Сохранить урок
                </button>
                <button
                  type="button"
                  onClick={handleDeleteBaseCell}
                  className="rounded-md border border-[#E2E8F0] px-3 py-1.5 text-sm text-[#B91C1C]"
                >
                  Очистить слот
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-5">
            {[1, 2, 3, 4, 5].map((dow) => (
              <div
                key={dow}
                className="overflow-hidden rounded-lg border border-[#E2E8F0] bg-white"
              >
                <div className="border-b border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-sm font-semibold text-[#0F172A]">
                  {DAY_NAMES_FULL[dow]}
                </div>
                <div className="divide-y divide-[#E2E8F0]">
                  {initialBellSchedule.map((b) => {
                    const row = scheduleBase.find(
                      (s) =>
                        s.class_name === baseClass &&
                        s.day_of_week === dow &&
                        s.lesson_number === b.lesson_number
                    );
                    return (
                      <button
                        key={b.lesson_number}
                        type="button"
                        onClick={() =>
                          setEditingBaseCell({
                            day_of_week: dow,
                            lesson_number: b.lesson_number,
                            subject: row?.subject ?? "",
                            room: row?.room ?? "",
                            teacher_id: row?.teacher_id ?? teachers[0]?.id ?? "",
                          })
                        }
                        className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-xs hover:bg-[#F8FAFC]"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="font-mono font-semibold text-[#64748B] tabular-nums">
                            {b.lesson_number}.
                          </span>
                          <span
                            className={
                              row
                                ? "truncate font-medium text-[#0F172A]"
                                : "text-[#94A3B8]"
                            }
                          >
                            {row ? row.subject : "— пусто —"}
                          </span>
                        </div>
                        {row?.room && (
                          <span className="shrink-0 font-mono text-[11px] text-[#64748B] tabular-nums">
                            {row.room}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </main>
  );
}
