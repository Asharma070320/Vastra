import { useMemo } from 'react';
import { useInvoices } from '../invoices/store';
import { useProduction } from '../production/store';
import { usePurchases } from '../purchase/store';
import { useSuppliers } from '../suppliers/store';
import {
  balances,
  cashBook,
  customerBalances,
  karigarBalances,
  overview,
  supplierBalances,
} from './accounts';
import { useAccounts } from './store';

/** Everything the Accounts screens show, worked out once from the stores. */
export function useAccountBooks() {
  const { invoices, payments } = useInvoices();
  const { karigars, jobs } = useProduction();
  const { suppliers } = useSuppliers();
  const { purchases } = usePurchases();
  const { expenses, karigarPayments, supplierPayments } = useAccounts();

  return useMemo(() => {
    const entries = cashBook(
      invoices,
      payments,
      expenses,
      karigarPayments,
      supplierPayments,
    );
    const customers = customerBalances(invoices, payments);
    const karigarRows = karigarBalances(karigars, jobs, karigarPayments);
    const supplierRows = supplierBalances(
      suppliers,
      purchases,
      supplierPayments,
    );
    return {
      entries,
      balances: balances(entries),
      customers,
      karigars: karigarRows,
      suppliers: supplierRows,
      overview: overview(customers, karigarRows, supplierRows),
    };
  }, [
    invoices,
    payments,
    karigars,
    jobs,
    suppliers,
    purchases,
    expenses,
    karigarPayments,
    supplierPayments,
  ]);
}
