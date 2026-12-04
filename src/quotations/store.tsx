import React, { useCallback, useMemo } from 'react';
import { useStoredList } from '../hooks/useStoredList';
import { useOrders } from '../orders/store';
import { createRequiredContext } from '../utils/createRequiredContext';
import { newId } from '../utils/id';
import {
  canEdit,
  nextQuotationNumber,
  revise,
  statusAfter,
  toNewOrder,
} from './quotations';
import type { NewQuotation, Quotation, QuotationAction } from './types';

const QUOTATIONS_KEY = 'vastra.quotations.v1';

type QuotationsState = {
  ready: boolean;
  quotations: Quotation[];
  createQuotation: (input: NewQuotation) => Promise<void>;
  /** A changed offer goes back to draft so it is sent again. */
  updateQuotation: (id: string, input: NewQuotation) => Promise<void>;
  runAction: (id: string, action: QuotationAction) => Promise<void>;
  /** Makes a pending order from the quotation and links the two. */
  convert: (id: string) => Promise<void>;
};

const [QuotationsContextProvider, useQuotations] =
  createRequiredContext<QuotationsState>('Quotations');

export { useQuotations };

/** Must sit inside OrdersProvider: converting creates an order. */
export function QuotationsProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const list = useStoredList<Quotation>(QUOTATIONS_KEY);
  const { createOrder } = useOrders();
  const update = list.update;
  const items = list.items;

  const createQuotation = useCallback(
    (input: NewQuotation) =>
      update(current => [
        {
          ...input,
          id: newId('qt'),
          number: nextQuotationNumber(current),
          status: 'draft',
          createdAt: Date.now(),
        },
        ...current,
      ]),
    [update],
  );

  const updateQuotation = useCallback(
    (id: string, input: NewQuotation) =>
      update(current =>
        current.map(q =>
          q.id === id && canEdit(q) ? revise(q, input, Date.now()) : q,
        ),
      ),
    [update],
  );

  const runAction = useCallback(
    (id: string, action: QuotationAction) =>
      update(current =>
        current.map(q =>
          q.id === id ? { ...q, status: statusAfter(action) } : q,
        ),
      ),
    [update],
  );

  const convert = useCallback(
    async (id: string) => {
      const quotation = items.find(q => q.id === id);
      if (!quotation || quotation.status === 'converted') {
        return;
      }
      const order = await createOrder(toNewOrder(quotation));
      await update(current =>
        current.map(q =>
          q.id === id ? { ...q, status: 'converted', orderId: order.id } : q,
        ),
      );
    },
    [items, createOrder, update],
  );

  const value = useMemo(
    () => ({
      ready: list.ready,
      quotations: items,
      createQuotation,
      updateQuotation,
      runAction,
      convert,
    }),
    [list.ready, items, createQuotation, updateQuotation, runAction, convert],
  );

  return (
    <QuotationsContextProvider value={value}>
      {children}
    </QuotationsContextProvider>
  );
}
