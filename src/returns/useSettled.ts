import { useMemo } from 'react';
import { useInvoices } from '../invoices/store';
import type { Payment } from '../invoices/types';
import { creditAsPayments } from './returns';
import { useReturns } from './store';

/** Receipts plus sales credit notes: everything that settles an invoice. */
export function useSettled(): Payment[] {
  const { payments } = useInvoices();
  const { returns } = useReturns();
  return useMemo(
    () => [...payments, ...creditAsPayments(returns)],
    [payments, returns],
  );
}
