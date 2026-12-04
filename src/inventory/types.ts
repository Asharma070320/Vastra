/** Where a quantity sits. Each bucket is shown separately, never mixed. */
export type Bucket =
  | 'available'
  | 'reserved'
  | 'damaged'
  | 'rejected'
  | 'karigar';

export const BUCKETS: readonly Bucket[] = [
  'available',
  'reserved',
  'damaged',
  'rejected',
  'karigar',
];

export type Warehouse = { id: string; name: string };

export type MovementKind =
  | 'inward'
  | 'outward'
  | 'transfer'
  | 'reserve'
  | 'release'
  | 'adjustment';

/**
 * One signed change to one bucket in one warehouse. Stock is never stored as
 * a number; it is the sum of these entries, so every figure has a history.
 */
export type StockEntry = {
  id: string;
  movementId: string;
  designId: string;
  warehouseId: string;
  bucket: Bucket;
  delta: number;
  kind: MovementKind;
  note: string;
  at: number;
};

/** What the movement form supplies. */
export type MovementInput = {
  kind: MovementKind;
  designId: string;
  warehouseId: string;
  /** Transfers only. */
  toWarehouseId?: string;
  /** Inward and outward only; everything else works on available stock. */
  bucket: Bucket;
  /** Positive, except for adjustments where a minus removes stock. */
  qty: number;
  note: string;
};

export type StockLevels = Record<Bucket, number>;

export type CountStatus = 'pending' | 'approved' | 'rejected';

export type CountLine = {
  designId: string;
  name: string;
  /** What the app expected to find. */
  system: number;
  /** What was actually counted. */
  counted: number;
};

export type StockCount = {
  id: string;
  number: string;
  warehouseId: string;
  lines: CountLine[];
  status: CountStatus;
  createdAt: number;
  decidedAt?: number;
};

export type NewStockCount = Pick<StockCount, 'warehouseId' | 'lines'>;
