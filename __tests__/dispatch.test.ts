import {
  dispatchBoard,
  dispatchLines,
  dispatchStage,
  dispatchTotals,
  isDispatchable,
  stageCounts,
} from '../src/packing/dispatch';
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

describe('dispatch lines', () => {
  it('splits ordered, packed, sent and delivered', () => {
    const packages = [
      pkg({ id: 'a', status: 'packed' }),
      pkg({ id: 'b', status: 'dispatched' }),
      pkg({ id: 'c', status: 'delivered' }),
    ];
    const [first, second] = dispatchLines(order(), packages);
    expect(first).toMatchObject({
      ordered: 10,
      packed: 18,
      dispatched: 12,
      delivered: 6,
    });
    expect(second).toMatchObject({ ordered: 4, packed: 0 });
  });

  it('caps totals at the ordered quantity', () => {
    const packages = [
      pkg({ status: 'dispatched' }),
      pkg({ id: 'b', status: 'dispatched' }),
    ];
    expect(dispatchTotals(order(), packages)).toEqual({
      ordered: 14,
      dispatched: 10,
      delivered: 0,
    });
  });
});

describe('dispatch stage', () => {
  it('is to_pack when nothing has been packed', () => {
    expect(dispatchStage(order(), [])).toBe('to_pack');
  });

  it('puts a waiting parcel before one on the road', () => {
    const packages = [
      pkg({ id: 'a', status: 'dispatched' }),
      pkg({ id: 'b', status: 'packed' }),
    ];
    expect(dispatchStage(order(), packages)).toBe('to_send');
  });

  it('is in_transit while a parcel is out', () => {
    expect(dispatchStage(order(), [pkg({ status: 'dispatched' })])).toBe(
      'in_transit',
    );
  });

  it('is to_pack when delivered parcels leave pieces unpacked', () => {
    expect(dispatchStage(order(), [pkg({ status: 'delivered' })])).toBe(
      'to_pack',
    );
  });

  it('is done once every piece is delivered', () => {
    const all = pkg({
      status: 'delivered',
      items: [
        { designId: 'd1', name: 'DES-1', qty: 10 },
        { designId: 'd2', name: 'DES-2', qty: 4 },
      ],
    });
    expect(dispatchStage(order(), [all])).toBe('done');
  });
});

describe('dispatch board', () => {
  it('leaves out orders that are not approved', () => {
    expect(isDispatchable(order({ status: 'pending' }))).toBe(false);
    expect(isDispatchable(order({ status: 'cancelled' }))).toBe(false);
    expect(isDispatchable(order({ status: 'partial' }))).toBe(true);
  });

  it('lists parcels to send first and counts each stage', () => {
    const orders = [
      order({ id: 'o1', number: 'SO-1' }),
      order({ id: 'o2', number: 'SO-2', createdAt: 2 }),
      order({ id: 'o3', number: 'SO-3', status: 'pending' }),
    ];
    const packages = [pkg({ orderId: 'o2', status: 'packed' })];
    const board = dispatchBoard(orders, packages);
    expect(board.map(e => e.order.number)).toEqual(['SO-2', 'SO-1']);
    expect(stageCounts(board)).toMatchObject({
      all: 2,
      to_send: 1,
      to_pack: 1,
      in_transit: 0,
    });
  });
});
