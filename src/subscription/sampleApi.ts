import { toIsoDate } from '../orders/dates';
import type { Subscription } from './subscription';

/**
 * SAMPLE DATA. Stands in for the server, which owns the real subscription.
 * Replace `fetchSubscription` with the real call; the screen does not change.
 */
export function fetchSubscription(today: Date): Subscription {
  const start = new Date(today.getFullYear(), today.getMonth() - 10, 1);
  const end = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate() + 47,
  );
  return {
    plan: 'Business',
    startedOn: toIsoDate(start),
    renewsOn: toIsoDate(end),
    limits: { employees: 10, branches: 2 },
  };
}
