import React, { useCallback, useMemo } from 'react';
import { useStoredList } from '../hooks/useStoredList';
import { createRequiredContext } from '../utils/createRequiredContext';
import { newId } from '../utils/id';
import type {
  CustomerCategory,
  Design,
  NewCustomerCategory,
  NewDesign,
} from './types';

const DESIGNS_KEY = 'vastra.designs.v1';
const CATS_KEY = 'vastra.customerCategories.v1';

type CatalogState = {
  ready: boolean;
  designs: Design[];
  categories: CustomerCategory[];
  addDesign: (d: NewDesign) => Promise<void>;
  updateDesign: (id: string, changes: Partial<NewDesign>) => Promise<void>;
  addCategory: (c: NewCustomerCategory) => Promise<CustomerCategory>;
};

const [CatalogContextProvider, useCatalog] =
  createRequiredContext<CatalogState>('Catalog');

export { useCatalog };

/** Designs saved by older versions may lack newer fields. */
const upgradeDesign = (d: Design): Design => ({
  ...d,
  categoryPrices: d.categoryPrices ?? [],
});

export function CatalogProvider({ children }: { children: React.ReactNode }) {
  const designList = useStoredList<Design>(DESIGNS_KEY, upgradeDesign);
  const categoryList = useStoredList<CustomerCategory>(CATS_KEY);
  const updateDesigns = designList.update;
  const updateCategories = categoryList.update;

  const addDesign = useCallback(
    (d: NewDesign) => {
      const design: Design = { ...d, id: newId('d'), createdAt: Date.now() };
      return updateDesigns(current => [design, ...current]);
    },
    [updateDesigns],
  );

  const updateDesign = useCallback(
    (id: string, changes: Partial<NewDesign>) =>
      updateDesigns(current =>
        current.map(d => (d.id === id ? { ...d, ...changes } : d)),
      ),
    [updateDesigns],
  );

  const addCategory = useCallback(
    async (c: NewCustomerCategory) => {
      const category: CustomerCategory = {
        ...c,
        name: c.name.trim(),
        id: newId('c'),
      };
      await updateCategories(current => [...current, category]);
      return category;
    },
    [updateCategories],
  );

  const value = useMemo(
    () => ({
      ready: designList.ready && categoryList.ready,
      designs: designList.items,
      categories: categoryList.items,
      addDesign,
      updateDesign,
      addCategory,
    }),
    [
      designList.ready,
      designList.items,
      categoryList.ready,
      categoryList.items,
      addDesign,
      updateDesign,
      addCategory,
    ],
  );

  return (
    <CatalogContextProvider value={value}>{children}</CatalogContextProvider>
  );
}
