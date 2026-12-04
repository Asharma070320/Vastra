export type PendingCount = { label: string; count: number };

export type SyncState = 'offline-only' | 'pending' | 'synced';

export const totalPending = (rows: readonly PendingCount[]): number =>
  rows.reduce((sum, r) => sum + r.count, 0);

/**
 * Until a server is connected nothing can be uploaded, so every saved record
 * is "waiting". With a server, `connected` turns true and an empty queue
 * reads as synced.
 */
export function syncState(
  connected: boolean,
  rows: readonly PendingCount[],
): SyncState {
  if (!connected) {
    return 'offline-only';
  }
  return totalPending(rows) > 0 ? 'pending' : 'synced';
}

export const SERVER_CONNECTED = false;

export function syncSummary(state: SyncState, pending: number): string {
  switch (state) {
    case 'offline-only':
      return pending === 1
        ? '1 record saved on this phone only'
        : `${pending} records saved on this phone only`;
    case 'pending':
      return `${pending} waiting to upload`;
    case 'synced':
      return 'Everything is up to date';
  }
}
