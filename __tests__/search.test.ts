import {
  groupResults,
  matches,
  MAX_PER_KIND,
  searchAll,
} from '../src/search/search';
import type { SearchSources } from '../src/search/search';

const empty: SearchSources = {
  designs: [],
  orders: [],
  customers: [],
  suppliers: [],
  purchases: [],
  invoices: [],
  jobs: [],
  karigars: [],
};

const customer = (id: string, name: string, city = 'Surat') => ({
  id,
  name,
  phone: '9876543210',
  city,
  gstin: '',
  address: '',
  createdAt: 0,
});

describe('matches', () => {
  it('needs every typed word, in any order and case', () => {
    expect(matches('ravi  SURAT', 'Ravi Textiles', 'Surat')).toBe(true);
    expect(matches('ravi delhi', 'Ravi Textiles', 'Surat')).toBe(false);
  });
  it('never matches a blank query', () => {
    expect(matches('   ', 'anything')).toBe(false);
  });
});

describe('searchAll', () => {
  const sources: SearchSources = {
    ...empty,
    customers: [
      customer('c1', 'Ravi Textiles'),
      customer('c2', 'Meena Sarees'),
    ],
    orders: [
      {
        id: 'o1',
        number: 'SO-1001',
        customerId: 'c1',
      } as SearchSources['orders'][number],
    ],
  };

  it('returns nothing for a query under two characters', () => {
    expect(searchAll(sources, 'r')).toEqual([]);
    expect(searchAll(sources, ' ')).toEqual([]);
  });

  it('finds customers by name or phone', () => {
    expect(searchAll(sources, 'meena').map(r => r.id)).toEqual(['customer:c2']);
    expect(searchAll(sources, '98765')).toHaveLength(2);
  });

  it('finds an order by its customer name', () => {
    const hit = searchAll(sources, 'ravi').find(r => r.kind === 'order');
    expect(hit?.title).toBe('SO-1001');
    expect(hit?.target).toEqual({ kind: 'order', orderId: 'o1' });
  });
});

describe('groupResults', () => {
  it('orders groups, caps each and counts the rest', () => {
    const customers = Array.from({ length: 8 }, (_, i) =>
      customer(`c${i}`, `Shop ${i}`),
    );
    const groups = groupResults(searchAll({ ...empty, customers }, 'shop'));
    expect(groups).toHaveLength(1);
    expect(groups[0].items).toHaveLength(MAX_PER_KIND);
    expect(groups[0].more).toBe(3);
  });
});
