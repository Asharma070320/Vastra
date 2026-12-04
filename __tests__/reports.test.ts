import type { Expense, KarigarPayment } from '../src/accounts/types';
import type { StockEntry } from '../src/inventory/types';
import type { Invoice, Payment } from '../src/invoices/types';
import type { JobSlip } from '../src/production/types';
import { inPeriod, periodStart, trendBuckets } from '../src/reports/period';
import {
  expensesReport,
  productionReport,
  receivablesReport,
  reportText,
  salesReport,
  stockReport,
  topBars,
} from '../src/reports/reports';

const now = new Date(2026, 11, 10, 12, 0);
const at = (day: number, hour = 10) => new Date(2026, 11, day, hour).getTime();

const invoice = (overrides: Partial<Invoice> = {}): Invoice => ({
  id: 'i1',
  number: 'INV-1001',
  orderId: 'o1',
  orderNumber: 'SO-1001',
  customerId: 'c1',
  customerName: 'Rathi',
  lines: [{ designId: 'd1', name: 'DES-1', qty: 10, rate: 100 }],
  discountPercent: 0,
  gstPercent: 5,
  issueDate: '2026-12-10',
  dueDate: '2026-12-31',
  notes: '',
  status: 'issued',
  createdAt: at(10),
  ...overrides,
});

describe('periods', () => {
  it('starts at midnight of the first day', () => {
    expect(periodStart('today', now)).toBe(new Date(2026, 11, 10).getTime());
    expect(periodStart('week', now)).toBe(new Date(2026, 11, 4).getTime());
    expect(periodStart('all', now)).toBe(0);
  });

  it('includes today but not the future or before the start', () => {
    expect(inPeriod(at(10, 9), 'today', now)).toBe(true);
    expect(inPeriod(at(9), 'today', now)).toBe(false);
    expect(inPeriod(at(11), 'all', now)).toBe(false);
  });

  it('makes seven day buckets for a week and five for a month', () => {
    const week = trendBuckets('week', now);
    expect(week).toHaveLength(7);
    expect(week[0].label).toBe('04/12');
    expect(week[6].label).toBe('10/12');
    expect(trendBuckets('month', now)).toHaveLength(5);
    expect(trendBuckets('today', now)).toEqual([]);
  });
});

describe('topBars', () => {
  it('keeps the largest, drops zeros and rounds', () => {
    const totals = new Map([
      ['a', 10],
      ['b', 30.456],
      ['c', 0],
      ['d', 20],
    ]);
    expect(topBars(totals, 2)).toEqual([
      { label: 'b', value: 30.46 },
      { label: 'd', value: 20 },
    ]);
  });
});

describe('sales report', () => {
  const invoices = [
    invoice(),
    invoice({ id: 'i2', customerName: 'Shah', createdAt: at(6) }),
    invoice({ id: 'i3', status: 'cancelled' }),
    invoice({ id: 'i4', createdAt: at(1) }),
  ];

  it('totals live invoices in the period', () => {
    const view = salesReport(invoices, 'week', now);
    expect(view.figures).toEqual([
      { label: 'Billed', value: 2100, kind: 'money' },
      { label: 'Invoices', value: 2, kind: 'count' },
    ]);
  });

  it('breaks sales down by customer and design, with a weekly trend', () => {
    const view = salesReport(invoices, 'week', now);
    expect(view.sections.map(s => s.title)).toEqual([
      'Over time',
      'By customer',
      'By design',
    ]);
    expect(view.sections[0].bars.map(b => b.value)).toEqual([
      0, 0, 1050, 0, 0, 0, 1050,
    ]);
    expect(view.sections[2].bars).toEqual([{ label: 'DES-1', value: 2000 }]);
  });

  it('has no trend for a single day', () => {
    const view = salesReport(invoices, 'today', now);
    expect(view.sections.map(s => s.title)).toEqual([
      'By customer',
      'By design',
    ]);
  });
});

describe('receivables report', () => {
  const payments: Payment[] = [
    {
      id: 'p1',
      invoiceId: 'i2',
      amount: 50,
      mode: 'cash',
      reference: '',
      note: '',
      at: 1,
    },
  ];

  it('groups balances by how late they are', () => {
    const invoices = [
      invoice({ id: 'i1', dueDate: '2026-12-20' }),
      invoice({ id: 'i2', dueDate: '2026-12-01' }),
      invoice({ id: 'i3', dueDate: '2026-10-01' }),
      invoice({ id: 'i4', dueDate: '2026-12-31', status: 'cancelled' }),
    ];
    const view = receivablesReport(invoices, payments, now);
    expect(view.sections[0].bars).toEqual([
      { label: 'Not due yet', value: 1050 },
      { label: '1-30 days late', value: 1000 },
      { label: '61+ days late', value: 1050 },
    ]);
    expect(view.figures[0].value).toBe(3100);
    expect(view.figures[1].value).toBe(2050);
    expect(view.figures[2].value).toBe(3);
  });

  it('is empty when everything is paid', () => {
    expect(receivablesReport([], [], now).sections[0].bars).toEqual([]);
  });
});

describe('stock report', () => {
  const entry = (
    designId: string,
    bucket: StockEntry['bucket'],
    delta: number,
  ): StockEntry => ({
    id: `${designId}${bucket}`,
    movementId: 'm',
    designId,
    warehouseId: 'w',
    bucket,
    delta,
    kind: 'inward',
    note: '',
    at: 1,
  });

  it('counts available and held pieces and lists low stock', () => {
    const view = stockReport(
      [
        entry('a', 'available', 5),
        entry('a', 'damaged', 2),
        entry('b', 'available', 40),
      ],
      [
        { id: 'a', name: 'DES-A', minStock: '10' },
        { id: 'b', name: 'DES-B', minStock: '' },
        { id: 'c', name: 'DES-C', minStock: '3' },
      ],
    );
    expect(view.figures.map(f => f.value)).toEqual([45, 2, 2]);
    expect(view.sections[0].bars[0]).toEqual({ label: 'DES-B', value: 40 });
    expect(view.sections[1].bars).toEqual([
      { label: 'DES-C', value: 0 },
      { label: 'DES-A', value: 5 },
    ]);
  });
});

describe('production report', () => {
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
      { id: 'r1', at: 1, done: 6, rejected: 1, rework: 0, remarks: '' },
    ],
    timeline: [],
    createdAt: at(9),
    ...overrides,
  });

  it('totals jobs and pieces for the period', () => {
    const view = productionReport(
      [job(), job({ id: 'j2', createdAt: at(1) })],
      'week',
      now,
    );
    expect(view.figures.map(f => f.value)).toEqual([1, 6, 1]);
    expect(view.sections[0].bars).toEqual([{ label: 'In progress', value: 1 }]);
    expect(view.sections[1].bars).toEqual([{ label: 'Ramesh', value: 6 }]);
  });
});

describe('expenses report', () => {
  const expenses: Expense[] = [
    {
      id: 'e1',
      category: 'Rent',
      amount: 500,
      account: 'bank',
      note: '',
      at: at(9),
    },
    {
      id: 'e2',
      category: 'Rent',
      amount: 100,
      account: 'cash',
      note: '',
      at: at(1),
    },
  ];
  const wages: KarigarPayment[] = [
    {
      id: 'k1',
      karigarId: 'k',
      karigarName: 'Ramesh',
      amount: 200,
      account: 'cash',
      note: '',
      at: at(10),
    },
  ];

  it('adds karigar payments to spending by category and account', () => {
    const view = expensesReport(expenses, wages, 'week', now);
    expect(view.figures).toEqual([
      { label: 'Total spent', value: 700, kind: 'money' },
      { label: 'Entries', value: 2, kind: 'count' },
    ]);
    expect(view.sections[0].bars).toEqual([
      { label: 'Rent', value: 500 },
      { label: 'Karigar payments', value: 200 },
    ]);
    expect(view.sections[1].bars).toEqual([
      { label: 'Bank', value: 500 },
      { label: 'Cash', value: 200 },
    ]);
  });
});

describe('reportText', () => {
  it('writes figures and each section as lines', () => {
    const text = reportText(
      'Sales',
      'week',
      salesReport([invoice()], 'week', now),
    );
    expect(text).toContain('SALES');
    expect(text).toContain('Last 7 days');
    expect(text).toContain('Billed: ₹1,050');
    expect(text).toContain('- Rathi: ₹1,050');
  });

  it('says so when a section is empty', () => {
    const text = reportText(
      'Expenses',
      null,
      expensesReport([], [], 'all', now),
    );
    expect(text).toContain('- No spending');
  });
});

describe('narrowing a report', () => {
  const { invoicesOf, entriesIn } = require('../src/reports/reports');
  it('keeps one customer or all', () => {
    const list = [{ customerId: 'a' }, { customerId: 'b' }];
    expect(invoicesOf(list, 'a')).toEqual([{ customerId: 'a' }]);
    expect(invoicesOf(list)).toHaveLength(2);
  });
  it('keeps one warehouse or all', () => {
    const list = [{ warehouseId: 'w1' }, { warehouseId: 'w2' }];
    expect(entriesIn(list, 'w2')).toEqual([{ warehouseId: 'w2' }]);
    expect(entriesIn(list)).toHaveLength(2);
  });
});
