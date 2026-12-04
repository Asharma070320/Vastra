import React, { useCallback, useMemo } from 'react';
import { useStoredList } from '../hooks/useStoredList';
import { createRequiredContext } from '../utils/createRequiredContext';
import { newId } from '../utils/id';
import type {
  Expense,
  KarigarPayment,
  NewExpense,
  NewKarigarPayment,
  NewSupplierPayment,
  SupplierPayment,
} from './types';

const EXPENSES_KEY = 'vastra.expenses.v1';
const KARIGAR_PAYMENTS_KEY = 'vastra.karigarPayments.v1';
const SUPPLIER_PAYMENTS_KEY = 'vastra.supplierPayments.v1';

type AccountsState = {
  ready: boolean;
  expenses: Expense[];
  karigarPayments: KarigarPayment[];
  addExpense: (input: NewExpense) => Promise<void>;
  payKarigar: (input: NewKarigarPayment) => Promise<void>;
  supplierPayments: SupplierPayment[];
  paySupplier: (input: NewSupplierPayment) => Promise<void>;
};

const [AccountsContextProvider, useAccounts] =
  createRequiredContext<AccountsState>('Accounts');

export { useAccounts };

export function AccountsProvider({ children }: { children: React.ReactNode }) {
  const expenseList = useStoredList<Expense>(EXPENSES_KEY);
  const paymentList = useStoredList<KarigarPayment>(KARIGAR_PAYMENTS_KEY);
  const supplierPayList = useStoredList<SupplierPayment>(SUPPLIER_PAYMENTS_KEY);
  const updateSupplierPayments = supplierPayList.update;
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

  const paySupplier = useCallback(
    (input: NewSupplierPayment) =>
      updateSupplierPayments(current => [
        { ...input, id: newId('spay'), at: Date.now() },
        ...current,
      ]),
    [updateSupplierPayments],
  );

  const value = useMemo(
    () => ({
      ready: expenseList.ready && paymentList.ready && supplierPayList.ready,
      expenses: expenseList.items,
      karigarPayments: paymentList.items,
      addExpense,
      payKarigar,
      supplierPayments: supplierPayList.items,
      paySupplier,
    }),
    [
      expenseList.ready,
      paymentList.ready,
      expenseList.items,
      paymentList.items,
      supplierPayList.ready,
      supplierPayList.items,
      addExpense,
      payKarigar,
      paySupplier,
    ],
  );

  return (
    <AccountsContextProvider value={value}>{children}</AccountsContextProvider>
  );
}
