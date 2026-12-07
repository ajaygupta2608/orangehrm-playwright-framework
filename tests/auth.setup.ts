import { test as setup, expect } from '../fixtures/base.fixture';
import { STORAGE_STATE } from '../config/paths';
import { validCredentials } from '../test-data/credentials';
import { logger } from '../utils/logger';

setup('log in once and save the session', async ({ page, loginPage, dashboardPage }) => {
  logger.step('Opening the login page');
  await loginPage.goto();

  logger.step(`Logging in as ${validCredentials.username}`);
  await loginPage.login(validCredentials.username, validCredentials.password);

  // Prove the login really worked before we save anything
  await expect(page).toHaveURL(/\/dashboard\/index/);
  await expect(dashboardPage.pageHeader).toContainText('Dashboard');

  logger.step(`Saving session to ${STORAGE_STATE}`);
  await page.context().storageState({ path: STORAGE_STATE });
});
