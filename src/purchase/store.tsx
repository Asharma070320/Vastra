import React, { useCallback, useMemo } from 'react';
import { useStoredList } from '../hooks/useStoredList';
import { createRequiredContext } from '../utils/createRequiredContext';
import { newId } from '../utils/id';
import { applyAction, applyReceipt, nextPurchaseNumber } from './purchase';
import type { NewPurchase, PurchaseAction, PurchaseOrder } from './types';

const PURCHASES_KEY = 'vastra.purchases.v1';

type PurchaseState = {
  ready: boolean;
  purchases: PurchaseOrder[];
  createPurchase: (input: NewPurchase) => Promise<PurchaseOrder>;
  runAction: (id: string, action: PurchaseAction) => Promise<void>;
  /** One quantity per line, in line order. */
  receiveGoods: (id: string, quantities: number[]) => Promise<void>;
};

const [PurchaseContextProvider, usePurchases] =
  createRequiredContext<PurchaseState>('Purchase');

export { usePurchases };

export function PurchaseProvider({ children }: { children: React.ReactNode }) {
  const { items, ready, update } = useStoredList<PurchaseOrder>(PURCHASES_KEY);

  const createPurchase = useCallback(
    async (input: NewPurchase) => {
      const now = Date.now();
      let created!: PurchaseOrder;
      await update(current => {
        created = {
          ...input,
          id: newId('po'),
          number: nextPurchaseNumber(current),
          status: 'pending',
          timeline: [{ status: 'pending', at: now }],
          createdAt: now,
        };
        return [created, ...current];
      });
      return created;
    },
    [update],
  );

  const runAction = useCallback(
    (id: string, action: PurchaseAction) => {
      const now = Date.now();
      return update(current =>
        current.map(o => (o.id === id ? applyAction(o, action, now) : o)),
      );
    },
    [update],
  );

  const receiveGoods = useCallback(
    (id: string, quantities: number[]) => {
      const now = Date.now();
      return update(current =>
        current.map(o => (o.id === id ? applyReceipt(o, quantities, now) : o)),
      );
    },
    [update],
  );

  const value = useMemo(
    () => ({
      ready,
      purchases: items,
      createPurchase,
      runAction,
      receiveGoods,
    }),
    [ready, items, createPurchase, runAction, receiveGoods],
  );

  return (
    <PurchaseContextProvider value={value}>{children}</PurchaseContextProvider>
  );
}
