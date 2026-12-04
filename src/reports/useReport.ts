import { useMemo } from 'react';
import { useAccounts } from '../accounts/store';
import { useCatalog } from '../catalog/store';
import { useInventory } from '../inventory/store';
import { useInvoices } from '../invoices/store';
import { useProduction } from '../production/store';
import {
  expensesReport,
  productionReport,
  receivablesReport,
  salesReport,
  stockReport,
} from './reports';
import type { Period, ReportKind, ReportView } from './types';

/** Works out one report from the stores, again whenever its data changes. */
export function useReport(kind: ReportKind, period: Period): ReportView {
  const { invoices, payments } = useInvoices();
  const { entries } = useInventory();
  const { designs } = useCatalog();
  const { jobs } = useProduction();
  const { expenses, karigarPayments } = useAccounts();

  return useMemo(() => {
    const now = new Date();
    switch (kind) {
      case 'sales':
        return salesReport(invoices, period, now);
      case 'receivables':
        return receivablesReport(invoices, payments, now);
      case 'stock':
        return stockReport(entries, designs);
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
  ]);
}
