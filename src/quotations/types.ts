import type { OrderLine } from '../orders/types';

export type QuotationStatus =
  | 'draft'
  | 'sent'
  | 'accepted'
  | 'rejected'
  | 'converted';

export type QuotationAction = 'send' | 'accept' | 'reject';

/** What an offer said before it was changed after being sent. */
export type QuotationRevision = Pick<
  Quotation,
  'lines' | 'discountPercent' | 'gstPercent' | 'validUntil' | 'notes'
> & {
  /** 1 for the first version sent. */
  revision: number;
  /** When it was replaced by the next version. */
  replacedAt: number;
};

export type Quotation = {
  id: string;
  /** Shown to people, e.g. "QT-1001". */
  number: string;
  customerId: string;
  customerName: string;
  lines: OrderLine[];
  discountPercent: number;
  gstPercent: number;
  /** "YYYY-MM-DD" the offer holds until. */
  validUntil: string;
  notes: string;
  status: QuotationStatus;
  /** Which version this is; absent on older records, meaning 1. */
  revision?: number;
  /** Earlier versions that had already been sent, oldest first. */
  revisions?: QuotationRevision[];
  /** The order made from this quotation, once converted. */
  orderId?: string;
  createdAt: number;
};

export type NewQuotation = Omit<
  Quotation,
  'id' | 'number' | 'status' | 'orderId' | 'createdAt'
>;
