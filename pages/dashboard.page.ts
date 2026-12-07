import { type Locator, type Page } from '@playwright/test';
import { BasePage } from './base.page';

export class DashboardPage extends BasePage {
  readonly sidebar: Locator;
  readonly sidebarSearch: Locator;
  readonly userMenu: Locator;
  readonly logoutItem: Locator;

  constructor(page: Page) {
    super(page);
    this.sidebar = page.locator('.oxd-sidepanel');
    this.sidebarSearch = this.sidebar.getByPlaceholder('Search');
    this.userMenu = page.locator('.oxd-userdropdown-tab');
    this.logoutItem = page.getByRole('menuitem', { name: 'Logout' });
  }

  async goto(): Promise<void> {
    await this.open('/web/index.php/dashboard/index');
    await this.userMenu.waitFor();
  }

  /** A link in the left menu, e.g. menuLink('Admin') */
  menuLink(name: string): Locator {
    return this.sidebar.getByRole('link', { name, exact: true });
  }

  /** Types in the sidebar search box (it filters the menu items) */
  async searchSidebar(text: string): Promise<void> {
    await this.sidebarSearch.fill(text);
  }

  async clearSidebarSearch(): Promise<void> {
    await this.sidebarSearch.clear();
  }

  /** Clicks a left-menu item, e.g. openMenu('Admin') */
  async openMenu(name: string): Promise<void> {
    await this.menuLink(name).click();
  }

  async logout(): Promise<void> {
    await this.userMenu.click();
    await this.logoutItem.click();
  }
}
