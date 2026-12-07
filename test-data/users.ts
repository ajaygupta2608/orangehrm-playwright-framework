import { uniqueUsername, uniqueSuffix } from '../utils/helpers';

export type UserRole = 'Admin' | 'ESS';
export type UserStatus = 'Enabled' | 'Disabled';

export interface NewUserData {
  username: string;
  password: string;
  role: UserRole;
  status: UserStatus;
  /**
   * Letter(s) typed into the "Employee Name" autocomplete.
   * We pick the first suggestion, so we never depend on one specific employee.
   */
  employeeSearchHint: string;
}

/**
 * Builds a brand-new, unique user for the Add User test.
 * Password rules on OrangeHRM: at least 7 characters, with letters AND numbers.
 */
export function buildNewUser(overrides: Partial<NewUserData> = {}): NewUserData {
  return {
    username: uniqueUsername('qa_user'),
    password: `Qa@${uniqueSuffix().replace('-', '')}9`,
    role: 'ESS',
    status: 'Enabled',
    employeeSearchHint: 'a',
    ...overrides,
  };
}

/** Values we change during the Edit User test. */
export function buildEditedValues(): Pick<NewUserData, 'username' | 'role' | 'status'> {
  return {
    username: uniqueUsername('qa_edit'),
    role: 'Admin',
    status: 'Disabled',
  };
}
