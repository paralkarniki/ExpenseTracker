import { CategoryTotal, MonthlyTotals, Transaction } from '../types';
import { DEFAULT_CURRENCY_CODE } from '../config/appConfig';

interface DailyExpensePoint {
  label: string;
  total: number;
}

export const normalizeCurrencyCode = (currencyCode: string) => currencyCode.trim().toUpperCase();

export const isValidCurrencyCode = (currencyCode: string) => {
  const normalized = normalizeCurrencyCode(currencyCode);

  if (!/^[A-Z]{3}$/.test(normalized)) {
    return false;
  }

  try {
    new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: normalized,
    }).format(1);
    return true;
  } catch {
    return false;
  }
};

export const formatCurrency = (value: number, currencyCode = DEFAULT_CURRENCY_CODE) => {
  const normalized = normalizeCurrencyCode(currencyCode);
  const safeCurrency = isValidCurrencyCode(normalized) ? normalized : DEFAULT_CURRENCY_CODE;

  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: safeCurrency,
    maximumFractionDigits: 0,
  }).format(value);
};

const getMonthKey = (date: string) => date.slice(0, 7);

export const getCurrentMonthKey = (referenceDate = new Date()) =>
  `${referenceDate.getFullYear()}-${String(referenceDate.getMonth() + 1).padStart(2, '0')}`;

export const sortTransactions = (transactions: Transaction[]) =>
  [...transactions].sort((a, b) => b.date.localeCompare(a.date));

export const getMonthlyTransactions = (transactions: Transaction[], monthKey: string) =>
  transactions.filter((transaction) => getMonthKey(transaction.date) === monthKey);

export const getIncomeTotal = (transactions: Transaction[]) =>
  transactions
    .filter((transaction) => transaction.type === 'income')
    .reduce((sum, transaction) => sum + transaction.amount, 0);

export const getExpenseTotal = (transactions: Transaction[]) =>
  transactions
    .filter((transaction) => transaction.type === 'expense')
    .reduce((sum, transaction) => sum + transaction.amount, 0);

export const getBalance = (transactions: Transaction[]) =>
  getIncomeTotal(transactions) - getExpenseTotal(transactions);

export const getSavingsRate = (transactions: Transaction[]) => {
  const income = getIncomeTotal(transactions);

  if (income === 0) {
    return 0;
  }

  return Math.round((getBalance(transactions) / income) * 100);
};

export const getExpenseRatio = (transactions: Transaction[]) => {
  const income = getIncomeTotal(transactions);

  if (income === 0) {
    return 0;
  }

  return Math.round((getExpenseTotal(transactions) / income) * 100);
};

export const getFinancialHealthScore = (transactions: Transaction[]) => {
  const income = getIncomeTotal(transactions);
  const expense = getExpenseTotal(transactions);
  const savingsRate = getSavingsRate(transactions);
  const activityBonus = Math.min(transactions.length * 2, 15);
  const efficiencyBoost = income === 0 ? 0 : Math.max(0, (1 - expense / income) * 35);

  const rawScore = 50 + savingsRate * 0.4 + efficiencyBoost + activityBonus;

  return Math.max(0, Math.min(100, Math.round(rawScore)));
};

const toDateKey = (value: Date) => {
  const year = value.getFullYear();
  const month = String(value.getMonth() + 1).padStart(2, '0');
  const day = String(value.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const getRecentDailyExpenses = (
  transactions: Transaction[],
  monthKey: string,
  days = 7,
): DailyExpensePoint[] => {
  const [yearText, monthText] = monthKey.split('-');
  const year = Number(yearText);
  const month = Number(monthText);

  if (!year || !month) {
    return [];
  }

  const today = new Date();
  const isCurrentMonth = monthKey === getCurrentMonthKey(today);
  const endDate = isCurrentMonth ? today : new Date(year, month, 0);

  return Array.from({ length: days }).map((_, index) => {
    const step = days - index - 1;
    const date = new Date(endDate);
    date.setDate(endDate.getDate() - step);

    const dateKey = toDateKey(date);
    const total = transactions
      .filter((transaction) => transaction.type === 'expense' && transaction.date === dateKey)
      .reduce((sum, transaction) => sum + transaction.amount, 0);

    return {
      label: date.toLocaleDateString('en-US', { month: 'numeric', day: 'numeric' }),
      total,
    };
  });
};

export const getMonthlyTotals = (transactions: Transaction[]): MonthlyTotals[] => {
  const grouped = transactions.reduce<Record<string, MonthlyTotals>>((accumulator, transaction) => {
    const monthKey = getMonthKey(transaction.date);

    if (!accumulator[monthKey]) {
      const monthDate = new Date(`${monthKey}-01T00:00:00`);
      accumulator[monthKey] = {
        monthKey,
        label: monthDate.toLocaleDateString('en-US', {
          month: 'short',
          year: '2-digit',
        }),
        income: 0,
        expense: 0,
      };
    }

    if (transaction.type === 'income') {
      accumulator[monthKey].income += transaction.amount;
    } else {
      accumulator[monthKey].expense += transaction.amount;
    }

    return accumulator;
  }, {});

  return Object.keys(grouped)
    .map((monthKey) => grouped[monthKey])
    .filter((value): value is MonthlyTotals => Boolean(value))
    .sort((a, b) => a.monthKey.localeCompare(b.monthKey));
};

export const getCategoryTotals = (transactions: Transaction[]): CategoryTotal[] => {
  const grouped = transactions
    .filter((transaction) => transaction.type === 'expense')
    .reduce<Record<string, number>>((accumulator, transaction) => {
      accumulator[transaction.category] = (accumulator[transaction.category] ?? 0) + transaction.amount;
      return accumulator;
    }, {});

  return Object.keys(grouped)
    .map((category) => ({ category, total: grouped[category] ?? 0 }))
    .sort((a, b) => b.total - a.total);
};

export const getMonthLabel = (monthKey: string) => {
  const monthDate = new Date(`${monthKey}-01T00:00:00`);
  return monthDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
};
