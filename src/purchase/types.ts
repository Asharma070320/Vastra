export type PurchaseStatus =
  | 'pending'
  | 'approved'
  | 'partial'
  | 'received'
  | 'rejected'
  | 'cancelled';

export type PurchaseAction = 'approve' | 'reject' | 'cancel';

/** An item on a purchase order. Materials are free text, e.g. "Cotton 40s (m)". */
export type PurchaseLine = {
  name: string;
  qty: number;
  /** How much has arrived so far. */
  received: number;
  rate: number;
};

export type PurchaseTimelineEntry = { status: PurchaseStatus; at: number };

export type PurchaseOrder = {
  id: string;
  /** Shown to people, e.g. "PO-1001". */
  number: string;
  supplierId: string;
  supplierName: string;
  lines: PurchaseLine[];
  gstPercent: number;
  /** "YYYY-MM-DD", or "" when not set. */
  expectedDate: string;
  notes: string;
  status: PurchaseStatus;
  timeline: PurchaseTimelineEntry[];
  createdAt: number;
};

export type NewPurchase = Omit<
  PurchaseOrder,
  'id' | 'number' | 'status' | 'timeline' | 'createdAt'
>;
