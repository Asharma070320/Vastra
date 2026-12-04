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

/** 1234567 -> "12,34,567" (Indian digit grouping). */
function groupIndian(whole: number): string {
  const digits = String(whole);
  if (digits.length <= 3) {
    return digits;
  }
  const head = digits.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',');
  return `${head},${digits.slice(-3)}`;
}

const trimZeros = (n: number) => String(Number(n.toFixed(2)));

/** Short rupee amounts for cards: "₹12,345", "₹1.85 L", "₹2.5 Cr". */
export function formatCompactRupees(value: number): string {
  const sign = value < 0 ? '-' : '';
  const abs = Math.abs(value);
  if (abs >= 1e7) {
    return `${sign}${RUPEE}${trimZeros(abs / 1e7)} Cr`;
  }
  if (abs >= 1e5) {
    return `${sign}${RUPEE}${trimZeros(abs / 1e5)} L`;
  }
  return `${sign}${RUPEE}${groupIndian(Math.round(abs))}`;
}

/** Exact rupees with Indian grouping and paise only when there are some: "₹12,345.50". */
export function formatMoney(value: number): string {
  const sign = value < 0 ? '-' : '';
  const abs = Math.round((Math.abs(value) + Number.EPSILON) * 100) / 100;
  const whole = Math.floor(abs);
  const paise = Math.round((abs - whole) * 100);
  const tail = paise > 0 ? `.${String(paise).padStart(2, '0')}` : '';
  return `${sign}${RUPEE}${groupIndian(whole)}${tail}`;
}
