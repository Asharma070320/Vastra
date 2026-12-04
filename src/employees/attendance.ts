import type { AttendanceRecord, AttendanceStatus } from './types';

export const STATUS_LABEL: Record<AttendanceStatus, string> = {
  present: 'Present',
  half: 'Half day',
  absent: 'Absent',
};

export const STATUSES: AttendanceStatus[] = ['present', 'half', 'absent'];

/** "2026-12-04" -> "2026-12". */
export const monthOf = (isoDate: string): string => isoDate.slice(0, 7);

/** Days in a "YYYY-MM" month. */
export function daysInMonth(month: string): number {
  const [year, m] = month.split('-').map(Number);
  return new Date(year, m, 0).getDate();
}

/**
 * Marks a day. Tapping the status already set clears it, so a slip can be
 * undone. One record per employee per day.
 */
export function mark(
  records: readonly AttendanceRecord[],
  employeeId: string,
  date: string,
  status: AttendanceStatus,
): AttendanceRecord[] {
  const same = (r: AttendanceRecord) =>
    r.employeeId === employeeId && r.date === date;
  const current = records.find(same);
  const rest = records.filter(r => !same(r));
  return current?.status === status
    ? rest
    : [...rest, { employeeId, date, status }];
}

export const statusOn = (
  records: readonly AttendanceRecord[],
  employeeId: string,
  date: string,
): AttendanceStatus | undefined =>
  records.find(r => r.employeeId === employeeId && r.date === date)?.status;

export type MonthSummary = {
  present: number;
  half: number;
  absent: number;
  /** Days that count towards pay: present, plus half for each half day. */
  paidDays: number;
};

export function summaryFor(
  records: readonly AttendanceRecord[],
  employeeId: string,
  month: string,
): MonthSummary {
  const mine = records.filter(
    r => r.employeeId === employeeId && monthOf(r.date) === month,
  );
  const count = (s: AttendanceStatus) =>
    mine.filter(r => r.status === s).length;
  const present = count('present');
  const half = count('half');
  return {
    present,
    half,
    absent: count('absent'),
    paidDays: present + half / 2,
  };
}

/** Pay earned so far: a day's pay is the monthly salary over the days in the month. */
export function earnedSalary(
  monthlySalary: number,
  summary: MonthSummary,
  month: string,
): number {
  if (!(monthlySalary > 0)) {
    return 0;
  }
  const perDay = monthlySalary / daysInMonth(month);
  return Math.round(perDay * summary.paidDays * 100) / 100;
}
