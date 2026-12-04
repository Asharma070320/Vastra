import type { SupplierPayment } from '../accounts/types';
import type { PurchaseOrder } from '../purchase/types';

/**
 * A supplier can only be removed while nothing refers to it: no purchase
 * orders (returns hang off those) and no payments. Otherwise the books
 * would lose the name behind their entries.
 */
export function canDeleteSupplier(
  supplierId: string,
  purchases: readonly PurchaseOrder[],
  payments: readonly SupplierPayment[],
): boolean {
  return (
    !purchases.some(p => p.supplierId === supplierId) &&
    !payments.some(p => p.supplierId === supplierId)
  );
}
