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
  | 'employees.manage'
  | 'settings.manage'
  | 'subscription.view'
  | 'returns.create'
  | 'quotations.create'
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
    'employees.manage',
    'settings.manage',
    'subscription.view',
    'returns.create',
    'quotations.create',
    'reports.share',
  ],
  sales: [
    'orders.create',
    'orders.cancel',
    'returns.create',
    'quotations.create',
  ],
  production: ['production.create', 'production.update'],
  warehouse: [
    'inventory.record',
    'inventory.count',
    'production.receive',
    'packing.create',
    'packing.dispatch',
    'purchase.receive',
    'returns.create',
  ],
};

/** Plain-language names, for showing what a role may do. */
export const PERMISSION_LABEL: Record<Permission, string> = {
  'orders.create': 'Create orders',
  'orders.approve': 'Approve orders',
  'orders.cancel': 'Cancel orders',
  'inventory.record': 'Record stock movements',
  'inventory.count': 'Count stock',
  'inventory.approve': 'Approve stock counts',
  'production.create': 'Create job slips',
  'production.update': 'Update job progress',
  'production.receive': 'Receive finished goods',
  'packing.create': 'Pack orders',
  'packing.dispatch': 'Dispatch packages',
  'invoices.create': 'Create invoices',
  'payments.record': 'Record payments',
  'accounts.manage': 'Manage accounts',
  'purchase.create': 'Create purchase orders',
  'purchase.approve': 'Approve purchase orders',
  'purchase.receive': 'Receive purchased goods',
  'employees.manage': 'Manage employees',
  'settings.manage': 'Change business defaults',
  'subscription.view': 'See the subscription',
  'returns.create': 'Record returns',
  'quotations.create': 'Create quotations',
  'reports.share': 'Share reports',
};

export const permissionsOf = (role: Role): readonly Permission[] =>
  ROLE_PERMISSIONS[role];

export function can(role: Role, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role].includes(permission);
}
