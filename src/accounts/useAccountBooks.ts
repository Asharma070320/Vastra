import { useMemo } from 'react';
import { useInvoices } from '../invoices/store';
import { useProduction } from '../production/store';
import {
  balances,
  cashBook,
  customerBalances,
  karigarBalances,
  overview,
} from './accounts';
import { useAccounts } from './store';

/** Everything the Accounts screens show, worked out once from the stores. */
export function useAccountBooks() {
  const { invoices, payments } = useInvoices();
  const { karigars, jobs } = useProduction();
  const { expenses, karigarPayments } = useAccounts();

  return useMemo(() => {
    const entries = cashBook(invoices, payments, expenses, karigarPayments);
    const customers = customerBalances(invoices, payments);
    const karigarRows = karigarBalances(karigars, jobs, karigarPayments);
    return {
      entries,
      balances: balances(entries),
      customers,
      karigars: karigarRows,
      overview: overview(customers, karigarRows),
    };
  }, [invoices, payments, karigars, jobs, expenses, karigarPayments]);
}
