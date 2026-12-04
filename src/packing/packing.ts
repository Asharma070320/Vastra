import { formatDateTime } from '../orders/dates';
import type { Order, OrderStatus } from '../orders/types';
import type { NewDelivery, NewDispatch, Package, PackageStatus } from './types';

export const STATUS_LABEL: Record<PackageStatus, string> = {
  packed: 'Ready to dispatch',
  dispatched: 'Dispatched',
  delivered: 'Delivered',
};

const sentStatuses: PackageStatus[] = ['dispatched', 'delivered'];

/** Pieces of a design already put into packages for an order. */
export function packedQty(
  packages: readonly Package[],
  orderId: string,
  designId: string,
): number {
  return packages
    .filter(p => p.orderId === orderId)
    .flatMap(p => p.items)
    .filter(item => item.designId === designId)
    .reduce((sum, item) => sum + item.qty, 0);
}

/** Pieces of a design that have left on a dispatch for an order. */
export function dispatchedQty(
  packages: readonly Package[],
  orderId: string,
  designId: string,
): number {
  return packedQty(
    packages.filter(p => sentStatuses.includes(p.status)),
    orderId,
    designId,
  );
}

export type PackLine = {
  designId: string;
  name: string;
  ordered: number;
  packed: number;
  /** Ordered minus packed. */
  remaining: number;
  /** Most that can go in a package now: what is left, and what is in stock. */
  max: number;
};

/** What can still be packed for an order, given stock on hand. */
export function packLines(
  order: Order,
  packages: readonly Package[],
  inStock: (designId: string) => number,
): PackLine[] {
  return order.lines.map(line => {
    const packed = packedQty(packages, order.id, line.designId);
    const remaining = Math.max(0, line.qty - packed);
    return {
      designId: line.designId,
      name: line.name,
      ordered: line.qty,
      packed,
      remaining,
      max: Math.min(remaining, Math.max(0, inStock(line.designId))),
    };
  });
}

/** Orders that are approved and still have something left to pack. */
export function packableOrders(
  orders: readonly Order[],
  packages: readonly Package[],
): Order[] {
  return orders.filter(
    order =>
      (order.status === 'approved' || order.status === 'partial') &&
      order.lines.some(
        line => packedQty(packages, order.id, line.designId) < line.qty,
      ),
  );
}

/**
 * How far an order has been dispatched: "fulfilled" when every line has gone
 * out, "partial" when some has, and null when nothing has.
 */
export function fulfilmentOf(
  order: Order,
  packages: readonly Package[],
): Extract<OrderStatus, 'partial' | 'fulfilled'> | null {
  let sentAny = false;
  let sentAll = true;
  for (const line of order.lines) {
    const sent = dispatchedQty(packages, order.id, line.designId);
    sentAny = sentAny || sent > 0;
    sentAll = sentAll && sent >= line.qty;
  }
  if (!sentAny) {
    return null;
  }
  return sentAll ? 'fulfilled' : 'partial';
}

export type PackageErrors = {
  order?: string;
  items?: string;
  weight?: string;
};

/** Checks a package before it is created; empty result means it is valid. */
export function validatePackage(
  order: Order | null,
  quantities: Record<string, number>,
  lines: readonly PackLine[],
  weightKg: number,
): PackageErrors {
  const errors: PackageErrors = {};
  if (!order) {
    errors.order = 'Select an order';
    return errors;
  }
  const chosen = lines.filter(line => (quantities[line.designId] ?? 0) > 0);
  if (chosen.length === 0) {
    errors.items = 'Add at least one piece to pack';
  } else if (chosen.some(line => quantities[line.designId] > line.max)) {
    errors.items = 'Some quantities are more than can be packed now';
  }
  if (!(weightKg > 0)) {
    errors.weight = 'Enter the package weight';
  }
  return errors;
}

export type DispatchErrors = { transporter?: string };

export function validateDispatch(input: NewDispatch): DispatchErrors {
  return input.transporter.trim()
    ? {}
    : { transporter: 'Transporter is required' };
}

export type DeliveryErrors = { receiver?: string };

export function validateDelivery(input: NewDelivery): DeliveryErrors {
  return input.receiver.trim() ? {} : { receiver: 'Receiver name is required' };
}

/** "PK-1001" for the first package, then one more than the highest so far. */
export function nextPackageNumber(packages: readonly Package[]): string {
  const highest = packages.reduce((max, p) => {
    const n = Number(p.number.replace(/^PK-/, ''));
    return Number.isFinite(n) ? Math.max(max, n) : max;
  }, 1000);
  return `PK-${highest + 1}`;
}

/** The challan number follows the package number: PK-1001 -> CH-1001. */
export const challanNumber = (pkg: Package) =>
  pkg.number.replace(/^PK-/, 'CH-');

export type PackageGroup = 'all' | PackageStatus;

export const PACKAGE_GROUPS: { id: PackageGroup; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'packed', label: 'To dispatch' },
  { id: 'dispatched', label: 'On the way' },
  { id: 'delivered', label: 'Delivered' },
];

/** Plain-text challan, for sharing by WhatsApp or SMS. */
export function challanText(pkg: Package): string {
  const lines = [
    'DELIVERY CHALLAN',
    `Challan: ${challanNumber(pkg)}`,
    `Order: ${pkg.orderNumber}`,
    `Customer: ${pkg.customerName}`,
    `Package: ${pkg.number}`,
    '',
    'Items:',
    ...pkg.items.map(item => `- ${item.name} x ${item.qty}`),
    '',
    `Weight: ${pkg.weightKg} kg`,
  ];
  if (pkg.dispatch) {
    lines.push(
      `Dispatched: ${formatDateTime(pkg.dispatch.at)}`,
      `Transporter: ${pkg.dispatch.transporter}`,
    );
    if (pkg.dispatch.vehicle) {
      lines.push(`Vehicle: ${pkg.dispatch.vehicle}`);
    }
    if (pkg.dispatch.tracking) {
      lines.push(`Tracking: ${pkg.dispatch.tracking}`);
    }
  }
  return lines.join('\n');
}

/** Finds a package by its label code, ignoring case and spaces. */
export function findByCode(
  packages: readonly Package[],
  code: string,
): Package | undefined {
  const wanted = code.trim().toLowerCase();
  return wanted
    ? packages.find(p => p.number.toLowerCase() === wanted)
    : undefined;
}

/** The first item in a package that stock can no longer cover, if any. */
export function stockShortfall(
  pkg: Package,
  inStock: (designId: string) => number,
): string | null {
  const short = pkg.items.find(item => inStock(item.designId) < item.qty);
  return short
    ? `Only ${Math.max(0, inStock(short.designId))} of ${short.name} in stock`
    : null;
}
