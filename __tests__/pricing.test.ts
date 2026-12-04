import { applyRule, ruleLabel, ruleValue } from '../src/catalog/pricing';
import type { CustomerCategory } from '../src/catalog/types';

const cat = (over: Partial<CustomerCategory>): CustomerCategory => ({
  id: 'c1',
  name: 'Wholesale',
  mode: 'percent',
  direction: 'less',
  value: 20,
  ...over,
});

describe('applyRule', () => {
  it('takes a percentage off', () => {
    expect(applyRule('1000', cat({}))).toBe('800');
  });

  it('adds a percentage', () => {
    expect(applyRule('1000', cat({ direction: 'add', value: 10 }))).toBe(
      '1100',
    );
  });

  it('takes a rupee amount off', () => {
    expect(applyRule('1000', cat({ mode: 'rupees', value: 150 }))).toBe('850');
  });

  it('adds a rupee amount', () => {
    expect(
      applyRule('1000', cat({ mode: 'rupees', direction: 'add', value: 200 })),
    ).toBe('1200');
  });

  it('never goes below zero', () => {
    expect(applyRule('100', cat({ mode: 'rupees', value: 500 }))).toBe('0');
  });

  it('rounds to 2 decimals', () => {
    // 1000 - 33.333% = 666.667
    expect(applyRule('1000', cat({ value: 33.333 }))).toBe('666.67');
  });

  it('returns an empty string when the sales price is not a number', () => {
    expect(applyRule('', cat({}))).toBe('');
    expect(applyRule('abc', cat({}))).toBe('');
  });
});

describe('rule labels', () => {
  it('formats the value with its sign', () => {
    expect(ruleValue(cat({}))).toBe('-20%');
    expect(
      ruleValue(cat({ mode: 'rupees', direction: 'add', value: 200 })),
    ).toBe('+₹200');
  });

  it('names the mode', () => {
    expect(ruleLabel(cat({}))).toBe('Percentage');
    expect(ruleLabel(cat({ mode: 'rupees' }))).toBe('Rupees');
  });
});
