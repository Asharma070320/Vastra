import type { Role } from './roles';

export type Permission =
  | 'orders.create'
  | 'orders.approve'
  | 'orders.cancel'
  | 'inventory.record'
  | 'inventory.count'
  | 'inventory.approve'
  | 'production.create'
  | 'production.update'
  | 'production.receive'
  | 'packing.create'
  | 'packing.dispatch'
  | 'invoices.create'
  | 'payments.record'
  | 'accounts.manage'
  | 'purchase.create'
  | 'purchase.approve'
  | 'purchase.receive'
  | 'reports.share';

/** What each role may do. The server will provide this later. */
const ROLE_PERMISSIONS: Record<Role, readonly Permission[]> = {
  owner: [
    'orders.create',
    'orders.approve',
    'orders.cancel',
    'inventory.record',
    'inventory.count',
    'inventory.approve',
    'production.create',
    'production.update',
    'production.receive',
    'packing.create',
    'packing.dispatch',
    'invoices.create',
    'payments.record',
    'accounts.manage',
    'purchase.create',
    'purchase.approve',
    'purchase.receive',
    'reports.share',
  ],
  sales: ['orders.create', 'orders.cancel'],
  production: ['production.create', 'production.update'],
  warehouse: [
    'inventory.record',
    'inventory.count',
    'production.receive',
    'packing.create',
    'packing.dispatch',
    'purchase.receive',
  ],
};

export function can(role: Role, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role].includes(permission);
}
