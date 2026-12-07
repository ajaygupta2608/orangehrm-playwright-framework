import { expect, type Locator, type Page } from '@playwright/test';

/**
 * Shared helpers used by every page object.
 */
export abstract class BasePage {
  constructor(protected readonly page: Page) {}

  /** OrangeHRM's loading spinners (they appear while data loads) */
  protected get spinners(): Locator {
    return this.page.locator('.oxd-loading-spinner, .oxd-form-loader');
  }

  /** Green/red popup shown after save, update, delete */
  get toast(): Locator {
    return this.page.locator('.oxd-toast');
  }

  /** Big title in the top bar, for example "Dashboard" or "Admin" */
  get pageHeader(): Locator {
    return this.page.locator('.oxd-topbar-header-breadcrumb');
  }

  /** A popup containing this text, e.g. toastWithText('Successfully Saved') */
  toastWithText(text: string): Locator {
    return this.toast.filter({ hasText: text });
  }

  /** Waits until no spinner is visible */
  async waitForLoaders(): Promise<void> {
    await expect(this.spinners).toHaveCount(0, { timeout: 20_000 });
  }

  /** Opens a path relative to BASE_URL, e.g. "/web/index.php/dashboard/index" */
  async open(path: string): Promise<void> {
    await this.page.goto(path);
  }

  /**
   * Finds one labelled form field (label + input/select together).
   * `scope` lets us search inside one form only (e.g. the search panel).
   */
  protected field(label: string, scope: Locator = this.page.locator('body')): Locator {
    return scope.locator('.oxd-input-group').filter({
      has: this.page.locator('label', { hasText: new RegExp(`^${label}$`) }),
    });
  }

  /** Types into a normal text field found by its label */
  protected async fillField(label: string, value: string, scope?: Locator): Promise<void> {
    await this.field(label, scope).locator('input').fill(value);
  }

  /** Picks an option from an OrangeHRM custom dropdown */
  protected async selectOption(label: string, option: string, scope?: Locator): Promise<void> {
    await this.field(label, scope).locator('.oxd-select-text').click();
    await this.page.getByRole('option', { name: option, exact: true }).click();
  }
}
