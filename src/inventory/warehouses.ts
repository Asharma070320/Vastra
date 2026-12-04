import type { Bucket, MovementKind, Warehouse } from './types';

/** Sample warehouses until the server supplies the real list. */
export const WAREHOUSES: readonly Warehouse[] = [
  { id: 'w-main', name: 'Main godown' },
  { id: 'w-shop', name: 'Showroom' },
];

export const warehouseName = (id: string) =>
  WAREHOUSES.find(w => w.id === id)?.name ?? 'Warehouse';

export const BUCKET_LABEL: Record<Bucket, string> = {
  available: 'Available',
  reserved: 'Reserved',
  damaged: 'Damaged',
  rejected: 'Rejected',
  karigar: 'With karigar',
};

export const KIND_LABEL: Record<MovementKind, string> = {
  inward: 'Stock in',
  outward: 'Stock out',
  transfer: 'Transfer',
  reserve: 'Reserve',
  release: 'Release',
  adjustment: 'Adjustment',
};
