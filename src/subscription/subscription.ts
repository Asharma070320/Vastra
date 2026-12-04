import { toIsoDate } from '../orders/dates';

export type PlanLimits = { employees: number; branches: number };

export type Subscription = {
  plan: string;
  /** "YYYY-MM-DD". */
  startedOn: string;
  /** Last day the plan works, "YYYY-MM-DD". */
  renewsOn: string;
  limits: PlanLimits;
};

export type SubscriptionState = 'active' | 'expiring' | 'expired';

/** From this many days before the end, the app warns the owner. */
export const EXPIRY_WARNING_DAYS = 14;

const DAY_MS = 24 * 60 * 60 * 1000;

const dayNumber = (iso: string): number => {
  const [year, month, day] = iso.split('-').map(Number);
  return Date.UTC(year, month - 1, day) / DAY_MS;
};

/** Whole days from today to the last day of the plan; negative once over. */
export function daysLeft(subscription: Subscription, today: Date): number {
  return dayNumber(subscription.renewsOn) - dayNumber(toIsoDate(today));
}

export function stateOf(days: number): SubscriptionState {
  if (days < 0) {
    return 'expired';
  }
  return days <= EXPIRY_WARNING_DAYS ? 'expiring' : 'active';
}

export type Usage = {
  used: number;
  limit: number;
  /** 0-100, for a progress bar. */
  percent: number;
  /** Over the plan's limit. */
  over: boolean;
};

export function usageOf(used: number, limit: number): Usage {
  const percent = limit > 0 ? Math.min(100, (used / limit) * 100) : 100;
  return { used, limit, percent, over: used > limit };
}

/** "47 days left", "Ends today", "Ended 3 days ago". */
export function daysLeftText(days: number): string {
  if (days === 0) {
    return 'Ends today';
  }
  const count = Math.abs(days);
  const unit = count === 1 ? 'day' : 'days';
  return days > 0 ? `${count} ${unit} left` : `Ended ${count} ${unit} ago`;
}
