import { test as base, expect } from '@playwright/test';
import { LoginPage } from '../pages/login.page';
import { DashboardPage } from '../pages/dashboard.page';
import { AdminUsersPage } from '../pages/admin-users.page';

/** The extra objects our tests can ask for. */
interface PageFixtures {
  loginPage: LoginPage;
  dashboardPage: DashboardPage;
  adminUsersPage: AdminUsersPage;
}

/**
 * Our own `test` function. Import it from here instead of '@playwright/test':
 *   import { test, expect } from '../../fixtures/base.fixture';
 */
export const test = base.extend<PageFixtures>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  dashboardPage: async ({ page }, use) => {
    await use(new DashboardPage(page));
  },
  adminUsersPage: async ({ page }, use) => {
    await use(new AdminUsersPage(page));
  },
});

export { expect };
