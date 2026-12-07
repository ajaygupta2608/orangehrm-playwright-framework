import { test, expect } from '../../fixtures/base.fixture';
import { buildEditedValues, buildNewUser } from '../../test-data/users';

// The saved session is loaded, so we start logged in.
// These tests create users through the UI, which is slow on the demo site.
test.describe('Admin > User Management > Users', () => {
  test.setTimeout(150_000);

  // ------------------------------------------------------------ page and navigation
  test(
    'users page shows search panel, Add button and records',
    { tag: ['@smoke', '@regression'] },
    async ({ page, adminUsersPage }) => {
      await adminUsersPage.goto();

      await expect(page).toHaveURL(/\/admin\/viewSystemUsers/);
      await expect(adminUsersPage.pageHeader).toContainText('Admin');
      await expect(adminUsersPage.searchButton).toBeVisible();
      await expect(adminUsersPage.resetButton).toBeVisible();
      await expect(adminUsersPage.addButton).toBeVisible();
      await expect(adminUsersPage.recordCount).toBeVisible();
    },
  );

  test(
    'search "Admin" in the sidebar and open the Users page',
    { tag: ['@smoke', '@regression'] },
    async ({ page, dashboardPage, adminUsersPage }) => {
      await dashboardPage.goto();
      await dashboardPage.searchSidebar('Admin');
      await dashboardPage.openMenu('Admin');

      await expect(page).toHaveURL(/\/admin\/viewSystemUsers/);
      await expect(adminUsersPage.addButton).toBeVisible();
      await expect(adminUsersPage.recordCount).toBeVisible();
    },
  );

  // ------------------------------------------------------------ search
  test(
    'search by username finds the user',
    { tag: '@regression' },
    async ({ adminUsersPage, createdUser }) => {
      await adminUsersPage.searchByUsername(createdUser.username);

      await expect(adminUsersPage.tableRows).toHaveCount(1);
      await expect(adminUsersPage.rowFor(createdUser.username)).toContainText(createdUser.role);
      await expect(adminUsersPage.rowFor(createdUser.username)).toContainText(createdUser.status);
    },
  );

  test(
    'search with an unknown username shows no records',
    { tag: '@regression' },
    async ({ adminUsersPage }) => {
      await adminUsersPage.goto();
      await adminUsersPage.searchByUsername('zz_no_such_user_999');

      await expect(adminUsersPage.noRecordsMessage).toBeVisible();
      await expect(adminUsersPage.tableRows).toHaveCount(0);
    },
  );

  test(
    'search by user role filters the result',
    { tag: '@regression' },
    async ({ adminUsersPage, createdUser }) => {
      await adminUsersPage.searchByUsername(createdUser.username);

      // Wrong role: our ESS user must disappear
      await adminUsersPage.searchByRole('Admin');
      await expect(adminUsersPage.rowFor(createdUser.username)).toHaveCount(0);

      // Right role: it comes back
      await adminUsersPage.searchByRole('ESS');
      await expect(adminUsersPage.rowFor(createdUser.username)).toHaveCount(1);
    },
  );

  test(
    'search by status filters the result',
    { tag: '@regression' },
    async ({ adminUsersPage, createdUser }) => {
      await adminUsersPage.searchByUsername(createdUser.username);

      await adminUsersPage.searchByStatus('Disabled');
      await expect(adminUsersPage.rowFor(createdUser.username)).toHaveCount(0);

      await adminUsersPage.searchByStatus('Enabled');
      await expect(adminUsersPage.rowFor(createdUser.username)).toHaveCount(1);
    },
  );

  // ------------------------------------------------------------ reset
  test(
    'reset clears the search filters',
    { tag: '@regression' },
    async ({ adminUsersPage, createdUser }) => {
      await adminUsersPage.searchByUsername(createdUser.username);
      await adminUsersPage.searchByRole('ESS');
      await expect(adminUsersPage.tableRows).toHaveCount(1);

      await adminUsersPage.reset();

      await expect(adminUsersPage.usernameSearchInput).toHaveValue('');
      await expect(adminUsersPage.roleSearchValue).toHaveText('-- Select --');
      await expect(adminUsersPage.statusSearchValue).toHaveText('-- Select --');
      await expect(adminUsersPage.recordCount).toBeVisible();
    },
  );

  // ------------------------------------------------------------ add
  test(
    'add a new user',
    { tag: ['@smoke', '@regression'] },
    async ({ page, adminUsersPage, trackedUsers }) => {
      const user = buildNewUser();
      trackedUsers.push(user.username); // cleaned up automatically

      await adminUsersPage.goto();
      await adminUsersPage.addUser(user);

      await expect(adminUsersPage.toastWithText('Successfully Saved')).toBeVisible();
      await expect(page).toHaveURL(/\/admin\/viewSystemUsers/);

      await adminUsersPage.searchByUsername(user.username);
      await expect(adminUsersPage.tableRows).toHaveCount(1);
      await expect(adminUsersPage.rowFor(user.username)).toContainText(user.role);
      await expect(adminUsersPage.rowFor(user.username)).toContainText(user.status);
    },
  );

  test(
    'add user form requires all mandatory fields',
    { tag: '@regression' },
    async ({ page, adminUsersPage }) => {
      await adminUsersPage.goto();
      await adminUsersPage.clickAdd();

      await adminUsersPage.saveButton.click();

      await expect(adminUsersPage.formErrors.filter({ hasText: 'Required' }).first()).toBeVisible();
      await expect(page).toHaveURL(/\/admin\/saveSystemUser/);
    },
  );

  test(
    'add user form rejects mismatching passwords',
    { tag: '@regression' },
    async ({ adminUsersPage }) => {
      await adminUsersPage.goto();
      await adminUsersPage.clickAdd();

      await adminUsersPage.fillPasswords('Qa@Password123', 'Different@Pass456');

      await expect(
        adminUsersPage.formErrors.filter({ hasText: 'Passwords do not match' }),
      ).toBeVisible();
    },
  );

  test(
    'add user rejects a duplicate username',
    { tag: '@regression' },
    async ({ page, adminUsersPage, createdUser }) => {
      await adminUsersPage.goto();
      await adminUsersPage.addUser(buildNewUser({ username: createdUser.username }));

      await expect(adminUsersPage.formErrors.filter({ hasText: 'Already exists' })).toBeVisible();
      await expect(page).toHaveURL(/\/admin\/saveSystemUser/);
    },
  );

  test(
    'cancel on the add form returns to the list',
    { tag: '@regression' },
    async ({ page, adminUsersPage }) => {
      await adminUsersPage.goto();
      await adminUsersPage.clickAdd();

      await adminUsersPage.cancelButton.click();

      await expect(page).toHaveURL(/\/admin\/viewSystemUsers/);
      await expect(adminUsersPage.addButton).toBeVisible();
    },
  );

  // ------------------------------------------------------------ edit
  test(
    'edit a user: change username, role and status',
    { tag: '@regression' },
    async ({ page, adminUsersPage, createdUser, trackedUsers }) => {
      const changes = buildEditedValues();
      trackedUsers.push(changes.username); // cleanup must know the new name too

      await adminUsersPage.searchByUsername(createdUser.username);
      await adminUsersPage.editUser(createdUser.username, changes);

      await expect(adminUsersPage.toastWithText('Successfully Updated')).toBeVisible();
      await expect(page).toHaveURL(/\/admin\/viewSystemUsers/);

      // The new values are visible
      await adminUsersPage.searchByUsername(changes.username);
      await expect(adminUsersPage.tableRows).toHaveCount(1);
      await expect(adminUsersPage.rowFor(changes.username)).toContainText(changes.role);
      await expect(adminUsersPage.rowFor(changes.username)).toContainText(changes.status);

      // The old username is gone
      await adminUsersPage.searchByUsername(createdUser.username);
      await expect(adminUsersPage.noRecordsMessage).toBeVisible();
    },
  );

  // ------------------------------------------------------------ delete
  test('delete a user', { tag: '@regression' }, async ({ adminUsersPage, createdUser }) => {
    await adminUsersPage.searchByUsername(createdUser.username);
    await expect(adminUsersPage.tableRows).toHaveCount(1);

    await adminUsersPage.deleteUser(createdUser.username);

    await expect(adminUsersPage.toastWithText('Successfully Deleted')).toBeVisible();

    await adminUsersPage.searchByUsername(createdUser.username);
    await expect(adminUsersPage.noRecordsMessage).toBeVisible();
    await expect(adminUsersPage.tableRows).toHaveCount(0);
  });
});
