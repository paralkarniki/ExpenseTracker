import { AuthUser } from '../types';
import { DEMO_LOGIN_EMAIL, DEMO_LOGIN_PASSWORD, DEMO_USER_NAME } from '../config/appConfig';

export const sampleUsers: AuthUser[] = [
  {
    id: 'user-1',
    name: DEMO_USER_NAME,
    email: DEMO_LOGIN_EMAIL,
    password: DEMO_LOGIN_PASSWORD,
    accountId: 'acc-1',
  },
];
