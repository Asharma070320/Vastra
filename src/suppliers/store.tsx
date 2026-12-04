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
  updateSupplier: (id: string, changes: NewSupplier) => Promise<void>;
  removeSupplier: (id: string) => Promise<void>;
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

  const updateSupplier = useCallback(
    (id: string, changes: NewSupplier) =>
      update(current =>
        current.map(x =>
          x.id === id ? { ...x, ...changes, name: changes.name.trim() } : x,
        ),
      ),
    [update],
  );

  const removeSupplier = useCallback(
    (id: string) => update(current => current.filter(x => x.id !== id)),
    [update],
  );

  const value = useMemo(
    () => ({
      ready,
      suppliers: items,
      addSupplier,
      updateSupplier,
      removeSupplier,
    }),
    [ready, items, addSupplier, updateSupplier, removeSupplier],
  );

  return (
    <SuppliersContextProvider value={value}>
      {children}
    </SuppliersContextProvider>
  );
}
