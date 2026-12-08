import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './base.page';
import type { NewUserData, UserRole, UserStatus } from '../test-data/users';

export class AdminUsersPage extends BasePage {
  // ----- Search panel (top of the page) -----
  readonly searchPanel: Locator;
  readonly searchButton: Locator;
  readonly resetButton: Locator;
  readonly addButton: Locator;

  // ----- Results -----
  readonly tableRows: Locator;
  readonly recordCount: Locator;
  readonly noRecordsMessage: Locator;

  // ----- Add / Edit form -----
  readonly saveButton: Locator;
  readonly cancelButton: Locator;
  readonly formErrors: Locator;

  // ----- Delete confirmation popup -----
  readonly confirmDeleteButton: Locator;

  constructor(page: Page) {
    super(page);
    this.searchPanel = page.locator('.oxd-table-filter');
    this.searchButton = this.searchPanel.getByRole('button', { name: 'Search' });
    this.resetButton = this.searchPanel.getByRole('button', { name: 'Reset' });
    this.addButton = page.getByRole('button', { name: /Add/ });

    this.tableRows = page.locator('.oxd-table-body .oxd-table-card');
    this.recordCount = page.getByText(/\(\d+\) Records? Found/);
    this.noRecordsMessage = page.getByText('No Records Found').first();

    this.saveButton = page.getByRole('button', { name: 'Save' });
    this.cancelButton = page.getByRole('button', { name: 'Cancel' });
    this.formErrors = page.locator('.oxd-input-field-error-message');

    this.confirmDeleteButton = page.getByRole('button', { name: /Yes, Delete/ });
  }

  async goto(): Promise<void> {
    await this.open('/web/index.php/admin/viewSystemUsers');
    await this.addButton.waitFor();
    await this.waitForLoaders();
  }

  /** A popup containing this text, e.g. toastWithText('Successfully Saved') */
  //   toastWithText(text: string): Locator {
  //     return this.toast.filter({ hasText: text });
  //   }

  // ===================== SEARCH / RESET =====================

  async searchByUsername(username: string): Promise<void> {
    await this.fillField('Username', username, this.searchPanel);
    await this.searchButton.click();
    await this.waitForLoaders();
  }

  async searchByRole(role: UserRole): Promise<void> {
    await this.selectOption('User Role', role, this.searchPanel);
    await this.searchButton.click();
    await this.waitForLoaders();
  }

  async searchByStatus(status: UserStatus): Promise<void> {
    await this.selectOption('Status', status, this.searchPanel);
    await this.searchButton.click();
    await this.waitForLoaders();
  }

  async reset(): Promise<void> {
    await this.resetButton.click();
    await this.waitForLoaders();
  }

  get usernameSearchInput(): Locator {
    return this.field('Username', this.searchPanel).locator('input');
  }

  get roleSearchValue(): Locator {
    return this.field('User Role', this.searchPanel).locator('.oxd-select-text-input');
  }

  get statusSearchValue(): Locator {
    return this.field('Status', this.searchPanel).locator('.oxd-select-text-input');
  }

  // ===================== TABLE =====================

  /** The table row that contains this username */
  rowFor(username: string): Locator {
    return this.tableRows.filter({ hasText: username });
  }

  // ===================== ADD =====================

  async clickAdd(): Promise<void> {
    await this.waitForLoaders();
    await this.addButton.click({ timeout: 45_000 });
    await this.saveButton.waitFor();
    await this.waitForLoaders();
  }

  /** Fills the Add User form and saves. */
  async addUser(user: NewUserData): Promise<void> {
    await this.clickAdd();
    await this.selectOption('User Role', user.role);
    await this.selectEmployee(user.employeeSearchHint);
    await this.selectOption('Status', user.status);
    await this.fillField('Username', user.username);
    await this.fillPasswords(user.password, user.password);
    await this.saveButton.click({ noWaitAfter: true });
  }

  /** Fills Password and Confirm Password (they can be different on purpose) */
  async fillPasswords(password: string, confirmPassword: string): Promise<void> {
    await this.fillField('Password', password);
    await this.fillField('Confirm Password', confirmPassword);
  }

  /** Types a letter into "Employee Name" and picks the first suggestion */
  private async selectEmployee(hint: string): Promise<void> {
    const input = this.field('Employee Name').locator('input');
    await input.fill(hint);
    // wait for the "Searching...." text to go away
    await expect(this.page.getByText('Searching....')).toBeHidden({ timeout: 15_000 });
    await this.page.getByRole('option').first().click();
  }

  // ===================== EDIT =====================

  async clickEdit(username: string): Promise<void> {
    await this.rowFor(username)
      .getByRole('button')
      .filter({ has: this.page.locator('.bi-pencil-fill') })
      .click();
    await this.saveButton.waitFor();
    await this.waitForLoaders();
  }

  /** Changes username, role and status of an existing user, then saves. */
  async editUser(
    currentUsername: string,
    changes: { username: string; role: UserRole; status: UserStatus },
  ): Promise<void> {
    await this.clickEdit(currentUsername);
    await this.selectOption('User Role', changes.role);
    await this.selectOption('Status', changes.status);
    await this.fillField('Username', changes.username);
    await this.saveButton.click({ noWaitAfter: true });
  }

  // ===================== DELETE =====================

  async deleteUser(username: string): Promise<void> {
    await this.rowFor(username)
      .getByRole('button')
      .filter({ has: this.page.locator('.bi-trash') })
      .click();
    await this.confirmDeleteButton.click();
  }

  /** Used by test cleanup: deletes the user only if it still exists. */
  async deleteIfExists(username: string): Promise<void> {
    await this.goto();
    await this.searchByUsername(username);
    if ((await this.rowFor(username).count()) === 0) {
      return;
    }
    await this.deleteUser(username);
    await expect(this.toastWithText('Successfully Deleted')).toBeVisible();
  }
}
