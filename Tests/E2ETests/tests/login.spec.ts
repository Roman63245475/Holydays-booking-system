import { test, expect } from '@playwright/test';

test.describe('Login and role routing', () => {

    test('valid employee credentials reach the employee page', async ({page}) => {
        await page.goto('/');

        await page.getByPlaceholder('Enter email').fill('test@testy.com');
        await page.getByPlaceholder('Enter Password').fill('12345678');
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
    await page.getByPlaceholder('Enter Password').fill('wrongpassword');
    await page.getByRole('button', {name: 'Log in'}).click();

    await expect(
        page.getByText('Make sure that email and password are correct\n' +
            '\n')
    ).toBeVisible();
});



