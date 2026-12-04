/** Where money sits: the till, or the bank (UPI, transfers and cheques too). */
export type Account = 'cash' | 'bank';

export type Expense = {
  id: string;
  category: string;
  amount: number;
  account: Account;
  note: string;
  at: number;
};

export type NewExpense = Omit<Expense, 'id' | 'at'>;

/** Money paid to a karigar: wages, or an advance before the work is done. */
export type KarigarPayment = {
  id: string;
  karigarId: string;
  karigarName: string;
  amount: number;
  account: Account;
  note: string;
  at: number;
};

export type NewKarigarPayment = Omit<KarigarPayment, 'id' | 'at'>;

/** Money paid to a supplier for goods received. */
export type SupplierPayment = {
  id: string;
  supplierId: string;
  supplierName: string;
  amount: number;
  account: Account;
  note: string;
  at: number;
};

export type NewSupplierPayment = Omit<SupplierPayment, 'id' | 'at'>;

/**
 * Money moved between the till and the bank, or the balance an account
 * started with when the app was set up.
 */
export type MoneyMove = {
  id: string;
  kind: 'transfer' | 'opening';
  /** Transfers only: where the money came from. */
  from?: Account;
  /** Where it went, or the account being opened. */
  to: Account;
  amount: number;
  note: string;
  at: number;
};

export type NewMoneyMove = Omit<MoneyMove, 'id' | 'at'>;
