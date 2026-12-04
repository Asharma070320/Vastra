import { addRecent, normalizeRecent, RECENT_LIMIT } from '../src/search/recent';

describe('recent searches', () => {
  it('puts the newest first and drops a repeat in any case', () => {
    expect(addRecent(['saree', 'lehenga'], 'Saree')).toEqual([
      'Saree',
      'lehenga',
    ]);
  });

  it('ignores empty terms', () => {
    expect(addRecent(['a'], '   ')).toEqual(['a']);
  });

  it('keeps only the newest few', () => {
    let list: string[] = [];
    for (let i = 0; i < RECENT_LIMIT + 3; i++) {
      list = addRecent(list, `term ${i}`);
    }
    expect(list).toHaveLength(RECENT_LIMIT);
    expect(list[0]).toBe(`term ${RECENT_LIMIT + 2}`);
  });

  it('copes with bad stored data', () => {
    expect(normalizeRecent('x')).toEqual([]);
    expect(normalizeRecent(['ok', 3, '', null])).toEqual(['ok']);
  });
});
