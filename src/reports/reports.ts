import type { Expense, KarigarPayment } from '../accounts/types';
import { ACCOUNT_LABEL } from '../accounts/accounts';
import { stockByDesign, isLowStock } from '../inventory/ledger';
import type { StockEntry } from '../inventory/types';
import { balanceOf, invoiceTotals } from '../invoices/invoices';
import type { Invoice, Payment } from '../invoices/types';
import { toIsoDate } from '../orders/dates';
import { jobTotals, STATUS_LABEL } from '../production/jobs';
import type { JobSlip } from '../production/types';
import { formatMoney } from '../utils/format';
import { inPeriod, PERIOD_LABEL, trendBuckets } from './period';
import type {
  Bar,
  Period,
  ReportKind,
  ReportView,
  Section,
  ValueKind,
} from './types';

const round2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

export const REPORTS: {
  kind: ReportKind;
  title: string;
  hint: string;
  /** Whether the date filter applies; stock and dues are as of today. */
  usesPeriod: boolean;
  /** What else the report can be narrowed by. */
  narrowBy?: 'customer' | 'warehouse';
}[] = [
  {
    kind: 'sales',
    title: 'Sales',
    hint: 'Billed, by customer and design',
    usesPeriod: true,
    narrowBy: 'customer',
  },
  {
    kind: 'receivables',
    title: 'Receivables',
    hint: 'What is owed, by how late it is',
    usesPeriod: false,
    narrowBy: 'customer',
  },
  {
    kind: 'stock',
    title: 'Stock',
    hint: 'Pieces in hand and low stock',
    usesPeriod: false,
    narrowBy: 'warehouse',
  },
  {
    kind: 'production',
    title: 'Production',
    hint: 'Jobs and karigar output',
    usesPeriod: true,
  },
  {
    kind: 'expenses',
    title: 'Expenses',
    hint: 'Spending by category',
    usesPeriod: true,
  },
];

/** Keeps one customer's invoices; no id keeps them all. */
export function invoicesOf<T extends { customerId: string }>(
  invoices: readonly T[],
  customerId?: string,
): T[] {
  return customerId
    ? invoices.filter(i => i.customerId === customerId)
    : [...invoices];
}

/** Keeps one warehouse's stock entries; no id keeps them all. */
export function entriesIn<T extends { warehouseId: string }>(
  entries: readonly T[],
  warehouseId?: string,
): T[] {
  return warehouseId
    ? entries.filter(e => e.warehouseId === warehouseId)
    : [...entries];
}

/** The biggest `limit` entries of a total-by-label map, largest first. */
export function topBars(totals: Map<string, number>, limit = 5): Bar[] {
  return [...totals.entries()]
    .map(([label, value]) => ({ label, value: round2(value) }))
    .filter(bar => bar.value > 0)
    .sort((a, b) => b.value - a.value)
    .slice(0, limit);
}

const add = (map: Map<string, number>, key: string, value: number) =>
  map.set(key, (map.get(key) ?? 0) + value);

const section = (
  title: string,
  kind: ValueKind,
  bars: Bar[],
  empty: string,
): Section => ({ title, kind, bars, empty });

export function salesReport(
  invoices: readonly Invoice[],
  period: Period,
  now: Date,
): ReportView {
  const mine = invoices.filter(
    i => i.status === 'issued' && inPeriod(i.createdAt, period, now),
  );
  const byCustomer = new Map<string, number>();
  const byDesign = new Map<string, number>();
  let total = 0;
  for (const invoice of mine) {
    const billed = invoiceTotals(invoice).total;
    total += billed;
    add(byCustomer, invoice.customerName, billed);
    for (const line of invoice.lines) {
      add(byDesign, line.name, line.qty * line.rate);
    }
  }
  const trend = trendBuckets(period, now).map(bucket => ({
    label: bucket.label,
    value: round2(
      mine
        .filter(i => i.createdAt >= bucket.start && i.createdAt < bucket.end)
        .reduce((sum, i) => sum + invoiceTotals(i).total, 0),
    ),
  }));
  const sections = [
    section('By customer', 'money', topBars(byCustomer), 'No sales'),
    section('By design', 'money', topBars(byDesign), 'No sales'),
  ];
  if (trend.length > 0) {
    sections.unshift(section('Over time', 'money', trend, 'No sales'));
  }
  return {
    figures: [
      { label: 'Billed', value: round2(total), kind: 'money' },
      { label: 'Invoices', value: mine.length, kind: 'count' },
    ],
    sections,
  };
}

export const AGING_BUCKETS = [
  'Not due yet',
  '1-30 days late',
  '31-60 days late',
  '61+ days late',
] as const;

const DAY_MS = 24 * 60 * 60 * 1000;

/** Whole days between two ISO dates (later minus earlier). */
function daysBetween(fromIso: string, toIso: string): number {
  const [fy, fm, fd] = fromIso.split('-').map(Number);
  const [ty, tm, td] = toIso.split('-').map(Number);
  return Math.round(
    (Date.UTC(ty, tm - 1, td) - Date.UTC(fy, fm - 1, fd)) / DAY_MS,
  );
}

export function receivablesReport(
  invoices: readonly Invoice[],
  payments: readonly Payment[],
  now: Date,
): ReportView {
  const today = toIsoDate(now);
  const totals = AGING_BUCKETS.map(label => ({ label, value: 0 }));
  let open = 0;
  for (const invoice of invoices.filter(i => i.status === 'issued')) {
    const balance = balanceOf(invoice, payments);
    if (balance <= 0) {
      continue;
    }
    open += 1;
    const late = daysBetween(invoice.dueDate, today);
    const index = late <= 0 ? 0 : late <= 30 ? 1 : late <= 60 ? 2 : 3;
    totals[index].value = round2(totals[index].value + balance);
  }
  const outstanding = round2(totals.reduce((sum, b) => sum + b.value, 0));
  return {
    figures: [
      { label: 'To collect', value: outstanding, kind: 'money' },
      {
        label: 'Overdue',
        value: round2(outstanding - totals[0].value),
        kind: 'money',
      },
      { label: 'Open invoices', value: open, kind: 'count' },
    ],
    sections: [
      section(
        'By how late',
        'money',
        totals.filter(b => b.value > 0),
        'Nothing is owed',
      ),
    ],
  };
}

type StockDesign = { id: string; name: string; minStock: string };

export function stockReport(
  entries: readonly StockEntry[],
  designs: readonly StockDesign[],
): ReportView {
  const levels = stockByDesign(entries);
  const rows = designs.map(design => {
    const held = levels.get(design.id);
    const available = held ? held.available : 0;
    const other = held
      ? held.reserved + held.damaged + held.rejected + held.karigar
      : 0;
    return { design, available, other };
  });
  const byDesign = new Map<string, number>();
  rows.forEach(r => byDesign.set(r.design.name, r.available));
  const low = rows
    .filter(r => isLowStock(r.available, r.design.minStock))
    .map(r => ({ label: r.design.name, value: r.available }))
    .sort((a, b) => a.value - b.value);
  return {
    figures: [
      {
        label: 'Pieces available',
        value: rows.reduce((sum, r) => sum + r.available, 0),
        kind: 'count',
      },
      {
        label: 'Held back',
        value: rows.reduce((sum, r) => sum + r.other, 0),
        kind: 'count',
      },
      { label: 'Low stock designs', value: low.length, kind: 'count' },
    ],
    sections: [
      section('Available by design', 'count', topBars(byDesign, 8), 'No stock'),
      {
        title: 'Low stock',
        kind: 'count',
        bars: low,
        empty: 'Nothing is below its minimum',
      },
    ],
  };
}

export function productionReport(
  jobs: readonly JobSlip[],
  period: Period,
  now: Date,
): ReportView {
  const mine = jobs.filter(j => inPeriod(j.createdAt, period, now));
  const byStatus = new Map<string, number>();
  const byKarigar = new Map<string, number>();
  let done = 0;
  let rejected = 0;
  for (const job of mine) {
    const totals = jobTotals(job);
    done += totals.done;
    rejected += totals.rejected;
    add(byStatus, STATUS_LABEL[job.status], 1);
    add(byKarigar, job.karigarName, totals.done);
  }
  return {
    figures: [
      { label: 'Jobs', value: mine.length, kind: 'count' },
      { label: 'Pieces done', value: done, kind: 'count' },
      { label: 'Rejected', value: rejected, kind: 'count' },
    ],
    sections: [
      section('Jobs by status', 'count', topBars(byStatus, 6), 'No jobs'),
      section(
        'Pieces done by karigar',
        'count',
        topBars(byKarigar),
        'No finished pieces',
      ),
    ],
  };
}

export function expensesReport(
  expenses: readonly Expense[],
  karigarPayments: readonly KarigarPayment[],
  period: Period,
  now: Date,
): ReportView {
  const mine = expenses.filter(e => inPeriod(e.at, period, now));
  const wages = karigarPayments.filter(p => inPeriod(p.at, period, now));
  const byCategory = new Map<string, number>();
  const byAccount = new Map<string, number>();
  let total = 0;
  for (const e of mine) {
    total += e.amount;
    add(byCategory, e.category, e.amount);
    add(byAccount, ACCOUNT_LABEL[e.account], e.amount);
  }
  for (const p of wages) {
    total += p.amount;
    add(byCategory, 'Karigar payments', p.amount);
    add(byAccount, ACCOUNT_LABEL[p.account], p.amount);
  }
  return {
    figures: [
      { label: 'Total spent', value: round2(total), kind: 'money' },
      { label: 'Entries', value: mine.length + wages.length, kind: 'count' },
    ],
    sections: [
      section('By category', 'money', topBars(byCategory, 8), 'No spending'),
      section('By account', 'money', topBars(byAccount), 'No spending'),
    ],
  };
}

const show = (value: number, kind: ValueKind) =>
  kind === 'money' ? formatMoney(value) : String(value);

/** Plain-text copy of a report, for sharing by WhatsApp or SMS. */
export function reportText(
  title: string,
  period: Period | null,
  view: ReportView,
): string {
  const lines = [title.toUpperCase()];
  if (period) {
    lines.push(PERIOD_LABEL[period]);
  }
  lines.push(
    '',
    ...view.figures.map(f => `${f.label}: ${show(f.value, f.kind)}`),
  );
  for (const s of view.sections) {
    lines.push('', s.title);
    if (s.bars.length === 0) {
      lines.push(`- ${s.empty}`);
    }
    s.bars.forEach(bar =>
      lines.push(`- ${bar.label}: ${show(bar.value, s.kind)}`),
    );
  }
  return lines.join('\n');
}
