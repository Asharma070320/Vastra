/** What the signed-in user does in the business. The server provides this. */
export type Role = 'owner' | 'sales' | 'production' | 'warehouse';

export const ROLES: readonly Role[] = [
  'owner',
  'sales',
  'production',
  'warehouse',
];

export const ROLE_LABEL: Record<Role, string> = {
  owner: 'Owner',
  sales: 'Sales',
  production: 'Production',
  warehouse: 'Warehouse',
};
