import { parseTags } from '../src/catalog/tags';
import { decimalOnly, digitsOnly } from '../src/utils/input';

describe('parseTags', () => {
  it('splits on commas, spaces and strips #', () => {
    expect(parseTags('silk, bridal #red', [])).toEqual([
      'silk',
      'bridal',
      'red',
    ]);
  });

  it('skips duplicates, ignoring case', () => {
    expect(parseTags('Silk SILK new', ['silk'])).toEqual(['silk', 'new']);
  });

  it('ignores empty input', () => {
    expect(parseTags('  , ', ['a'])).toEqual(['a']);
  });
});

describe('input helpers', () => {
  it('digitsOnly removes everything but digits', () => {
    expect(digitsOnly('12a-3.4')).toBe('1234');
  });

  it('decimalOnly keeps one decimal point', () => {
    expect(decimalOnly('12.5.6abc')).toBe('12.56');
    expect(decimalOnly('1,000')).toBe('1000');
    expect(decimalOnly('.5')).toBe('.5');
  });
});
