import { test, expect } from '@playwright/test';

test.describe('Login and role routing', () => {

    test('valid employee credentials reach the employee page', async ({page}) => {
        await page.goto('/');

        await page.getByPlaceholder('Enter email').fill('user@e2e.test');
        await page.getByPlaceholder('Enter password').fill('e2e-user-password');
        await page.getByRole('button', {name: 'Log in'}).click();

        await expect(page).toHaveURL(/.*user_page/);
        await expect(
            page.getByRole('heading', {name: 'Welcome'})
        ).toBeVisible();
    });
});

test('invalid credentials show an error', async ({ page }) => {
    await page.goto('/');

    await page.getByPlaceholder('Enter email').fill('test@wrongemail.com');
    await page.getByPlaceholder('Enter password').fill('wrongpassword');
    await page.getByRole('button', {name: 'Log in'}).click();

    await expect(
        page.getByText('Make sure that email and password are correct\n' +
            '\n')
    ).toBeVisible();
});



