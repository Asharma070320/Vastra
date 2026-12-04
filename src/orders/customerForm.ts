import type { NewCustomer } from './types';

export type CustomerErrors = Partial<
  Record<'name' | 'phone' | 'gstin', string>
>;

const GSTIN = /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;

/** What is wrong with the form, by field. Empty when it can be saved. */
export function validateCustomer(input: NewCustomer): CustomerErrors {
  const errors: CustomerErrors = {};
  if (!input.name.trim()) {
    errors.name = 'Customer name is required';
  }
  if (input.phone && input.phone.length !== 10) {
    errors.phone = 'Enter a 10-digit mobile number';
  }
  if (input.gstin && !GSTIN.test(input.gstin)) {
    errors.gstin = 'Enter a valid 15-character GSTIN';
  }
  return errors;
}
