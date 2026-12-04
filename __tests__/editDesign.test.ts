import {
  isChanged,
  parseTags,
  validateDesignName,
} from '../src/catalog/editDesign';

describe('edit design', () => {
  it('cleans and de-duplicates tags', () => {
    expect(parseTags('silk, , Cotton ,silk')).toEqual(['silk', 'Cotton']);
    expect(parseTags('')).toEqual([]);
  });

  it('refuses a blank name or one used by another design', () => {
    expect(validateDesignName(' ', [])).toBeTruthy();
    expect(validateDesignName('des-50', [{ name: 'DES-50' }])).toBeTruthy();
    expect(validateDesignName('DES-51', [{ name: 'DES-50' }])).toBe('');
  });

  it('notices when nothing changed', () => {
    const a = { name: 'x' } as never;
    expect(isChanged(a, { name: 'x' } as never)).toBe(false);
    expect(isChanged(a, { name: 'y' } as never)).toBe(true);
  });
});
