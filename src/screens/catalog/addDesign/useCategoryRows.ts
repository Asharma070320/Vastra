import { useCallback, useEffect, useRef, useState } from 'react';
import {
  CategoryRow,
  followSalesPrice,
  reconcileRows,
} from '../../../catalog/categoryRows';
import type { CustomerCategory } from '../../../catalog/types';
import { decimalOnly } from '../../../utils/input';

/**
 * The customer-category price lines of the design form. Prices start from the
 * category rule and follow the sales price until the user edits them.
 */
export function useCategoryRows(
  categories: CustomerCategory[],
  salesPrice: string,
) {
  const [rows, setRows] = useState<CategoryRow[]>([]);

  // Latest inputs, so `select` can stay stable and still use current values.
  const latest = useRef({ categories, salesPrice });
  latest.current = { categories, salesPrice };

  useEffect(() => {
    setRows(current => followSalesPrice(current, categories, salesPrice));
  }, [categories, salesPrice]);

  /** Replace the selection (ids come back from the Categories screen). */
  const select = useCallback((ids: string[]) => {
    const { categories: cats, salesPrice: price } = latest.current;
    setRows(current => reconcileRows(current, ids, cats, price));
  }, []);

  const setPrice = useCallback((categoryId: string, text: string) => {
    setRows(current =>
      current.map(r =>
        r.categoryId === categoryId
          ? { ...r, price: decimalOnly(text), touched: true }
          : r,
      ),
    );
  }, []);

  const remove = useCallback((categoryId: string) => {
    setRows(current => current.filter(r => r.categoryId !== categoryId));
  }, []);

  return { rows, select, setPrice, remove };
}
