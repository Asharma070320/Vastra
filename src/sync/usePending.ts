import { useMemo } from 'react';
import { useInventory } from '../inventory/store';
import { useInvoices } from '../invoices/store';
import { useOrders } from '../orders/store';
import { useProduction } from '../production/store';
import { usePurchases } from '../purchase/store';
import { useQuotations } from '../quotations/store';
import { useReturns } from '../returns/store';
import type { PendingCount } from './syncStatus';

/** How many records of each kind are saved here and not yet on a server. */
export function usePending(): PendingCount[] {
  const { orders, customers } = useOrders();
  const { quotations } = useQuotations();
  const { invoices, payments } = useInvoices();
  const { purchases } = usePurchases();
  const { returns } = useReturns();
  const { jobs } = useProduction();
  const { entries } = useInventory();
  return useMemo(
    () => [
      { label: 'Customers', count: customers.length },
      { label: 'Orders', count: orders.length },
      { label: 'Quotations', count: quotations.length },
      {
        label: 'Invoices and receipts',
        count: invoices.length + payments.length,
      },
      { label: 'Purchases', count: purchases.length },
      { label: 'Returns', count: returns.length },
      { label: 'Job slips', count: jobs.length },
      { label: 'Stock movements', count: entries.length },
    ],
    [
      orders,
      customers,
      quotations,
      invoices,
      payments,
      purchases,
      returns,
      jobs,
      entries,
    ],
  );
}
