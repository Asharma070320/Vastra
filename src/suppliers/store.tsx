import React, { useCallback, useMemo } from 'react';
import { useStoredList } from '../hooks/useStoredList';
import { createRequiredContext } from '../utils/createRequiredContext';
import { newId } from '../utils/id';
import type { NewSupplier, Supplier } from './types';

const SUPPLIERS_KEY = 'vastra.suppliers.v1';

type SuppliersState = {
  ready: boolean;
  suppliers: Supplier[];
  addSupplier: (input: NewSupplier) => Promise<Supplier>;
};

const [SuppliersContextProvider, useSuppliers] =
  createRequiredContext<SuppliersState>('Suppliers');

export { useSuppliers };

export function SuppliersProvider({ children }: { children: React.ReactNode }) {
  const { items, ready, update } = useStoredList<Supplier>(SUPPLIERS_KEY);

  const addSupplier = useCallback(
    async (input: NewSupplier) => {
      const supplier: Supplier = {
        ...input,
        name: input.name.trim(),
        id: newId('s'),
        createdAt: Date.now(),
      };
      await update(current => [supplier, ...current]);
      return supplier;
    },
    [update],
  );

  const value = useMemo(
    () => ({ ready, suppliers: items, addSupplier }),
    [ready, items, addSupplier],
  );

  return (
    <SuppliersContextProvider value={value}>
      {children}
    </SuppliersContextProvider>
  );
}
