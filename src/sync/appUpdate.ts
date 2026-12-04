export type UpdateInfo = {
  latest: string;
  /** Older versions than this must update before they can be used. */
  minimum: string;
  notes: string;
};

export type UpdateState = 'current' | 'available' | 'required';

/** Compares "1.2.3" style versions: negative, zero or positive like a - b. */
export function compareVersions(a: string, b: string): number {
  const left = a.split('.').map(n => Number(n) || 0);
  const right = b.split('.').map(n => Number(n) || 0);
  for (let i = 0; i < Math.max(left.length, right.length); i += 1) {
    const diff = (left[i] ?? 0) - (right[i] ?? 0);
    if (diff !== 0) {
      return diff;
    }
  }
  return 0;
}

export function updateState(current: string, info: UpdateInfo): UpdateState {
  if (compareVersions(current, info.minimum) < 0) {
    return 'required';
  }
  return compareVersions(current, info.latest) < 0 ? 'available' : 'current';
}

/**
 * SAMPLE DATA. Stands in for the server, which knows the newest release.
 * Replace with the real call; nothing else changes.
 */
export function fetchUpdateInfo(current: string): UpdateInfo {
  return { latest: current, minimum: current, notes: '' };
}
