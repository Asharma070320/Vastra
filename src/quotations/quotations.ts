import { formatDisplayDate, parseDeliveryDate } from '../orders/dates';
import type { Customer, NewOrder, OrderLine } from '../orders/types';
import { orderTotals } from '../orders/totals';
import type {
  NewQuotation,
  Quotation,
  QuotationAction,
  QuotationStatus,
} from './types';

export const STATUS_LABEL: Record<QuotationStatus, string> = {
  draft: 'Draft',
  sent: 'Sent',
  accepted: 'Accepted',
  rejected: 'Rejected',
  converted: 'Ordered',
};

export const ACTION_LABEL: Record<QuotationAction, string> = {
  send: 'MARK AS SENT',
  accept: 'ACCEPTED',
  reject: 'REJECTED',
};

const NEXT: Record<QuotationAction, QuotationStatus> = {
  send: 'sent',
  accept: 'accepted',
  reject: 'rejected',
};

/** Which actions make sense from each status. */
const ALLOWED: Record<QuotationStatus, QuotationAction[]> = {
  draft: ['send'],
  sent: ['accept', 'reject'],
  accepted: [],
  rejected: [],
  converted: [],
};

export const availableActions = (status: QuotationStatus) => ALLOWED[status];
export const statusAfter = (action: QuotationAction) => NEXT[action];

/** An offer is expired once its date has passed without an answer. */
export function isExpired(q: Quotation, today: string): boolean {
  return (q.status === 'draft' || q.status === 'sent') && q.validUntil < today;
}

/** Can become an order: not already one, not turned down, still valid. */
export function canConvert(q: Quotation, today: string): boolean {
  return (
    (q.status === 'draft' || q.status === 'sent' || q.status === 'accepted') &&
    q.validUntil >= today
  );
}

export function nextQuotationNumber(list: readonly Quotation[]): string {
  const highest = list.reduce((max, q) => {
    const value = Number(q.number.split('-')[1]);
    return Number.isFinite(value) ? Math.max(max, value) : max;
  }, 1000);
  return `QT-${highest + 1}`;
}

export const quotationTotal = (
  q: Pick<Quotation, 'lines' | 'discountPercent' | 'gstPercent'>,
) => orderTotals(q.lines, q.discountPercent, q.gstPercent).total;

export type QuotationForm = {
  customer: Customer | null;
  lines: OrderLine[];
  discount: string;
  gst: string;
  validText: string;
  notes: string;
};

export type QuotationErrors = Partial<
  Record<'customer' | 'lines' | 'validUntil', string>
>;

export function validateQuotation(
  form: QuotationForm,
  today: Date,
): QuotationErrors {
  const errors: QuotationErrors = {};
  if (!form.customer) {
    errors.customer = 'Select a customer';
  }
  if (form.lines.length === 0) {
    errors.lines = 'Add at least one design';
  } else if (form.lines.some(l => l.rate <= 0)) {
    errors.lines = 'Every design needs a rate';
  }
  if (!parseDeliveryDate(form.validText, today)) {
    errors.validUntil = 'Use a date from today, like 25/12/2026';
  }
  return errors;
}

/** Call only after `validateQuotation` finds no errors. */
export function toNewQuotation(form: QuotationForm, today: Date): NewQuotation {
  return {
    customerId: form.customer?.id ?? '',
    customerName: form.customer?.name ?? '',
    lines: form.lines,
    discountPercent: Number(form.discount) || 0,
    gstPercent: Number(form.gst) || 0,
    validUntil: parseDeliveryDate(form.validText, today) ?? '',
    notes: form.notes.trim(),
  };
}

/** Only an offer that has not been answered can be changed. */
export const canEdit = (q: Pick<Quotation, 'status'>): boolean =>
  q.status === 'draft' || q.status === 'sent';

/**
 * Applies an edit. Changing an offer that was already sent keeps what the
 * customer saw as an earlier revision and bumps the version; a draft was
 * never seen, so it is simply changed. Either way it goes back to draft.
 */
export function revise(
  q: Quotation,
  input: NewQuotation,
  now: number,
): Quotation {
  const current = q.revision ?? 1;
  const wasSent = q.status === 'sent';
  return {
    ...q,
    ...input,
    status: 'draft',
    revision: wasSent ? current + 1 : current,
    revisions: wasSent
      ? [
          ...(q.revisions ?? []),
          {
            revision: current,
            replacedAt: now,
            lines: q.lines,
            discountPercent: q.discountPercent,
            gstPercent: q.gstPercent,
            validUntil: q.validUntil,
            notes: q.notes,
          },
        ]
      : q.revisions,
  };
}

/** The form filled in from a saved quotation, for editing. */
export function formFrom(
  q: Quotation,
  customer: Customer | null,
): QuotationForm {
  return {
    customer,
    lines: q.lines,
    discount: q.discountPercent ? String(q.discountPercent) : '',
    gst: String(q.gstPercent),
    validText: formatDisplayDate(q.validUntil),
    notes: q.notes,
  };
}

/** The order a quotation turns into, at the quoted prices. */
export const toNewOrder = (q: Quotation): NewOrder => ({
  customerId: q.customerId,
  customerName: q.customerName,
  lines: q.lines,
  discountPercent: q.discountPercent,
  gstPercent: q.gstPercent,
  deliveryDate: '',
  notes: `From quotation ${q.number}${q.notes ? ` · ${q.notes}` : ''}`,
});

/** Plain text, for sharing by WhatsApp or SMS. */
export function quotationText(q: Quotation): string {
  const totals = orderTotals(q.lines, q.discountPercent, q.gstPercent);
  return [
    `Quotation ${q.number}`,
    `For: ${q.customerName}`,
    ...q.lines.map(l => `${l.name} × ${l.qty} @ ${l.rate}`),
    `Total (incl. GST): ${totals.total}`,
    `Valid until: ${formatDisplayDate(q.validUntil)}`,
  ].join('\n');
}
