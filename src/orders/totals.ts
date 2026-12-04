/** The part of a line that counts towards money. */
export type PricedLine = { qty: number; rate: number };

const round2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

export const clampPercent = (n: number) =>
  Number.isFinite(n) ? Math.min(100, Math.max(0, n)) : 0;

export const lineAmount = (line: PricedLine) => round2(line.qty * line.rate);

export type OrderTotals = {
  subtotal: number;
  discount: number;
  taxable: number;
  tax: number;
  total: number;
};

/** Discount comes off first; GST is charged on what is left. */
export function orderTotals(
  lines: PricedLine[],
  discountPercent: number,
  gstPercent: number,
): OrderTotals {
  const subtotal = round2(lines.reduce((sum, l) => sum + lineAmount(l), 0));
  const discount = round2((subtotal * clampPercent(discountPercent)) / 100);
  const taxable = round2(subtotal - discount);
  const tax = round2((taxable * clampPercent(gstPercent)) / 100);
  return { subtotal, discount, taxable, tax, total: round2(taxable + tax) };
}
