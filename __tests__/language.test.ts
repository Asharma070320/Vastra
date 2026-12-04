import { normalizeLanguage, translate } from '../src/i18n/translate';

describe('language', () => {
  it('translates known words into Hindi', () => {
    expect(translate('hi', 'Customers')).toBe('ग्राहक');
  });
  it('leaves unknown text and English alone', () => {
    expect(translate('hi', 'Something new')).toBe('Something new');
    expect(translate('en', 'Customers')).toBe('Customers');
  });
  it('falls back to English for bad stored values', () => {
    expect(normalizeLanguage('hi')).toBe('hi');
    expect(normalizeLanguage('fr')).toBe('en');
    expect(normalizeLanguage(null)).toBe('en');
  });
});
