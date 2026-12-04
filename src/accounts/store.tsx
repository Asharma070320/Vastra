import React, { useCallback, useMemo } from 'react';
import { useStoredList } from '../hooks/useStoredList';
import { createRequiredContext } from '../utils/createRequiredContext';
import { newId } from '../utils/id';
import type {
  Expense,
  KarigarPayment,
  NewExpense,
  NewKarigarPayment,
} from './types';

const EXPENSES_KEY = 'vastra.expenses.v1';
const KARIGAR_PAYMENTS_KEY = 'vastra.karigarPayments.v1';

type AccountsState = {
  ready: boolean;
  expenses: Expense[];
  karigarPayments: KarigarPayment[];
  addExpense: (input: NewExpense) => Promise<void>;
  payKarigar: (input: NewKarigarPayment) => Promise<void>;
};

const [AccountsContextProvider, useAccounts] =
  createRequiredContext<AccountsState>('Accounts');

export { useAccounts };

export function AccountsProvider({ children }: { children: React.ReactNode }) {
  const expenseList = useStoredList<Expense>(EXPENSES_KEY);
  const paymentList = useStoredList<KarigarPayment>(KARIGAR_PAYMENTS_KEY);
  const updateExpenses = expenseList.update;
  const updatePayments = paymentList.update;

  const addExpense = useCallback(
    (input: NewExpense) =>
      updateExpenses(current => [
        { ...input, id: newId('exp'), at: Date.now() },
        ...current,
      ]),
    [updateExpenses],
  );

  const payKarigar = useCallback(
    (input: NewKarigarPayment) =>
      updatePayments(current => [
        { ...input, id: newId('kpay'), at: Date.now() },
        ...current,
      ]),
    [updatePayments],
  );

  const value = useMemo(
    () => ({
      ready: expenseList.ready && paymentList.ready,
      expenses: expenseList.items,
      karigarPayments: paymentList.items,
      addExpense,
      payKarigar,
    }),
    [
      expenseList.ready,
      paymentList.ready,
      expenseList.items,
      paymentList.items,
      addExpense,
      payKarigar,
    ],
  );

  return (
    <AccountsContextProvider value={value}>{children}</AccountsContextProvider>
  );
}
