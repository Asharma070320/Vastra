import { parseDeliveryDate } from './dates';
import type { Customer, NewOrder, OrderLine } from './types';

export type OrderForm = {
  customer: Customer | null;
  lines: OrderLine[];
  discount: string;
  gst: string;
  deliveryText: string;
  notes: string;
};

export type OrderFormErrors = Partial<
  Record<'customer' | 'lines' | 'deliveryDate', string>
>;

export const EMPTY_ORDER_FORM: OrderForm = {
  customer: null,
  lines: [],
  discount: '',
  gst: '5',
  deliveryText: '',
  notes: '',
};

/** What is wrong with the order form. Empty when it can be created. */
export function validateOrder(form: OrderForm, today: Date): OrderFormErrors {
  const errors: OrderFormErrors = {};
  if (!form.customer) {
    errors.customer = 'Select a customer';
  }
  if (form.lines.length === 0) {
    errors.lines = 'Add at least one design';
  } else if (form.lines.some(line => line.rate <= 0)) {
    errors.lines = 'Every design needs a rate';
  }
  if (
    form.deliveryText.trim() &&
    !parseDeliveryDate(form.deliveryText, today)
  ) {
    errors.deliveryDate = 'Use a date from today, like 25/12/2026';
  }
  return errors;
}

/** The order to save. Call only after `validateOrder` finds no errors. */
export function toNewOrder(form: OrderForm, today: Date): NewOrder {
  return {
    customerId: form.customer?.id ?? '',
    customerName: form.customer?.name ?? '',
    lines: form.lines,
    discountPercent: Number(form.discount) || 0,
    gstPercent: Number(form.gst) || 0,
    deliveryDate: parseDeliveryDate(form.deliveryText, today) ?? '',
    notes: form.notes.trim(),
  };
}
