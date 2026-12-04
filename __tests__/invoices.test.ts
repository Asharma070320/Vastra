import {
  addDays,
  balanceOf,
  inGroup,
  invoiceableLines,
  invoiceableOrders,
  invoicedQty,
  invoiceText,
  invoiceTotals,
  nextInvoiceNumber,
  paidOf,
  paymentStatus,
  receivables,
  validateInvoice,
  validatePayment,
} from '../src/invoices/invoices';
import type { Invoice, NewPayment, Payment } from '../src/invoices/types';
import type { Order } from '../src/orders/types';
import type { Package } from '../src/packing/types';

const order = (overrides: Partial<Order> = {}): Order => ({
  id: 'o1',
  number: 'SO-1001',
  customerId: 'c1',
  customerName: 'Rathi Textiles',
  lines: [
    { designId: 'd1', name: 'DES-1', qty: 10, rate: 100 },
    { designId: 'd2', name: 'DES-2', qty: 4, rate: 200 },
  ],
  discountPercent: 0,
  gstPercent: 5,
  deliveryDate: '',
  notes: '',
  status: 'approved',
  timeline: [],
  createdAt: 1,
  ...overrides,
});

const pkg = (overrides: Partial<Package> = {}): Package => ({
  id: 'p1',
  number: 'PK-1001',
  orderId: 'o1',
  orderNumber: 'SO-1001',
  customerName: 'Rathi Textiles',
  items: [{ designId: 'd1', name: 'DES-1', qty: 6 }],
  weightKg: 4,
  lengthCm: 0,
  widthCm: 0,
  heightCm: 0,
  status: 'dispatched',
  createdAt: 1,
  ...overrides,
});

const invoice = (overrides: Partial<Invoice> = {}): Invoice => ({
  id: 'i1',
  number: 'INV-1001',
  orderId: 'o1',
  orderNumber: 'SO-1001',
  customerId: 'c1',
  customerName: 'Rathi Textiles',
  lines: [{ designId: 'd1', name: 'DES-1', qty: 6, rate: 100 }],
  discountPercent: 0,
  gstPercent: 5,
  issueDate: '2026-12-01',
  dueDate: '2026-12-31',
  notes: '',
  status: 'issued',
  createdAt: 1,
  ...overrides,
});

const payment = (
  amount: number,
  overrides: Partial<Payment> = {},
): Payment => ({
  id: `pay${amount}`,
  invoiceId: 'i1',
  amount,
  mode: 'cash',
  reference: '',
  note: '',
  at: 1,
  ...overrides,
});

const today = new Date(2026, 11, 4);

describe('addDays', () => {
  it('crosses month and year ends', () => {
    expect(addDays('2026-12-04', 30)).toBe('2027-01-03');
    expect(addDays('2026-02-27', 2)).toBe('2026-03-01');
  });
});

describe('what can be billed', () => {
  it('bills only what was sent out', () => {
    expect(invoiceableLines(order(), [pkg()], [])).toEqual([
      { designId: 'd1', name: 'DES-1', qty: 6, rate: 100 },
    ]);
  });

  it('ignores packages that have not been dispatched', () => {
    expect(invoiceableLines(order(), [pkg({ status: 'packed' })], [])).toEqual(
      [],
    );
  });

  it('takes off what is already billed', () => {
    const lines = invoiceableLines(order(), [pkg()], [invoice()]);
    expect(lines).toEqual([]);
  });

  it('frees pieces again when an invoice is cancelled', () => {
    const cancelled = invoice({ status: 'cancelled' });
    expect(invoicedQty([cancelled], 'o1', 'd1')).toBe(0);
    expect(invoiceableLines(order(), [pkg()], [cancelled])).toHaveLength(1);
  });

  it('lists only orders with something left to bill', () => {
    const orders = [order(), order({ id: 'o2' })];
    expect(invoiceableOrders(orders, [pkg()], []).map(o => o.id)).toEqual([
      'o1',
    ]);
  });
});

describe('invoice money', () => {
  it('adds GST on the discounted amount', () => {
    const totals = invoiceTotals(invoice({ discountPercent: 10 }));
    expect(totals).toMatchObject({ subtotal: 600, discount: 60, tax: 27 });
    expect(totals.total).toBe(567);
  });

  it('works out the balance from receipts', () => {
    const payments = [
      payment(200),
      payment(100),
      payment(50, { invoiceId: 'x' }),
    ];
    expect(paidOf(payments, 'i1')).toBe(300);
    expect(balanceOf(invoice(), payments)).toBe(330);
  });

  it('never shows a negative balance', () => {
    expect(balanceOf(invoice(), [payment(1000)])).toBe(0);
  });
});

describe('payment status', () => {
  it('moves from unpaid to part paid to paid', () => {
    expect(paymentStatus(invoice(), [], today)).toBe('unpaid');
    expect(paymentStatus(invoice(), [payment(100)], today)).toBe('partial');
    expect(paymentStatus(invoice(), [payment(630)], today)).toBe('paid');
  });

  it('is overdue after the due date, even if part paid', () => {
    const late = invoice({ dueDate: '2026-12-03' });
    expect(paymentStatus(late, [], today)).toBe('overdue');
    expect(paymentStatus(late, [payment(100)], today)).toBe('overdue');
  });

  it('is not overdue on the due date itself', () => {
    expect(paymentStatus(invoice({ dueDate: '2026-12-04' }), [], today)).toBe(
      'unpaid',
    );
  });

  it('is paid, not overdue, once settled late', () => {
    expect(
      paymentStatus(invoice({ dueDate: '2026-11-01' }), [payment(630)], today),
    ).toBe('paid');
  });

  it('filters by group', () => {
    expect(inGroup('partial', 'open')).toBe(true);
    expect(inGroup('paid', 'open')).toBe(false);
    expect(inGroup('overdue', 'overdue')).toBe(true);
    expect(inGroup('unpaid', 'paid')).toBe(false);
  });
});

describe('receivables', () => {
  it('totals what is owed and what is late, skipping cancelled bills', () => {
    const invoices = [
      invoice(),
      invoice({ id: 'i2', dueDate: '2026-11-01' }),
      invoice({ id: 'i3', status: 'cancelled' }),
    ];
    const payments = [payment(30)];
    expect(receivables(invoices, payments, today)).toEqual({
      outstanding: 1230,
      overdue: 630,
    });
  });
});

describe('validatePayment', () => {
  const input = (overrides: Partial<NewPayment> = {}): NewPayment => ({
    amount: 100,
    mode: 'cash',
    reference: '',
    note: '',
    ...overrides,
  });

  it('accepts a cash receipt up to the balance', () => {
    expect(validatePayment(input(), 630)).toEqual({});
    expect(validatePayment(input({ amount: 630 }), 630)).toEqual({});
  });

  it('rejects zero and more than is due', () => {
    expect(validatePayment(input({ amount: 0 }), 630).amount).toBeDefined();
    expect(validatePayment(input({ amount: 631 }), 630).amount).toBeDefined();
  });

  it('asks for a reference on UPI, bank and cheque only', () => {
    expect(
      validatePayment(input({ mode: 'upi' }), 630).reference,
    ).toBeDefined();
    expect(
      validatePayment(input({ mode: 'cheque', reference: ' ' }), 630).reference,
    ).toContain('Cheque');
    expect(
      validatePayment(input({ mode: 'bank', reference: 'UTR1' }), 630),
    ).toEqual({});
    expect(validatePayment(input({ mode: 'other' }), 630)).toEqual({});
  });
});

describe('validateInvoice', () => {
  const lines = [{ designId: 'd1', name: 'DES-1', qty: 1, rate: 1 }];

  it('needs an order, something to bill and a due date', () => {
    expect(validateInvoice(null, [], null)).toEqual({
      order: 'Select an order',
      dueDate: expect.any(String),
    });
    expect(validateInvoice(order(), [], '2026-12-31').order).toContain(
      'Nothing',
    );
    expect(validateInvoice(order(), lines, '2026-12-31')).toEqual({});
  });
});

describe('numbering and sharing', () => {
  it('numbers invoices from 1001', () => {
    expect(nextInvoiceNumber([])).toBe('INV-1001');
    expect(
      nextInvoiceNumber([invoice(), invoice({ number: 'INV-1007' })]),
    ).toBe('INV-1008');
  });

  it('writes a shareable invoice with the balance due', () => {
    const text = invoiceText(invoice(), [payment(100)]);
    expect(text).toContain('Invoice: INV-1001');
    expect(text).toContain('DES-1 x 6 @ Rs 100.00 = Rs 600.00');
    expect(text).toContain('Total: Rs 630.00');
    expect(text).toContain('Balance due: Rs 530.00');
  });
});

describe('sharing one receipt over invoices', () => {
  const mk = (id: string, due: string, qty: number, customerId = 'c1') =>
    ({
      id,
      number: id,
      customerId,
      status: 'issued',
      lines: [{ designId: 'd', name: 'x', qty, rate: 100 }],
      discountPercent: 0,
      gstPercent: 0,
      dueDate: due,
      createdAt: Number(id.slice(1)),
    } as unknown as import('../src/invoices/types').Invoice);

  const a = mk('i1', '2027-01-10', 5); // 500
  const b = mk('i2', '2027-01-05', 3); // 300, due earlier
  const other = mk('i3', '2027-01-01', 9, 'c2');
  const all = [a, b, other];

  it('puts the chosen invoice first, then the oldest due', () => {
    const { openInvoicesFor } = require('../src/invoices/invoices');
    expect(
      openInvoicesFor(a, all, []).map((i: { id: string }) => i.id),
    ).toEqual(['i1', 'i2']);
  });

  it('spreads an amount and stops when it runs out', () => {
    const { allocateReceipt } = require('../src/invoices/invoices');
    const parts = allocateReceipt(a, all, [], 700).map(
      (p: { invoice: { id: string }; amount: number }) => [
        p.invoice.id,
        p.amount,
      ],
    );
    expect(parts).toEqual([
      ['i1', 500],
      ['i2', 200],
    ]);
  });

  it('keeps a small receipt on the chosen invoice', () => {
    const { allocateReceipt } = require('../src/invoices/invoices');
    expect(allocateReceipt(a, all, [], 200)).toHaveLength(1);
  });
});
