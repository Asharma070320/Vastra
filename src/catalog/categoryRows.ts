import { applyRule } from './pricing';
import type { CategoryPrice, CustomerCategory } from './types';

/** One category line on the design form. */
export type CategoryRow = {
  categoryId: string;
  price: string;
  /** True once the user typed a price, so it no longer follows the sales price. */
  touched: boolean;
};

function findCategory(categories: CustomerCategory[], id: string) {
  return categories.find(c => c.id === id);
}

/**
 * Rebuilds the rows for a new selection. Rows that were already there keep
 * their price; new ones start with the price the category rule gives.
 */
export function reconcileRows(
  old: CategoryRow[],
  ids: string[],
  categories: CustomerCategory[],
  salesPrice: string,
): CategoryRow[] {
  return ids.map(id => {
    const kept = old.find(r => r.categoryId === id);
    if (kept) {
      return kept;
    }
    const cat = findCategory(categories, id);
    return {
      categoryId: id,
      price: cat ? applyRule(salesPrice, cat) : '',
      touched: false,
    };
  });
}

/** The rows as saved on a design; rows whose category no longer exists are dropped. */
export function toCategoryPrices(
  rows: CategoryRow[],
  categories: CustomerCategory[],
): CategoryPrice[] {
  return rows.flatMap(r => {
    const cat = findCategory(categories, r.categoryId);
    return cat
      ? [{ categoryId: cat.id, name: cat.name, price: r.price.trim() }]
      : [];
  });
}

/** Recomputes the rows the user has not edited when the sales price changes. */
export function followSalesPrice(
  rows: CategoryRow[],
  categories: CustomerCategory[],
  salesPrice: string,
): CategoryRow[] {
  return rows.map(r => {
    const cat = findCategory(categories, r.categoryId);
    return r.touched || !cat ? r : { ...r, price: applyRule(salesPrice, cat) };
  });
}
