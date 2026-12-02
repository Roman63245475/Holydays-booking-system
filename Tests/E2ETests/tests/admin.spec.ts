import { test, expect } from '@playwright/test';

test.describe('Admin Log In and actions', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto('/');
        await page.getByPlaceholder('Enter email').fill('admin@e2e.test');
        await page.getByPlaceholder('Enter password').fill('e2e-admin-password');
        await page.getByRole('button', { name: 'Log in' }).click();

        await expect(page).toHaveURL(/.*admin_page/);
    });

    test('admin can reach the admin page', async ({ page }) => {
        await expect(
            page.getByRole('heading', { name: 'Admin Page' })
        ).toBeVisible();
    });

    test('loads the users table', async ({ page }) => {
        const usersTable = page.getByRole('table');

        await expect(usersTable).toBeVisible();
        await expect(usersTable.getByRole('columnheader')).toHaveText([
            'Name',
            'Email',
            'Role',
            'Start date',
            'Last working day',
            'Actions',
        ]);
        // Other tests may create users while this test is running, so assert the
        // seeded accounts rather than relying on a fixed row count or row order.
        const adminRow = usersTable.getByRole('row').filter({ hasText: 'admin@e2e.test' });
        const employeeRow = usersTable.getByRole('row').filter({ hasText: 'user@e2e.test' });

        await expect(adminRow).toBeVisible();
        await expect(adminRow).toContainText('System owner');
        await expect(employeeRow).toBeVisible();
    });

    test('admin can create an employee user', async ({ page }) => {
        const uniqueId = `TestUser-${Date.now()}`;
        const name = `E2E User ${uniqueId}`;
        const email = `e2e-${uniqueId}@example.com`;
        const usersTable = page.getByRole('table');

        await page.getByRole('button', { name: 'Create User' }).click();
        await expect(page.getByRole('heading', { name: 'Create New User' })).toBeVisible();
        await page.getByPlaceholder('Enter name').fill(name);
        await page.getByPlaceholder('Enter email').fill(email);
        await page.getByPlaceholder('Enter password').fill('TestPassword123!');
        await page.getByRole('button', { name: 'Submit' }).click();

        const createdUserRow = usersTable.getByRole('row').filter({ hasText: email });
        await expect(createdUserRow).toBeVisible();
        await expect(createdUserRow).toContainText(name);
        await expect(createdUserRow).toContainText('User');
    });
});
