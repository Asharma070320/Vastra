const pad = (n: number) => String(n).padStart(2, '0');

/** "YYYY-MM-DD" in the device's own time zone. */
export function toIsoDate(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate(),
  )}`;
}

/**
 * Turns what the user typed ("25/12/2026") into "2026-12-25".
 * Returns null if it is not a real date, or is before today.
 */
export function parseDeliveryDate(text: string, today: Date): string | null {
  const match = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(text.trim());
  if (!match) {
    return null;
  }
  const [day, month, year] = [
    Number(match[1]),
    Number(match[2]),
    Number(match[3]),
  ];
  const date = new Date(year, month - 1, day);
  const real =
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day;
  if (!real) {
    return null;
  }
  const iso = toIsoDate(date);
  return iso >= toIsoDate(today) ? iso : null;
}

/** "2026-12-25" -> "25/12/2026"; "" stays "". */
export function formatDisplayDate(iso: string): string {
  const [year, month, day] = iso.split('-');
  return year && month && day ? `${day}/${month}/${year}` : '';
}

/** Day and time for the status timeline, e.g. "04/12/2026, 11:30". */
export function formatDateTime(timestamp: number): string {
  const d = new Date(timestamp);
  return `${pad(d.getDate())}/${pad(
    d.getMonth() + 1,
  )}/${d.getFullYear()}, ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
