export const DEFAULT_CURRENCY_CODE = 'CAD';
export const DEFAULT_MONTHLY_BUDGET = 3000;
export const MIN_MONTHLY_BUDGET = 500;
export const BUDGET_ADJUSTMENT_STEP = 100;
export const SPENDING_PULSE_WINDOW_DAYS = 7;
export const DEFAULT_SIGNUP_ACCOUNT_NAME = 'Main Account';

export const DEMO_USER_NAME = 'Nikita';
export const DEMO_LOGIN_EMAIL = 'nikita@test.com';
export const DEMO_LOGIN_PASSWORD = 'password123';

export const APP_PAGE_TABS = [
  { key: 'home', label: 'Home' },
  { key: 'analytics', label: 'Analytics' },
  { key: 'transactions', label: 'Transactions' },
  { key: 'account', label: 'Account' },
] as const;

export type AppPage = (typeof APP_PAGE_TABS)[number]['key'];
