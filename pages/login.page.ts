import { type Locator, type Page } from '@playwright/test';
import { BasePage } from './base.page';

export class LoginPage extends BasePage {
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  /** Red banner: "Invalid credentials" */
  readonly errorBanner: Locator;
  /** The small "Required" texts under empty fields */
  readonly requiredMessages: Locator;

  constructor(page: Page) {
    super(page);
    this.usernameInput = page.getByPlaceholder('Username');
    this.passwordInput = page.getByPlaceholder('Password');
    this.loginButton = page.getByRole('button', { name: 'Login' });
    this.errorBanner = page.locator('.oxd-alert-content-text');
    this.requiredMessages = page.locator('.oxd-input-field-error-message');
  }

  async goto(): Promise<void> {
    await this.open('/web/index.php/auth/login');
    await this.loginButton.waitFor();
  }

  /** Fills the form and clicks Login. Empty strings are allowed on purpose. */
  async login(username: string, password: string): Promise<void> {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
  }

  /** The "Required" message that belongs to one specific field */
  requiredMessageFor(fieldName: 'username' | 'password'): Locator {
    const placeholder = fieldName === 'username' ? 'Username' : 'Password';
    return this.page
      .locator('.oxd-input-group')
      .filter({ has: this.page.getByPlaceholder(placeholder) })
      .locator('.oxd-input-field-error-message');
  }
}
