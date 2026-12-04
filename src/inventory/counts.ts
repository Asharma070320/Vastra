import type {
  CountLine,
  CountStatus,
  MovementInput,
  StockCount,
} from './types';

export const COUNT_STATUS_LABEL: Record<CountStatus, string> = {
  pending: 'Awaiting approval',
  approved: 'Approved',
  rejected: 'Rejected',
};

/** Counted minus expected: positive is a surplus, negative a shortage. */
export const variance = (line: CountLine) => line.counted - line.system;

export const countVariance = (lines: readonly CountLine[]) =>
  lines.reduce((sum, line) => sum + variance(line), 0);

/** Only lines that were actually counted and differ need correcting. */
export const lineChanges = (lines: readonly CountLine[]) =>
  lines.filter(line => variance(line) !== 0);

/** Approving a count turns each difference into an adjustment. */
export function adjustmentsFor(count: StockCount): MovementInput[] {
  return lineChanges(count.lines).map(line => ({
    kind: 'adjustment',
    designId: line.designId,
    warehouseId: count.warehouseId,
    bucket: 'available',
    qty: variance(line),
    note: `Stock count ${count.number}`,
  }));
}

export function nextCountNumber(counts: readonly StockCount[]): string {
  const highest = counts.reduce((max, count) => {
    const n = Number(count.number.replace(/\D/g, ''));
    return n > max ? n : max;
  }, 0);
  return `SC-${(highest || 100) + 1}`;
}
