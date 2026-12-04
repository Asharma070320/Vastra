import React, { useCallback, useMemo } from 'react';
import { useStoredList } from '../hooks/useStoredList';
import { createRequiredContext } from '../utils/createRequiredContext';
import { newId } from '../utils/id';
import type { MaterialMove, NewMaterialMove } from './materials';

const KEY = 'vastra.materials.v1';

type MaterialsState = {
  moves: MaterialMove[];
  record: (input: NewMaterialMove) => Promise<void>;
};

const [MaterialsContextProvider, useMaterials] =
  createRequiredContext<MaterialsState>('Materials');

export { useMaterials };

export function MaterialsProvider({ children }: { children: React.ReactNode }) {
  const list = useStoredList<MaterialMove>(KEY);
  const update = list.update;
  const record = useCallback(
    (input: NewMaterialMove) =>
      update(current => [
        {
          ...input,
          name: input.name.trim(),
          note: input.note.trim(),
          id: newId('mat'),
          at: Date.now(),
        },
        ...current,
      ]),
    [update],
  );
  const value = useMemo(
    () => ({ moves: list.items, record }),
    [list.items, record],
  );
  return (
    <MaterialsContextProvider value={value}>
      {children}
    </MaterialsContextProvider>
  );
}
