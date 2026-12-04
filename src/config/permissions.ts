import type { Role } from './roles';

export type Permission = 'orders.create' | 'orders.approve' | 'orders.cancel';

/** What each role may do. The server will provide this later. */
const ROLE_PERMISSIONS: Record<Role, readonly Permission[]> = {
  owner: ['orders.create', 'orders.approve', 'orders.cancel'],
  sales: ['orders.create', 'orders.cancel'],
  production: [],
  warehouse: [],
};

export function can(role: Role, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role].includes(permission);
}
