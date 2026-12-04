import { can } from '../src/config/permissions';
import type { Order } from '../src/orders/types';
import { applyFulfilment } from '../src/orders/workflow';
import {
  challanNumber,
  challanText,
  dispatchedQty,
  findByCode,
  fulfilmentOf,
  nextPackageNumber,
  packableOrders,
  packedQty,
  packLines,
  stockShortfall,
  validateDelivery,
  validateDispatch,
  validatePackage,
} from '../src/packing/packing';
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
  timeline: [{ status: 'approved', at: 1 }],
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
  status: 'packed',
  createdAt: 1,
  ...overrides,
});

describe('packing quantities', () => {
  it('counts what is packed and what has been sent', () => {
    const packages = [pkg(), pkg({ id: 'p2', status: 'dispatched' })];
    expect(packedQty(packages, 'o1', 'd1')).toBe(12);
    expect(dispatchedQty(packages, 'o1', 'd1')).toBe(6);
    expect(packedQty(packages, 'other', 'd1')).toBe(0);
  });

  it('limits each line by what is left and what is in stock', () => {
    const lines = packLines(order(), [pkg()], id => (id === 'd1' ? 3 : 100));
    expect(lines[0]).toMatchObject({ packed: 6, remaining: 4, max: 3 });
    expect(lines[1]).toMatchObject({ packed: 0, remaining: 4, max: 4 });
  });

  it('lists only approved orders that still have something to pack', () => {
    const done = pkg({
      items: [
        { designId: 'd1', name: 'DES-1', qty: 10 },
        { designId: 'd2', name: 'DES-2', qty: 4 },
      ],
    });
    const orders = [
      order(),
      order({ id: 'o2', status: 'pending' }),
      order({ id: 'o3', status: 'partial' }),
    ];
    expect(packableOrders(orders, [done]).map(o => o.id)).toEqual(['o3']);
    expect(packableOrders(orders, []).map(o => o.id)).toEqual(['o1', 'o3']);
  });
});

describe('fulfilment', () => {
  const all = pkg({
    status: 'dispatched',
    items: [
      { designId: 'd1', name: 'DES-1', qty: 10 },
      { designId: 'd2', name: 'DES-2', qty: 4 },
    ],
  });

  it('is nothing until a package leaves, then partial, then fulfilled', () => {
    expect(fulfilmentOf(order(), [pkg()])).toBeNull();
    expect(fulfilmentOf(order(), [pkg({ status: 'dispatched' })])).toBe(
      'partial',
    );
    expect(fulfilmentOf(order(), [all])).toBe('fulfilled');
  });

  it('moves the order status once and keeps a history entry', () => {
    const partial = applyFulfilment(order(), 'partial', 5);
    expect(partial.status).toBe('partial');
    expect(partial.timeline).toHaveLength(2);
    expect(applyFulfilment(partial, 'partial', 6)).toBe(partial);
    expect(applyFulfilment(partial, 'fulfilled', 7).status).toBe('fulfilled');
  });

  it('never reopens a cancelled or pending order', () => {
    const cancelled = order({ status: 'cancelled' });
    expect(applyFulfilment(cancelled, 'partial', 5)).toBe(cancelled);
    const pending = order({ status: 'pending' });
    expect(applyFulfilment(pending, 'fulfilled', 5)).toBe(pending);
  });
});

describe('validation', () => {
  const lines = packLines(order(), [], () => 5);

  it('needs an order, some pieces and a weight', () => {
    expect(validatePackage(null, {}, lines, 1).order).toBeDefined();
    expect(validatePackage(order(), {}, lines, 1).items).toBeDefined();
    expect(validatePackage(order(), { d1: 2 }, lines, 0).weight).toBeDefined();
    expect(validatePackage(order(), { d1: 2 }, lines, 1.5)).toEqual({});
  });

  it('will not pack more than can be packed now', () => {
    expect(validatePackage(order(), { d1: 6 }, lines, 1).items).toBeDefined();
    expect(validatePackage(order(), { d1: 5 }, lines, 1)).toEqual({});
  });

  it('needs a transporter to dispatch and a receiver for delivery', () => {
    expect(
      validateDispatch({ transporter: ' ', vehicle: '', tracking: '' })
        .transporter,
    ).toBeDefined();
    expect(
      validateDispatch({ transporter: 'VRL', vehicle: '', tracking: '' }),
    ).toEqual({});
    expect(validateDelivery({ receiver: '', note: '' }).receiver).toBeDefined();
    expect(validateDelivery({ receiver: 'Mohan', note: '' })).toEqual({});
  });

  it('reports the first item stock can no longer cover', () => {
    expect(stockShortfall(pkg(), () => 6)).toBeNull();
    expect(stockShortfall(pkg(), () => 2)).toBe('Only 2 of DES-1 in stock');
  });
});

describe('labels, numbers and challan', () => {
  it('numbers packages from PK-1001 and derives the challan number', () => {
    expect(nextPackageNumber([])).toBe('PK-1001');
    expect(nextPackageNumber([pkg({ number: 'PK-1004' })])).toBe('PK-1005');
    expect(challanNumber(pkg())).toBe('CH-1001');
  });

  it('finds a package by its scanned code', () => {
    const packages = [pkg(), pkg({ id: 'p2', number: 'PK-1002' })];
    expect(findByCode(packages, ' pk-1002 ')?.id).toBe('p2');
    expect(findByCode(packages, 'PK-9')).toBeUndefined();
    expect(findByCode(packages, '')).toBeUndefined();
  });

  it('writes a challan with dispatch details once dispatched', () => {
    const text = challanText(
      pkg({
        status: 'dispatched',
        dispatch: {
          transporter: 'VRL',
          vehicle: 'GJ05AB1234',
          tracking: '',
          at: 1,
        },
      }),
    );
    expect(text).toContain('Challan: CH-1001');
    expect(text).toContain('- DES-1 x 6');
    expect(text).toContain('Transporter: VRL');
    expect(text).toContain('Vehicle: GJ05AB1234');
    expect(text).not.toContain('Tracking');
  });

  it('lets warehouse staff pack and dispatch but not sales', () => {
    expect(can('warehouse', 'packing.dispatch')).toBe(true);
    expect(can('sales', 'packing.create')).toBe(false);
  });
});
