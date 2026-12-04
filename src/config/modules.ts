/** Modules listed in the More menu, in display order. */
export const MORE_MODULES = [
  { key: 'customers', label: 'Customers' },
  { key: 'suppliers', label: 'Suppliers' },
  { key: 'quotations', label: 'Quotations' },
  { key: 'purchase', label: 'Purchase' },
  { key: 'production', label: 'Production' },
  { key: 'karigars', label: 'Karigars' },
  { key: 'packing', label: 'Packing' },
  { key: 'dispatch', label: 'Dispatch' },
  { key: 'invoices', label: 'Invoices' },
  { key: 'returns', label: 'Returns' },
  { key: 'accounts', label: 'Accounts' },
  { key: 'reports', label: 'Reports' },
  { key: 'employees', label: 'Employees' },
  { key: 'settings', label: 'Settings' },
  { key: 'subscription', label: 'Subscription' },
  { key: 'support', label: 'Support' },
] as const;

export type ModuleKey = (typeof MORE_MODULES)[number]['key'];
export type ModuleItem = { key: ModuleKey; label: string };

/**
 * The modules this user may see. The server decides this from the user's role
 * and subscription; until it is connected, pass nothing to show every module.
 */
export function visibleModules(enabled?: readonly ModuleKey[]): ModuleItem[] {
  return enabled
    ? MORE_MODULES.filter(module => enabled.includes(module.key))
    : [...MORE_MODULES];
}

export function moduleLabel(key: ModuleKey): string {
  return MORE_MODULES.find(module => module.key === key)?.label ?? key;
}
