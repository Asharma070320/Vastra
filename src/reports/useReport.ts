import { useMemo } from 'react';
import { useAccounts } from '../accounts/store';
import { useSettled } from '../returns/useSettled';
import { useCatalog } from '../catalog/store';
import { useInventory } from '../inventory/store';
import { useInvoices } from '../invoices/store';
import { useProduction } from '../production/store';
import {
  entriesIn,
  expensesReport,
  invoicesOf,
  productionReport,
  receivablesReport,
  salesReport,
  stockReport,
} from './reports';
import type { Period, ReportKind, ReportView } from './types';

/** Works out one report from the stores, again whenever its data changes. */
export type ReportFilter = { customerId?: string; warehouseId?: string };

export function useReport(
  kind: ReportKind,
  period: Period,
  filter: ReportFilter = {},
): ReportView {
  const { invoices } = useInvoices();
  const payments = useSettled();
  const { entries } = useInventory();
  const { designs } = useCatalog();
  const { jobs } = useProduction();
  const { expenses, karigarPayments } = useAccounts();

  return useMemo(() => {
    const now = new Date();
    switch (kind) {
      case 'sales':
        return salesReport(
          invoicesOf(invoices, filter.customerId),
          period,
          now,
        );
      case 'receivables':
        return receivablesReport(
          invoicesOf(invoices, filter.customerId),
          payments,
          now,
        );
      case 'stock':
        return stockReport(entriesIn(entries, filter.warehouseId), designs);
      case 'production':
        return productionReport(jobs, period, now);
      case 'expenses':
        return expensesReport(expenses, karigarPayments, period, now);
    }
  }, [
    kind,
    period,
    invoices,
    payments,
    entries,
    designs,
    jobs,
    expenses,
    karigarPayments,
    filter.customerId,
    filter.warehouseId,
  ]);
}
