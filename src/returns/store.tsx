import React, { useCallback, useMemo } from 'react';
import { useStoredList } from '../hooks/useStoredList';
import { useInventory } from '../inventory/store';
import { WAREHOUSES } from '../inventory/warehouses';
import { createRequiredContext } from '../utils/createRequiredContext';
import { newId } from '../utils/id';
import { nextReturnNumber } from './returns';
import type { NewReturn, ReturnNote } from './types';

const RETURNS_KEY = 'vastra.returns.v1';

type ReturnsState = {
  ready: boolean;
  returns: ReturnNote[];
  createReturn: (input: NewReturn) => Promise<void>;
};

const [ReturnsContextProvider, useReturns] =
  createRequiredContext<ReturnsState>('Returns');

export { useReturns };

/** Must sit inside InventoryProvider: a sales return puts pieces back in stock. */
export function ReturnsProvider({ children }: { children: React.ReactNode }) {
  const list = useStoredList<ReturnNote>(RETURNS_KEY);
  const { record } = useInventory();
  const update = list.update;

  const createReturn = useCallback(
    async (input: NewReturn) => {
      if (input.kind === 'sales') {
        const bucket = input.reason === 'Damaged' ? 'damaged' : 'available';
        for (const line of input.lines) {
          await record({
            kind: 'inward',
            designId: line.key,
            warehouseId: WAREHOUSES[0].id,
            bucket,
            qty: line.qty,
            note: `Sales return · ${input.sourceNumber}`,
          });
        }
      }
      await update(current => [
        {
          ...input,
          id: newId('ret'),
          number: nextReturnNumber(input.kind, current),
          createdAt: Date.now(),
        },
        ...current,
      ]);
    },
    [record, update],
  );

  const value = useMemo(
    () => ({ ready: list.ready, returns: list.items, createReturn }),
    [list.ready, list.items, createReturn],
  );

  return (
    <ReturnsContextProvider value={value}>{children}</ReturnsContextProvider>
  );
}
