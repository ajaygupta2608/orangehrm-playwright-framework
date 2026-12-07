import { test, expect } from '../../fixtures/base.fixture';
import { validCredentials } from '../../test-data/credentials';

// This folder runs in the "login-*" projects: NO saved session.
// Each test logs in on its own, so logging out can't affect any other test.
test.describe('Logout', () => {
  test.beforeEach(async ({ page, loginPage }) => {
    await loginPage.goto();
    await loginPage.login(validCredentials.username, validCredentials.password);
    await expect(page).toHaveURL(/\/dashboard\/index/);
  });

  test(
    'logout returns to the login page',
    { tag: ['@smoke', '@regression'] },
    async ({ page, loginPage, dashboardPage }) => {
      await dashboardPage.logout();

      await expect(page).toHaveURL(/\/auth\/login/);
      await expect(loginPage.loginButton).toBeVisible();
    },
  );

  test(
    'after logout, the dashboard is no longer accessible',
    { tag: '@regression' },
    async ({ page, loginPage, dashboardPage }) => {
      await dashboardPage.logout();
      await expect(page).toHaveURL(/\/auth\/login/);

      // Try to open a protected page directly
      await page.goto('/web/index.php/dashboard/index');

      await expect(page).toHaveURL(/\/auth\/login/);
      await expect(loginPage.loginButton).toBeVisible();
    },
  );
});
