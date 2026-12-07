import { test, expect } from '../../fixtures/base.fixture';
import { validCredentials } from '../../test-data/credentials';

// Each test logs in on its own, so expiring this session affects no other test.
test.describe('Session timeout', () => {
  test.setTimeout(150_000);

  test.beforeEach(async ({ page, loginPage }) => {
    await loginPage.goto();
    await loginPage.login(validCredentials.username, validCredentials.password);
    await expect(page).toHaveURL(/\/dashboard\/index/);
  });

  test(
    'expired session redirects a protected page to login',
    { tag: ['@smoke', '@regression'] },
    async ({ page, context, loginPage }) => {
      // Simulate expiry: the server no longer receives our session cookie
      await context.clearCookies();

      await page.goto('/web/index.php/admin/viewSystemUsers');

      await expect(page).toHaveURL(/\/auth\/login/);
      await expect(loginPage.loginButton).toBeVisible();
    },
  );

  test(
    'expired session while on a page sends the user to login on next action',
    { tag: '@regression' },
    async ({ page, context, loginPage, dashboardPage }) => {
      await context.clearCookies();

      // The page is still open; the next navigation inside the app is rejected
      await dashboardPage.openMenu('Admin');

      await expect(page).toHaveURL(/\/auth\/login/);
      await expect(loginPage.loginButton).toBeVisible();
    },
  );

  test(
    'user can log in again after the session expired',
    { tag: '@regression' },
    async ({ page, context, loginPage, dashboardPage }) => {
      await context.clearCookies();
      await page.goto('/web/index.php/dashboard/index');
      await expect(page).toHaveURL(/\/auth\/login/);

      await loginPage.login(validCredentials.username, validCredentials.password);

      await expect(page).toHaveURL(/\/dashboard\/index/);
      await expect(dashboardPage.pageHeader).toContainText('Dashboard');
    },
  );
});
