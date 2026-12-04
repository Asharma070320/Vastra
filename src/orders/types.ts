export type Customer = {
  id: string;
  name: string;
  phone: string;
  city: string;
  gstin: string;
  address: string;
  createdAt: number;
};

export type NewCustomer = Omit<Customer, 'id' | 'createdAt'>;

export type OrderStatus =
  | 'pending'
  | 'approved'
  | 'partial'
  | 'fulfilled'
  | 'rejected'
  | 'cancelled';

export type OrderAction = 'approve' | 'reject' | 'cancel';

/** A design on an order. Name and rate are copied so old orders never change. */
export type OrderLine = {
  designId: string;
  name: string;
  qty: number;
  rate: number;
};

export type TimelineEntry = { status: OrderStatus; at: number };

export type Order = {
  id: string;
  /** Shown to people, e.g. "SO-1001". */
  number: string;
  customerId: string;
  customerName: string;
  lines: OrderLine[];
  discountPercent: number;
  gstPercent: number;
  /** "YYYY-MM-DD", or "" when not set. */
  deliveryDate: string;
  notes: string;
  status: OrderStatus;
  timeline: TimelineEntry[];
  createdAt: number;
};

export type NewOrder = Omit<
  Order,
  'id' | 'number' | 'status' | 'timeline' | 'createdAt'
>;
