import { useCallback, useEffect, useRef, useState } from 'react';
import { readJson, writeJson } from '../utils/storage';

/**
 * A list kept in device storage under `key`.
 *
 * - `ready` turns true once the saved list has been loaded.
 * - `update(change)` applies `change` to the latest list, shows it at once and
 *   saves it. It rejects if saving fails.
 * - `normalize` (define it outside the component) upgrades items saved by an
 *   older version of the app when they are loaded.
 */
export function useStoredList<T>(key: string, normalize?: (item: T) => T) {
  const [items, setItems] = useState<T[]>([]);
  const [ready, setReady] = useState(false);
  // Always the newest list, so two quick updates never overwrite each other.
  const latest = useRef<T[]>([]);

  useEffect(() => {
    let active = true;
    readJson<T[]>(key, []).then(saved => {
      if (!active) {
        return;
      }
      const list = normalize ? saved.map(normalize) : saved;
      latest.current = list;
      setItems(list);
      setReady(true);
    });
    return () => {
      active = false;
    };
  }, [key, normalize]);

  const update = useCallback(
    async (change: (current: T[]) => T[]) => {
      const next = change(latest.current);
      latest.current = next;
      setItems(next);
      await writeJson(key, next);
    },
    [key],
  );

  return { items, ready, update };
}
