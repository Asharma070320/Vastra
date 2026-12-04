import { useMemo } from 'react';
import { useInvoices } from '../invoices/store';
import { useProduction } from '../production/store';
import { usePurchases } from '../purchase/store';
import { useReturns } from '../returns/store';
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
  const { returns } = useReturns();
  const { suppliers } = useSuppliers();
  const { purchases } = usePurchases();
  const { expenses, karigarPayments, supplierPayments, moves } = useAccounts();

  return useMemo(() => {
    const entries = cashBook(
      invoices,
      payments,
      expenses,
      karigarPayments,
      supplierPayments,
      moves,
    );
    const customers = customerBalances(invoices, payments, returns);
    const karigarRows = karigarBalances(karigars, jobs, karigarPayments);
    const supplierRows = supplierBalances(
      suppliers,
      purchases,
      supplierPayments,
      returns,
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
    returns,
    expenses,
    karigarPayments,
    supplierPayments,
    moves,
  ]);
}
