import type { Permission } from '../config/permissions';
import type { Order, OrderAction, OrderStatus } from './types';

export const STATUS_LABEL: Record<OrderStatus, string> = {
  pending: 'Pending approval',
  approved: 'Approved',
  partial: 'Partly dispatched',
  fulfilled: 'Fulfilled',
  rejected: 'Rejected',
  cancelled: 'Cancelled',
};

export const ACTION_LABEL: Record<OrderAction, string> = {
  approve: 'Approve',
  reject: 'Reject',
  cancel: 'Cancel order',
};

const ACTION_RESULT: Record<OrderAction, OrderStatus> = {
  approve: 'approved',
  reject: 'rejected',
  cancel: 'cancelled',
};

const ACTION_PERMISSION: Record<OrderAction, Permission> = {
  approve: 'orders.approve',
  reject: 'orders.approve',
  cancel: 'orders.cancel',
};

/** Once goods have left, an order can no longer be cancelled here. */
const ACTIONS_BY_STATUS: Record<OrderStatus, OrderAction[]> = {
  pending: ['approve', 'reject', 'cancel'],
  approved: ['cancel'],
  partial: [],
  fulfilled: [],
  rejected: [],
  cancelled: [],
};

/** What this user may do to an order in this status. */
export function availableActions(
  status: OrderStatus,
  can: (permission: Permission) => boolean,
): OrderAction[] {
  return ACTIONS_BY_STATUS[status].filter(action =>
    can(ACTION_PERMISSION[action]),
  );
}

/** Returns the order after the action, or the same order if it is not allowed. */
export function applyAction(
  order: Order,
  action: OrderAction,
  now: number,
): Order {
  if (!ACTIONS_BY_STATUS[order.status].includes(action)) {
    return order;
  }
  const status = ACTION_RESULT[action];
  return {
    ...order,
    status,
    timeline: [...order.timeline, { status, at: now }],
  };
}

/**
 * Moves an approved order to partly dispatched or fulfilled as goods leave.
 * Returns the same order when nothing changes, so no empty history entries.
 */
export function applyFulfilment(
  order: Order,
  status: 'partial' | 'fulfilled',
  now: number,
): Order {
  const open = order.status === 'approved' || order.status === 'partial';
  if (!open || order.status === status) {
    return order;
  }
  return {
    ...order,
    status,
    timeline: [...order.timeline, { status, at: now }],
  };
}

export type StatusGroup =
  | 'all'
  | 'pending'
  | 'approved'
  | 'fulfilled'
  | 'closed';

export const STATUS_GROUPS: { id: StatusGroup; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'pending', label: 'Pending' },
  { id: 'approved', label: 'Approved' },
  { id: 'fulfilled', label: 'Dispatched' },
  { id: 'closed', label: 'Closed' },
];

const GROUP_STATUSES: Record<Exclude<StatusGroup, 'all'>, OrderStatus[]> = {
  pending: ['pending'],
  approved: ['approved'],
  fulfilled: ['partial', 'fulfilled'],
  closed: ['rejected', 'cancelled'],
};

export function inGroup(status: OrderStatus, group: StatusGroup): boolean {
  return group === 'all' || GROUP_STATUSES[group].includes(status);
}

/** "SO-1001" for the first order, then one more than the highest so far. */
export function nextOrderNumber(orders: Order[]): string {
  const highest = orders.reduce((max, o) => {
    const n = Number(o.number.replace(/^SO-/, ''));
    return Number.isFinite(n) ? Math.max(max, n) : max;
  }, 1000);
  return `SO-${highest + 1}`;
}
