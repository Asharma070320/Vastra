import type { Role } from './roles';

export type Permission =
  | 'orders.create'
  | 'orders.approve'
  | 'orders.cancel'
  | 'inventory.record'
  | 'inventory.count'
  | 'inventory.approve';

/** What each role may do. The server will provide this later. */
const ROLE_PERMISSIONS: Record<Role, readonly Permission[]> = {
  owner: [
    'orders.create',
    'orders.approve',
    'orders.cancel',
    'inventory.record',
    'inventory.count',
    'inventory.approve',
  ],
  sales: ['orders.create', 'orders.cancel'],
  production: [],
  warehouse: ['inventory.record', 'inventory.count'],
};

export function can(role: Role, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role].includes(permission);
}
