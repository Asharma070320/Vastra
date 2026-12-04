import { validateCustomer } from '../src/orders/customerForm';
import type { Design } from '../src/catalog/types';
import { can } from '../src/config/permissions';
import { buildLines, quantitiesOf } from '../src/orders/lines';
import { toNewOrder, validateOrder } from '../src/orders/orderForm';
import { formatDisplayDate, parseDeliveryDate } from '../src/orders/dates';
import { clampPercent, orderTotals } from '../src/orders/totals';
import type { Order, OrderLine } from '../src/orders/types';
import {
  applyAction,
  availableActions,
  inGroup,
  nextOrderNumber,
} from '../src/orders/workflow';

const line = (qty: number, rate: number): OrderLine => ({
  designId: 'd1',
  name: 'DES-1',
  qty,
  rate,
});

const order = (overrides: Partial<Order> = {}): Order => ({
  id: 'o1',
  number: 'SO-1001',
  customerId: 'c1',
  customerName: 'Rathi Textiles',
  lines: [line(2, 500)],
  discountPercent: 0,
  gstPercent: 5,
  deliveryDate: '',
  notes: '',
  status: 'pending',
  timeline: [{ status: 'pending', at: 1 }],
  createdAt: 1,
  ...overrides,
});

describe('orderTotals', () => {
  it('takes the discount off first, then adds GST', () => {
    const t = orderTotals([line(10, 100), line(2, 250)], 10, 5);
    expect(t).toEqual({
      subtotal: 1500,
      discount: 150,
      taxable: 1350,
      tax: 67.5,
      total: 1417.5,
    });
  });

  it('rounds to paise', () => {
    expect(orderTotals([line(3, 33.33)], 0, 18).total).toBe(117.99);
  });

  it('is zero for an empty order', () => {
    expect(orderTotals([], 10, 5).total).toBe(0);
  });

  it('keeps percentages between 0 and 100', () => {
    expect(clampPercent(150)).toBe(100);
    expect(clampPercent(-5)).toBe(0);
    expect(clampPercent(NaN)).toBe(0);
  });
});

describe('permissions', () => {
  it('lets the owner do everything and production nothing', () => {
    expect(can('owner', 'orders.approve')).toBe(true);
    expect(can('production', 'orders.create')).toBe(false);
  });

  it('lets sales create and cancel but not approve', () => {
    expect(can('sales', 'orders.create')).toBe(true);
    expect(can('sales', 'orders.approve')).toBe(false);
  });
});

describe('order workflow', () => {
  const owner = (p: Parameters<typeof can>[1]) => can('owner', p);
  const sales = (p: Parameters<typeof can>[1]) => can('sales', p);

  it('offers all actions on a pending order to the owner', () => {
    expect(availableActions('pending', owner)).toEqual([
      'approve',
      'reject',
      'cancel',
    ]);
  });

  it('hides approve and reject from users without permission', () => {
    expect(availableActions('pending', sales)).toEqual(['cancel']);
  });

  it('allows only cancel once approved, and nothing once dispatched or closed', () => {
    expect(availableActions('approved', owner)).toEqual(['cancel']);
    (['partial', 'fulfilled', 'rejected', 'cancelled'] as const).forEach(s =>
      expect(availableActions(s, owner)).toEqual([]),
    );
  });

  it('moves the status and records it on the timeline', () => {
    const next = applyAction(order(), 'approve', 99);
    expect(next.status).toBe('approved');
    expect(next.timeline).toEqual([
      { status: 'pending', at: 1 },
      { status: 'approved', at: 99 },
    ]);
  });

  it('ignores an action that is not allowed for the status', () => {
    const closed = order({ status: 'rejected' });
    expect(applyAction(closed, 'approve', 99)).toBe(closed);
  });

  it('groups statuses for the filter chips', () => {
    expect(inGroup('partial', 'fulfilled')).toBe(true);
    expect(inGroup('cancelled', 'closed')).toBe(true);
    expect(inGroup('pending', 'approved')).toBe(false);
    expect(inGroup('pending', 'all')).toBe(true);
  });
});

describe('nextOrderNumber', () => {
  it('starts at SO-1001', () => {
    expect(nextOrderNumber([])).toBe('SO-1001');
  });

  it('continues after the highest number', () => {
    const orders = [order({ number: 'SO-1004' }), order({ number: 'SO-1002' })];
    expect(nextOrderNumber(orders)).toBe('SO-1005');
  });
});

describe('delivery dates', () => {
  const today = new Date(2026, 11, 4);

  it('turns DD/MM/YYYY into an ISO date', () => {
    expect(parseDeliveryDate('25/12/2026', today)).toBe('2026-12-25');
    expect(parseDeliveryDate('5/1/2027', today)).toBe('2027-01-05');
  });

  it('accepts today but not the past', () => {
    expect(parseDeliveryDate('04/12/2026', today)).toBe('2026-12-04');
    expect(parseDeliveryDate('03/12/2026', today)).toBeNull();
  });

  it('rejects dates that do not exist and text that is not a date', () => {
    expect(parseDeliveryDate('31/02/2027', today)).toBeNull();
    expect(parseDeliveryDate('2026-12-25', today)).toBeNull();
    expect(parseDeliveryDate('', today)).toBeNull();
  });

  it('shows ISO dates the way users type them', () => {
    expect(formatDisplayDate('2026-12-25')).toBe('25/12/2026');
    expect(formatDisplayDate('')).toBe('');
  });
});

describe('validateCustomer', () => {
  const base = {
    name: 'Rathi Textiles',
    phone: '',
    city: '',
    gstin: '',
    address: '',
  };

  it('accepts a name alone', () => {
    expect(validateCustomer(base)).toEqual({});
  });

  it('requires a name', () => {
    expect(validateCustomer({ ...base, name: '  ' }).name).toBeDefined();
  });

  it('wants a 10-digit mobile number when one is given', () => {
    expect(validateCustomer({ ...base, phone: '98765' }).phone).toBeDefined();
    expect(
      validateCustomer({ ...base, phone: '9876543210' }).phone,
    ).toBeUndefined();
  });

  it('checks the GSTIN format when one is given', () => {
    expect(
      validateCustomer({ ...base, gstin: '24AAAAA0000A1Z5' }).gstin,
    ).toBeUndefined();
    expect(
      validateCustomer({ ...base, gstin: 'NOTAGSTIN' }).gstin,
    ).toBeDefined();
  });
});

describe('validateOrder', () => {
  const today = new Date(2026, 11, 4);
  const customer = {
    id: 'c1',
    name: 'Rathi Textiles',
    phone: '',
    city: '',
    gstin: '',
    address: '',
    createdAt: 1,
  };
  const form = {
    customer,
    lines: [line(1, 500)],
    discount: '',
    gst: '5',
    deliveryText: '',
    notes: '',
  };

  it('accepts a customer with one priced design', () => {
    expect(validateOrder(form, today)).toEqual({});
  });

  it('asks for a customer and at least one design', () => {
    const errors = validateOrder({ ...form, customer: null, lines: [] }, today);
    expect(errors.customer).toBeDefined();
    expect(errors.lines).toBeDefined();
  });

  it('rejects a design without a rate', () => {
    expect(
      validateOrder({ ...form, lines: [line(1, 0)] }, today).lines,
    ).toBeDefined();
  });

  it('checks the delivery date only when one is typed', () => {
    expect(
      validateOrder({ ...form, deliveryText: 'soon' }, today).deliveryDate,
    ).toBeDefined();
    expect(
      validateOrder({ ...form, deliveryText: '25/12/2026' }, today),
    ).toEqual({});
  });

  it('builds the order to save from the form', () => {
    const saved = toNewOrder(
      { ...form, discount: '10', deliveryText: '25/12/2026', notes: ' rush ' },
      today,
    );
    expect(saved).toMatchObject({
      customerId: 'c1',
      customerName: 'Rathi Textiles',
      discountPercent: 10,
      gstPercent: 5,
      deliveryDate: '2026-12-25',
      notes: 'rush',
    });
  });
});

describe('buildLines', () => {
  const design = (id: string, salesPrice: string) =>
    ({ id, name: `DES-${id}`, salesPrice } as unknown as Design);
  const designs = [design('1', '800'), design('2', '1200'), design('3', '')];

  it('keeps only designs with a quantity, priced from the catalogue', () => {
    expect(buildLines(designs, { '1': 2, '3': 1 }, [])).toEqual([
      { designId: '1', name: 'DES-1', qty: 2, rate: 800 },
      { designId: '3', name: 'DES-3', qty: 1, rate: 0 },
    ]);
  });

  it('keeps a rate the user already changed', () => {
    const existing = [{ designId: '1', name: 'DES-1', qty: 1, rate: 750 }];
    expect(buildLines(designs, { '1': 3 }, existing)[0].rate).toBe(750);
  });

  it('turns lines back into quantities', () => {
    expect(quantitiesOf([line(4, 10)])).toEqual({ d1: 4 });
  });
});
