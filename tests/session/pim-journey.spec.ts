import { test, expect } from '../../fixtures/base.fixture';
import { loginWithRetry } from '../../utils/auth';

// This folder runs in the "login-*" projects: NO saved session.
// Logging out here can't affect any other test.
test.describe('PIM journey', () => {
  test.setTimeout(180_000);

  test(
    'login, dashboard, search PIM, back to dashboard, logout',
    { tag: ['@smoke', '@regression'] },
    async ({ page, loginPage, dashboardPage, employeeListPage }) => {
      // 1-3. Open the app, log in (retries on a slow site) and land on the Dashboard
      await loginWithRetry(page, loginPage);
      await expect(dashboardPage.pageHeader).toContainText('Dashboard');

      // 4. Search PIM in the sidebar and open it
      await dashboardPage.searchSidebar('PIM');
      await expect(dashboardPage.menuItems).toHaveCount(1);
      await dashboardPage.openMenu('PIM');
      await expect(page).toHaveURL(/\/pim\/viewEmployeeList/);
      await expect(employeeListPage.addButton).toBeVisible();
      await expect(employeeListPage.recordCount).toBeVisible();

      // 5. Back to the Dashboard (the sidebar keeps its search text, so clear it)
      await dashboardPage.clearSidebarSearch();
      await dashboardPage.openMenu('Dashboard');
      await expect(page).toHaveURL(/\/dashboard\/index/);
      await expect(dashboardPage.pageHeader).toContainText('Dashboard');

      // 6. Logout
      await dashboardPage.logout();
      await expect(page).toHaveURL(/\/auth\/login/);
      await expect(loginPage.loginButton).toBeVisible();
    },
  );
});
