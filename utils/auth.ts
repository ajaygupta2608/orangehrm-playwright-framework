import { expect, type Page } from '@playwright/test';
import type { LoginPage } from '../pages/login.page';
import { validCredentials } from '../test-data/credentials';

/** Logs in and retries the whole login if the slow demo site stalls. */
export async function loginWithRetry(page: Page, loginPage: LoginPage): Promise<void> {
  await expect(async () => {
    await loginPage.goto();
    await loginPage.login(validCredentials.username, validCredentials.password);
    await expect(page).toHaveURL(/\/dashboard\/index/, { timeout: 40_000 });
  }).toPass({ intervals: [1_000], timeout: 120_000 });
}
