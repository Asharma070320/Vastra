import { formatDisplayDate, toIsoDate } from '../orders/dates';
import { orderTotals } from '../orders/totals';
import type { OrderTotals } from '../orders/totals';
import type { Order, OrderLine } from '../orders/types';
import { dispatchedQty } from '../packing/packing';
import type { Package } from '../packing/types';
import type {
  Invoice,
  NewPayment,
  Payment,
  PaymentMode,
  PaymentStatus,
} from './types';

const round2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

/** "2026-12-04" plus 30 days -> "2027-01-03". */
export function addDays(iso: string, days: number): string {
  const [year, month, day] = iso.split('-').map(Number);
  return toIsoDate(new Date(year, month - 1, day + days));
}

const live = (invoices: readonly Invoice[]) =>
  invoices.filter(invoice => invoice.status === 'issued');

/** Pieces of a design already billed for an order (cancelled bills do not count). */
export function invoicedQty(
  invoices: readonly Invoice[],
  orderId: string,
  designId: string,
): number {
  return live(invoices)
    .filter(invoice => invoice.orderId === orderId)
    .flatMap(invoice => invoice.lines)
    .filter(line => line.designId === designId)
    .reduce((sum, line) => sum + line.qty, 0);
}

/** What can be billed for an order: sent out, and not billed yet. */
export function invoiceableLines(
  order: Order,
  packages: readonly Package[],
  invoices: readonly Invoice[],
): OrderLine[] {
  return order.lines
    .map(line => ({
      ...line,
      qty:
        dispatchedQty(packages, order.id, line.designId) -
        invoicedQty(invoices, order.id, line.designId),
    }))
    .filter(line => line.qty > 0);
}

/** Orders with dispatched pieces that have not been billed. */
export function invoiceableOrders(
  orders: readonly Order[],
  packages: readonly Package[],
  invoices: readonly Invoice[],
): Order[] {
  return orders.filter(
    order => invoiceableLines(order, packages, invoices).length > 0,
  );
}

export const invoiceTotals = (
  invoice: Pick<Invoice, 'lines' | 'discountPercent' | 'gstPercent'>,
): OrderTotals =>
  orderTotals(invoice.lines, invoice.discountPercent, invoice.gstPercent);

export const paymentsFor = (
  payments: readonly Payment[],
  invoiceId: string,
): Payment[] => payments.filter(payment => payment.invoiceId === invoiceId);

export const paidOf = (
  payments: readonly Payment[],
  invoiceId: string,
): number =>
  round2(
    paymentsFor(payments, invoiceId).reduce((sum, p) => sum + p.amount, 0),
  );

/** What is still to be received on an invoice. */
export function balanceOf(
  invoice: Invoice,
  payments: readonly Payment[],
): number {
  return round2(
    Math.max(0, invoiceTotals(invoice).total - paidOf(payments, invoice.id)),
  );
}

/** Overdue wins over partial: a late bill is late whatever was paid. */
export function paymentStatus(
  invoice: Invoice,
  payments: readonly Payment[],
  today: Date,
): PaymentStatus {
  const balance = balanceOf(invoice, payments);
  if (balance === 0) {
    return 'paid';
  }
  if (invoice.dueDate < toIsoDate(today)) {
    return 'overdue';
  }
  return paidOf(payments, invoice.id) > 0 ? 'partial' : 'unpaid';
}

export const PAYMENT_LABEL: Record<PaymentStatus, string> = {
  unpaid: 'Unpaid',
  partial: 'Part paid',
  paid: 'Paid',
  overdue: 'Overdue',
};

export const MODE_LABEL: Record<PaymentMode, string> = {
  cash: 'Cash',
  upi: 'UPI',
  bank: 'Bank transfer',
  cheque: 'Cheque',
  other: 'Other',
};

export const PAYMENT_MODES: PaymentMode[] = [
  'cash',
  'upi',
  'bank',
  'cheque',
  'other',
];

const needsReference: PaymentMode[] = ['upi', 'bank', 'cheque'];

export const referenceLabel = (mode: PaymentMode) =>
  mode === 'cheque' ? 'Cheque number' : 'Reference / UTR';

export type PaymentErrors = { amount?: string; reference?: string };

export type Allocation = { invoice: Invoice; amount: number };

/** Open invoices of the same customer, the chosen one first, then oldest due. */
export function openInvoicesFor(
  chosen: Invoice,
  invoices: readonly Invoice[],
  payments: readonly Payment[],
): Invoice[] {
  const others = live(invoices)
    .filter(
      i =>
        i.customerId === chosen.customerId &&
        i.id !== chosen.id &&
        balanceOf(i, payments) > 0,
    )
    .sort(
      (a, b) => a.dueDate.localeCompare(b.dueDate) || a.createdAt - b.createdAt,
    );
  return [chosen, ...others].filter(i => balanceOf(i, payments) > 0);
}

/**
 * Spreads one receipt over the customer's open invoices: the chosen one
 * first, then the rest oldest due first. Anything beyond what is owed in
 * total is left out, so callers must check the amount first.
 */
export function allocateReceipt(
  chosen: Invoice,
  invoices: readonly Invoice[],
  payments: readonly Payment[],
  amount: number,
): Allocation[] {
  let left = round2(amount);
  const out: Allocation[] = [];
  for (const invoice of openInvoicesFor(chosen, invoices, payments)) {
    if (left <= 0) {
      break;
    }
    const part = Math.min(left, balanceOf(invoice, payments));
    out.push({ invoice, amount: round2(part) });
    left = round2(left - part);
  }
  return out;
}

/** Checks a receipt against what is still owed; empty result means valid. */
export function validatePayment(
  input: NewPayment,
  balance: number,
): PaymentErrors {
  const errors: PaymentErrors = {};
  if (!(input.amount > 0)) {
    errors.amount = 'Enter the amount received';
  } else if (input.amount > balance) {
    errors.amount = 'More than the balance due';
  }
  if (needsReference.includes(input.mode) && !input.reference.trim()) {
    errors.reference = `${referenceLabel(input.mode)} is required`;
  }
  return errors;
}

export type InvoiceErrors = { order?: string; dueDate?: string };

export function validateInvoice(
  order: Order | null,
  lines: readonly OrderLine[],
  dueDate: string | null,
): InvoiceErrors {
  const errors: InvoiceErrors = {};
  if (!order) {
    errors.order = 'Select an order';
  } else if (lines.length === 0) {
    errors.order = 'Nothing dispatched is left to bill';
  }
  if (!dueDate) {
    errors.dueDate = 'Enter a valid date, today or later (DD/MM/YYYY)';
  }
  return errors;
}

/** "INV-1001" for the first invoice, then one more than the highest so far. */
export function nextInvoiceNumber(invoices: readonly Invoice[]): string {
  const highest = invoices.reduce((max, invoice) => {
    const n = Number(invoice.number.replace(/^INV-/, ''));
    return Number.isFinite(n) ? Math.max(max, n) : max;
  }, 1000);
  return `INV-${highest + 1}`;
}

export type InvoiceGroup = 'all' | 'open' | 'overdue' | 'paid';

export const INVOICE_GROUPS: { id: InvoiceGroup; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'open', label: 'To collect' },
  { id: 'overdue', label: 'Overdue' },
  { id: 'paid', label: 'Paid' },
];

export function inGroup(status: PaymentStatus, group: InvoiceGroup): boolean {
  switch (group) {
    case 'all':
      return true;
    case 'open':
      return status !== 'paid';
    default:
      return status === group;
  }
}

export type Receivables = { outstanding: number; overdue: number };

/** Money still to collect, and how much of it is past due. */
export function receivables(
  invoices: readonly Invoice[],
  payments: readonly Payment[],
  today: Date,
): Receivables {
  return live(invoices).reduce<Receivables>(
    (sum, invoice) => {
      const balance = balanceOf(invoice, payments);
      const late = paymentStatus(invoice, payments, today) === 'overdue';
      return {
        outstanding: round2(sum.outstanding + balance),
        overdue: round2(sum.overdue + (late ? balance : 0)),
      };
    },
    { outstanding: 0, overdue: 0 },
  );
}

const rupees = (n: number) => `Rs ${n.toFixed(2)}`;

/** Plain-text invoice, for sharing by WhatsApp or SMS. */
export function invoiceText(
  invoice: Invoice,
  payments: readonly Payment[],
): string {
  const totals = invoiceTotals(invoice);
  const lines = [
    'TAX INVOICE',
    `Invoice: ${invoice.number}`,
    `Date: ${formatDisplayDate(invoice.issueDate)}`,
    `Due: ${formatDisplayDate(invoice.dueDate)}`,
    `Order: ${invoice.orderNumber}`,
    `Customer: ${invoice.customerName}`,
    '',
    'Items:',
    ...invoice.lines.map(
      line =>
        `- ${line.name} x ${line.qty} @ ${rupees(line.rate)} = ${rupees(
          line.qty * line.rate,
        )}`,
    ),
    '',
    `Subtotal: ${rupees(totals.subtotal)}`,
  ];
  if (totals.discount > 0) {
    lines.push(`Discount: -${rupees(totals.discount)}`);
  }
  lines.push(
    `GST ${invoice.gstPercent}%: ${rupees(totals.tax)}`,
    `Total: ${rupees(totals.total)}`,
    `Received: ${rupees(paidOf(payments, invoice.id))}`,
    `Balance due: ${rupees(balanceOf(invoice, payments))}`,
  );
  return lines.join('\n');
}
