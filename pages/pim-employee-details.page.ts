import { type Locator, type Page } from '@playwright/test';
import { BasePage } from './base.page';

/** The Personal Details page that opens after Add or Edit. */
export class PimEmployeeDetailsPage extends BasePage {
  readonly personalDetailsForm: Locator;
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly employeeIdInput: Locator;
  readonly saveButton: Locator;

  constructor(page: Page) {
    super(page);
    // The page has several forms and several Save buttons: scope to the name form
    this.personalDetailsForm = page.locator('form').filter({
      has: page.getByPlaceholder('First Name'),
    });
    this.firstNameInput = this.personalDetailsForm.getByPlaceholder('First Name');
    this.lastNameInput = this.personalDetailsForm.getByPlaceholder('Last Name');
    this.employeeIdInput = this.field('Employee Id', this.personalDetailsForm).locator('input');
    this.saveButton = this.personalDetailsForm.getByRole('button', { name: 'Save' });
  }

  async waitUntilLoaded(): Promise<void> {
    await this.firstNameInput.waitFor();
    await this.waitForLoaders();
  }

  async changeName(firstName: string, lastName: string): Promise<void> {
    await this.firstNameInput.fill(firstName);
    await this.lastNameInput.fill(lastName);
    await this.saveButton.click({ noWaitAfter: true });
  }
}
