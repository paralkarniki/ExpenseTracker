export type TransactionType = 'income' | 'expense';
export type ExpenseKind = 'fixed' | 'variable';

export type TransactionCategory =
  | 'Salary'
  | 'Freelance'
  | 'Food'
  | 'Transport'
  | 'Shopping'
  | 'Bills'
  | 'Health'
  | 'Entertainment'
  | 'Savings'
  | 'Other';

export interface Transaction {
  id: string;
  accountId: string;
  title: string;
  amount: number;
  type: TransactionType;
  expenseKind?: ExpenseKind;
  category: TransactionCategory;
  date: string;
}

export interface Account {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  accountName: string;
  institution: string;
  openingBalance: number;
  currencyCode: string;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  password: string;
  accountId: string;
}

export interface MonthlyTotals {
  monthKey: string;
  label: string;
  income: number;
  expense: number;
}

export interface CategoryTotal {
  category: string;
  total: number;
}
