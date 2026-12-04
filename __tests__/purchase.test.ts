import { can } from '../src/config/permissions';
import {
  applyAction,
  applyReceipt,
  availableActions,
  inGroup,
  nextPurchaseNumber,
  purchaseTotals,
  receivedValue,
  supplierSummary,
  validateReceipt,
} from '../src/purchase/purchase';
import {
  EMPTY_PURCHASE_FORM,
  toLine,
  toNewPurchase,
  validateItem,
  validatePurchase,
} from '../src/purchase/purchaseForm';
import type { PurchaseOrder } from '../src/purchase/types';

const order = (over: Partial<PurchaseOrder> = {}): PurchaseOrder => ({
  id: 'po1',
  number: 'PO-1001',
  supplierId: 's1',
  supplierName: 'Shree Fabrics',
  lines: [
    { name: 'Cotton', qty: 100, received: 0, rate: 50 },
    { name: 'Thread', qty: 10, received: 0, rate: 20 },
  ],
  gstPercent: 5,
  expectedDate: '',
  notes: '',
  status: 'approved',
  timeline: [{ status: 'pending', at: 1 }],
  createdAt: 1,
  ...over,
});

describe('purchase totals', () => {
  it('adds GST to the line amounts', () => {
    expect(purchaseTotals(order()).total).toBe(5460);
  });

  it('values only what has arrived', () => {
    const o = order({
      lines: [{ name: 'Cotton', qty: 100, received: 40, rate: 50 }],
    });
    expect(receivedValue(o)).toBe(2100);
  });
});

describe('purchase workflow', () => {
  it('lets only permitted roles act on a pending order', () => {
    const owner = (p: Parameters<typeof can>[1]) => can('owner', p);
    const warehouse = (p: Parameters<typeof can>[1]) => can('warehouse', p);
    expect(availableActions('pending', owner)).toEqual([
      'approve',
      'reject',
      'cancel',
    ]);
    expect(availableActions('pending', warehouse)).toEqual([]);
  });

  it('approves, and ignores actions that are not allowed', () => {
    const pending = order({ status: 'pending' });
    expect(applyAction(pending, 'approve', 5).status).toBe('approved');
    const received = order({ status: 'received' });
    expect(applyAction(received, 'cancel', 5)).toBe(received);
  });

  it('numbers orders from PO-1001', () => {
    expect(nextPurchaseNumber([])).toBe('PO-1001');
    expect(nextPurchaseNumber([order({ number: 'PO-1007' })])).toBe('PO-1008');
  });

  it('groups statuses for the filter chips', () => {
    expect(inGroup('partial', 'open')).toBe(true);
    expect(inGroup('rejected', 'closed')).toBe(true);
    expect(inGroup('pending', 'received')).toBe(false);
  });
});

describe('receiving goods', () => {
  it('rejects empty and excessive receipts', () => {
    expect(validateReceipt(order(), [0, 0])).not.toBeNull();
    expect(validateReceipt(order(), [101, 0])).toMatch(/Cotton/);
    expect(validateReceipt(order(), [100, 0])).toBeNull();
  });

  it('becomes partial, then received', () => {
    const partial = applyReceipt(order(), [60, 0], 10);
    expect(partial.status).toBe('partial');
    expect(partial.lines[0].received).toBe(60);
    const done = applyReceipt(partial, [40, 10], 20);
    expect(done.status).toBe('received');
    expect(done.timeline.map(t => t.status)).toEqual([
      'pending',
      'partial',
      'received',
    ]);
  });

  it('adds no history when the status stays partial', () => {
    const first = applyReceipt(order(), [10, 0], 10);
    const second = applyReceipt(first, [10, 0], 20);
    expect(second.timeline).toHaveLength(first.timeline.length);
  });

  it('does not receive against an order that is not open', () => {
    const pending = order({ status: 'pending' });
    expect(applyReceipt(pending, [10, 0], 10)).toBe(pending);
  });
});

describe('supplier summary', () => {
  it('counts only that supplier and sums what arrived', () => {
    const mine = order({
      lines: [{ name: 'Cotton', qty: 100, received: 40, rate: 50 }],
    });
    const other = order({ id: 'po2', supplierId: 's2' });
    const summary = supplierSummary([mine, other], 's1');
    expect(summary.orders).toHaveLength(1);
    expect(summary.receivedValue).toBe(2100);
  });
});

describe('purchase form', () => {
  it('checks an item', () => {
    expect(validateItem(' ', '1', '1')).toMatch(/name/);
    expect(validateItem('Cotton', '0', '1')).toMatch(/quantity/);
    expect(validateItem('Cotton', '1', '')).toMatch(/rate/);
    expect(validateItem('Cotton', '1', '2.5')).toBeNull();
  });

  it('needs a supplier and an item', () => {
    const errors = validatePurchase(EMPTY_PURCHASE_FORM, new Date(2026, 11, 4));
    expect(errors.supplier).toBeDefined();
    expect(errors.lines).toBeDefined();
  });

  it('checks the expected date and builds the order', () => {
    const today = new Date(2026, 11, 4);
    const form = {
      ...EMPTY_PURCHASE_FORM,
      supplier: {
        id: 's1',
        name: 'Shree Fabrics',
        phone: '',
        city: '',
        gstin: '',
        address: '',
        createdAt: 1,
      },
      lines: [toLine(' Cotton ', '10', '50')],
      expectedText: '01/01/2020',
    };
    expect(validatePurchase(form, today).expectedDate).toBeDefined();
    const ok = { ...form, expectedText: '25/12/2026' };
    expect(validatePurchase(ok, today)).toEqual({});
    const created = toNewPurchase(ok, today);
    expect(created.expectedDate).toBe('2026-12-25');
    expect(created.lines[0]).toEqual({
      name: 'Cotton',
      qty: 10,
      received: 0,
      rate: 50,
    });
  });
});
