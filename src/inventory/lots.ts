import type { StockEntry } from './types';

const DAY = 24 * 60 * 60 * 1000;

/** One receipt of stock, and how much of it is estimated to be left. */
export type Lot = {
  movementId: string;
  warehouseId: string;
  note: string;
  at: number;
  received: number;
  remaining: number;
  ageDays: number;
};

/**
 * Stock comes in as batches (inward movements). Whatever has gone out since is
 * taken from the oldest batch first (FIFO), so the newest batches are what is
 * still on the shelf. Only lots with stock left are returned, oldest first.
 */
export function lotsFor(
  entries: readonly StockEntry[],
  designId: string,
  now: number,
): Lot[] {
  const mine = entries.filter(e => e.designId === designId);
  const received = new Map<string, Lot>();
  for (const e of mine) {
    if (e.kind === 'inward' && e.bucket === 'available' && e.delta > 0) {
      const lot = received.get(e.movementId);
      if (lot) {
        lot.received += e.delta;
      } else {
        received.set(e.movementId, {
          movementId: e.movementId,
          warehouseId: e.warehouseId,
          note: e.note,
          at: e.at,
          received: e.delta,
          remaining: 0,
          ageDays: 0,
        });
      }
    }
  }
  const lots = [...received.values()].sort((a, b) => a.at - b.at);
  const totalReceived = lots.reduce((sum, l) => sum + l.received, 0);
  const onHand = mine
    .filter(e => e.bucket === 'available')
    .reduce((sum, e) => sum + e.delta, 0);
  let used = Math.max(0, totalReceived - Math.max(0, onHand));
  for (const lot of lots) {
    const taken = Math.min(used, lot.received);
    lot.remaining = lot.received - taken;
    lot.ageDays = Math.max(0, Math.floor((now - lot.at) / DAY));
    used -= taken;
  }
  return lots.filter(l => l.remaining > 0);
}
