import React, { useCallback, useMemo } from 'react';
import { useStoredList } from '../hooks/useStoredList';
import { createRequiredContext } from '../utils/createRequiredContext';
import { newId } from '../utils/id';
import { nextInvoiceNumber, paymentsFor } from './invoices';
import type { Invoice, NewInvoice, NewPayment, Payment } from './types';

const INVOICES_KEY = 'vastra.invoices.v1';
const PAYMENTS_KEY = 'vastra.payments.v1';

type InvoicesState = {
  ready: boolean;
  invoices: Invoice[];
  payments: Payment[];
  createInvoice: (input: NewInvoice) => Promise<Invoice>;
  recordPayment: (invoiceId: string, input: NewPayment) => Promise<void>;
  /** One receipt shared over several invoices, as one payment on each. */
  recordReceipt: (
    parts: { invoiceId: string; amount: number }[],
    input: Omit<NewPayment, 'amount'>,
  ) => Promise<void>;
  /** Only an invoice with nothing received can be cancelled. */
  cancelInvoice: (invoiceId: string) => Promise<boolean>;
};

const [InvoicesContextProvider, useInvoices] =
  createRequiredContext<InvoicesState>('Invoices');

export { useInvoices };

export function InvoicesProvider({ children }: { children: React.ReactNode }) {
  const invoiceList = useStoredList<Invoice>(INVOICES_KEY);
  const paymentList = useStoredList<Payment>(PAYMENTS_KEY);
  const updateInvoices = invoiceList.update;
  const updatePayments = paymentList.update;
  const invoices = invoiceList.items;
  const payments = paymentList.items;

  const createInvoice = useCallback(
    async (input: NewInvoice) => {
      let created!: Invoice;
      await updateInvoices(current => {
        created = {
          ...input,
          id: newId('inv'),
          number: nextInvoiceNumber(current),
          status: 'issued',
          createdAt: Date.now(),
        };
        return [created, ...current];
      });
      return created;
    },
    [updateInvoices],
  );

  const recordPayment = useCallback(
    async (invoiceId: string, input: NewPayment) => {
      await updatePayments(current => [
        {
          ...input,
          id: newId('pay'),
          invoiceId,
          at: Date.now(),
        },
        ...current,
      ]);
    },
    [updatePayments],
  );

  const recordReceipt = useCallback(
    async (
      parts: { invoiceId: string; amount: number }[],
      input: Omit<NewPayment, 'amount'>,
    ) => {
      const at = Date.now();
      await updatePayments(current => [
        ...parts.map(part => ({
          ...input,
          amount: part.amount,
          id: newId('pay'),
          invoiceId: part.invoiceId,
          at,
        })),
        ...current,
      ]);
    },
    [updatePayments],
  );

  const cancelInvoice = useCallback(
    async (invoiceId: string) => {
      if (paymentsFor(payments, invoiceId).length > 0) {
        return false;
      }
      await updateInvoices(current =>
        current.map(invoice =>
          invoice.id === invoiceId
            ? { ...invoice, status: 'cancelled' }
            : invoice,
        ),
      );
      return true;
    },
    [payments, updateInvoices],
  );

  const value = useMemo(
    () => ({
      ready: invoiceList.ready && paymentList.ready,
      invoices,
      payments,
      createInvoice,
      recordPayment,
      recordReceipt,
      cancelInvoice,
    }),
    [
      invoiceList.ready,
      paymentList.ready,
      invoices,
      payments,
      createInvoice,
      recordPayment,
      recordReceipt,
      cancelInvoice,
    ],
  );

  return (
    <InvoicesContextProvider value={value}>{children}</InvoicesContextProvider>
  );
}
