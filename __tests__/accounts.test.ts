import {
  accountFor,
  balances,
  cashBook,
  customerBalances,
  customerLedger,
  karigarBalances,
  karigarLedger,
  overview,
  validateExpense,
  validateKarigarPayment,
  validateMove,
  withRunningBalance,
} from '../src/accounts/accounts';
import type { Expense, KarigarPayment } from '../src/accounts/types';
import type { Invoice, Payment } from '../src/invoices/types';
import type { JobSlip, Karigar } from '../src/production/types';
import { formatMoney } from '../src/utils/format';

const invoice = (overrides: Partial<Invoice> = {}): Invoice => ({
  id: 'i1',
  number: 'INV-1001',
  orderId: 'o1',
  orderNumber: 'SO-1001',
  customerId: 'c1',
  customerName: 'Rathi Textiles',
  lines: [{ designId: 'd1', name: 'DES-1', qty: 10, rate: 100 }],
  discountPercent: 0,
  gstPercent: 5,
  issueDate: '2026-12-01',
  dueDate: '2026-12-31',
  notes: '',
  status: 'issued',
  createdAt: 100,
  ...overrides,
});

const receipt = (overrides: Partial<Payment> = {}): Payment => ({
  id: 'p1',
  invoiceId: 'i1',
  amount: 300,
  mode: 'cash',
  reference: '',
  note: '',
  at: 200,
  ...overrides,
});

const expense = (overrides: Partial<Expense> = {}): Expense => ({
  id: 'e1',
  category: 'Rent',
  amount: 100,
  account: 'cash',
  note: '',
  at: 300,
  ...overrides,
});

const karigar: Karigar = {
  id: 'k1',
  name: 'Ramesh',
  phone: '',
  skill: '',
  createdAt: 1,
};

const job = (overrides: Partial<JobSlip> = {}): JobSlip => ({
  id: 'j1',
  number: 'JS-1001',
  designId: 'd1',
  designName: 'DES-1',
  karigarId: 'k1',
  karigarName: 'Ramesh',
  jobType: 'Stitching',
  qty: 10,
  rate: 50,
  dueDate: '',
  instructions: '',
  materials: '',
  status: 'in_progress',
  progress: [
    { id: 'r1', at: 150, done: 6, rejected: 1, rework: 0, remarks: '' },
  ],
  timeline: [],
  createdAt: 50,
  ...overrides,
});

const kpay = (overrides: Partial<KarigarPayment> = {}): KarigarPayment => ({
  id: 'kp1',
  karigarId: 'k1',
  karigarName: 'Ramesh',
  amount: 100,
  account: 'bank',
  note: '',
  at: 400,
  ...overrides,
});

describe('cash and bank book', () => {
  it('sends cash to the till and everything else to the bank', () => {
    expect(accountFor('cash')).toBe('cash');
    expect(accountFor('upi')).toBe('bank');
    expect(accountFor('cheque')).toBe('bank');
  });

  it('lists receipts and payments out, newest first', () => {
    const entries = cashBook(
      [invoice()],
      [receipt(), receipt({ id: 'p2', mode: 'upi', amount: 200, at: 250 })],
      [expense()],
      [kpay()],
    );
    expect(entries.map(e => e.id)).toEqual(['kp1', 'e1', 'p2', 'p1']);
    expect(entries[0]).toMatchObject({ amount: -100, account: 'bank' });
  });

  it('skips receipts whose invoice is missing', () => {
    expect(cashBook([], [receipt()], [], [])).toEqual([]);
  });

  it('works out cash, bank and total', () => {
    const entries = cashBook(
      [invoice()],
      [receipt(), receipt({ id: 'p2', mode: 'upi', amount: 200 })],
      [expense({ amount: 120.5 })],
      [kpay()],
    );
    expect(balances(entries)).toEqual({ cash: 179.5, bank: 100, total: 279.5 });
  });
});

describe('validation', () => {
  it('needs an amount and a category for an expense', () => {
    expect(
      validateExpense({ category: '', amount: 0, account: 'cash', note: '' }),
    ).toEqual({ amount: expect.any(String), category: expect.any(String) });
    expect(
      validateExpense({
        category: 'Rent',
        amount: 5,
        account: 'cash',
        note: '',
      }),
    ).toEqual({});
  });

  it('needs an amount to pay a karigar', () => {
    const base = {
      karigarId: 'k1',
      karigarName: 'Ramesh',
      account: 'cash' as const,
      note: '',
    };
    expect(validateKarigarPayment({ ...base, amount: 0 }).amount).toBeDefined();
    expect(validateKarigarPayment({ ...base, amount: 10 })).toEqual({});
  });
});

describe('ledgers', () => {
  it('keeps a running balance from oldest to newest', () => {
    const lines = withRunningBalance([
      { id: 'b', at: 2, label: 'b', note: '', increase: 0, decrease: 30 },
      { id: 'a', at: 1, label: 'a', note: '', increase: 100, decrease: 0 },
    ]);
    expect(lines.map(l => l.balance)).toEqual([100, 70]);
  });

  it('shows what a customer owes after billing and receipts', () => {
    const rows = customerBalances(
      [invoice(), invoice({ id: 'i2', status: 'cancelled' })],
      [receipt()],
    );
    expect(rows).toEqual([
      {
        id: 'c1',
        name: 'Rathi Textiles',
        increase: 1050,
        decrease: 300,
        balance: 750,
      },
    ]);
  });

  it('builds a customer ledger of invoices and receipts', () => {
    const lines = customerLedger('c1', [invoice()], [receipt()]);
    expect(lines.map(l => [l.label, l.balance])).toEqual([
      ['Invoice INV-1001', 1050],
      ['Receipt · INV-1001', 750],
    ]);
  });

  it('shows what a karigar is owed: finished pieces minus payments', () => {
    const rows = karigarBalances([karigar], [job()], [kpay({ amount: 100 })]);
    expect(rows[0]).toMatchObject({
      increase: 300,
      decrease: 100,
      balance: 200,
    });
  });

  it('shows an advance as a negative balance', () => {
    const rows = karigarBalances([karigar], [], [kpay({ amount: 500 })]);
    expect(rows[0].balance).toBe(-500);
  });

  it('ignores cancelled jobs and karigars with nothing to show', () => {
    expect(
      karigarBalances([karigar], [job({ status: 'cancelled' })], []),
    ).toEqual([]);
  });

  it('builds a karigar ledger from jobs and payments', () => {
    const lines = karigarLedger('k1', [job()], [kpay()]);
    expect(lines.map(l => [l.label, l.balance])).toEqual([
      ['Job JS-1001', 300],
      ['Payment', 200],
    ]);
  });

  it('totals money to collect and money owed to karigars', () => {
    expect(
      overview(
        [
          { id: 'a', name: 'A', increase: 0, decrease: 0, balance: 750 },
          { id: 'b', name: 'B', increase: 0, decrease: 0, balance: -20 },
        ],
        [{ id: 'k', name: 'K', increase: 0, decrease: 0, balance: 200 }],
      ),
    ).toEqual({ receivable: 750, karigarDue: 200, supplierDue: 0 });
  });
});

describe('formatMoney', () => {
  it('groups in lakhs and shows paise only when present', () => {
    expect(formatMoney(1234567)).toBe('₹12,34,567');
    expect(formatMoney(12.5)).toBe('₹12.50');
    expect(formatMoney(-179.5)).toBe('-₹179.50');
    expect(formatMoney(0)).toBe('₹0');
  });
});

describe('moving money', () => {
  const move = (m: Partial<import('../src/accounts/types').MoneyMove>) => ({
    id: 'mv1',
    kind: 'transfer' as const,
    from: 'cash' as const,
    to: 'bank' as const,
    amount: 500,
    note: '',
    at: 1,
    ...m,
  });

  it('takes a transfer out of one account and into the other', () => {
    const entries = cashBook([], [], [], [], [], [move({})]);
    expect(balances(entries)).toMatchObject({
      cash: -500,
      bank: 500,
      total: 0,
    });
  });

  it('adds an opening balance to its account', () => {
    const entries = cashBook(
      [],
      [],
      [],
      [],
      [],
      [move({ kind: 'opening', from: undefined, to: 'cash', amount: 1200 })],
    );
    expect(balances(entries)).toMatchObject({ cash: 1200, bank: 0 });
  });

  it('rejects a transfer above the balance or to the same account', () => {
    const input = {
      kind: 'transfer' as const,
      from: 'cash' as const,
      to: 'bank' as const,
      amount: 900,
      note: '',
    };
    expect(validateMove(input, 500).amount).toBeDefined();
    expect(
      validateMove({ ...input, amount: 100, to: 'cash' }, 500).account,
    ).toBeDefined();
    expect(validateMove({ ...input, amount: 100 }, 500)).toEqual({});
  });

  it('does not limit an opening balance by what is held', () => {
    expect(
      validateMove({ kind: 'opening', to: 'bank', amount: 5000, note: '' }, 0),
    ).toEqual({});
  });
});
