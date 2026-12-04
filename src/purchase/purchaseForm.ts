import { parseDeliveryDate } from '../orders/dates';
import type { Supplier } from '../suppliers/types';
import type { NewPurchase, PurchaseLine } from './types';

export type PurchaseForm = {
  supplier: Supplier | null;
  lines: PurchaseLine[];
  gst: string;
  expectedText: string;
  notes: string;
};

export type PurchaseFormErrors = Partial<
  Record<'supplier' | 'lines' | 'expectedDate', string>
>;

export const EMPTY_PURCHASE_FORM: PurchaseForm = {
  supplier: null,
  lines: [],
  gst: '5',
  expectedText: '',
  notes: '',
};

/** What is wrong with a new item, or null. Text fields are as typed. */
export function validateItem(
  name: string,
  qty: string,
  rate: string,
): string | null {
  if (!name.trim()) {
    return 'Enter the item name';
  }
  if (!(Number(qty) > 0)) {
    return 'Enter a quantity';
  }
  if (!(Number(rate) > 0)) {
    return 'Enter a rate';
  }
  return null;
}

export const toLine = (
  name: string,
  qty: string,
  rate: string,
): PurchaseLine => ({
  name: name.trim(),
  qty: Number(qty),
  received: 0,
  rate: Number(rate),
});

/** What is wrong with the purchase form. Empty when it can be created. */
export function validatePurchase(
  form: PurchaseForm,
  today: Date,
): PurchaseFormErrors {
  const errors: PurchaseFormErrors = {};
  if (!form.supplier) {
    errors.supplier = 'Select a supplier';
  }
  if (form.lines.length === 0) {
    errors.lines = 'Add at least one item';
  }
  if (
    form.expectedText.trim() &&
    !parseDeliveryDate(form.expectedText, today)
  ) {
    errors.expectedDate = 'Use a date from today, like 25/12/2026';
  }
  return errors;
}

/** The order to save. Call only after `validatePurchase` finds no errors. */
export function toNewPurchase(form: PurchaseForm, today: Date): NewPurchase {
  return {
    supplierId: form.supplier?.id ?? '',
    supplierName: form.supplier?.name ?? '',
    lines: form.lines,
    gstPercent: Number(form.gst) || 0,
    expectedDate: parseDeliveryDate(form.expectedText, today) ?? '',
    notes: form.notes.trim(),
  };
}
