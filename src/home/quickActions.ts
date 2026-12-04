import type { Permission } from '../config/permissions';

export type QuickAction = {
  key: 'order' | 'quotation' | 'invoice' | 'purchase' | 'expense';
  label: string;
  permission: Permission;
};

/** One-tap starts for the jobs people do most, in display order. */
export const QUICK_ACTIONS: readonly QuickAction[] = [
  { key: 'order', label: 'New order', permission: 'orders.create' },
  { key: 'quotation', label: 'Quotation', permission: 'quotations.create' },
  { key: 'invoice', label: 'Invoice', permission: 'invoices.create' },
  { key: 'purchase', label: 'Purchase', permission: 'purchase.create' },
  { key: 'expense', label: 'Expense', permission: 'accounts.manage' },
];

/** Only what this person is allowed to start. */
export function quickActionsFor(
  allowed: (permission: Permission) => boolean,
): QuickAction[] {
  return QUICK_ACTIONS.filter(action => allowed(action.permission));
}
