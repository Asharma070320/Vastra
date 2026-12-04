import {
  Bucket,
  BUCKETS,
  MovementInput,
  StockEntry,
  StockLevels,
} from './types';

export const emptyLevels = (): StockLevels => ({
  available: 0,
  reserved: 0,
  damaged: 0,
  rejected: 0,
  karigar: 0,
});

/** Stock of one design, in one warehouse or (without `warehouseId`) in all. */
export function stockOf(
  entries: readonly StockEntry[],
  designId: string,
  warehouseId?: string,
): StockLevels {
  const levels = emptyLevels();
  for (const e of entries) {
    if (
      e.designId === designId &&
      (!warehouseId || e.warehouseId === warehouseId)
    ) {
      levels[e.bucket] += e.delta;
    }
  }
  return levels;
}

/** Stock of every design in one pass, for list screens. */
export function stockByDesign(
  entries: readonly StockEntry[],
): Map<string, StockLevels> {
  const byDesign = new Map<string, StockLevels>();
  for (const e of entries) {
    let levels = byDesign.get(e.designId);
    if (!levels) {
      levels = emptyLevels();
      byDesign.set(e.designId, levels);
    }
    levels[e.bucket] += e.delta;
  }
  return byDesign;
}

/** Low when a minimum is set and available stock has fallen below it. */
export function isLowStock(available: number, minStock: string): boolean {
  const min = Number(minStock);
  return min > 0 && available < min;
}

/** Everything held that is not freely sellable. */
export function unavailableTotal(levels: StockLevels): number {
  return BUCKETS.reduce(
    (sum, bucket) => (bucket === 'available' ? sum : sum + levels[bucket]),
    0,
  );
}

/** The bucket a movement takes stock out of, if any, and how much. */
function removalOf(
  input: MovementInput,
): { bucket: Bucket; amount: number } | null {
  switch (input.kind) {
    case 'outward':
      return { bucket: input.bucket, amount: input.qty };
    case 'transfer':
    case 'reserve':
      return { bucket: 'available', amount: input.qty };
    case 'release':
      return { bucket: 'reserved', amount: input.qty };
    case 'adjustment':
      return input.qty < 0 ? { bucket: 'available', amount: -input.qty } : null;
    default:
      return null;
  }
}

export type MovementErrors = {
  qty?: string;
  toWarehouse?: string;
  note?: string;
};

/** Checks a movement against current stock; empty result means it is valid. */
export function validateMovement(
  input: MovementInput,
  entries: readonly StockEntry[],
): MovementErrors {
  const errors: MovementErrors = {};
  const { kind, qty } = input;

  if (!Number.isInteger(qty) || qty === 0) {
    errors.qty = 'Enter a whole number of pieces';
    return errors;
  }
  if (kind !== 'adjustment' && qty < 0) {
    errors.qty = 'Quantity must be more than zero';
    return errors;
  }
  if (kind === 'transfer') {
    if (!input.toWarehouseId || input.toWarehouseId === input.warehouseId) {
      errors.toWarehouse = 'Choose a different warehouse';
    }
  }
  if (kind === 'adjustment' && !input.note.trim()) {
    errors.note = 'Give a reason for the adjustment';
  }

  const removal = removalOf(input);
  if (removal && !errors.qty) {
    const have = stockOf(entries, input.designId, input.warehouseId)[
      removal.bucket
    ];
    if (have < removal.amount) {
      errors.qty = `Only ${have} ${removal.bucket} here`;
    }
  }
  return errors;
}

/** The signed entries a movement produces (a transfer produces two). */
export function entriesFor(
  input: MovementInput,
  movementId: string,
  at: number,
  newEntryId: () => string,
): StockEntry[] {
  const make = (
    warehouseId: string,
    bucket: Bucket,
    delta: number,
  ): StockEntry => ({
    id: newEntryId(),
    movementId,
    designId: input.designId,
    warehouseId,
    bucket,
    delta,
    kind: input.kind,
    note: input.note.trim(),
    at,
  });
  const { warehouseId, qty } = input;

  switch (input.kind) {
    case 'inward':
      return [make(warehouseId, input.bucket, qty)];
    case 'outward':
      return [make(warehouseId, input.bucket, -qty)];
    case 'transfer':
      return [
        make(warehouseId, 'available', -qty),
        make(input.toWarehouseId as string, 'available', qty),
      ];
    case 'reserve':
      return [
        make(warehouseId, 'available', -qty),
        make(warehouseId, 'reserved', qty),
      ];
    case 'release':
      return [
        make(warehouseId, 'reserved', -qty),
        make(warehouseId, 'available', qty),
      ];
    case 'adjustment':
      return [make(warehouseId, 'available', qty)];
  }
}
