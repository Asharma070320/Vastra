import { newMpinProblem } from '../src/auth/mpin';
import { can } from '../src/config/permissions';
import {
  DEFAULT_SETTINGS,
  fromForm,
  normalizeSettings,
  toForm,
  validateSettings,
} from '../src/settings/settings';

describe('validateSettings', () => {
  const ok = { defaultGst: '12', creditDays: '45' };

  it('accepts sensible values', () => {
    expect(validateSettings(ok)).toEqual({});
    expect(validateSettings({ defaultGst: '0', creditDays: '0' })).toEqual({});
  });

  it('keeps GST between 0 and 100', () => {
    expect(
      validateSettings({ ...ok, defaultGst: '101' }).defaultGst,
    ).toBeDefined();
    expect(
      validateSettings({ ...ok, defaultGst: '' }).defaultGst,
    ).toBeDefined();
    expect(
      validateSettings({ ...ok, defaultGst: '2.5' }).defaultGst,
    ).toBeUndefined();
  });

  it('wants whole credit days up to a year', () => {
    expect(
      validateSettings({ ...ok, creditDays: '' }).creditDays,
    ).toBeDefined();
    expect(
      validateSettings({ ...ok, creditDays: '366' }).creditDays,
    ).toBeDefined();
    expect(
      validateSettings({ ...ok, creditDays: '1.5' }).creditDays,
    ).toBeDefined();
  });

  it('round-trips through the form', () => {
    expect(fromForm(toForm({ defaultGst: 18, creditDays: 7 }))).toEqual({
      defaultGst: 18,
      creditDays: 7,
    });
  });
});

describe('normalizeSettings', () => {
  it('uses defaults when nothing is saved', () => {
    expect(normalizeSettings(null)).toEqual(DEFAULT_SETTINGS);
  });

  it('fills in missing or unusable fields only', () => {
    expect(normalizeSettings({ defaultGst: 12 })).toEqual({
      defaultGst: 12,
      creditDays: DEFAULT_SETTINGS.creditDays,
    });
    expect(normalizeSettings({ defaultGst: 500, creditDays: -3 })).toEqual(
      DEFAULT_SETTINGS,
    );
  });
});

describe('newMpinProblem', () => {
  it('accepts a hard-to-guess MPIN', () => {
    expect(newMpinProblem('123456', '482915')).toBeNull();
  });

  it('wants exactly 6 digits', () => {
    expect(newMpinProblem('123456', '4829')).not.toBeNull();
    expect(newMpinProblem('123456', '48291a')).not.toBeNull();
  });

  it('refuses the current MPIN, repeats and runs of digits', () => {
    expect(newMpinProblem('482915', '482915')).toMatch(/different/);
    expect(newMpinProblem('482915', '111111')).toMatch(/same digit/);
    expect(newMpinProblem('482915', '123456')).toMatch(/in a row/);
    expect(newMpinProblem('482915', '654321')).toMatch(/in a row/);
  });
});

describe('settings permission', () => {
  it('belongs to the owner only', () => {
    expect(can('owner', 'settings.manage')).toBe(true);
    expect(can('sales', 'settings.manage')).toBe(false);
  });
});
