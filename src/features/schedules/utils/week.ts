const pad = (n: number) => String(n).padStart(2, '0');

/** Local-time `YYYY-MM-DD` (avoids the UTC shift of `toISOString`). */
export function toIsoDate(date: Date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function addDays(date: Date, days: number) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

/** Monday of the week containing `date`. */
export function getWeekStart(date: Date) {
  const monday = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const offset = (monday.getDay() + 6) % 7; // Mon = 0 … Sun = 6
  return addDays(monday, -offset);
}

/** The 7 days (Mon → Sun) of the week starting at `weekStart`. */
export function getWeekDays(weekStart: Date) {
  return Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
}

export const formatDayMonth = (date: Date) => `${pad(date.getDate())}/${pad(date.getMonth() + 1)}`;

export function formatWeekLabel(weekStart: Date) {
  const end = addDays(weekStart, 6);
  return `${formatDayMonth(weekStart)} - ${formatDayMonth(end)}/${end.getFullYear()}`;
}
