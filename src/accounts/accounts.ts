import { balanceOf, invoiceTotals } from '../invoices/invoices';
import type { Invoice, Payment, PaymentMode } from '../invoices/types';
import { jobTotals } from '../production/jobs';
import { receivedValue } from '../purchase/purchase';
import type { PurchaseOrder } from '../purchase/types';
import { returnTotal } from '../returns/returns';
import type { ReturnNote } from '../returns/types';
import type { JobSlip, Karigar } from '../production/types';
import type {
  Account,
  Expense,
  KarigarPayment,
  MoneyMove,
  NewExpense,
  NewMoneyMove,
  NewKarigarPayment,
  NewSupplierPayment,
  SupplierPayment,
} from './types';

const round2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

export const EXPENSE_CATEGORIES = [
  'Rent',
  'Salary',
  'Transport',
  'Electricity',
  'Raw material',
  'Repairs',
  'Other',
] as const;

export const ACCOUNT_LABEL: Record<Account, string> = {
  cash: 'Cash',
  bank: 'Bank',
};

export const ACCOUNTS: Account[] = ['cash', 'bank'];

/** Cash goes in the till; UPI, transfers, cheques and the rest go to the bank. */
export const accountFor = (mode: PaymentMode): Account =>
  mode === 'cash' ? 'cash' : 'bank';

export type BookEntry = {
  id: string;
  at: number;
  title: string;
  subtitle: string;
  account: Account;
  /** Plus for money in, minus for money out. */
  amount: number;
};

/** Every movement of money, newest first. */
export function cashBook(
  invoices: readonly Invoice[],
  payments: readonly Payment[],
  expenses: readonly Expense[],
  karigarPayments: readonly KarigarPayment[],
  supplierPayments: readonly SupplierPayment[] = [],
  moves: readonly MoneyMove[] = [],
): BookEntry[] {
  const entries: BookEntry[] = [];
  for (const payment of payments) {
    const invoice = invoices.find(i => i.id === payment.invoiceId);
    if (!invoice) {
      continue;
    }
    entries.push({
      id: payment.id,
      at: payment.at,
      title: `Receipt · ${invoice.number}`,
      subtitle: invoice.customerName,
      account: accountFor(payment.mode),
      amount: payment.amount,
    });
  }
  for (const expense of expenses) {
    entries.push({
      id: expense.id,
      at: expense.at,
      title: expense.category,
      subtitle: expense.note,
      account: expense.account,
      amount: -expense.amount,
    });
  }
  for (const pay of karigarPayments) {
    entries.push({
      id: pay.id,
      at: pay.at,
      title: `Paid ${pay.karigarName}`,
      subtitle: pay.note,
      account: pay.account,
      amount: -pay.amount,
    });
  }
  for (const pay of supplierPayments) {
    entries.push({
      id: pay.id,
      at: pay.at,
      title: `Paid ${pay.supplierName}`,
      subtitle: pay.note,
      account: pay.account,
      amount: -pay.amount,
    });
  }
  for (const move of moves) {
    if (move.kind === 'opening') {
      entries.push({
        id: move.id,
        at: move.at,
        title: 'Opening balance',
        subtitle: move.note,
        account: move.to,
        amount: move.amount,
      });
      continue;
    }
    const from = move.from ?? 'cash';
    entries.push(
      {
        id: `${move.id}:out`,
        at: move.at,
        title: `Transfer to ${ACCOUNT_LABEL[move.to]}`,
        subtitle: move.note,
        account: from,
        amount: -move.amount,
      },
      {
        id: `${move.id}:in`,
        at: move.at,
        title: `Transfer from ${ACCOUNT_LABEL[from]}`,
        subtitle: move.note,
        account: move.to,
        amount: move.amount,
      },
    );
  }
  return entries.sort((a, b) => b.at - a.at);
}

export type Balances = Record<Account, number> & { total: number };

export function balances(entries: readonly BookEntry[]): Balances {
  const result = { cash: 0, bank: 0, total: 0 };
  for (const entry of entries) {
    result[entry.account] = round2(result[entry.account] + entry.amount);
  }
  result.total = round2(result.cash + result.bank);
  return result;
}

export type MoneyErrors = { amount?: string; category?: string };

export function validateExpense(input: NewExpense): MoneyErrors {
  const errors: MoneyErrors = {};
  if (!(input.amount > 0)) {
    errors.amount = 'Enter the amount';
  }
  if (!input.category.trim()) {
    errors.category = 'Choose a category';
  }
  return errors;
}

/** `available` is what the source account holds now; transfers cannot exceed it. */
export function validateMove(
  input: NewMoneyMove,
  available: number,
): MoneyErrors & { account?: string } {
  const errors: MoneyErrors & { account?: string } = {};
  if (!(input.amount > 0)) {
    errors.amount = 'Enter the amount';
  } else if (
    input.kind === 'transfer' &&
    round2(input.amount) > round2(available)
  ) {
    errors.amount = 'More than the source account holds';
  }
  if (input.kind === 'transfer' && input.from === input.to) {
    errors.account = 'Choose two different accounts';
  }
  return errors;
}

export function validateKarigarPayment(input: NewKarigarPayment): MoneyErrors {
  return input.amount > 0 ? {} : { amount: 'Enter the amount' };
}

export function validateSupplierPayment(
  input: NewSupplierPayment,
): MoneyErrors {
  return input.amount > 0 ? {} : { amount: 'Enter the amount' };
}

/** One line of a ledger, with the balance after it. */
export type LedgerLine = {
  id: string;
  at: number;
  label: string;
  note: string;
  increase: number;
  decrease: number;
  balance: number;
};

type RawLine = Omit<LedgerLine, 'balance'>;

/** Oldest first, each line carrying the running balance (increase - decrease). */
export function withRunningBalance(lines: readonly RawLine[]): LedgerLine[] {
  let balance = 0;
  return [...lines]
    .sort((a, b) => a.at - b.at)
    .map(line => {
      balance = round2(balance + line.increase - line.decrease);
      return { ...line, balance };
    });
}

export type PartyBalance = {
  id: string;
  name: string;
  /** What has been added to the account: billed, or earned. */
  increase: number;
  /** What has been settled: received, or paid. */
  decrease: number;
  balance: number;
};

/** What each customer owes: billed minus received, on live invoices. */
export function customerBalances(
  invoices: readonly Invoice[],
  payments: readonly Payment[],
  returns: readonly ReturnNote[] = [],
): PartyBalance[] {
  const byCustomer = new Map<string, PartyBalance>();
  for (const invoice of invoices.filter(i => i.status === 'issued')) {
    const billed = invoiceTotals(invoice).total;
    const owed = balanceOf(invoice, payments);
    const row = byCustomer.get(invoice.customerId) ?? {
      id: invoice.customerId,
      name: invoice.customerName,
      increase: 0,
      decrease: 0,
      balance: 0,
    };
    row.increase = round2(row.increase + billed);
    row.decrease = round2(row.decrease + (billed - owed));
    row.balance = round2(row.increase - row.decrease);
    byCustomer.set(invoice.customerId, row);
  }
  for (const note of returns.filter(n => n.kind === 'sales')) {
    const row = byCustomer.get(note.partyId);
    if (row) {
      row.decrease = round2(row.decrease + returnTotal(note));
      row.balance = round2(row.increase - row.decrease);
    }
  }
  return [...byCustomer.values()].sort((a, b) => b.balance - a.balance);
}

export function customerLedger(
  customerId: string,
  invoices: readonly Invoice[],
  payments: readonly Payment[],
  returns: readonly ReturnNote[] = [],
): LedgerLine[] {
  const mine = invoices.filter(
    i => i.customerId === customerId && i.status === 'issued',
  );
  const lines: RawLine[] = mine.map(invoice => ({
    id: invoice.id,
    at: invoice.createdAt,
    label: `Invoice ${invoice.number}`,
    note: invoice.orderNumber,
    increase: invoiceTotals(invoice).total,
    decrease: 0,
  }));
  for (const payment of payments) {
    const invoice = mine.find(i => i.id === payment.invoiceId);
    if (invoice) {
      lines.push({
        id: payment.id,
        at: payment.at,
        label: `Receipt · ${invoice.number}`,
        note: payment.reference,
        increase: 0,
        decrease: payment.amount,
      });
    }
  }
  for (const note of returns) {
    if (note.kind === 'sales' && note.partyId === customerId) {
      lines.push({
        id: note.id,
        at: note.createdAt,
        label: `Credit note ${note.number}`,
        note: note.reason,
        increase: 0,
        decrease: returnTotal(note),
      });
    }
  }
  return withRunningBalance(lines);
}

/** What each karigar is owed: earned on finished pieces minus what was paid. */
export function karigarBalances(
  karigars: readonly Karigar[],
  jobs: readonly JobSlip[],
  karigarPayments: readonly KarigarPayment[],
): PartyBalance[] {
  return karigars
    .map(karigar => {
      const earned = round2(
        jobs
          .filter(j => j.karigarId === karigar.id && j.status !== 'cancelled')
          .reduce((sum, j) => sum + jobTotals(j).done * j.rate, 0),
      );
      const paid = round2(
        karigarPayments
          .filter(p => p.karigarId === karigar.id)
          .reduce((sum, p) => sum + p.amount, 0),
      );
      return {
        id: karigar.id,
        name: karigar.name,
        increase: earned,
        decrease: paid,
        balance: round2(earned - paid),
      };
    })
    .filter(row => row.increase > 0 || row.decrease > 0)
    .sort((a, b) => b.balance - a.balance);
}

export function karigarLedger(
  karigarId: string,
  jobs: readonly JobSlip[],
  karigarPayments: readonly KarigarPayment[],
): LedgerLine[] {
  const lines: RawLine[] = [];
  for (const job of jobs) {
    if (job.karigarId !== karigarId || job.status === 'cancelled') {
      continue;
    }
    const done = jobTotals(job).done;
    if (done > 0) {
      const lastReport = job.progress[job.progress.length - 1];
      lines.push({
        id: job.id,
        at: lastReport ? lastReport.at : job.createdAt,
        label: `Job ${job.number}`,
        note: `${done} × ${job.rate} · ${job.designName}`,
        increase: round2(done * job.rate),
        decrease: 0,
      });
    }
  }
  for (const pay of karigarPayments) {
    if (pay.karigarId === karigarId) {
      lines.push({
        id: pay.id,
        at: pay.at,
        label: 'Payment',
        note: pay.note,
        increase: 0,
        decrease: pay.amount,
      });
    }
  }
  return withRunningBalance(lines);
}

/** What each supplier is owed: value of goods received minus what was paid. */
export function supplierBalances(
  suppliers: readonly { id: string; name: string }[],
  purchases: readonly PurchaseOrder[],
  supplierPayments: readonly SupplierPayment[],
  returns: readonly ReturnNote[] = [],
): PartyBalance[] {
  return suppliers
    .map(supplier => {
      const received = round2(
        purchases
          .filter(p => p.supplierId === supplier.id && p.status !== 'cancelled')
          .reduce((sum, p) => sum + receivedValue(p), 0),
      );
      const paid = round2(
        supplierPayments
          .filter(p => p.supplierId === supplier.id)
          .reduce((sum, p) => sum + p.amount, 0) +
          returns
            .filter(n => n.kind === 'purchase' && n.partyId === supplier.id)
            .reduce((sum, n) => sum + returnTotal(n), 0),
      );
      return {
        id: supplier.id,
        name: supplier.name,
        increase: received,
        decrease: paid,
        balance: round2(received - paid),
      };
    })
    .filter(row => row.increase > 0 || row.decrease > 0)
    .sort((a, b) => b.balance - a.balance);
}

export function supplierLedger(
  supplierId: string,
  purchases: readonly PurchaseOrder[],
  supplierPayments: readonly SupplierPayment[],
  returns: readonly ReturnNote[] = [],
): LedgerLine[] {
  const lines: RawLine[] = [];
  for (const order of purchases) {
    if (order.supplierId !== supplierId || order.status === 'cancelled') {
      continue;
    }
    const value = receivedValue(order);
    if (value > 0) {
      lines.push({
        id: order.id,
        at: order.timeline[order.timeline.length - 1]?.at ?? order.createdAt,
        label: `Goods ${order.number}`,
        note: 'Received',
        increase: round2(value),
        decrease: 0,
      });
    }
  }
  for (const pay of supplierPayments) {
    if (pay.supplierId === supplierId) {
      lines.push({
        id: pay.id,
        at: pay.at,
        label: 'Payment',
        note: pay.note,
        increase: 0,
        decrease: pay.amount,
      });
    }
  }
  for (const note of returns) {
    if (note.kind === 'purchase' && note.partyId === supplierId) {
      lines.push({
        id: note.id,
        at: note.createdAt,
        label: `Debit note ${note.number}`,
        note: note.reason,
        increase: 0,
        decrease: returnTotal(note),
      });
    }
  }
  return withRunningBalance(lines);
}

export type Overview = {
  receivable: number;
  karigarDue: number;
  supplierDue: number;
};

/** Money customers owe us, and money we owe karigars (never below zero). */
export function overview(
  customers: readonly PartyBalance[],
  karigars: readonly PartyBalance[],
  suppliers: readonly PartyBalance[] = [],
): Overview {
  return {
    receivable: round2(
      customers.reduce((sum, c) => sum + Math.max(0, c.balance), 0),
    ),
    karigarDue: round2(
      karigars.reduce((sum, k) => sum + Math.max(0, k.balance), 0),
    ),
    supplierDue: round2(
      suppliers.reduce((sum, s) => sum + Math.max(0, s.balance), 0),
    ),
  };
}
