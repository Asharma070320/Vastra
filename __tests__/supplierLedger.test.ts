import {
  cashBook,
  overview,
  supplierBalances,
  supplierLedger,
  validateSupplierPayment,
} from '../src/accounts/accounts';
import type { SupplierPayment } from '../src/accounts/types';
import type { PurchaseOrder } from '../src/purchase/types';

const order = (
  id: string,
  supplierId: string,
  received: number,
  status: PurchaseOrder['status'] = 'received',
): PurchaseOrder => ({
  id,
  number: `PO-${id}`,
  supplierId,
  supplierName: supplierId,
  lines: [{ name: 'Cotton', qty: 100, received, rate: 10 }],
  gstPercent: 10,
  expectedDate: '',
  notes: '',
  status,
  timeline: [{ status, at: 1000 }],
  createdAt: 500,
});

const pay = (
  supplierId: string,
  amount: number,
  at = 2000,
): SupplierPayment => ({
  id: `p${at}`,
  supplierId,
  supplierName: supplierId,
  amount,
  account: 'bank',
  note: '',
  at,
});

const suppliers = [
  { id: 's1', name: 'Shree' },
  { id: 's2', name: 'Unused' },
];

describe('supplier balances', () => {
  it('owes the value received with GST, less payments', () => {
    const rows = supplierBalances(
      suppliers,
      [order('1', 's1', 100), order('2', 's1', 50, 'cancelled')],
      [pay('s1', 300)],
    );
    expect(rows).toEqual([
      { id: 's1', name: 'Shree', increase: 1100, decrease: 300, balance: 800 },
    ]);
  });

  it('shows an overpayment as an advance (negative balance)', () => {
    const [row] = supplierBalances(suppliers, [], [pay('s1', 200)]);
    expect(row.balance).toBe(-200);
  });

  it('counts only goods that arrived, not what was ordered', () => {
    expect(
      supplierBalances(suppliers, [order('1', 's1', 0, 'approved')], []),
    ).toEqual([]);
  });
});

describe('supplier ledger and book', () => {
  it('lists goods and payments with a running balance', () => {
    const lines = supplierLedger(
      's1',
      [order('1', 's1', 100)],
      [pay('s1', 400)],
    );
    expect(lines.map(l => l.balance)).toEqual([1100, 700]);
  });

  it('puts supplier payments in the cash book as money out', () => {
    const [entry] = cashBook([], [], [], [], [pay('s1', 250)]);
    expect(entry.amount).toBe(-250);
    expect(entry.account).toBe('bank');
  });

  it('adds what suppliers are owed to the overview, never below zero', () => {
    const rows = supplierBalances(
      suppliers,
      [order('1', 's1', 100)],
      [pay('s2', 50)],
    );
    expect(overview([], [], rows).supplierDue).toBe(1100);
  });

  it('needs an amount to pay a supplier', () => {
    expect(
      validateSupplierPayment({
        supplierId: 's1',
        supplierName: 'Shree',
        amount: 0,
        account: 'cash',
        note: '',
      }).amount,
    ).toBeTruthy();
  });
});
