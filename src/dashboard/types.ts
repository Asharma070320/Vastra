import type { ModuleKey } from '../config/modules';

export type KpiKey =
  | 'sales'
  | 'orders'
  | 'lowStock'
  | 'productionPending'
  | 'dispatchPending'
  | 'receivables'
  | 'tasks';

export type DateRange = 'today' | 'week' | 'month';

export type DashboardFilter = { range: DateRange; branchId: string };

/** Where tapping a card, alert or record takes the user. */
export type DashboardTarget =
  | { tab: 'Orders' | 'Inventory' | 'Catalog' }
  | { module: ModuleKey };

export type Kpi = { key: KpiKey; value: number };

export type DashboardAlert = {
  id: string;
  message: string;
  severity: 'high' | 'medium';
  target: DashboardTarget;
};

export type RecentRecord = {
  id: string;
  title: string;
  subtitle: string;
  /** Rupees, when the record has an amount. */
  amount?: number;
  target: DashboardTarget;
};

export type DashboardData = {
  kpis: Kpi[];
  alerts: DashboardAlert[];
  recent: RecentRecord[];
};

/** Why loading failed: no network, or the server returned an error. */
export class DashboardError extends Error {
  constructor(readonly kind: 'offline' | 'failed') {
    super(kind === 'offline' ? 'No internet connection' : 'Request failed');
    this.name = 'DashboardError';
  }
}
