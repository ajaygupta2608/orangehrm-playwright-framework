import { test, expect } from '../../fixtures/base.fixture';
import { buildEditedName, buildNewEmployee } from '../../test-data/employees';

// The saved session is loaded, so we start logged in.
// Creating employees through the UI is slow on the demo site, so give tests extra time.
test.describe('PIM > Employee List', () => {
  test.setTimeout(150_000);

  // ------------------------------------------------------------ page and navigation
  test(
    'employee list shows search panel, Add button and records',
    { tag: ['@smoke', '@regression'] },
    async ({ page, employeeListPage }) => {
      await employeeListPage.goto();

      await expect(page).toHaveURL(/\/pim\/viewEmployeeList/);
      await expect(employeeListPage.pageHeader).toContainText('PIM');
      await expect(employeeListPage.searchButton).toBeVisible();
      await expect(employeeListPage.resetButton).toBeVisible();
      await expect(employeeListPage.addButton).toBeVisible();
      await expect(employeeListPage.recordCount).toBeVisible();
    },
  );

  test(
    'search "PIM" in the sidebar and open the Employee List',
    { tag: ['@smoke', '@regression'] },
    async ({ page, dashboardPage, employeeListPage }) => {
      await dashboardPage.goto();
      await dashboardPage.searchSidebar('PIM');
      await expect(dashboardPage.menuItems).toHaveCount(1);

      await dashboardPage.openMenu('PIM');

      await expect(page).toHaveURL(/\/pim\/viewEmployeeList/);
      await expect(employeeListPage.addButton).toBeVisible();
      await expect(employeeListPage.recordCount).toBeVisible();
    },
  );

  test(
    'top navigation "Add Employee" tab opens the add form',
    { tag: '@regression' },
    async ({ page, employeeListPage, addEmployeePage }) => {
      await employeeListPage.goto();

      await employeeListPage.topTab('Add Employee').click({ noWaitAfter: true });

      await expect(page).toHaveURL(/\/pim\/addEmployee/);
      await expect(addEmployeePage.firstNameInput).toBeVisible();
    },
  );

  // ------------------------------------------------------------ search
  test(
    'search by employee id finds the employee',
    { tag: '@regression' },
    async ({ employeeListPage, createdEmployee }) => {
      await employeeListPage.searchById(createdEmployee.employeeId);

      await expect(employeeListPage.tableRows).toHaveCount(1);
      await expect(employeeListPage.rowFor(createdEmployee.employeeId)).toContainText(
        createdEmployee.firstName,
      );
      await expect(employeeListPage.rowFor(createdEmployee.employeeId)).toContainText(
        createdEmployee.lastName,
      );
    },
  );

  test(
    'search by employee name finds the employee',
    { tag: '@regression' },
    async ({ employeeListPage, createdEmployee }) => {
      await employeeListPage.searchByName(createdEmployee.firstName);

      await expect(employeeListPage.rowFor(createdEmployee.employeeId)).toHaveCount(1);
    },
  );

  test(
    'search with an unknown employee id shows no records',
    { tag: '@regression' },
    async ({ employeeListPage }) => {
      await employeeListPage.goto();
      await employeeListPage.searchById('ZZ_NONE_99');

      await expect(employeeListPage.noRecordsMessage).toBeVisible();
      await expect(employeeListPage.tableRows).toHaveCount(0);
    },
  );

  test(
    'employment status filter excludes an employee without that status',
    { tag: '@regression' },
    async ({ employeeListPage, createdEmployee }) => {
      await employeeListPage.searchById(createdEmployee.employeeId);
      await expect(employeeListPage.tableRows).toHaveCount(1);

      // Our new employee has no employment status, so this filter hides it
      await employeeListPage.searchByEmploymentStatus('Full-Time Permanent');

      await expect(employeeListPage.noRecordsMessage).toBeVisible();
      await expect(employeeListPage.rowFor(createdEmployee.employeeId)).toHaveCount(0);
    },
  );

  test(
    'include filter: current employees vs past employees',
    { tag: '@regression' },
    async ({ employeeListPage, createdEmployee }) => {
      await employeeListPage.searchById(createdEmployee.employeeId);

      await employeeListPage.searchByInclude('Past Employees Only');
      await expect(employeeListPage.rowFor(createdEmployee.employeeId)).toHaveCount(0);

      await employeeListPage.searchByInclude('Current and Past Employees');
      await expect(employeeListPage.rowFor(createdEmployee.employeeId)).toHaveCount(1);
    },
  );

  // ------------------------------------------------------------ reset
  test(
    'reset clears the search filters',
    { tag: '@regression' },
    async ({ employeeListPage, createdEmployee }) => {
      await employeeListPage.searchById(createdEmployee.employeeId);
      await employeeListPage.searchByEmploymentStatus('Full-Time Permanent');

      await employeeListPage.reset();

      await expect(employeeListPage.employeeIdSearchInput).toHaveValue('');
      await expect(employeeListPage.employeeNameSearchInput).toHaveValue('');
      await expect(employeeListPage.employmentStatusValue).toHaveText('-- Select --');
      await expect(employeeListPage.includeValue).toHaveText('Current Employees Only');
      await expect(employeeListPage.recordCount).toBeVisible();
    },
  );

  // ------------------------------------------------------------ add
  test(
    'add a new employee',
    { tag: ['@smoke', '@regression'] },
    async ({ page, addEmployeePage, employeeDetailsPage, employeeListPage, trackedEmployees }) => {
      const employee = buildNewEmployee();
      trackedEmployees.push(employee.employeeId); // cleaned up automatically

      await addEmployeePage.goto();
      await addEmployeePage.addEmployee(employee);

      await expect(addEmployeePage.toastWithText('Successfully Saved')).toBeVisible();
      await expect(page).toHaveURL(/\/pim\/viewPersonalDetails\/empNumber\/\d+/);
      await employeeDetailsPage.waitUntilLoaded();
      await expect(employeeDetailsPage.firstNameInput).toHaveValue(employee.firstName);
      await expect(employeeDetailsPage.lastNameInput).toHaveValue(employee.lastName);
      await expect(employeeDetailsPage.employeeIdInput).toHaveValue(employee.employeeId);

      // It also shows up in the Employee List
      await employeeListPage.goto();
      await employeeListPage.searchById(employee.employeeId);
      await expect(employeeListPage.tableRows).toHaveCount(1);
      await expect(employeeListPage.rowFor(employee.employeeId)).toContainText(employee.firstName);
    },
  );

  test(
    'add employee form requires first name and last name',
    { tag: '@regression' },
    async ({ page, addEmployeePage }) => {
      await addEmployeePage.goto();

      await addEmployeePage.saveButton.click();

      await expect(addEmployeePage.formErrors.filter({ hasText: 'Required' })).toHaveCount(2);
      await expect(page).toHaveURL(/\/pim\/addEmployee/);
    },
  );

  test(
    'add employee rejects a duplicate employee id',
    { tag: '@regression' },
    async ({ page, addEmployeePage, createdEmployee }) => {
      await addEmployeePage.goto();

      await addEmployeePage.addEmployee(
        buildNewEmployee({ employeeId: createdEmployee.employeeId }),
      );

      await expect(
        addEmployeePage.formErrors.filter({ hasText: 'Employee Id already exists' }),
      ).toBeVisible();
      await expect(page).toHaveURL(/\/pim\/addEmployee/);
    },
  );

  test(
    'cancel on the add form returns to the list',
    { tag: '@regression' },
    async ({ page, addEmployeePage, employeeListPage }) => {
      await addEmployeePage.goto();

      await addEmployeePage.cancelButton.click({ noWaitAfter: true });

      await expect(page).toHaveURL(/\/pim\/viewEmployeeList/);
      await expect(employeeListPage.addButton).toBeVisible();
    },
  );

  // ------------------------------------------------------------ edit
  test(
    'edit an employee: change first and last name',
    { tag: '@regression' },
    async ({ page, employeeListPage, employeeDetailsPage, createdEmployee }) => {
      const edited = buildEditedName();

      await employeeListPage.searchById(createdEmployee.employeeId);
      await employeeListPage.clickEdit(createdEmployee.employeeId);
      await expect(page).toHaveURL(/\/pim\/viewPersonalDetails\/empNumber\/\d+/);
      await employeeDetailsPage.waitUntilLoaded();

      await employeeDetailsPage.changeName(edited.firstName, edited.lastName);

      await expect(employeeDetailsPage.toastWithText('Successfully Updated')).toBeVisible();

      // The list shows the new name
      await employeeListPage.goto();
      await employeeListPage.searchById(createdEmployee.employeeId);
      await expect(employeeListPage.tableRows).toHaveCount(1);
      await expect(employeeListPage.rowFor(createdEmployee.employeeId)).toContainText(
        edited.firstName,
      );
      await expect(employeeListPage.rowFor(createdEmployee.employeeId)).toContainText(
        edited.lastName,
      );
    },
  );

  // ------------------------------------------------------------ delete
  test(
    'delete an employee with the bin icon',
    { tag: '@regression' },
    async ({ employeeListPage, createdEmployee }) => {
      await employeeListPage.searchById(createdEmployee.employeeId);
      await expect(employeeListPage.tableRows).toHaveCount(1);

      await employeeListPage.deleteEmployee(createdEmployee.employeeId);

      await expect(employeeListPage.toastWithText('Successfully Deleted')).toBeVisible();
      await employeeListPage.searchById(createdEmployee.employeeId);
      await expect(employeeListPage.noRecordsMessage).toBeVisible();
      await expect(employeeListPage.tableRows).toHaveCount(0);
    },
  );

  test(
    'delete an employee with the checkbox and "Delete Selected"',
    { tag: '@regression' },
    async ({ employeeListPage, createdEmployee }) => {
      await employeeListPage.searchById(createdEmployee.employeeId);
      await expect(employeeListPage.tableRows).toHaveCount(1);

      await employeeListPage.selectRow(createdEmployee.employeeId);
      await expect(employeeListPage.deleteSelectedButton).toBeVisible();
      await employeeListPage.deleteSelected();

      await expect(employeeListPage.toastWithText('Successfully Deleted')).toBeVisible();
      await employeeListPage.searchById(createdEmployee.employeeId);
      await expect(employeeListPage.noRecordsMessage).toBeVisible();
    },
  );
});
