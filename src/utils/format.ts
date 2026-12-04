export const RUPEE = '₹';

/** "₹800", or `empty` when there is no value. */
export function formatRupees(
  value: string | number | undefined,
  empty = '-',
): string {
  if (value === undefined || value === '') {
    return empty;
  }
  return `${RUPEE}${value}`;
}
