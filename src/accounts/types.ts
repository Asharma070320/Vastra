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
