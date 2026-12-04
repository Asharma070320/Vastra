import type { OrderLine } from '../orders/types';

export type InvoiceStatus = 'issued' | 'cancelled';

export type Invoice = {
  id: string;
  /** Shown to people, e.g. "INV-1001". The server will own numbering later. */
  number: string;
  orderId: string;
  orderNumber: string;
  customerId: string;
  customerName: string;
  /** Only what was dispatched and not yet billed. */
  lines: OrderLine[];
  discountPercent: number;
  gstPercent: number;
  /** "YYYY-MM-DD". */
  issueDate: string;
  /** "YYYY-MM-DD". */
  dueDate: string;
  notes: string;
  status: InvoiceStatus;
  createdAt: number;
};

export type NewInvoice = Omit<
  Invoice,
  'id' | 'number' | 'status' | 'createdAt'
>;

export type PaymentMode = 'cash' | 'upi' | 'bank' | 'cheque' | 'other';

export type Payment = {
  id: string;
  invoiceId: string;
  amount: number;
  mode: PaymentMode;
  /** UPI reference, UTR or cheque number. */
  reference: string;
  note: string;
  at: number;
};

export type NewPayment = Omit<Payment, 'id' | 'invoiceId' | 'at'>;

/** How an invoice stands against what has been received. */
export type PaymentStatus = 'unpaid' | 'partial' | 'paid' | 'overdue';
