import { Account } from '../types';
import { DEFAULT_CURRENCY_CODE, DEMO_LOGIN_EMAIL, DEMO_USER_NAME } from '../config/appConfig';

export const sampleAccounts: Account[] = [
  {
    id: 'acc-1',
    userId: 'user-1',
    userName: DEMO_USER_NAME,
    userEmail: DEMO_LOGIN_EMAIL,
    accountName: 'Primary Checking',
    institution: 'Horizon Bank',
    openingBalance: 4200,
    currencyCode: DEFAULT_CURRENCY_CODE,
  },
];
