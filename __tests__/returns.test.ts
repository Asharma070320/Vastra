import {
  customerBalances,
  customerLedger,
  supplierBalances,
} from '../src/accounts/accounts';
import { balanceOf, paymentStatus } from '../src/invoices/invoices';
import {
  creditAsPayments,
  nextReturnNumber,
  pickedLines,
  returnableFromInvoice,
  returnableFromPurchase,
  returnTotal,
  validateReturn,
} from '../src/returns/returns';
import type { ReturnNote } from '../src/returns/types';
import type { Invoice } from '../src/invoices/types';
import type { PurchaseOrder } from '../src/purchase/types';

const invoice = {
  id: 'i1',
  number: 'INV-1001',
  customerId: 'c1',
  customerName: 'Ravi',
  status: 'issued',
  lines: [{ designId: 'd1', name: 'Saree', qty: 10, rate: 100 }],
  discountPercent: 0,
  gstPercent: 10,
  createdAt: 1,
} as unknown as Invoice;

const note = (over: Partial<ReturnNote> = {}): ReturnNote => ({
  id: 'r1',
  kind: 'sales',
  number: 'SR-1001',
  sourceId: 'i1',
  sourceNumber: 'INV-1001',
  partyId: 'c1',
  partyName: 'Ravi',
  lines: [{ key: 'd1', name: 'Saree', qty: 4, rate: 100 }],
  discountPercent: 0,
  gstPercent: 10,
  reason: 'Damaged',
  note: '',
  createdAt: 2,
  ...over,
});

describe('returns', () => {
  it('numbers each kind separately from 1001', () => {
    expect(nextReturnNumber('sales', [])).toBe('SR-1001');
    expect(nextReturnNumber('sales', [note()])).toBe('SR-1002');
    expect(nextReturnNumber('purchase', [note()])).toBe('PR-1001');
  });

  it('only allows what is left to return', () => {
    expect(returnableFromInvoice(invoice, [])[0].max).toBe(10);
    expect(returnableFromInvoice(invoice, [note()])[0].max).toBe(6);
    expect(
      returnableFromInvoice(invoice, [
        note({ lines: [{ key: 'd1', name: 'Saree', qty: 10, rate: 100 }] }),
      ]),
    ).toEqual([]);
  });

  it('returns only received goods of a purchase order', () => {
    const po = {
      id: 'p1',
      lines: [
        { name: 'Cotton', qty: 100, received: 30, rate: 5 },
        { name: 'Silk', qty: 10, received: 0, rate: 9 },
      ],
    } as unknown as PurchaseOrder;
    expect(returnableFromPurchase(po, []).map(l => [l.name, l.max])).toEqual([
      ['Cotton', 30],
    ]);
  });

  it('validates source, quantity and limits', () => {
    const avail = returnableFromInvoice(invoice, []);
    expect(validateReturn(false, avail, {}).source).toBeTruthy();
    expect(validateReturn(true, avail, {}).qty).toBeTruthy();
    expect(validateReturn(true, avail, { d1: 11 }).qty).toMatch('Only 10');
    expect(validateReturn(true, avail, { d1: 3 })).toEqual({});
    expect(pickedLines(avail, { d1: 3 })[0].qty).toBe(3);
  });

  it('values a note with the source GST', () => {
    expect(returnTotal(note())).toBe(440);
  });

  it('credits the customer and the supplier balances', () => {
    expect(customerBalances([invoice], [], [note()])[0].balance).toBe(
      1100 - 440,
    );
    expect(
      customerLedger('c1', [invoice], [], [note()]).map(l => l.balance),
    ).toEqual([1100, 660]);
    const po = {
      id: 'p1',
      supplierId: 's1',
      status: 'received',
      gstPercent: 0,
      lines: [{ name: 'Cotton', qty: 10, received: 10, rate: 10 }],
    } as unknown as PurchaseOrder;
    const back = note({ kind: 'purchase', partyId: 's1', gstPercent: 0 });
    expect(
      supplierBalances([{ id: 's1', name: 'S' }], [po], [], [back])[0].balance,
    ).toBe(-300);
  });
});

describe('credit notes settle an invoice', () => {
  // 10 x 100 + 10% GST = 1100; a 4-piece return is worth 440.
  const credits = creditAsPayments([note()]);
  const today = new Date('2026-12-04');

  it('turns only sales notes into stand-in receipts', () => {
    expect(credits).toHaveLength(1);
    expect(credits[0]).toMatchObject({ invoiceId: 'i1', amount: 440 });
    expect(creditAsPayments([note({ kind: 'purchase' })])).toEqual([]);
  });

  it('lowers the balance due', () => {
    expect(balanceOf(invoice, credits)).toBe(660);
  });

  it('marks the invoice paid once receipts and credit cover it', () => {
    const full = creditAsPayments([
      note({ lines: [{ key: 'd1', name: 'Saree', qty: 10, rate: 100 }] }),
    ]);
    const dated = { ...invoice, dueDate: '2027-01-01' } as Invoice;
    expect(paymentStatus(dated, full, today)).toBe('paid');
    expect(paymentStatus(dated, credits, today)).toBe('partial');
  });
});
