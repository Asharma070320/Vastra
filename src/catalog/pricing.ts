import { RUPEE } from '../utils/format';
import type { CustomerCategory } from './types';

/** "-20%" or "+₹200" */
export function ruleValue(c: CustomerCategory): string {
  const sign = c.direction === 'less' ? '-' : '+';
  return c.mode === 'percent'
    ? `${sign}${c.value}%`
    : `${sign}${RUPEE}${c.value}`;
}

/** "Percentage" or "Rupees" */
export function ruleLabel(c: CustomerCategory): string {
  return c.mode === 'percent' ? 'Percentage' : 'Rupees';
}

/**
 * The design's price for this customer type, worked out from its sales price.
 * Returns '' when the sales price is not a number. Never goes below 0 and is
 * rounded to 2 decimals.
 */
export function applyRule(salesPrice: string, c: CustomerCategory): string {
  const base = parseFloat(salesPrice);
  if (!Number.isFinite(base)) {
    return '';
  }
  const delta = c.mode === 'percent' ? (base * c.value) / 100 : c.value;
  const result = Math.max(
    0,
    c.direction === 'less' ? base - delta : base + delta,
  );
  return String(Math.round(result * 100) / 100);
}
