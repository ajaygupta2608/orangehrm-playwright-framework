import { test, expect } from '../../fixtures/base.fixture';
import { validCredentials, invalidLoginScenarios } from '../../test-data/credentials';

// Split the data ONCE, outside the tests (no if/else inside tests)
const bannerScenarios = invalidLoginScenarios.filter((s) => s.expected === 'invalid');
const requiredScenarios = invalidLoginScenarios.filter((s) => s.expected === 'required');
const smokeBannerScenarios = bannerScenarios.filter((s) => s.name === 'wrong password');
const otherBannerScenarios = bannerScenarios.filter((s) => s.name !== 'wrong password');

test.describe('Login page', () => {
  // Every test starts on a fresh login page
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  // ---------------------------------------------------------------- page basics
  test(
    'shows username, password and login button',
    { tag: '@regression' },
    async ({ loginPage }) => {
      await expect(loginPage.usernameInput).toBeVisible();
      await expect(loginPage.passwordInput).toBeVisible();
      await expect(loginPage.loginButton).toBeEnabled();
    },
  );

  test('password is masked while typing', { tag: '@regression' }, async ({ loginPage }) => {
    await loginPage.passwordInput.fill('secret123');
    await expect(loginPage.passwordInput).toHaveAttribute('type', 'password');
  });

  // ---------------------------------------------------------------- positive
  test(
    'valid credentials open the dashboard',
    { tag: ['@smoke', '@regression'] },
    async ({ page, loginPage, dashboardPage }) => {
      await loginPage.login(validCredentials.username, validCredentials.password);

      await expect(page).toHaveURL(/\/dashboard\/index/);
      await expect(dashboardPage.pageHeader).toContainText('Dashboard');
      await expect(dashboardPage.userMenu).toBeVisible();
    },
  );

  // ---------------------------------------------------------------- negative: red banner
  // "wrong password" is the one smoke scenario
  for (const scenario of smokeBannerScenarios) {
    test(
      `invalid login: ${scenario.name}`,
      { tag: ['@smoke', '@regression'] },
      async ({ page, loginPage }) => {
        await loginPage.login(scenario.username, scenario.password);

        await expect(loginPage.errorBanner).toHaveText('Invalid credentials');
        await expect(page).toHaveURL(/\/auth\/login/);
      },
    );
  }
  for (const scenario of otherBannerScenarios) {
    test(`invalid login: ${scenario.name}`, { tag: '@regression' }, async ({ page, loginPage }) => {
      await loginPage.login(scenario.username, scenario.password);

      await expect(loginPage.errorBanner).toHaveText('Invalid credentials');
      await expect(page).toHaveURL(/\/auth\/login/);
    });
  }
  // ---------------------------------------------------------------- negative: "Required" messages
  for (const scenario of requiredScenarios) {
    test(`invalid login: ${scenario.name}`, { tag: '@regression' }, async ({ page, loginPage }) => {
      const fields = scenario.requiredFields ?? [];

      await loginPage.login(scenario.username, scenario.password);

      // Exactly the expected number of "Required" messages, no more
      await expect(loginPage.requiredMessages).toHaveCount(fields.length);
      // Each expected field shows "Required"
      for (const field of fields) {
        await expect(loginPage.requiredMessageFor(field)).toHaveText('Required');
      }
      // Empty fields never reach the server, so no red banner
      await expect(loginPage.errorBanner).toBeHidden();
      await expect(page).toHaveURL(/\/auth\/login/);
    });
  }
});
