export interface User {
  name: string;
}

export interface SubAccount {
  id: string;
  name: string;
  balance: number;
}

export interface Account {
  id: string;
  name: string;
  balance: number;
  subAccounts: SubAccount[];
}

export type RecurringType = 'Monthly' | 'Yearly' | 'Weekly' | 'One Time';

export interface Income {
  id: string;
  title: string;
  amount: number;
  category: string;
  date: string;
  accountId: string;
  notes: string;
  recurring: RecurringType;
}

export interface Expense {
  id: string;
  title: string;
  amount: number;
  category: string;
  accountId: string;
  subAccountId?: string;
  date: string;
  paymentMethod: string;
  description: string;
  receiptImage?: string; // Base64
  tags: string[];
  notes: string;
}

export type InvestmentCategory =
  | 'Stocks'
  | 'Mutual Funds'
  | 'Gold'
  | 'Crypto'
  | 'Property'
  | 'FD'
  | 'EPF'
  | 'PPF'
  | 'Bonds'
  | 'Others';

export interface Investment {
  id: string;
  name: string;
  category: InvestmentCategory;
  amountInvested: number;
  currentValue: number;
  units: number;
  purchaseDate: string;
  broker: string;
  notes: string;
}

export interface Budget {
  id: string;
  category: string;
  limit: number;
}

export interface Goal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  deadline: string;
}

export type TransactionType = 'income' | 'expense' | 'investment' | 'transfer';

export interface Transaction {
  id: string;
  type: TransactionType;
  title: string;
  amount: number;
  category: string;
  date: string;
  accountId: string;
  accountName: string;
  subAccountId?: string;
  subAccountName?: string;
  notes?: string;
  toAccountId?: string; // For transfers
  toAccountName?: string; // For transfers
}

export interface Settings {
  currency: string;
  dateFormat: string;
  theme: 'light' | 'dark';
}
