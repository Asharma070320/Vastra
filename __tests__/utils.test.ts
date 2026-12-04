import AsyncStorage from '@react-native-async-storage/async-storage';
import { formatRupees } from '../src/utils/format';
import { matchesQuery } from '../src/utils/search';
import { readJson, writeJson } from '../src/utils/storage';
import { newId } from '../src/utils/id';

describe('matchesQuery', () => {
  it('matches everything for an empty or blank query', () => {
    expect(matchesQuery('', ['Saree'])).toBe(true);
    expect(matchesQuery('   ', ['Saree'])).toBe(true);
  });

  it('ignores case and surrounding spaces', () => {
    expect(matchesQuery('  SAR ', ['Red saree'])).toBe(true);
  });

  it('matches when any text contains the query', () => {
    expect(matchesQuery('silk', ['Red', 'Pure silk'])).toBe(true);
    expect(matchesQuery('wool', ['Red', 'Pure silk'])).toBe(false);
  });
});

describe('formatRupees', () => {
  it('prefixes the rupee sign', () => {
    expect(formatRupees('800')).toBe('₹800');
    expect(formatRupees(0)).toBe('₹0');
  });

  it('returns the placeholder when empty', () => {
    expect(formatRupees('')).toBe('-');
    expect(formatRupees(undefined, 'n/a')).toBe('n/a');
  });
});

describe('storage', () => {
  beforeEach(() => AsyncStorage.clear());

  it('round-trips a value', async () => {
    await writeJson('k', { a: 1 });
    expect(await readJson('k', null)).toEqual({ a: 1 });
  });

  it('returns the fallback when missing or corrupt', async () => {
    expect(await readJson('missing', [])).toEqual([]);
    await AsyncStorage.setItem('bad', '{not json');
    expect(await readJson('bad', 'fallback')).toBe('fallback');
  });
});

describe('newId', () => {
  it('uses the prefix and is unique', () => {
    const a = newId('d');
    const b = newId('d');
    expect(a.startsWith('d')).toBe(true);
    expect(a).not.toBe(b);
  });
});
