import { CustomerErrors, validateContact } from '../orders/customerForm';
import type { NewSupplier } from './types';

export type SupplierErrors = CustomerErrors;

/** What is wrong with the supplier form, by field. Empty when it can be saved. */
export function validateSupplier(input: NewSupplier): SupplierErrors {
  return validateContact(input, 'Supplier');
}
