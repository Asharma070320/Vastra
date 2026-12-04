export type ReturnKind = 'sales' | 'purchase';

export type ReturnReason =
  | 'Damaged'
  | 'Wrong item'
  | 'Quality issue'
  | 'Excess'
  | 'Other';

/** One returned item. Sales lines carry a design; purchase lines are free text. */
export type ReturnLine = {
  /** The design id (sales) or the item name (purchase); unique within a note. */
  key: string;
  name: string;
  qty: number;
  rate: number;
};

/** A credit note (sales return) or debit note (purchase return). */
export type ReturnNote = {
  id: string;
  kind: ReturnKind;
  /** Shown to people, e.g. "SR-1001" or "PR-1001". */
  number: string;
  /** The invoice or purchase order being returned against. */
  sourceId: string;
  sourceNumber: string;
  partyId: string;
  partyName: string;
  lines: ReturnLine[];
  discountPercent: number;
  gstPercent: number;
  reason: ReturnReason;
  note: string;
  createdAt: number;
};

export type NewReturn = Omit<ReturnNote, 'id' | 'number' | 'createdAt'>;
