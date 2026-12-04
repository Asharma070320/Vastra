import type { NewCustomer } from './types';

export type CustomerErrors = Partial<
  Record<'name' | 'phone' | 'gstin', string>
>;

const GSTIN = /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;

/** What is wrong with a contact form, by field. `noun` words the name error. */
export function validateContact(
  input: NewCustomer,
  noun: string,
): CustomerErrors {
  const errors: CustomerErrors = {};
  if (!input.name.trim()) {
    errors.name = `${noun} name is required`;
  }
  if (input.phone && input.phone.length !== 10) {
    errors.phone = 'Enter a 10-digit mobile number';
  }
  if (input.gstin && !GSTIN.test(input.gstin)) {
    errors.gstin = 'Enter a valid 15-character GSTIN';
  }
  return errors;
}

export function validateCustomer(input: NewCustomer): CustomerErrors {
  return validateContact(input, 'Customer');
}
