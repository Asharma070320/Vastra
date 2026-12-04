import type { Role } from '../config/roles';
import type { DashboardData, DashboardTarget, KpiKey } from './types';

type KpiMeta = {
  label: string;
  /** "money" shows rupees, "count" a plain number. */
  format: 'money' | 'count';
  target: DashboardTarget;
};

export const KPI_META: Record<KpiKey, KpiMeta> = {
  sales: { label: 'Sales', format: 'money', target: { module: 'invoices' } },
  orders: { label: 'Orders', format: 'count', target: { tab: 'Orders' } },
  lowStock: {
    label: 'Low stock',
    format: 'count',
    target: { tab: 'Inventory' },
  },
  productionPending: {
    label: 'Production pending',
    format: 'count',
    target: { module: 'production' },
  },
  dispatchPending: {
    label: 'Dispatch pending',
    format: 'count',
    target: { module: 'dispatch' },
  },
  receivables: {
    label: 'Receivables',
    format: 'money',
    target: { module: 'accounts' },
  },
  tasks: { label: 'My tasks', format: 'count', target: { module: 'support' } },
};

const ALL_KPIS: KpiKey[] = [
  'sales',
  'orders',
  'lowStock',
  'productionPending',
  'dispatchPending',
  'receivables',
  'tasks',
];

const ROLE_KPIS: Record<Role, KpiKey[]> = {
  owner: ALL_KPIS,
  sales: ['sales', 'orders', 'receivables', 'tasks'],
  production: ['productionPending', 'lowStock', 'dispatchPending', 'tasks'],
  warehouse: ['lowStock', 'dispatchPending', 'orders', 'tasks'],
};

/** The cards a role sees on Home, in display order. */
export function kpisForRole(role: Role): KpiKey[] {
  return ROLE_KPIS[role];
}

/** True when there is nothing at all to show for the chosen filters. */
export function isDashboardEmpty(data: DashboardData): boolean {
  return (
    data.kpis.every(kpi => kpi.value === 0) &&
    data.alerts.length === 0 &&
    data.recent.length === 0
  );
}
