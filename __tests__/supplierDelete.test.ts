import { canDeleteSupplier } from '../src/suppliers/suppliers';
import type { SupplierPayment } from '../src/accounts/types';
import type { PurchaseOrder } from '../src/purchase/types';

const po = { id: 'p1', supplierId: 's1' } as PurchaseOrder;
const pay = { id: 'x', supplierId: 's1' } as SupplierPayment;

describe('canDeleteSupplier', () => {
  it('allows a supplier nothing refers to', () => {
    expect(canDeleteSupplier('s2', [po], [pay])).toBe(true);
  });
  it('blocks one with a purchase order', () => {
    expect(canDeleteSupplier('s1', [po], [])).toBe(false);
  });
  it('blocks one with a payment', () => {
    expect(canDeleteSupplier('s1', [], [pay])).toBe(false);
  });
});
