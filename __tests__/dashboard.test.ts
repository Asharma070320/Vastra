import { isDashboardEmpty, KPI_META, kpisForRole } from '../src/dashboard/kpis';
import { buildSampleDashboard } from '../src/dashboard/sampleApi';
import type { KpiKey } from '../src/dashboard/types';
import { formatCompactRupees } from '../src/utils/format';

describe('formatCompactRupees', () => {
  it.each([
    [999, '₹999'],
    [12345, '₹12,345'],
    [185000, '₹1.85 L'],
    [642000, '₹6.42 L'],
    [25000000, '₹2.5 Cr'],
    [-12345, '-₹12,345'],
    [0, '₹0'],
  ])('formats %p as %p', (value, expected) => {
    expect(formatCompactRupees(value)).toBe(expected);
  });
});

describe('kpisForRole', () => {
  it('shows every card to the owner', () => {
    expect(kpisForRole('owner')).toHaveLength(7);
  });

  it('only lists cards that exist, once each', () => {
    (['owner', 'sales', 'production', 'warehouse'] as const).forEach(role => {
      const keys = kpisForRole(role);
      expect(new Set(keys).size).toBe(keys.length);
      keys.forEach(key => expect(KPI_META[key]).toBeDefined());
    });
  });

  it('hides money cards from production and warehouse roles', () => {
    ['production', 'warehouse'].forEach(role => {
      const keys = kpisForRole(role as 'production' | 'warehouse');
      expect(keys).not.toContain('sales');
      expect(keys).not.toContain('receivables');
    });
  });
});

describe('buildSampleDashboard', () => {
  const value = (data: ReturnType<typeof buildSampleDashboard>, k: KpiKey) =>
    data.kpis.find(kpi => kpi.key === k)?.value;

  it('grows sales and orders with the date range but not current counts', () => {
    const today = buildSampleDashboard({ range: 'today', branchId: 'all' });
    const month = buildSampleDashboard({ range: 'month', branchId: 'all' });
    expect(value(month, 'sales')).toBeGreaterThan(value(today, 'sales')!);
    expect(value(month, 'lowStock')).toBe(value(today, 'lowStock'));
  });

  it('shows a smaller share for a single branch', () => {
    const all = buildSampleDashboard({ range: 'today', branchId: 'all' });
    const main = buildSampleDashboard({ range: 'today', branchId: 'main' });
    expect(value(main, 'sales')).toBeLessThan(value(all, 'sales')!);
  });

  it('builds alerts that match the numbers', () => {
    const data = buildSampleDashboard({ range: 'today', branchId: 'all' });
    const lowStock = data.alerts.find(a => a.id === 'low-stock');
    expect(lowStock?.message).toContain(String(value(data, 'lowStock')));
  });
});

describe('isDashboardEmpty', () => {
  it('is false for real data and true when everything is zero', () => {
    const data = buildSampleDashboard({ range: 'today', branchId: 'all' });
    expect(isDashboardEmpty(data)).toBe(false);
    expect(
      isDashboardEmpty({
        kpis: data.kpis.map(kpi => ({ ...kpi, value: 0 })),
        alerts: [],
        recent: [],
      }),
    ).toBe(true);
  });
});
