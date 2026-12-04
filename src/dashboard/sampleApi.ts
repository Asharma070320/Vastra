import { formatCompactRupees } from '../utils/format';
import type {
  DashboardAlert,
  DashboardData,
  DashboardFilter,
  DateRange,
  Kpi,
  KpiKey,
} from './types';

/**
 * SAMPLE DATA. Stands in for the server until the API exists. Replace
 * `fetchDashboard` with the real call; the screen and hook do not change.
 */
export const SAMPLE_BRANCHES = [
  { id: 'all', label: 'All branches' },
  { id: 'main', label: 'Main branch' },
  { id: 'unit2', label: 'Unit 2' },
] as const;

const BRANCH_SHARE: Record<string, number> = { all: 1, main: 0.6, unit2: 0.4 };
const RANGE_DAYS: Record<DateRange, number> = { today: 1, week: 6, month: 24 };

const DAILY: Record<KpiKey, number> = {
  sales: 185000,
  orders: 14,
  lowStock: 9,
  productionPending: 22,
  dispatchPending: 6,
  receivables: 642000,
  tasks: 5,
};

/** Totals over a period grow with the range; the rest are current counts. */
const OVER_PERIOD = new Set<KpiKey>(['sales', 'orders']);

export function buildSampleDashboard(filter: DashboardFilter): DashboardData {
  const share = BRANCH_SHARE[filter.branchId] ?? 1;
  const days = RANGE_DAYS[filter.range];

  const kpis: Kpi[] = (Object.keys(DAILY) as KpiKey[]).map(key => ({
    key,
    value: Math.round(DAILY[key] * share * (OVER_PERIOD.has(key) ? days : 1)),
  }));
  const value = (key: KpiKey) => kpis.find(k => k.key === key)?.value ?? 0;

  const alerts: DashboardAlert[] = [];
  if (value('lowStock') > 0) {
    alerts.push({
      id: 'low-stock',
      message: `${value('lowStock')} designs are low on stock`,
      severity: 'high',
      target: { tab: 'Inventory' },
    });
  }
  if (value('dispatchPending') > 0) {
    alerts.push({
      id: 'dispatch',
      message: `${value('dispatchPending')} orders are ready to dispatch`,
      severity: 'medium',
      target: { module: 'dispatch' },
    });
  }
  if (value('receivables') > 0) {
    alerts.push({
      id: 'dues',
      message: `${formatCompactRupees(value('receivables'))} payments are due`,
      severity: 'medium',
      target: { module: 'accounts' },
    });
  }

  return {
    kpis,
    alerts,
    recent: [
      {
        id: 'so-1042',
        title: 'Order SO-1042',
        subtitle: 'Rathi Textiles',
        amount: 84500,
        target: { tab: 'Orders' },
      },
      {
        id: 'js-218',
        title: 'Job slip JS-218',
        subtitle: 'Karigar Ramesh · 120 pcs',
        target: { module: 'production' },
      },
      {
        id: 'rc-311',
        title: 'Receipt RC-311',
        subtitle: 'Jain Garments',
        amount: 40000,
        target: { module: 'accounts' },
      },
      {
        id: 'dn-77',
        title: 'Challan DN-77',
        subtitle: 'Packed · waiting for transporter',
        target: { module: 'dispatch' },
      },
    ],
  };
}

export function fetchDashboard(
  filter: DashboardFilter,
): Promise<DashboardData> {
  return new Promise(resolve =>
    setTimeout(() => resolve(buildSampleDashboard(filter)), 600),
  );
}
