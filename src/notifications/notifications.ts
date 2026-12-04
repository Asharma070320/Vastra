import { isLowStock, stockByDesign } from '../inventory/ledger';
import { addDays, balanceOf, paymentStatus } from '../invoices/invoices';
import { dispatchStage } from '../packing/dispatch';
import { isOverdue } from '../production/jobs';
import { toIsoDate } from '../orders/dates';
import { daysLeft, stateOf } from '../subscription/subscription';
import type { Subscription } from '../subscription/subscription';
import { formatMoney } from '../utils/format';
import type { Design } from '../catalog/types';
import type { StockCount, StockEntry } from '../inventory/types';
import type { Invoice, Payment } from '../invoices/types';
import type { Order } from '../orders/types';
import type { Package } from '../packing/types';
import type { JobSlip } from '../production/types';
import type { PurchaseOrder } from '../purchase/types';
import type {
  AppNotification,
  NotificationCategory,
  NotificationPrefs,
  Priority,
} from './types';

export const CATEGORIES: readonly {
  id: NotificationCategory;
  label: string;
  hint: string;
}[] = [
  {
    id: 'approvals',
    label: 'Approvals',
    hint: 'Orders, purchases and stock counts waiting for a decision',
  },
  { id: 'stock', label: 'Low stock', hint: 'Designs below their minimum' },
  {
    id: 'payments',
    label: 'Payments',
    hint: 'Invoices that are overdue or due soon',
  },
  {
    id: 'production',
    label: 'Production',
    hint: 'Job slips past their due date',
  },
  {
    id: 'dispatch',
    label: 'Dispatch',
    hint: 'Packages packed and ready to send',
  },
  {
    id: 'subscription',
    label: 'Subscription',
    hint: 'Your plan is ending or has ended',
  },
];

export const DEFAULT_PREFS: NotificationPrefs = {
  approvals: true,
  stock: true,
  payments: true,
  production: true,
  dispatch: true,
  subscription: true,
};

/** Invoices falling due within this many days are flagged. */
export const DUE_SOON_DAYS = 3;

/** A saved value, with anything missing or odd replaced by the default. */
export function normalizePrefs(saved: unknown): NotificationPrefs {
  const source =
    saved && typeof saved === 'object'
      ? (saved as Partial<Record<string, unknown>>)
      : {};
  const prefs = { ...DEFAULT_PREFS };
  for (const { id } of CATEGORIES) {
    if (typeof source[id] === 'boolean') {
      prefs[id] = source[id] as boolean;
    }
  }
  return prefs;
}

/** Read ids from storage; anything that is not text is dropped. */
export function normalizeRead(saved: unknown): string[] {
  return Array.isArray(saved)
    ? saved.filter((id): id is string => typeof id === 'string')
    : [];
}

/** Local midnight of "YYYY-MM-DD" as epoch ms. */
export function dayStart(iso: string): number {
  const [year, month, day] = iso.split('-').map(Number);
  return new Date(year, month - 1, day).getTime();
}

export type NotificationSources = {
  orders: readonly Order[];
  purchases: readonly PurchaseOrder[];
  counts: readonly StockCount[];
  entries: readonly StockEntry[];
  designs: readonly Design[];
  invoices: readonly Invoice[];
  payments: readonly Payment[];
  jobs: readonly JobSlip[];
  packages: readonly Package[];
  subscription: Subscription;
};

/**
 * Everything that needs attention right now, worked out from the app's own
 * records. An item disappears once the situation is dealt with.
 */
export function buildNotifications(
  s: NotificationSources,
  today: Date,
): AppNotification[] {
  const out: AppNotification[] = [];
  const todayIso = toIsoDate(today);
  const soonIso = addDays(todayIso, DUE_SOON_DAYS);

  for (const order of s.orders) {
    if (order.status === 'pending') {
      out.push({
        id: `approval:order:${order.id}`,
        category: 'approvals',
        priority: 'medium',
        title: `${order.number} needs approval`,
        body: `Order from ${order.customerName} is waiting for a decision.`,
        at: order.createdAt,
        target: { kind: 'order', orderId: order.id },
      });
    }
    if (order.status !== 'cancelled' && order.status !== 'rejected') {
      const packed = s.packages
        .filter(p => p.orderId === order.id && p.status === 'packed')
        .map(p => p.createdAt);
      if (packed.length > 0 && dispatchStage(order, s.packages) === 'to_send') {
        out.push({
          id: `dispatch:${order.id}`,
          category: 'dispatch',
          priority: 'medium',
          title: `${order.number} is ready to send`,
          body: `Packed for ${order.customerName}. Dispatch it when the transporter arrives.`,
          at: Math.max(...packed),
          target: { kind: 'dispatch', orderId: order.id },
        });
      }
    }
  }

  for (const po of s.purchases) {
    if (po.status === 'pending') {
      out.push({
        id: `approval:purchase:${po.id}`,
        category: 'approvals',
        priority: 'medium',
        title: `${po.number} needs approval`,
        body: `Purchase from ${po.supplierName} is waiting for a decision.`,
        at: po.createdAt,
        target: { kind: 'purchase', purchaseId: po.id },
      });
    }
  }

  for (const count of s.counts) {
    if (count.status === 'pending') {
      out.push({
        id: `approval:count:${count.id}`,
        category: 'approvals',
        priority: 'medium',
        title: `Stock count ${count.number} needs approval`,
        body: 'Counted quantities are waiting to be applied to stock.',
        at: count.createdAt,
        target: { kind: 'counts' },
      });
    }
  }

  const levels = stockByDesign(s.entries);
  const lastMove = new Map<string, number>();
  for (const e of s.entries) {
    lastMove.set(e.designId, Math.max(lastMove.get(e.designId) ?? 0, e.at));
  }
  for (const design of s.designs) {
    const available = levels.get(design.id)?.available ?? 0;
    if (isLowStock(available, design.minStock)) {
      out.push({
        id: `stock:${design.id}`,
        category: 'stock',
        priority: available <= 0 ? 'high' : 'medium',
        title:
          available <= 0
            ? `${design.name} is out of stock`
            : `${design.name} is low on stock`,
        body: `${available} available, minimum is ${design.minStock}.`,
        at: lastMove.get(design.id) ?? design.createdAt,
        target: { kind: 'stock', designId: design.id },
      });
    }
  }

  for (const invoice of s.invoices) {
    if (invoice.status !== 'issued') {
      continue;
    }
    const status = paymentStatus(invoice, s.payments, today);
    if (status === 'paid') {
      continue;
    }
    const balance = formatMoney(balanceOf(invoice, s.payments));
    if (status === 'overdue') {
      out.push({
        id: `payment:overdue:${invoice.id}`,
        category: 'payments',
        priority: 'high',
        title: `${invoice.number} is overdue`,
        body: `${invoice.customerName} still owes ${balance}.`,
        at: dayStart(invoice.dueDate),
        target: { kind: 'invoice', invoiceId: invoice.id },
      });
    } else if (invoice.dueDate <= soonIso) {
      out.push({
        id: `payment:due:${invoice.id}`,
        category: 'payments',
        priority: 'medium',
        title: `${invoice.number} is due soon`,
        body: `${balance} from ${invoice.customerName} is due on ${invoice.dueDate}.`,
        at: dayStart(invoice.dueDate),
        target: { kind: 'invoice', invoiceId: invoice.id },
      });
    }
  }

  for (const job of s.jobs) {
    if (isOverdue(job, todayIso)) {
      out.push({
        id: `production:overdue:${job.id}`,
        category: 'production',
        priority: 'high',
        title: `${job.number} is late`,
        body: `${job.designName} with ${job.karigarName} was due on ${job.dueDate}.`,
        at: dayStart(job.dueDate),
        target: { kind: 'job', jobId: job.id },
      });
    }
  }

  const days = daysLeft(s.subscription, today);
  const state = stateOf(days);
  if (state !== 'active') {
    out.push({
      id: `subscription:${state}`,
      category: 'subscription',
      priority: state === 'expired' ? 'high' : 'medium',
      title:
        state === 'expired' ? 'Your plan has ended' : 'Your plan ends soon',
      body: `The ${s.subscription.plan} plan ${
        state === 'expired' ? 'ended' : 'ends'
      } on ${s.subscription.renewsOn}. Contact Sparkroot to renew.`,
      at: dayStart(s.subscription.renewsOn),
      target: { kind: 'subscription' },
    });
  }

  return out;
}

const RANK: Record<Priority, number> = { high: 0, medium: 1, low: 2 };

/** Unread first, then the most urgent, then the newest. */
export function sortNotifications(
  items: readonly AppNotification[],
  read: ReadonlySet<string>,
): AppNotification[] {
  return [...items].sort(
    (a, b) =>
      Number(read.has(a.id)) - Number(read.has(b.id)) ||
      RANK[a.priority] - RANK[b.priority] ||
      b.at - a.at,
  );
}

/** Only the categories the user has switched on. */
export function visibleNotifications(
  items: readonly AppNotification[],
  prefs: NotificationPrefs,
): AppNotification[] {
  return items.filter(item => prefs[item.category]);
}

export const unreadCount = (
  items: readonly AppNotification[],
  read: ReadonlySet<string>,
): number => items.filter(item => !read.has(item.id)).length;

/** Keeps the saved list from growing for ever: newest entries win. */
export const MAX_READ_IDS = 500;
export const trimRead = (ids: readonly string[]): string[] =>
  ids.length > MAX_READ_IDS ? ids.slice(ids.length - MAX_READ_IDS) : [...ids];

/** "Just now", "5 min ago", "3 h ago", "2 days ago", else the date. */
export function timeAgo(at: number, now: number): string {
  const minutes = Math.floor((now - at) / 60000);
  if (minutes < 1) {
    return 'Just now';
  }
  if (minutes < 60) {
    return `${minutes} min ago`;
  }
  const hours = Math.floor(minutes / 60);
  if (hours < 24) {
    return `${hours} h ago`;
  }
  const days = Math.floor(hours / 24);
  if (days < 30) {
    return days === 1 ? '1 day ago' : `${days} days ago`;
  }
  const d = new Date(at);
  return `${String(d.getDate()).padStart(2, '0')}/${String(
    d.getMonth() + 1,
  ).padStart(2, '0')}/${d.getFullYear()}`;
}
