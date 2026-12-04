import {
  compareVersions,
  fetchUpdateInfo,
  updateState,
} from '../src/sync/appUpdate';
import { syncState, syncSummary, totalPending } from '../src/sync/syncStatus';

describe('app update', () => {
  it('compares versions part by part', () => {
    expect(compareVersions('1.2.0', '1.10.0')).toBeLessThan(0);
    expect(compareVersions('2.0', '2.0.0')).toBe(0);
    expect(compareVersions('1.0.1', '1.0.0')).toBeGreaterThan(0);
  });

  it('tells current, available and required apart', () => {
    const info = { latest: '1.2.0', minimum: '1.1.0', notes: '' };
    expect(updateState('1.2.0', info)).toBe('current');
    expect(updateState('1.1.5', info)).toBe('available');
    expect(updateState('1.0.9', info)).toBe('required');
  });

  it('shows nothing to update while there is no server', () => {
    expect(updateState('0.0.1', fetchUpdateInfo('0.0.1'))).toBe('current');
  });
});

describe('sync status', () => {
  const rows = [
    { label: 'Orders', count: 2 },
    { label: 'Invoices', count: 3 },
  ];
  it('adds up what is waiting', () => {
    expect(totalPending(rows)).toBe(5);
  });
  it('is phone-only without a server, pending or synced with one', () => {
    expect(syncState(false, rows)).toBe('offline-only');
    expect(syncState(true, rows)).toBe('pending');
    expect(syncState(true, [])).toBe('synced');
  });
  it('words the summary', () => {
    expect(syncSummary('offline-only', 1)).toBe(
      '1 record saved on this phone only',
    );
    expect(syncSummary('pending', 4)).toBe('4 waiting to upload');
    expect(syncSummary('synced', 0)).toBe('Everything is up to date');
  });
});
