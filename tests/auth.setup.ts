import { test as setup, expect } from '../fixtures/base.fixture';
import { STORAGE_STATE } from '../config/paths';
import { validCredentials } from '../test-data/credentials';
import { logger } from '../utils/logger';

// The public demo site can be very slow, so setup gets extra time
setup.setTimeout(180_000);

setup(
  'log in once and save the session',
  { tag: ['@smoke', '@regression'] },
  async ({ page, loginPage, dashboardPage }) => {
    // Up to 3 attempts: each opens a fresh login page and waits for the Dashboard
    await expect(async () => {
      logger.step('Opening the login page');
      await loginPage.goto();

      logger.step(`Logging in as ${validCredentials.username}`);
      await loginPage.login(validCredentials.username, validCredentials.password);

      await expect(page).toHaveURL(/\/dashboard\/index/, { timeout: 40_000 });
    }).toPass({ intervals: [1_000], timeout: 150_000 });

    await expect(dashboardPage.pageHeader).toContainText('Dashboard');

    logger.step(`Saving session to ${STORAGE_STATE}`);
    await page.context().storageState({ path: STORAGE_STATE });
  },
);
