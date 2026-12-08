import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './base.page';

/** PIM > Employee List: search, reset, edit, delete. */
export class PimEmployeeListPage extends BasePage {
  readonly searchPanel: Locator;
  readonly searchButton: Locator;
  readonly resetButton: Locator;
  readonly addButton: Locator;

  readonly tableRows: Locator;
  readonly recordCount: Locator;
  readonly noRecordsMessage: Locator;

  readonly deleteSelectedButton: Locator;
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

    this.deleteSelectedButton = page.getByRole('button', { name: 'Delete Selected' });
    this.confirmDeleteButton = page.getByRole('button', { name: /Yes, Delete/ });
  }

  async goto(): Promise<void> {
    await this.open('/web/index.php/pim/viewEmployeeList');
    await this.addButton.waitFor();
    await this.waitForLoaders();
  }

  /** A tab in the top navigation bar, e.g. topTab('Add Employee') */
  topTab(name: string): Locator {
    return this.page.getByRole('link', { name, exact: true });
  }

  // ===================== SEARCH / RESET =====================

  async searchById(employeeId: string): Promise<void> {
    await this.fillField('Employee Id', employeeId, this.searchPanel);
    await this.searchButton.click();
    await this.waitForLoaders();
  }

  /** Searches and retries until the row shows up (used right after creating data). */
  async searchByIdUntilFound(employeeId: string): Promise<void> {
    await expect(async () => {
      await this.searchById(employeeId);
      await expect(this.rowFor(employeeId)).toHaveCount(1, { timeout: 8_000 });
    }).toPass({ timeout: 60_000 });
  }

  /** Types a name and picks the matching suggestion from the autocomplete list. */
  async searchByName(name: string): Promise<void> {
    const input = this.field('Employee Name', this.searchPanel).locator('input');
    await input.fill(name);
    await expect(this.page.getByText('Searching....')).toBeHidden({ timeout: 15_000 });
    await this.page.getByRole('option').filter({ hasText: name }).first().click();
    await this.searchButton.click();
    await this.waitForLoaders();
  }

  /** Picks the first real option in "Employment Status" and returns its text. */
  async searchByFirstEmploymentStatus(): Promise<string> {
    await this.field('Employment Status', this.searchPanel).locator('.oxd-select-text').click();
    const option = this.page.getByRole('option').nth(1); // nth(0) is "-- Select --"
    const name = (await option.innerText()).trim();
    await option.click();
    await this.searchButton.click();
    await this.waitForLoaders();
    return name;
  }

  /** "Include" dropdown: Current Employees Only / Current and Past Employees / Past Employees Only */
  async searchByInclude(option: string): Promise<void> {
    await this.selectOption('Include', option, this.searchPanel);
    await this.searchButton.click();
    await this.waitForLoaders();
  }

  async reset(): Promise<void> {
    await this.resetButton.click();
    await this.waitForLoaders();
  }

  get employeeIdSearchInput(): Locator {
    return this.field('Employee Id', this.searchPanel).locator('input');
  }

  get employeeNameSearchInput(): Locator {
    return this.field('Employee Name', this.searchPanel).locator('input');
  }

  get employmentStatusValue(): Locator {
    return this.field('Employment Status', this.searchPanel).locator('.oxd-select-text-input');
  }

  get includeValue(): Locator {
    return this.field('Include', this.searchPanel).locator('.oxd-select-text-input');
  }

  // ===================== TABLE =====================

  /** The table row that contains this Employee Id */
  rowFor(employeeId: string): Locator {
    return this.tableRows.filter({ hasText: employeeId });
  }

  async clickEdit(employeeId: string): Promise<void> {
    await this.rowFor(employeeId)
      .getByRole('button')
      .filter({ has: this.page.locator('.bi-pencil-fill') })
      .click({ noWaitAfter: true });
  }

  // ===================== DELETE =====================

  async deleteEmployee(employeeId: string): Promise<void> {
    await this.rowFor(employeeId)
      .getByRole('button')
      .filter({ has: this.page.locator('.bi-trash') })
      .click();
    await this.confirmDeleteButton.click();
  }

  /** Ticks the checkbox at the start of a row (for bulk delete) */
  async selectRow(employeeId: string): Promise<void> {
    await this.rowFor(employeeId).locator('.oxd-checkbox-wrapper').click();
  }

  async deleteSelected(): Promise<void> {
    await this.deleteSelectedButton.click();
    await this.confirmDeleteButton.click();
  }

  /** Used by test cleanup: deletes the employee only if it still exists. */
  async deleteIfExists(employeeId: string): Promise<void> {
    await this.goto();
    await this.searchById(employeeId);
    if ((await this.rowFor(employeeId).count()) === 0) {
      return;
    }
    await this.deleteEmployee(employeeId);
    await expect(this.toastWithText('Successfully Deleted')).toBeVisible();
  }
}
