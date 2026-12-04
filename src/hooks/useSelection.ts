import { useCallback, useState } from 'react';

/** A multi-select list: tap to add, tap again to remove. */
export function useSelection<T>(initial: T[] = []) {
  const [selected, setSelected] = useState<T[]>(initial);

  const toggle = useCallback((item: T) => {
    setSelected(current =>
      current.includes(item)
        ? current.filter(x => x !== item)
        : [...current, item],
    );
  }, []);

  const isSelected = useCallback(
    (item: T) => selected.includes(item),
    [selected],
  );

  return { selected, toggle, isSelected, hasSelection: selected.length > 0 };
}
