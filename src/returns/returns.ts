import type { Invoice, Payment } from '../invoices/types';
import { orderTotals } from '../orders/totals';
import type { PurchaseOrder } from '../purchase/types';
import type {
  NewReturn,
  ReturnKind,
  ReturnLine,
  ReturnNote,
  ReturnReason,
} from './types';

export const REASONS: readonly ReturnReason[] = [
  'Damaged',
  'Wrong item',
  'Quality issue',
  'Excess',
  'Other',
];

export const KIND_COPY = {
  sales: {
    tab: 'Sales returns',
    prefix: 'SR',
    note: 'Credit note',
    party: 'Customer',
    pick: 'SELECT INVOICE',
    empty: 'No sales returns yet',
    effect: 'Returned pieces go back into stock and the customer is credited.',
  },
  purchase: {
    tab: 'Purchase returns',
    prefix: 'PR',
    note: 'Debit note',
    party: 'Supplier',
    pick: 'SELECT PURCHASE ORDER',
    empty: 'No purchase returns yet',
    effect: 'What you owe the supplier goes down by the value returned.',
  },
} as const;

export function nextReturnNumber(
  kind: ReturnKind,
  notes: readonly ReturnNote[],
): string {
  const prefix = KIND_COPY[kind].prefix;
  const highest = notes
    .filter(n => n.kind === kind)
    .reduce((max, n) => {
      const value = Number(n.number.split('-')[1]);
      return Number.isFinite(value) ? Math.max(max, value) : max;
    }, 1000);
  return `${prefix}-${highest + 1}`;
}

/** What has already come back against one invoice or purchase order, by line. */
export function returnedQty(
  notes: readonly ReturnNote[],
  kind: ReturnKind,
  sourceId: string,
): Record<string, number> {
  const out: Record<string, number> = {};
  for (const note of notes) {
    if (note.kind === kind && note.sourceId === sourceId) {
      for (const line of note.lines) {
        out[line.key] = (out[line.key] ?? 0) + line.qty;
      }
    }
  }
  return out;
}

export type ReturnableLine = ReturnLine & {
  /** Most that can still be returned. */
  max: number;
};

const remainingOf = (
  lines: { key: string; name: string; qty: number; rate: number }[],
  back: Record<string, number>,
): ReturnableLine[] =>
  lines
    .map(line => ({ ...line, max: line.qty - (back[line.key] ?? 0), qty: 0 }))
    .filter(line => line.max > 0);

/** Billed pieces of an invoice that have not been returned yet. */
export function returnableFromInvoice(
  invoice: Invoice,
  notes: readonly ReturnNote[],
): ReturnableLine[] {
  const back = returnedQty(notes, 'sales', invoice.id);
  return remainingOf(
    invoice.lines.map(l => ({
      key: l.designId,
      name: l.name,
      qty: l.qty,
      rate: l.rate,
    })),
    back,
  );
}

/** Received goods of a purchase order that have not been sent back yet. */
export function returnableFromPurchase(
  order: PurchaseOrder,
  notes: readonly ReturnNote[],
): ReturnableLine[] {
  const back = returnedQty(notes, 'purchase', order.id);
  return remainingOf(
    order.lines.map(l => ({
      key: l.name,
      name: l.name,
      qty: l.received,
      rate: l.rate,
    })),
    back,
  );
}

export const invoiceReturnable = (
  invoices: readonly Invoice[],
  notes: readonly ReturnNote[],
) =>
  invoices.filter(
    i => i.status === 'issued' && returnableFromInvoice(i, notes).length > 0,
  );

export const purchaseReturnable = (
  orders: readonly PurchaseOrder[],
  notes: readonly ReturnNote[],
) =>
  orders.filter(
    o =>
      o.status !== 'cancelled' && returnableFromPurchase(o, notes).length > 0,
  );

/** Money value of a note, with the source's discount and GST. */
export const returnTotal = (
  note: Pick<NewReturn, 'lines' | 'discountPercent' | 'gstPercent'>,
): number =>
  orderTotals(note.lines, note.discountPercent, note.gstPercent).total;

export type ReturnErrors = { source?: string; qty?: string };

/** Quantities typed per line key; blank or zero means not returned. */
export function validateReturn(
  hasSource: boolean,
  available: readonly ReturnableLine[],
  typed: Record<string, number>,
): ReturnErrors {
  if (!hasSource) {
    return { source: 'Select what you are returning against' };
  }
  const picked = available.filter(l => (typed[l.key] ?? 0) > 0);
  if (picked.length === 0) {
    return { qty: 'Enter a quantity to return' };
  }
  const over = picked.find(l => (typed[l.key] ?? 0) > l.max);
  if (over) {
    return { qty: `Only ${over.max} of ${over.name} can be returned` };
  }
  const fractional = picked.find(l => !Number.isInteger(typed[l.key]));
  return fractional ? { qty: 'Use whole numbers' } : {};
}

export const pickedLines = (
  available: readonly ReturnableLine[],
  typed: Record<string, number>,
): ReturnLine[] =>
  available
    .filter(l => (typed[l.key] ?? 0) > 0)
    .map(l => ({ key: l.key, name: l.name, rate: l.rate, qty: typed[l.key] }));

/** Plain text, for sharing by WhatsApp or SMS. */
export function returnText(note: ReturnNote): string {
  const copy = KIND_COPY[note.kind];
  return [
    `${copy.note} ${note.number}`,
    `${copy.party}: ${note.partyName}`,
    `Against: ${note.sourceNumber}`,
    ...note.lines.map(l => `${l.name} × ${l.qty} @ ${l.rate}`),
    `Reason: ${note.reason}`,
    `Value: ${returnTotal(note)}`,
  ].join('\n');
}

/**
 * A sales credit note settles part of its invoice just as a receipt does.
 * These stand-in receipts let balance and paid-status code count it without
 * touching the cash book, which only knows real money.
 */
export function creditAsPayments(notes: readonly ReturnNote[]): Payment[] {
  return notes
    .filter(n => n.kind === 'sales')
    .map(n => ({
      id: `credit:${n.id}`,
      invoiceId: n.sourceId,
      amount: returnTotal(n),
      mode: 'other',
      reference: n.number,
      note: 'Credit note',
      at: n.createdAt,
    }));
}
