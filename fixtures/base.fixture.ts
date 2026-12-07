import { test as base, expect } from '@playwright/test';
import { LoginPage } from '../pages/login.page';
import { DashboardPage } from '../pages/dashboard.page';
import { AdminUsersPage } from '../pages/admin-users.page';
import { buildNewUser, type NewUserData } from '../test-data/users';
import { logger } from '../utils/logger';

interface PageFixtures {
  loginPage: LoginPage;
  dashboardPage: DashboardPage;
  adminUsersPage: AdminUsersPage;
}

interface DataFixtures {
  /** Usernames a test created. They are deleted automatically after the test. */
  trackedUsers: string[];
  /** A brand-new user, already created through the UI, ready to use. */
  createdUser: NewUserData;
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

  trackedUsers: async ({ adminUsersPage }, use) => {
    const usernames: string[] = [];
    await use(usernames); // the test runs here

    // Cleanup: runs after the test, even if the test failed
    for (const username of usernames) {
      try {
        await adminUsersPage.deleteIfExists(username);
      } catch (error) {
        logger.warn(`Cleanup failed for ${username}: ${String(error)}`);
      }
    }
  },

  createdUser: async ({ adminUsersPage, trackedUsers, page }, use) => {
    const user = buildNewUser();
    trackedUsers.push(user.username); // register first, so cleanup always happens
    await adminUsersPage.goto();
    await adminUsersPage.addUser(user);
    await expect(page).toHaveURL(/\/admin\/viewSystemUsers/, { timeout: 45_000 });
    await use(user);
  },
});

export { expect };
