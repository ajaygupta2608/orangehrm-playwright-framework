import { uniqueEmployeeId, uniqueSuffix } from '../utils/helpers';

export interface NewEmployeeData {
  firstName: string;
  middleName: string;
  lastName: string;
  /** Max 10 characters on OrangeHRM */
  employeeId: string;
}

/** Builds a brand-new, unique employee. */
export function buildNewEmployee(overrides: Partial<NewEmployeeData> = {}): NewEmployeeData {
  const tag = uniqueSuffix().replace('-', '');
  return {
    firstName: `Qa${tag}`,
    middleName: 'Auto',
    lastName: 'Tester',
    employeeId: uniqueEmployeeId(),
    ...overrides,
  };
}

/** New names used by the Edit test. */
export function buildEditedName(): { firstName: string; lastName: string } {
  const tag = uniqueSuffix().replace('-', '');
  return { firstName: `Ed${tag}`, lastName: 'Updated' };
}
