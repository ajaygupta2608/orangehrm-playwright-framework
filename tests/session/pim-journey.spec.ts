import { test, expect } from '../../fixtures/base.fixture';
import { validCredentials } from '../../test-data/credentials';

// This folder runs in the "login-*" projects: NO saved session.
// Logging out here can't affect any other test.
test.describe('PIM journey', () => {
  test.setTimeout(150_000);

  test(
    'login, dashboard, search PIM, back to dashboard, logout',
    { tag: ['@smoke', '@regression'] },
    async ({ page, loginPage, dashboardPage, employeeListPage }) => {
      // 1-2. Open the app and log in
      await loginPage.goto();
      await loginPage.login(validCredentials.username, validCredentials.password);

      // 3. Dashboard
      await expect(page).toHaveURL(/\/dashboard\/index/);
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
