import { defineConfig, devices } from '@playwright/test';
import { env } from './config/env';

// Where the logged-in session is saved by auth.setup.ts
export const STORAGE_STATE = 'playwright/.auth/admin.json';

// Tests that must start LOGGED OUT
const LOGGED_OUT_TESTS = ['**/login/**/*.spec.ts', '**/session/**/*.spec.ts'];

export default defineConfig({
  testDir: './tests',

  // Every test is independent, so files AND tests inside files can run in parallel
  fullyParallel: true,

  // Fail the build if someone leaves test.only in the code (CI only)
  forbidOnly: env.isCI,

  // Retry flaky tests: 2 times in CI, none locally (so you notice problems)
  retries: env.isCI ? 2 : 0,

  // The demo site is shared and slowish, so keep workers modest in CI
  workers: env.isCI ? 2 : undefined,

  // Max time for ONE test
  timeout: 60_000,

  expect: {
    // Max time for each assertion to become true
    timeout: 10_000,
  },

  // Reports: console list + HTML (never auto-opens) + JUnit XML for CI tools
  reporter: [
    ['list'],
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
    ['junit', { outputFile: 'test-results/junit.xml' }],
  ],

  use: {
    baseURL: env.baseUrl,

    // Evidence on failure only (keeps runs fast and artifacts small)
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'off',

    // Max time for a single action such as click or fill
    actionTimeout: 15_000,
    // Max time for page.goto and navigations
    navigationTimeout: 30_000,

    // Make tests more stable across machines
    locale: 'en-US',
    viewport: { width: 1280, height: 720 },
  },

  projects: [
    // 1) Logs in ONCE and saves the session
    {
      name: 'setup',
      testMatch: /.*\.setup\.ts/,
      use: { ...devices['Desktop Chrome'] },
    },

    // 2) Logged-in projects: reuse the saved session
    {
      name: 'chromium',
      testIgnore: [/.*\.setup\.ts/, ...LOGGED_OUT_TESTS],
      use: { ...devices['Desktop Chrome'], storageState: STORAGE_STATE },
      dependencies: ['setup'],
    },
    {
      name: 'firefox',
      testIgnore: [/.*\.setup\.ts/, ...LOGGED_OUT_TESTS],
      use: { ...devices['Desktop Firefox'], storageState: STORAGE_STATE },
      dependencies: ['setup'],
    },
    {
      name: 'webkit',
      testIgnore: [/.*\.setup\.ts/, ...LOGGED_OUT_TESTS],
      use: { ...devices['Desktop Safari'], storageState: STORAGE_STATE },
      dependencies: ['setup'],
    },

    // 3) Logged-out projects: fresh browser, no saved session
    {
      name: 'login-chromium',
      testMatch: LOGGED_OUT_TESTS,
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'login-firefox',
      testMatch: LOGGED_OUT_TESTS,
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'login-webkit',
      testMatch: LOGGED_OUT_TESTS,
      use: { ...devices['Desktop Safari'] },
    },
  ],
});
