import type { OrderLine } from '../orders/types';

export type QuotationStatus =
  | 'draft'
  | 'sent'
  | 'accepted'
  | 'rejected'
  | 'converted';

export type QuotationAction = 'send' | 'accept' | 'reject';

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
  /** The order made from this quotation, once converted. */
  orderId?: string;
  createdAt: number;
};

export type NewQuotation = Omit<
  Quotation,
  'id' | 'number' | 'status' | 'orderId' | 'createdAt'
>;
