import type { Period } from './types';

export const PERIODS: { id: Period; label: string }[] = [
  { id: 'today', label: 'Today' },
  { id: 'week', label: '7 days' },
  { id: 'month', label: '30 days' },
  { id: 'all', label: 'All time' },
];

export const PERIOD_LABEL: Record<Period, string> = {
  today: 'Today',
  week: 'Last 7 days',
  month: 'Last 30 days',
  all: 'All time',
};

const DAYS_BACK: Record<Period, number> = {
  today: 0,
  week: 6,
  month: 29,
  all: 0,
};

/** Start of the first day in the period, in device time; 0 for all time. */
export function periodStart(period: Period, now: Date): number {
  if (period === 'all') {
    return 0;
  }
  return new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() - DAYS_BACK[period],
  ).getTime();
}

export function inPeriod(at: number, period: Period, now: Date): boolean {
  return at >= periodStart(period, now) && at <= now.getTime();
}

const pad = (n: number) => String(n).padStart(2, '0');

export type Bucket = { label: string; start: number; end: number };

/**
 * Time slices for a trend chart: seven days for a week, five six-day slices
 * for a month. A single day or all time has no trend.
 */
export function trendBuckets(period: Period, now: Date): Bucket[] {
  if (period !== 'week' && period !== 'month') {
    return [];
  }
  const size = period === 'week' ? 1 : 6;
  const count = period === 'week' ? 7 : 5;
  const first = DAYS_BACK[period];
  return Array.from({ length: count }, (_, i) => {
    const from = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() - first + i * size,
    );
    const to = new Date(
      from.getFullYear(),
      from.getMonth(),
      from.getDate() + size,
    );
    return {
      label: `${pad(from.getDate())}/${pad(from.getMonth() + 1)}`,
      start: from.getTime(),
      end: to.getTime(),
    };
  });
}
