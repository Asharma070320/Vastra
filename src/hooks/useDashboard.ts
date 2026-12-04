import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchDashboard } from '../dashboard/sampleApi';
import {
  DashboardData,
  DashboardError,
  DashboardFilter,
} from '../dashboard/types';

type ErrorKind = 'offline' | 'failed';

type State =
  | { status: 'loading' }
  | { status: 'ready'; data: DashboardData }
  | { status: 'error'; kind: ErrorKind };

const errorKind = (error: unknown): ErrorKind =>
  error instanceof DashboardError ? error.kind : 'failed';

/**
 * Loads the Home dashboard for a filter.
 *
 * - Changing the filter or calling `retry` shows the loading skeleton.
 * - `refresh` (pull to refresh) keeps the current cards on screen; if it fails
 *   they stay, and `staleError` says why they may be out of date.
 * - An answer for an older filter never replaces a newer one.
 */
export function useDashboard(
  filter: DashboardFilter,
  fetcher: (filter: DashboardFilter) => Promise<DashboardData> = fetchDashboard,
) {
  const { range, branchId } = filter;
  const [state, setState] = useState<State>({ status: 'loading' });
  const [refreshing, setRefreshing] = useState(false);
  const [staleError, setStaleError] = useState<ErrorKind | null>(null);
  const latestRequest = useRef(0);

  const load = useCallback(
    async (mode: 'initial' | 'refresh') => {
      const request = ++latestRequest.current;
      if (mode === 'initial') {
        setState({ status: 'loading' });
      } else {
        setRefreshing(true);
      }
      try {
        const data = await fetcher({ range, branchId });
        if (request === latestRequest.current) {
          setState({ status: 'ready', data });
          setStaleError(null);
        }
      } catch (error) {
        if (request !== latestRequest.current) {
          return;
        }
        if (mode === 'refresh') {
          setStaleError(errorKind(error));
        } else {
          setState({ status: 'error', kind: errorKind(error) });
        }
      } finally {
        if (request === latestRequest.current) {
          setRefreshing(false);
        }
      }
    },
    [fetcher, range, branchId],
  );

  useEffect(() => {
    load('initial');
    return () => {
      latestRequest.current += 1;
    };
  }, [load]);

  const refresh = useCallback(() => load('refresh'), [load]);
  const retry = useCallback(() => load('initial'), [load]);

  return { state, refreshing, staleError, refresh, retry };
}
