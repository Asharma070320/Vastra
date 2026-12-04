import React, { useCallback, useMemo } from 'react';
import { useStoredList } from '../hooks/useStoredList';
import { createRequiredContext } from '../utils/createRequiredContext';
import { newId } from '../utils/id';
import { adjustmentsFor, nextCountNumber } from './counts';
import { entriesFor } from './ledger';
import type {
  MovementInput,
  NewStockCount,
  StockCount,
  StockEntry,
} from './types';

const ENTRIES_KEY = 'vastra.stock.v1';
const COUNTS_KEY = 'vastra.counts.v1';

type InventoryState = {
  ready: boolean;
  entries: StockEntry[];
  counts: StockCount[];
  record: (input: MovementInput) => Promise<void>;
  submitCount: (count: NewStockCount) => Promise<void>;
  decideCount: (countId: string, approve: boolean) => Promise<void>;
};

const [InventoryContextProvider, useInventory] =
  createRequiredContext<InventoryState>('Inventory');

export { useInventory };

export function InventoryProvider({ children }: { children: React.ReactNode }) {
  const entryList = useStoredList<StockEntry>(ENTRIES_KEY);
  const countList = useStoredList<StockCount>(COUNTS_KEY);
  const updateEntries = entryList.update;
  const updateCounts = countList.update;

  const record = useCallback(
    (input: MovementInput) => {
      const movementId = newId('m');
      const made = entriesFor(input, movementId, Date.now(), () => newId('s'));
      return updateEntries(current => [...made, ...current]);
    },
    [updateEntries],
  );

  const submitCount = useCallback(
    (input: NewStockCount) =>
      updateCounts(current => [
        {
          ...input,
          id: newId('sc'),
          number: nextCountNumber(current),
          status: 'pending',
          createdAt: Date.now(),
        },
        ...current,
      ]),
    [updateCounts],
  );

  const decideCount = useCallback(
    async (countId: string, approve: boolean) => {
      const count = countList.items.find(c => c.id === countId);
      if (!count || count.status !== 'pending') {
        return;
      }
      if (approve) {
        const now = Date.now();
        const made = adjustmentsFor(count).flatMap(adjustment =>
          entriesFor(adjustment, newId('m'), now, () => newId('s')),
        );
        await updateEntries(current => [...made, ...current]);
      }
      await updateCounts(current =>
        current.map(c =>
          c.id === countId
            ? {
                ...c,
                status: approve ? 'approved' : 'rejected',
                decidedAt: Date.now(),
              }
            : c,
        ),
      );
    },
    [countList.items, updateEntries, updateCounts],
  );

  const value = useMemo(
    () => ({
      ready: entryList.ready && countList.ready,
      entries: entryList.items,
      counts: countList.items,
      record,
      submitCount,
      decideCount,
    }),
    [
      entryList.ready,
      entryList.items,
      countList.ready,
      countList.items,
      record,
      submitCount,
      decideCount,
    ],
  );

  return (
    <InventoryContextProvider value={value}>
      {children}
    </InventoryContextProvider>
  );
}
