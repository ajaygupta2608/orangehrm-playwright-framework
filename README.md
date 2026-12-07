# OrangeHRM Playwright Automation Framework

UI test automation for the [OrangeHRM demo site](https://opensource-demo.orangehrmlive.com), built with **Playwright + TypeScript** and the **Page Object Model**.

![CI success](docs/ci-success.png)

## What is covered

| Area                | Tests                                                                                                                    |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Login               | 1 valid, 6 invalid (wrong password, wrong username, both wrong, both empty, empty username, empty password), page basics |
| Dashboard           | Widgets, sidebar search ("Admin"), navigation, back to Dashboard                                                         |
| Admin > Users       | Search (name, role, status), reset, add, edit, delete, validations                                                       |
| PIM > Employee List | Search (id, name, status, include), reset, add, edit, delete, bulk delete, validations                                   |
| Session             | Logout, session timeout (expired cookie), full PIM journey with logout                                                   |

## Setup in under 5 minutes

Requirements: Node.js 18+, Git.

```bash
git clone https://github.com/ajaygupta2608/orangehrm-playwright-framework.git
cd orangehrm-playwright-framework
npm ci
npx playwright install
cp .env.example .env      # Windows PowerShell: Copy-Item .env.example .env
```

Open `.env` and set the password (the demo login is shown on the site's login page):

```dotenv
BASE_URL=https://opensource-demo.orangehrmlive.com
ADMIN_USERNAME=Admin
ADMIN_PASSWORD=admin123
```

Run the tests:

```bash
npm run test:chromium
```

`.env` is git-ignored. Nothing secret is committed.

## How to run

| Goal                     | Command                                            |
| ------------------------ | -------------------------------------------------- |
| Everything, all browsers | `npm run test:ui`                                  |
| Smoke only               | `npm run test:smoke`                               |
| Regression only          | `npm run test:regression`                          |
| Chromium only (fast)     | `npm run test:chromium`                            |
| Visible browser          | `npm run test:headed`                              |
| One module               | `npx playwright test tests/pim --project=chromium` |
| One project              | `npx playwright test --project=login-firefox`      |
| Open the HTML report     | `npm run report`                                   |

> **PowerShell tip:** put quotes around tags typed directly: `--grep "@smoke"`.

### Playwright projects

| Project                                           | Purpose                                                             |
| ------------------------------------------------- | ------------------------------------------------------------------- |
| `setup`                                           | Logs in once and saves the session to `playwright/.auth/admin.json` |
| `chromium`, `firefox`, `webkit`                   | Logged-in tests (Dashboard, Admin, PIM) reusing the saved session   |
| `login-chromium`, `login-firefox`, `login-webkit` | Logged-out tests (Login, Logout, Session timeout)                   |

### Tags

- `@smoke`: a small set of critical tests (run on every pull request).
- `@regression`: everything (run nightly).

## Quality checks

```bash
npm run format
npm run typecheck
npm run lint
npm run verify     # format check + typecheck + lint
```

## Project structure

```
config/        typed settings read from .env (env.ts, paths.ts)
fixtures/      base.fixture.ts: page objects + data fixtures with auto cleanup
pages/         Page Objects (login, dashboard, admin users, PIM pages)
test-data/     credentials, user and employee data generators
tests/         specs: login, dashboard, admin, pim, session (+ auth.setup.ts)
utils/         logger and helpers (unique names and ids)
.github/       CI workflow
docs/          screenshots used in this README
```

## CI/CD (GitHub Actions)

File: `.github/workflows/playwright.yml`

| Trigger                | What runs                                            |
| ---------------------- | ---------------------------------------------------- |
| Pull request to `main` | Format, typecheck, lint, then `@smoke` on Chromium   |
| Nightly (20:00 UTC)    | Quality checks, then `@regression` on all 3 browsers |
| Manual "Run workflow"  | Your choice: smoke or full                           |

- Dependencies are cached (`npm` and Playwright browsers).
- The HTML report is always uploaded as an artifact; traces and screenshots are uploaded on failure.
- Retries: 2 in CI, 0 locally.

Required repository settings (Settings > Secrets and variables > Actions):

| Type     | Name             |
| -------- | ---------------- |
| Variable | `BASE_URL`       |
| Variable | `ADMIN_USERNAME` |
| Secret   | `ADMIN_PASSWORD` |

## Design decisions

- **Page Object Model:** tests hold assertions, pages hold locators and actions. A UI change means one file to fix.
- **Login once, reuse the session:** `auth.setup.ts` saves storage state; logged-in projects load it. Logged-out tests live in separate projects so logout never breaks the shared session.
- **Independent, parallel-safe tests:** every test creates its own uniquely named data, and fixtures delete it afterwards, even when a test fails.
- **Shared public demo site:** timeouts are generous, the setup login retries, and clicks use `noWaitAfter` so assertions do the waiting.
- **No hard sleeps:** only auto-waiting and assertions.
- **Config from environment:** `config/env.ts` fails fast with a clear message if a variable is missing.
- **Quality gate first:** lint and typecheck run before the slow tests in CI.

## What I would do with more time

- Run against my own stable test environment instead of a shared public demo.
- Add sharding (the setup project needs care on every shard).
- Add accessibility and visual-regression checks.
- Add Job (Job Titles, Pay Grades) and Organization modules.
- Publish the HTML report to GitHub Pages and add Slack notifications for nightly failures.
- Upgrade the workflow to Node 22 to remove the deprecation warning.
