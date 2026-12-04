import {
  adjustmentsFor,
  countVariance,
  lineChanges,
  nextCountNumber,
} from '../src/inventory/counts';
import {
  entriesFor,
  isLowStock,
  stockByDesign,
  stockOf,
  validateMovement,
} from '../src/inventory/ledger';
import type {
  MovementInput,
  StockCount,
  StockEntry,
} from '../src/inventory/types';
import { can } from '../src/config/permissions';

let counter = 0;
const nextId = () => `e${++counter}`;

const input = (overrides: Partial<MovementInput> = {}): MovementInput => ({
  kind: 'inward',
  designId: 'd1',
  warehouseId: 'w-main',
  bucket: 'available',
  qty: 10,
  note: '',
  ...overrides,
});

const apply = (entries: StockEntry[], movement: MovementInput) => [
  ...entriesFor(movement, 'm', 1, nextId),
  ...entries,
];

describe('stock ledger', () => {
  it('adds stock in and takes it out', () => {
    let entries = apply([], input({ qty: 10 }));
    entries = apply(entries, input({ kind: 'outward', qty: 4 }));
    expect(stockOf(entries, 'd1').available).toBe(6);
  });

  it('keeps each bucket separate', () => {
    let entries = apply([], input({ qty: 10 }));
    entries = apply(entries, input({ qty: 2, bucket: 'damaged' }));
    entries = apply(entries, input({ kind: 'reserve', qty: 3 }));
    expect(stockOf(entries, 'd1')).toEqual({
      available: 7,
      reserved: 3,
      damaged: 2,
      rejected: 0,
      karigar: 0,
    });
  });

  it('releases reserved stock back to available', () => {
    let entries = apply([], input({ qty: 5 }));
    entries = apply(entries, input({ kind: 'reserve', qty: 5 }));
    entries = apply(entries, input({ kind: 'release', qty: 2 }));
    const levels = stockOf(entries, 'd1');
    expect(levels.available).toBe(2);
    expect(levels.reserved).toBe(3);
  });

  it('moves stock between warehouses without changing the total', () => {
    let entries = apply([], input({ qty: 8 }));
    entries = apply(
      entries,
      input({ kind: 'transfer', qty: 3, toWarehouseId: 'w-shop' }),
    );
    expect(stockOf(entries, 'd1', 'w-main').available).toBe(5);
    expect(stockOf(entries, 'd1', 'w-shop').available).toBe(3);
    expect(stockOf(entries, 'd1').available).toBe(8);
  });

  it('totals every design in one pass', () => {
    const entries = apply(
      apply([], input({ designId: 'd1', qty: 1 })),
      input({ designId: 'd2', qty: 2 }),
    );
    const byDesign = stockByDesign(entries);
    expect(byDesign.get('d1')?.available).toBe(1);
    expect(byDesign.get('d2')?.available).toBe(2);
  });

  it('flags low stock only when a minimum is set', () => {
    expect(isLowStock(2, '5')).toBe(true);
    expect(isLowStock(5, '5')).toBe(false);
    expect(isLowStock(0, '')).toBe(false);
  });
});

describe('validateMovement', () => {
  const stocked = apply([], input({ qty: 5 }));

  it('rejects zero, fractions and negative quantities', () => {
    expect(validateMovement(input({ qty: 0 }), stocked).qty).toBeDefined();
    expect(validateMovement(input({ qty: 1.5 }), stocked).qty).toBeDefined();
    expect(validateMovement(input({ qty: -2 }), stocked).qty).toBeDefined();
    expect(validateMovement(input({ qty: NaN }), stocked).qty).toBeDefined();
  });

  it('will not take out, reserve or transfer more than is there', () => {
    expect(
      validateMovement(input({ kind: 'outward', qty: 6 }), stocked).qty,
    ).toBeDefined();
    expect(
      validateMovement(input({ kind: 'outward', qty: 5 }), stocked),
    ).toEqual({});
    expect(
      validateMovement(input({ kind: 'reserve', qty: 9 }), stocked).qty,
    ).toBeDefined();
    expect(
      validateMovement(input({ kind: 'release', qty: 1 }), stocked).qty,
    ).toBeDefined();
  });

  it('needs a different destination for a transfer', () => {
    const same = input({ kind: 'transfer', qty: 1, toWarehouseId: 'w-main' });
    expect(validateMovement(same, stocked).toWarehouse).toBeDefined();
    const ok = input({ kind: 'transfer', qty: 1, toWarehouseId: 'w-shop' });
    expect(validateMovement(ok, stocked)).toEqual({});
  });

  it('wants a reason for an adjustment and allows a minus', () => {
    const noReason = input({ kind: 'adjustment', qty: -2 });
    expect(validateMovement(noReason, stocked).note).toBeDefined();
    expect(validateMovement({ ...noReason, note: 'broken' }, stocked)).toEqual(
      {},
    );
    expect(
      validateMovement(
        input({ kind: 'adjustment', qty: -9, note: 'x' }),
        stocked,
      ).qty,
    ).toBeDefined();
  });
});

describe('stock counts', () => {
  const count: StockCount = {
    id: 'c1',
    number: 'SC-101',
    warehouseId: 'w-main',
    status: 'pending',
    createdAt: 1,
    lines: [
      { designId: 'd1', name: 'DES-1', system: 10, counted: 8 },
      { designId: 'd2', name: 'DES-2', system: 4, counted: 4 },
      { designId: 'd3', name: 'DES-3', system: 0, counted: 3 },
    ],
  };

  it('sums the variance and lists only lines that differ', () => {
    expect(countVariance(count.lines)).toBe(1);
    expect(lineChanges(count.lines).map(l => l.designId)).toEqual(['d1', 'd3']);
  });

  it('turns each difference into an adjustment in the counted warehouse', () => {
    const adjustments = adjustmentsFor(count);
    expect(adjustments.map(a => a.qty)).toEqual([-2, 3]);
    expect(
      adjustments.every(
        a => a.kind === 'adjustment' && a.warehouseId === 'w-main',
      ),
    ).toBe(true);
  });

  it('numbers counts from SC-101', () => {
    expect(nextCountNumber([])).toBe('SC-101');
    expect(nextCountNumber([count])).toBe('SC-102');
  });

  it('gives the warehouse role stock rights but not approval', () => {
    expect(can('warehouse', 'inventory.record')).toBe(true);
    expect(can('warehouse', 'inventory.approve')).toBe(false);
    expect(can('owner', 'inventory.approve')).toBe(true);
    expect(can('sales', 'inventory.record')).toBe(false);
  });
});
