import {
  CategoryRow,
  followSalesPrice,
  reconcileRows,
} from '../src/catalog/categoryRows';
import type { CustomerCategory } from '../src/catalog/types';

const wholesale: CustomerCategory = {
  id: 'w',
  name: 'Wholesale',
  mode: 'percent',
  direction: 'less',
  value: 20,
};
const retail: CustomerCategory = {
  id: 'r',
  name: 'Retail',
  mode: 'rupees',
  direction: 'add',
  value: 100,
};
const categories = [wholesale, retail];

describe('reconcileRows', () => {
  it('pre-fills the price of newly selected categories', () => {
    const rows = reconcileRows([], ['w', 'r'], categories, '1000');
    expect(rows).toEqual([
      { categoryId: 'w', price: '800', touched: false },
      { categoryId: 'r', price: '1100', touched: false },
    ]);
  });

  it('keeps rows that were already there, including edited prices', () => {
    const old: CategoryRow[] = [
      { categoryId: 'w', price: '750', touched: true },
    ];
    const rows = reconcileRows(old, ['w', 'r'], categories, '1000');
    expect(rows[0]).toEqual({ categoryId: 'w', price: '750', touched: true });
    expect(rows[1].categoryId).toBe('r');
  });

  it('drops rows that are no longer selected', () => {
    const old: CategoryRow[] = [
      { categoryId: 'w', price: '800', touched: false },
      { categoryId: 'r', price: '1100', touched: false },
    ];
    expect(
      reconcileRows(old, ['r'], categories, '1000').map(r => r.categoryId),
    ).toEqual(['r']);
  });

  it('leaves the price empty for an unknown category', () => {
    expect(reconcileRows([], ['missing'], categories, '1000')).toEqual([
      { categoryId: 'missing', price: '', touched: false },
    ]);
  });
});

describe('followSalesPrice', () => {
  it('recomputes untouched rows', () => {
    const rows: CategoryRow[] = [
      { categoryId: 'w', price: '800', touched: false },
    ];
    expect(followSalesPrice(rows, categories, '2000')[0].price).toBe('1600');
  });

  it('does not overwrite a price the user typed', () => {
    const rows: CategoryRow[] = [
      { categoryId: 'w', price: '750', touched: true },
    ];
    expect(followSalesPrice(rows, categories, '2000')[0].price).toBe('750');
  });
});
