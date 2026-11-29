export const DAY_NAMES_FULL: Record<number, string> = {
  1: "Понедельник",
  2: "Вторник",
  3: "Среда",
  4: "Четверг",
  5: "Пятница",
  6: "Суббота",
  7: "Воскресенье",
};

export const DAY_NAMES_SHORT: Record<number, string> = {
  1: "Пн",
  2: "Вт",
  3: "Ср",
  4: "Чт",
  5: "Пт",
  6: "Сб",
  7: "Вс",
};

export const SCHOOL_TIMEZONE = "Asia/Vladivostok";

export function getSchoolNowMinutes(d: Date = new Date()): number {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: SCHOOL_TIMEZONE,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(d);
  const hour = Number(parts.find((p) => p.type === "hour")?.value ?? 0);
  const minute = Number(parts.find((p) => p.type === "minute")?.value ?? 0);
  return hour * 60 + minute;
}

export function toIsoDateLocal(d: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: SCHOOL_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(d);
}

export function parseIsoDateLocal(isoDate: string): Date {
  const [y, m, d] = isoDate.split("-").map(Number);
  return new Date(y, m - 1, d, 12, 0, 0, 0);
}

/**
 * Возвращает день недели в стандарте ISO: 1 = Пн .. 5 = Пт, 6 = Сб, 7 = Вс
 */
export function getIsoDayOfWeek(isoDate: string): number {
  const d = parseIsoDateLocal(isoDate);
  const jsDay = d.getDay(); // 0 = Sun .. 6 = Sat
  return jsDay === 0 ? 7 : jsDay;
}

export function addDaysIso(isoDate: string, days: number): string {
  const d = parseIsoDateLocal(isoDate);
  d.setDate(d.getDate() + days);
  return toIsoDateLocal(d);
}

/**
 * Возвращает массив 5 дат (Пн–Пт) для учебной недели, в которую попадает isoDate.
 * Если isoDate — суббота или воскресенье, возвращает следующую учебную неделю (ближайший Пн–Пт),
 * чтобы режим «Вся неделя» в выходные сразу показывал актуальную ближайшую неделю.
 */
export function getSchoolWeekDates(isoDate: string): string[] {
  const dow = getIsoDayOfWeek(isoDate);
  const mondayOffset = dow >= 6 ? 8 - dow : 1 - dow;
  const monday = addDaysIso(isoDate, mondayOffset);
  return [0, 1, 2, 3, 4].map((offset) => addDaysIso(monday, offset));
}

export function getNextSchoolDate(fromIsoDate: string): string {
  let cursor = addDaysIso(fromIsoDate, 1);
  while (getIsoDayOfWeek(cursor) > 5) {
    cursor = addDaysIso(cursor, 1);
  }
  return cursor;
}

export function formatRuDate(isoDate: string): string {
  const d = parseIsoDateLocal(isoDate);
  return d.toLocaleDateString("ru-RU", {
    day: "numeric",
    month: "long",
  });
}

export function formatRuDateShort(isoDate: string): string {
  const d = parseIsoDateLocal(isoDate);
  return d.toLocaleDateString("ru-RU", {
    day: "2-digit",
    month: "2-digit",
  });
}

export function timeToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

export function getRuOrdinalGenitive(n: number): string {
  switch (n) {
    case 1:
      return "1-го";
    case 2:
      return "2-го";
    case 3:
      return "3-го";
    case 4:
      return "4-го";
    case 5:
      return "5-го";
    case 6:
      return "6-го";
    case 7:
      return "7-го";
    default:
      return `${n}-го`;
  }
}

export function formatLateStartLabel(lessonNumber: number): string {
  const prep = lessonNumber === 2 ? "со" : "с";
  return `Начало занятий ${prep} ${getRuOrdinalGenitive(lessonNumber)} урока`;
}
