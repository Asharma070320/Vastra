export const RECENT_LIMIT = 6;

/** Puts a term first, drops an earlier copy (any case) and keeps the newest few. */
export function addRecent(list: readonly string[], term: string): string[] {
  const clean = term.trim();
  if (!clean) {
    return [...list];
  }
  const rest = list.filter(t => t.toLowerCase() !== clean.toLowerCase());
  return [clean, ...rest].slice(0, RECENT_LIMIT);
}

/** Whatever was stored, as a safe list of terms. */
export function normalizeRecent(raw: unknown): string[] {
  if (!Array.isArray(raw)) {
    return [];
  }
  return raw
    .filter((t): t is string => typeof t === 'string' && t.trim().length > 0)
    .slice(0, RECENT_LIMIT);
}
