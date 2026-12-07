import { type Locator, type Page } from '@playwright/test';
import { BasePage } from './base.page';
import type { NewEmployeeData } from '../test-data/employees';

/** PIM > Add Employee form. */
export class PimAddEmployeePage extends BasePage {
  readonly firstNameInput: Locator;
  readonly middleNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly employeeIdInput: Locator;
  readonly saveButton: Locator;
  readonly cancelButton: Locator;
  readonly formErrors: Locator;

  constructor(page: Page) {
    super(page);
    this.firstNameInput = page.getByPlaceholder('First Name');
    this.middleNameInput = page.getByPlaceholder('Middle Name');
    this.lastNameInput = page.getByPlaceholder('Last Name');
    this.employeeIdInput = this.field('Employee Id').locator('input');
    this.saveButton = page.getByRole('button', { name: 'Save' });
    this.cancelButton = page.getByRole('button', { name: 'Cancel' });
    this.formErrors = page.locator('.oxd-input-field-error-message');
  }

  async goto(): Promise<void> {
    await this.open('/web/index.php/pim/addEmployee');
    await this.firstNameInput.waitFor();
    await this.waitForLoaders();
  }

  /** Fills the form and saves. */
  async addEmployee(employee: NewEmployeeData): Promise<void> {
    await this.firstNameInput.fill(employee.firstName);
    await this.middleNameInput.fill(employee.middleName);
    await this.lastNameInput.fill(employee.lastName);
    await this.employeeIdInput.fill(employee.employeeId);
    await this.saveButton.click({ noWaitAfter: true });
  }
}
