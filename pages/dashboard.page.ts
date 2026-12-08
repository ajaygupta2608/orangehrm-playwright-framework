import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './base.page';

export class DashboardPage extends BasePage {
  readonly sidebar: Locator;
  readonly sidebarSearch: Locator;
  /** Every visible item in the left menu */
  readonly menuItems: Locator;
  /** The cards on the dashboard: Time at Work, My Actions, Quick Launch... */
  readonly widgets: Locator;
  readonly userMenu: Locator;
  readonly logoutItem: Locator;

  constructor(page: Page) {
    super(page);
    this.sidebar = page.locator('.oxd-sidepanel');
    this.sidebarSearch = this.sidebar.getByPlaceholder('Search');
    this.menuItems = this.sidebar.locator('.oxd-main-menu-item');
    // Only the inner card (the outer grid cell shares the same class)
    this.widgets = page.locator('.oxd-sheet.orangehrm-dashboard-widget');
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

  /** One dashboard card found by its title, e.g. widget('Quick Launch') */
  widget(title: string): Locator {
    return this.widgets.filter({ hasText: title });
  }

  /** Types in the sidebar search box and waits until the menu is filtered. */
  async searchSidebar(text: string): Promise<void> {
    await this.sidebarSearch.fill(text);
    // The filter is applied after a short delay: wait for the matching item
    await expect(this.menuLink(text)).toBeVisible();
  }

  async clearSidebarSearch(): Promise<void> {
    await this.sidebarSearch.clear();
  }

  /** Clicks a left-menu item, e.g. openMenu('Admin') */
  async openMenu(name: string): Promise<void> {
    const link = this.menuLink(name);
    await expect(link).toBeVisible();
    // noWaitAfter: the demo site is slow, so the test's assertions do the waiting
    await link.click({ noWaitAfter: true });
  }

  async logout(): Promise<void> {
    await this.userMenu.click();
    await this.logoutItem.click({ noWaitAfter: true });
  }
}
