import type { Permission } from '../config/permissions';
import { orderTotals, OrderTotals } from '../orders/totals';
import type {
  PurchaseAction,
  PurchaseLine,
  PurchaseOrder,
  PurchaseStatus,
} from './types';

export const STATUS_LABEL: Record<PurchaseStatus, string> = {
  pending: 'Pending approval',
  approved: 'Approved',
  partial: 'Partly received',
  received: 'Received',
  rejected: 'Rejected',
  cancelled: 'Cancelled',
};

export const ACTION_LABEL: Record<PurchaseAction, string> = {
  approve: 'Approve',
  reject: 'Reject',
  cancel: 'Cancel order',
};

const ACTION_RESULT: Record<PurchaseAction, PurchaseStatus> = {
  approve: 'approved',
  reject: 'rejected',
  cancel: 'cancelled',
};

const ACTION_PERMISSION: Record<PurchaseAction, Permission> = {
  approve: 'purchase.approve',
  reject: 'purchase.approve',
  cancel: 'purchase.create',
};

/** Once goods have arrived, the order can no longer be cancelled here. */
const ACTIONS_BY_STATUS: Record<PurchaseStatus, PurchaseAction[]> = {
  pending: ['approve', 'reject', 'cancel'],
  approved: ['cancel'],
  partial: [],
  received: [],
  rejected: [],
  cancelled: [],
};

/** What this user may do to an order in this status. */
export function availableActions(
  status: PurchaseStatus,
  can: (permission: Permission) => boolean,
): PurchaseAction[] {
  return ACTIONS_BY_STATUS[status].filter(action =>
    can(ACTION_PERMISSION[action]),
  );
}

/** The order after the action, or the same order if it is not allowed. */
export function applyAction(
  order: PurchaseOrder,
  action: PurchaseAction,
  now: number,
): PurchaseOrder {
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

export const isReceivable = (order: PurchaseOrder) =>
  order.status === 'approved' || order.status === 'partial';

export const remaining = (line: PurchaseLine) =>
  Math.max(0, line.qty - line.received);

/** Why a receipt cannot be saved, or null. One quantity per line, in order. */
export function validateReceipt(
  order: PurchaseOrder,
  quantities: number[],
): string | null {
  if (quantities.every(q => !(q > 0))) {
    return 'Enter the quantity that arrived';
  }
  const tooMuch = order.lines.find(
    (line, i) => quantities[i] > remaining(line),
  );
  return tooMuch ? `${tooMuch.name}: more than is still due` : null;
}

/** Adds what arrived; the order becomes received once every line is complete. */
export function applyReceipt(
  order: PurchaseOrder,
  quantities: number[],
  now: number,
): PurchaseOrder {
  if (!isReceivable(order) || validateReceipt(order, quantities) !== null) {
    return order;
  }
  const lines = order.lines.map((line, i) => ({
    ...line,
    received: line.received + (quantities[i] > 0 ? quantities[i] : 0),
  }));
  const status: PurchaseStatus = lines.every(l => remaining(l) === 0)
    ? 'received'
    : 'partial';
  const changed = status !== order.status;
  return {
    ...order,
    lines,
    status,
    timeline: changed
      ? [...order.timeline, { status, at: now }]
      : order.timeline,
  };
}

export const purchaseTotals = (order: {
  lines: PurchaseLine[];
  gstPercent: number;
}): OrderTotals => orderTotals(order.lines, 0, order.gstPercent);

/** Value of what has actually arrived, with GST. */
export function receivedValue(order: PurchaseOrder): number {
  const arrived = order.lines.map(l => ({ qty: l.received, rate: l.rate }));
  return orderTotals(arrived, 0, order.gstPercent).total;
}

export type PurchaseGroup = 'all' | 'pending' | 'open' | 'received' | 'closed';

export const PURCHASE_GROUPS: { id: PurchaseGroup; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'pending', label: 'Pending' },
  { id: 'open', label: 'To receive' },
  { id: 'received', label: 'Received' },
  { id: 'closed', label: 'Closed' },
];

const GROUP_STATUSES: Record<
  Exclude<PurchaseGroup, 'all'>,
  PurchaseStatus[]
> = {
  pending: ['pending'],
  open: ['approved', 'partial'],
  received: ['received'],
  closed: ['rejected', 'cancelled'],
};

export function inGroup(status: PurchaseStatus, group: PurchaseGroup): boolean {
  return group === 'all' || GROUP_STATUSES[group].includes(status);
}

/** "PO-1001" for the first order, then one more than the highest so far. */
export function nextPurchaseNumber(orders: PurchaseOrder[]): string {
  const highest = orders.reduce((max, o) => {
    const n = Number(o.number.replace(/^PO-/, ''));
    return Number.isFinite(n) ? Math.max(max, n) : max;
  }, 1000);
  return `PO-${highest + 1}`;
}

/** What a supplier has sent so far, across their orders. */
export function supplierSummary(orders: PurchaseOrder[], supplierId: string) {
  const theirs = orders.filter(o => o.supplierId === supplierId);
  return {
    orders: theirs,
    receivedValue: theirs.reduce((sum, o) => sum + receivedValue(o), 0),
  };
}
