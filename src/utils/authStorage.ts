import AsyncStorage from '@react-native-async-storage/async-storage';

import { Account, AuthUser, Transaction } from '../types';

const USERS_KEY = '@expense-tracker/users';
const ACCOUNTS_KEY = '@expense-tracker/accounts';
const SESSION_KEY = '@expense-tracker/session-user-id';
const TRANSACTIONS_KEY = '@expense-tracker/transactions';
const FOCUS_ITEMS_KEY = '@expense-tracker/focus-items';

export interface StoredFocusItems {
  cashFlowItems: string[];
  trendsItems: string[];
  goalsItems: string[];
}

const parseJson = <T>(value: string | null): T | null => {
  if (!value) {
    return null;
  }

  try {
    return JSON.parse(value) as T;
  } catch {
    return null;
  }
};

export const loadStoredUsers = async () => {
  const raw = await AsyncStorage.getItem(USERS_KEY);
  return parseJson<AuthUser[]>(raw) ?? [];
};

export const saveStoredUsers = async (users: AuthUser[]) => {
  await AsyncStorage.setItem(USERS_KEY, JSON.stringify(users));
};

export const loadStoredAccounts = async () => {
  const raw = await AsyncStorage.getItem(ACCOUNTS_KEY);
  return parseJson<Account[]>(raw) ?? [];
};

export const saveStoredAccounts = async (accounts: Account[]) => {
  await AsyncStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
};

export const loadStoredSessionUserId = async () => AsyncStorage.getItem(SESSION_KEY);

export const saveStoredSessionUserId = async (userId: string) => {
  await AsyncStorage.setItem(SESSION_KEY, userId);
};

export const clearStoredSessionUserId = async () => {
  await AsyncStorage.removeItem(SESSION_KEY);
};

export const loadStoredTransactions = async () => {
  const raw = await AsyncStorage.getItem(TRANSACTIONS_KEY);
  return parseJson<Transaction[]>(raw) ?? [];
};

export const saveStoredTransactions = async (transactions: Transaction[]) => {
  await AsyncStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(transactions));
};

export const loadStoredFocusItems = async () => {
  const raw = await AsyncStorage.getItem(FOCUS_ITEMS_KEY);
  return parseJson<StoredFocusItems>(raw) ?? {
    cashFlowItems: [],
    trendsItems: [],
    goalsItems: [],
  };
};

export const saveStoredFocusItems = async (items: StoredFocusItems) => {
  await AsyncStorage.setItem(FOCUS_ITEMS_KEY, JSON.stringify(items));
};
