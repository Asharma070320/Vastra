import type { Order } from '../orders/types';
import { packedQty } from './packing';
import type { Package } from './types';

/** Where an order stands on its way out, in the order work happens. */
export type DispatchStage = 'to_pack' | 'to_send' | 'in_transit' | 'done';

export type DispatchGroup = 'all' | DispatchStage;

export const DISPATCH_GROUPS: { id: DispatchGroup; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'to_pack', label: 'To pack' },
  { id: 'to_send', label: 'Ready to send' },
  { id: 'in_transit', label: 'On the way' },
  { id: 'done', label: 'Delivered' },
];

export const STAGE_LABEL: Record<DispatchStage, string> = {
  to_pack: 'To pack',
  to_send: 'Ready to send',
  in_transit: 'On the way',
  done: 'Delivered',
};

export type DispatchLine = {
  designId: string;
  name: string;
  ordered: number;
  packed: number;
  dispatched: number;
  delivered: number;
};

const inPackages = (
  packages: readonly Package[],
  orderId: string,
  designId: string,
  statuses: Package['status'][],
) =>
  packedQty(
    packages.filter(p => statuses.includes(p.status)),
    orderId,
    designId,
  );

/** Per design: how much is ordered, packed, sent and delivered. */
export function dispatchLines(
  order: Order,
  packages: readonly Package[],
): DispatchLine[] {
  return order.lines.map(line => ({
    designId: line.designId,
    name: line.name,
    ordered: line.qty,
    packed: packedQty(packages, order.id, line.designId),
    dispatched: inPackages(packages, order.id, line.designId, [
      'dispatched',
      'delivered',
    ]),
    delivered: inPackages(packages, order.id, line.designId, ['delivered']),
  }));
}

/** Orders that can be packed or are already moving; not pending or closed. */
export function isDispatchable(order: Order): boolean {
  return (
    order.status === 'approved' ||
    order.status === 'partial' ||
    order.status === 'fulfilled'
  );
}

/**
 * The next thing that needs doing for an order. A parcel waiting to go comes
 * first, then one on the road, then pieces still to pack.
 */
export function dispatchStage(
  order: Order,
  packages: readonly Package[],
): DispatchStage {
  const mine = packages.filter(p => p.orderId === order.id);
  if (mine.some(p => p.status === 'packed')) {
    return 'to_send';
  }
  if (mine.some(p => p.status === 'dispatched')) {
    return 'in_transit';
  }
  const lines = dispatchLines(order, packages);
  return lines.every(line => line.delivered >= line.ordered)
    ? 'done'
    : 'to_pack';
}

export type DispatchTotals = {
  ordered: number;
  dispatched: number;
  delivered: number;
};

export function dispatchTotals(
  order: Order,
  packages: readonly Package[],
): DispatchTotals {
  return dispatchLines(order, packages).reduce<DispatchTotals>(
    (sum, line) => ({
      ordered: sum.ordered + line.ordered,
      dispatched: sum.dispatched + Math.min(line.dispatched, line.ordered),
      delivered: sum.delivered + Math.min(line.delivered, line.ordered),
    }),
    { ordered: 0, dispatched: 0, delivered: 0 },
  );
}

/** Orders for the dispatch board, with the most urgent kind first. */
export function dispatchBoard(
  orders: readonly Order[],
  packages: readonly Package[],
): { order: Order; stage: DispatchStage }[] {
  const rank: Record<DispatchStage, number> = {
    to_send: 0,
    to_pack: 1,
    in_transit: 2,
    done: 3,
  };
  return orders
    .filter(isDispatchable)
    .map(order => ({ order, stage: dispatchStage(order, packages) }))
    .sort(
      (a, b) =>
        rank[a.stage] - rank[b.stage] || b.order.createdAt - a.order.createdAt,
    );
}

/** How many orders sit at each stage, for the chip counts. */
export function stageCounts(
  board: readonly { stage: DispatchStage }[],
): Record<DispatchGroup, number> {
  const counts: Record<DispatchGroup, number> = {
    all: board.length,
    to_pack: 0,
    to_send: 0,
    in_transit: 0,
    done: 0,
  };
  board.forEach(entry => {
    counts[entry.stage] += 1;
  });
  return counts;
}
