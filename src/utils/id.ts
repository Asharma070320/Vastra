/** Unique enough for local, single-device ids, e.g. newId('d') -> "d17000000000123". */
export function newId(prefix: string): string {
  return `${prefix}${Date.now()}${Math.floor(Math.random() * 1000)}`;
}
