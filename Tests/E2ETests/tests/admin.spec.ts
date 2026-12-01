import { test, expect } from '@playwright/test';

test.describe('Admin Log In and routing', async ({ page }) => {
    await page.goto('/');
    await page.getByPlaceholder('Enter email').fill('admin@be.dk');
    await page.getByPlaceholder('Enter Password').fill('admin');
    await page.getByRole('button', {name: 'Log in'}).click();

    await expect(page).toHaveURL(/.*admin_page/);
    await expect(
        page.getByRole('heading', {name: 'Admin Page'})
    ).toBeVisible();
})