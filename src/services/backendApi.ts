import { Account, AuthUser, Transaction } from '../types';

export interface BackendState {
  users: AuthUser[];
  accounts: Account[];
  transactions: Transaction[];
  focusItems: {
    cashFlowItems: string[];
    trendsItems: string[];
    goalsItems: string[];
  };
  sessionUserId: string | null;
}

const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL ?? 'http://localhost:4000';
const STATE_ENDPOINT = `${API_BASE_URL}/api/state`;

const withTimeout = async <T>(promise: Promise<T>, timeoutMs = 3500): Promise<T> => {
  const timeoutPromise = new Promise<never>((_, reject) => {
    setTimeout(() => reject(new Error('Request timed out')), timeoutMs);
  });

  return Promise.race([promise, timeoutPromise]);
};

export const loadBackendState = async (): Promise<BackendState | null> => {
  try {
    const response = await withTimeout(fetch(STATE_ENDPOINT));

    if (!response.ok) {
      return null;
    }

    const data = await response.json() as Partial<BackendState>;

    return {
      users: data.users ?? [],
      accounts: data.accounts ?? [],
      transactions: data.transactions ?? [],
      focusItems: {
        cashFlowItems: data.focusItems?.cashFlowItems ?? [],
        trendsItems: data.focusItems?.trendsItems ?? [],
        goalsItems: data.focusItems?.goalsItems ?? [],
      },
      sessionUserId: data.sessionUserId ?? null,
    };
  } catch {
    return null;
  }
};

export const saveBackendState = async (state: BackendState) => {
  try {
    await withTimeout(fetch(STATE_ENDPOINT, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(state),
    }));
  } catch {
    // Silent fail so local mode continues to work.
  }
};
