import { test, expect } from '../../fixtures/base.fixture';

// The session is already loaded from storage state, so we start logged in.
test.describe('Dashboard and sidebar search', () => {
  test.beforeEach(async ({ dashboardPage }) => {
    await dashboardPage.goto();
  });

  // ---------------------------------------------------------------- dashboard basics
  test(
    'dashboard loads with its main widgets',
    { tag: ['@smoke', '@regression'] },
    async ({ page, dashboardPage }) => {
      await expect(page).toHaveURL(/\/dashboard\/index/);
      await expect(dashboardPage.pageHeader).toContainText('Dashboard');
      await expect(dashboardPage.widget('Time at Work')).toBeVisible();
      await expect(dashboardPage.widget('My Actions')).toBeVisible();
      await expect(dashboardPage.widget('Quick Launch')).toBeVisible();
    },
  );

  test('sidebar shows the main modules', { tag: '@regression' }, async ({ dashboardPage }) => {
    await expect(dashboardPage.menuLink('Admin')).toBeVisible();
    await expect(dashboardPage.menuLink('PIM')).toBeVisible();
    await expect(dashboardPage.menuLink('Leave')).toBeVisible();
    await expect(dashboardPage.menuLink('Dashboard')).toBeVisible();
  });

  // ---------------------------------------------------------------- sidebar search
  test(
    'sidebar search for "Admin" shows only Admin',
    { tag: ['@smoke', '@regression'] },
    async ({ dashboardPage }) => {
      await dashboardPage.sidebarSearch.fill('admin');

      await expect(dashboardPage.menuItems).toHaveCount(1);
      await expect(dashboardPage.menuLink('Admin')).toBeVisible();
      await expect(dashboardPage.menuLink('PIM')).toBeHidden();
    },
  );

  test(
    'sidebar search ignores upper/lower case',
    { tag: '@regression' },
    async ({ dashboardPage }) => {
      await dashboardPage.sidebarSearch.fill('admin');

      await expect(dashboardPage.menuLink('Admin')).toBeVisible();
      await expect(dashboardPage.menuItems).toHaveCount(1);
    },
  );

  test(
    'sidebar search with no match shows no items',
    { tag: '@regression' },
    async ({ dashboardPage }) => {
      await dashboardPage.sidebarSearch.fill('zzzzqqq');

      await expect(dashboardPage.menuItems).toHaveCount(0);
    },
  );

  test(
    'clearing the sidebar search brings the menu back',
    { tag: '@regression' },
    async ({ dashboardPage }) => {
      await dashboardPage.searchSidebar('Admin');
      await expect(dashboardPage.menuItems).toHaveCount(1);

      await dashboardPage.clearSidebarSearch();

      await expect(dashboardPage.menuLink('PIM')).toBeVisible();
      await expect(dashboardPage.menuLink('Leave')).toBeVisible();
    },
  );

  // ---------------------------------------------------------------- navigation
  test(
    'search "Admin" then open the Admin module',
    { tag: ['@smoke', '@regression'] },
    async ({ page, dashboardPage }) => {
      await dashboardPage.searchSidebar('Admin');
      await dashboardPage.openMenu('Admin');

      await expect(page).toHaveURL(/\/admin\/viewSystemUsers/);
      await expect(dashboardPage.pageHeader).toContainText('Admin');
    },
  );

  test(
    'go to Admin and back to the Dashboard',
    { tag: '@regression' },
    async ({ page, dashboardPage }) => {
      await dashboardPage.openMenu('Admin');
      await expect(page).toHaveURL(/\/admin\/viewSystemUsers/);

      await dashboardPage.openMenu('Dashboard');
      await expect(page).toHaveURL(/\/dashboard\/index/);
      await expect(dashboardPage.pageHeader).toContainText('Dashboard');
    },
  );

  test(
    'full journey: search Admin, back to Dashboard, search Admin again',
    { tag: '@regression' },
    async ({ page, dashboardPage }) => {
      // First visit
      await dashboardPage.searchSidebar('Admin');
      await dashboardPage.openMenu('Admin');
      await expect(page).toHaveURL(/\/admin\/viewSystemUsers/);

      // The sidebar keeps its search text, so clear it before going back
      await dashboardPage.clearSidebarSearch();
      await dashboardPage.openMenu('Dashboard');
      await expect(page).toHaveURL(/\/dashboard\/index/);
      await expect(dashboardPage.pageHeader).toContainText('Dashboard');

      // Second visit
      await dashboardPage.searchSidebar('Admin');
      await expect(dashboardPage.menuItems).toHaveCount(1);
      await dashboardPage.openMenu('Admin');
      await expect(page).toHaveURL(/\/admin\/viewSystemUsers/);
    },
  );
});
