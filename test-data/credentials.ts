import { env } from '../config/env';

/** The valid login, read from .env (never hardcoded). */
export const validCredentials = {
  username: env.adminUsername,
  password: env.adminPassword,
} as const;

/**
 * What the page should show after a failed login:
 *  - 'invalid'  -> red banner "Invalid credentials"
 *  - 'required' -> "Required" text under the empty field(s)
 */
export type LoginFailure = 'invalid' | 'required';

export interface InvalidLoginScenario {
  /** Shown in the test title and report */
  name: string;
  username: string;
  password: string;
  expected: LoginFailure;
  /** Only used when expected is 'required': which fields show "Required" */
  requiredFields?: Array<'username' | 'password'>;
}

export const invalidLoginScenarios: InvalidLoginScenario[] = [
  {
    name: 'wrong password',
    username: env.adminUsername,
    password: 'wrong_password_123',
    expected: 'invalid',
  },
  {
    name: 'wrong username',
    username: 'wrong_user_123',
    password: env.adminPassword,
    expected: 'invalid',
  },
  {
    name: 'wrong username and wrong password',
    username: 'wrong_user_123',
    password: 'wrong_password_123',
    expected: 'invalid',
  },
  {
    name: 'empty username and empty password',
    username: '',
    password: '',
    expected: 'required',
    requiredFields: ['username', 'password'],
  },
  {
    name: 'empty username only',
    username: '',
    password: env.adminPassword,
    expected: 'required',
    requiredFields: ['username'],
  },
  {
    name: 'empty password only',
    username: env.adminUsername,
    password: '',
    expected: 'required',
    requiredFields: ['password'],
  },
];
