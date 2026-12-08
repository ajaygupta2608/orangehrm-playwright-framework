import { test as base, expect } from '@playwright/test';
import { LoginPage } from '../pages/login.page';
import { DashboardPage } from '../pages/dashboard.page';
import { AdminUsersPage } from '../pages/admin-users.page';
import { PimEmployeeListPage } from '../pages/pim-employee-list.page';
import { PimAddEmployeePage } from '../pages/pim-add-employee.page';
import { PimEmployeeDetailsPage } from '../pages/pim-employee-details.page';
import { buildNewUser, type NewUserData } from '../test-data/users';
import { buildNewEmployee, type NewEmployeeData } from '../test-data/employees';
import { logger } from '../utils/logger';

interface PageFixtures {
  loginPage: LoginPage;
  dashboardPage: DashboardPage;
  adminUsersPage: AdminUsersPage;
  employeeListPage: PimEmployeeListPage;
  addEmployeePage: PimAddEmployeePage;
  employeeDetailsPage: PimEmployeeDetailsPage;
}

interface DataFixtures {
  /** Admin users a test created. Deleted automatically after the test. */
  trackedUsers: string[];
  /** A brand-new Admin user, already created through the UI. */
  createdUser: NewUserData;
  /** Employee Ids a test created. Deleted automatically after the test. */
  trackedEmployees: string[];
  /** A brand-new employee, already created. The test starts on the Employee List. */
  createdEmployee: NewEmployeeData;
}

export const test = base.extend<PageFixtures & DataFixtures>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  dashboardPage: async ({ page }, use) => {
    await use(new DashboardPage(page));
  },
  adminUsersPage: async ({ page }, use) => {
    await use(new AdminUsersPage(page));
  },
  employeeListPage: async ({ page }, use) => {
    await use(new PimEmployeeListPage(page));
  },
  addEmployeePage: async ({ page }, use) => {
    await use(new PimAddEmployeePage(page));
  },
  employeeDetailsPage: async ({ page }, use) => {
    await use(new PimEmployeeDetailsPage(page));
  },

  // ----------------------------------------------------------- Admin users
  trackedUsers: async ({ adminUsersPage }, use) => {
    const usernames: string[] = [];
    await use(usernames); // the test runs here

    for (const username of usernames) {
      try {
        await adminUsersPage.deleteIfExists(username);
      } catch (error) {
        logger.warn(`Cleanup failed for user ${username}: ${String(error)}`);
      }
    }
  },

  createdUser: async ({ adminUsersPage, trackedUsers, page }, use) => {
    const user = buildNewUser();
    trackedUsers.push(user.username); // register first, so cleanup always happens

    // Retry the whole creation if the slow demo site stalls on Save
    await expect(async () => {
      await adminUsersPage.goto();
      await adminUsersPage.addUser(user);
      await expect(page).toHaveURL(/\/admin\/viewSystemUsers/, { timeout: 30_000 });
    }).toPass({ timeout: 120_000 });

    await use(user);
  },

  // ----------------------------------------------------------- PIM employees
  trackedEmployees: async ({ employeeListPage }, use) => {
    const employeeIds: string[] = [];
    await use(employeeIds); // the test runs here

    for (const employeeId of employeeIds) {
      try {
        await employeeListPage.deleteIfExists(employeeId);
      } catch (error) {
        logger.warn(`Cleanup failed for employee ${employeeId}: ${String(error)}`);
      }
    }
  },

  createdEmployee: async ({ addEmployeePage, employeeListPage, trackedEmployees, page }, use) => {
    const employee = buildNewEmployee();
    trackedEmployees.push(employee.employeeId); // register first
    await addEmployeePage.goto();
    await addEmployeePage.addEmployee(employee);
    await expect(page).toHaveURL(/\/pim\/viewPersonalDetails\/empNumber\/\d+/, {
      timeout: 45_000,
    });
    await employeeListPage.goto(); // the test starts on the list, ready to search
    await use(employee);
  },
});

export { expect };
