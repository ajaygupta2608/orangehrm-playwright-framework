# OrangeHRM Playwright Automation Framework

[![Playwright UI Tests](https://github.com/ajaygupta2608/orangehrm-playwright-framework/actions/workflows/playwright.yml/badge.svg)](https://github.com/ajaygupta2608/orangehrm-playwright-framework/actions/workflows/playwright.yml)
![Playwright](https://img.shields.io/badge/Playwright-TypeScript-2EAD33)
![Node](https://img.shields.io/badge/Node.js-18%2B-339933)

A UI test automation framework for the [OrangeHRM demo site](https://opensource-demo.orangehrmlive.com), built with **Playwright** and **TypeScript** using the **Page Object Model**. It runs on Chromium, Firefox and WebKit, and is ready for CI/CD with GitHub Actions.

![Full run, all browsers](docs/ci-success-full.png)

![CI success](docs/ci-success.png)

## Table of Contents

1. [What this project tests](#what-this-project-tests)
2. [Framework features](#framework-features)
3. [Project structure](#project-structure)
4. [Technology used](#technology-used)
5. [Prerequisites](#prerequisites)
6. [Installation](#installation)
7. [Environment setup](#environment-setup)
8. [Running the tests](#running-the-tests)
9. [Playwright projects and tags](#playwright-projects-and-tags)
10. [Configuration](#configuration)
11. [Reports and debugging](#reports-and-debugging)
12. [Writing a new test](#writing-a-new-test)
13. [CI/CD pipeline](#cicd-pipeline)
14. [Design decisions](#design-decisions)
15. [Known limitations](#known-limitations)
16. [Future improvements](#future-improvements)
17. [Contributing](#contributing)
18. [Useful links](#useful-links)

## What this project tests

Scenario flow: open the site, log in (valid and invalid), go to the Dashboard, search a module in the sidebar, exercise its features, return to the Dashboard, and log out.

| Area                    | Test cases                                                                                                                                                          |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Login**               | Page elements, password masking, valid login, and 6 invalid cases: wrong password, wrong username, both wrong, both empty, empty username only, empty password only |
| **Dashboard**           | Widgets, sidebar modules, sidebar search for "Admin", case-insensitive search, no match, clear search, open Admin, back to Dashboard, full journey                  |
| **Admin > Users**       | Search by username, role and status, reset, add, edit, delete, mandatory fields, password mismatch, duplicate username, cancel                                      |
| **PIM > Employee List** | Search by id, name, employment status and "Include", reset, add, edit, delete (bin icon and bulk), mandatory fields, duplicate id, cancel                           |
| **Session**             | Logout, protected page after logout, session timeout (expired cookie), login again, full PIM journey with logout                                                    |

**Total:** 54 tests per browser, 163 test runs across 3 browsers (including the one-time login setup).

## Framework features

- **Page Object Model:** locators and actions live in `pages/`, assertions live in tests.
- **Login once, reuse the session:** storage state is saved by `auth.setup.ts` and shared by all logged-in tests.
- **Independent, parallel-safe tests:** every test creates its own uniquely named data.
- **Automatic cleanup:** fixtures delete created users and employees after each test, even on failure.
- **Data-driven tests:** the invalid login scenarios come from one data file.
- **Tags:** `@smoke` and `@regression` select what to run.
- **Typed configuration:** `config/env.ts` reads `.env` and fails fast with a clear message.
- **Evidence on failure:** screenshot, trace, HTML report and JUnit XML.
- **Code quality:** ESLint (with Playwright rules), Prettier and strict TypeScript.
- **CI/CD:** GitHub Actions with caching, smoke on pull requests and a full nightly run.

## Project structure

```
orangehrm-playwright-framework/
├── .github/workflows/
│   └── playwright.yml        # CI pipeline
├── config/
│   ├── env.ts                # reads and validates .env
│   └── paths.ts              # storage state path
├── docs/
│   └── ci-success.png        # screenshot used in this README
├── fixtures/
│   └── base.fixture.ts       # page objects + data fixtures with cleanup
├── pages/                    # Page Objects
│   ├── base.page.ts
│   ├── login.page.ts
│   ├── dashboard.page.ts
│   ├── admin-users.page.ts
│   ├── pim-employee-list.page.ts
│   ├── pim-add-employee.page.ts
│   └── pim-employee-details.page.ts
├── test-data/
│   ├── credentials.ts        # valid and invalid login data
│   ├── users.ts              # unique Admin user data
│   └── employees.ts          # unique PIM employee data
├── tests/
│   ├── auth.setup.ts         # logs in once, saves the session
│   ├── login/                # logged-out tests
│   ├── dashboard/
│   ├── admin/
│   ├── pim/
│   └── session/              # logout, session timeout, PIM journey
├── utils/
│   ├── auth.ts               # login with retry
│   ├── helpers.ts            # unique names and ids
│   └── logger.ts
├── .env.example              # template (the real .env is git-ignored)
├── eslint.config.mjs
├── playwright.config.ts
├── tsconfig.json
└── package.json
```

## Technology used

| Tool                                      | Purpose                            |
| ----------------------------------------- | ---------------------------------- |
| [Playwright Test](https://playwright.dev) | Browser automation and test runner |
| TypeScript                                | Typed test code                    |
| Node.js 18+                               | Runtime                            |
| ESLint + eslint-plugin-playwright         | Linting                            |
| Prettier                                  | Formatting                         |
| dotenv                                    | Environment variables              |
| GitHub Actions                            | CI/CD                              |

## Prerequisites

- [Node.js](https://nodejs.org) 18 or higher
- [Git](https://git-scm.com)
- [VS Code](https://code.visualstudio.com) (recommended) with the Playwright, ESLint and Prettier extensions

Check your versions:

```bash
node -v
npm -v
git --version
```

## Installation

```bash
git clone https://github.com/ajaygupta2608/orangehrm-playwright-framework.git
cd orangehrm-playwright-framework
npm ci
npx playwright install
```

## Environment setup

Copy the template and fill in the values:

```bash
cp .env.example .env          # Windows PowerShell: Copy-Item .env.example .env
```

```dotenv
BASE_URL=https://opensource-demo.orangehrmlive.com
ADMIN_USERNAME=Admin
ADMIN_PASSWORD=admin123
```

`.env` is git-ignored, so no secret is committed. The demo credentials are shown on the site's login page.

## Running the tests

| Goal                        | Command                                                          |
| --------------------------- | ---------------------------------------------------------------- |
| All tests, all browsers     | `npm run test:ui`                                                |
| Smoke tests                 | `npm run test:smoke`                                             |
| Regression tests            | `npm run test:regression`                                        |
| Chromium only (fast)        | `npm run test:chromium`                                          |
| Visible browser             | `npm run test:headed`                                            |
| One module                  | `npx playwright test tests/pim --project=chromium`               |
| One test by name            | `npx playwright test -g "add a new employee" --project=chromium` |
| Slow network, fewer workers | `npx playwright test --workers=1`                                |

> **PowerShell tip:** quote tags typed directly: `npx playwright test --grep "@smoke"`.

### Code quality commands

```bash
npm run format      # Prettier: fix formatting
npm run typecheck   # TypeScript: check types
npm run lint        # ESLint: find problems
npm run verify      # format check + typecheck + lint
```

## Playwright projects and tags

| Project                                           | Browser  | Session | Runs                                 |
| ------------------------------------------------- | -------- | ------- | ------------------------------------ |
| `setup`                                           | Chromium | none    | `auth.setup.ts` (logs in once)       |
| `chromium`, `firefox`, `webkit`                   | each     | saved   | Dashboard, Admin, PIM tests          |
| `login-chromium`, `login-firefox`, `login-webkit` | each     | none    | Login, logout, session timeout tests |

| Tag           | Meaning                     | When it runs       |
| ------------- | --------------------------- | ------------------ |
| `@smoke`      | Small set of critical tests | Every pull request |
| `@regression` | Everything                  | Nightly            |

## Configuration

Main settings in `playwright.config.ts`:

| Setting           | Value                 |
| ----------------- | --------------------- |
| Parallel          | `fullyParallel: true` |
| Retries           | 2 in CI, 0 locally    |
| Test timeout      | 90 seconds            |
| Assertion timeout | 30 seconds            |
| Trace             | kept on failure       |
| Screenshot        | only on failure       |
| Reporters         | list, HTML, JUnit     |

The public demo site can be slow, so timeouts are generous.

## Reports and debugging

```bash
npm run report                                  # open the HTML report
npx playwright show-trace <path-to-trace.zip>   # replay a failed test step by step
npx playwright test --ui                        # interactive UI mode
npx playwright test --debug                     # step-through debugger
```

On failure, Playwright saves a screenshot and a trace in `test-results/`. In CI, the HTML report is always uploaded as an artifact, and traces and screenshots are uploaded on failure.

## Writing a new test

1. **Add locators and actions** to a page object in `pages/` (or create a new one extending `BasePage`).
2. **Register the page object** in `fixtures/base.fixture.ts`.
3. **Add test data** in `test-data/` (use `uniqueUsername()` or `uniqueEmployeeId()` from `utils/helpers.ts`).
4. **Write the test** in `tests/<module>/`, import `test` and `expect` from `fixtures/base.fixture`, and tag it:

```ts
import { test, expect } from '../../fixtures/base.fixture';

test('example', { tag: ['@regression'] }, async ({ dashboardPage }) => {
  await dashboardPage.goto();
  await expect(dashboardPage.pageHeader).toContainText('Dashboard');
});
```

5. Run `npm run verify`, then run the test.

**Rules:** no selectors in tests, no hard sleeps, no shared data between tests, and no `test.only`.

## CI/CD pipeline

File: `.github/workflows/playwright.yml`

| Trigger                | What runs                                            |
| ---------------------- | ---------------------------------------------------- |
| Pull request to `main` | Format, typecheck, lint, then `@smoke` on Chromium   |
| Nightly at 20:00 UTC   | Quality checks, then `@regression` on all 3 browsers |
| Manual "Run workflow"  | Choose smoke or full                                 |

- Dependencies and browsers are cached.
- The HTML report and failure artifacts are published.
- Secrets live in GitHub: variables `BASE_URL` and `ADMIN_USERNAME`, secret `ADMIN_PASSWORD`.

## Design decisions

- **Page Object Model:** a UI change means one file to fix.
- **Separate logged-in and logged-out projects:** logout invalidates the server session, so logout tests log in on their own and never break the shared session.
- **Unique data and auto cleanup:** makes parallel runs safe on a shared site.
- **No fixed waits:** auto-waiting, assertions and `expect(...).toPass()` retries only.
- **Quality gate first:** lint and typecheck run before the slow tests in CI.
- **Config from the environment:** nothing secret or environment-specific is hardcoded.

## Known limitations

- The OrangeHRM demo is a **shared public site**. It can be slow or reset, which occasionally causes timing-related failures. CI retries and generous timeouts reduce this, but cannot remove it.
- Test data is created through the UI, which is slower than using an API.

## Future improvements

- Run against a stable, privately owned environment.
- Add sharding for faster full runs.
- Add visual-regression and accessibility checks.
- Cover Job (Job Titles, Pay Grades) and Organization modules.
- Publish the HTML report to GitHub Pages and send Slack alerts for nightly failures.
- Move the workflow to Node 22.

## Contributing

1. Create a branch: `git checkout -b feat/my-change`
2. Make your change and run `npm run verify` and the relevant tests.
3. Commit using [Conventional Commits](https://www.conventionalcommits.org): `feat:`, `fix:`, `test:`, `docs:`, `ci:`, `chore:`
4. Push and open a pull request. The pipeline runs automatically.

## Useful links

- [Playwright documentation](https://playwright.dev/docs/intro)
- [Page Object Models](https://playwright.dev/docs/pom)
- [Fixtures](https://playwright.dev/docs/test-fixtures)
- [Authentication (storage state)](https://playwright.dev/docs/auth)
- [GitHub Actions for Playwright](https://playwright.dev/docs/ci-intro)
- [OrangeHRM demo site](https://opensource-demo.orangehrmlive.com)
