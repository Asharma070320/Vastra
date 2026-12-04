import { useCallback, useMemo, useState } from 'react';
import { matchesQuery } from '../utils/search';

/**
 * Search box state plus the filtered list.
 * `getSearchText` returns the strings an item can be found by; define it
 * outside the component (or memoize it) so the result is not recomputed on
 * every render.
 */
export function useSearch<T>(items: T[], getSearchText: (item: T) => string[]) {
  const [query, setQuery] = useState('');

  const results = useMemo(
    () => items.filter(item => matchesQuery(query, getSearchText(item))),
    [items, query, getSearchText],
  );

  const clear = useCallback(() => setQuery(''), []);

  return { query, setQuery, clear, results };
}
