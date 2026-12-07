import { expect, test } from '@playwright/test';
import { ADMIN, fixture } from './fixture';

test.describe('admin catalogue & manual sales', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/admin/login');
    await page.getByLabel('Email').fill(ADMIN.email);
    await page.getByLabel('Password').fill(ADMIN.password);
    await page.getByRole('button', { name: 'Sign in' }).click();
    await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
  });

  test('custom sizes like 38, 39 can be added in the product editor', async ({ page }) => {
    await page.goto('/admin/products/new');
    const n = String(30 + (Date.now() % 60));
    const m = String(Number(n) + 100);
    await page.getByLabel('New sizes').fill(`${n}, ${m}`);
    await page.getByLabel('New sizes').locator('xpath=..').getByRole('button', { name: 'Add' }).click();
    await expect(page.getByRole('button', { name: n, exact: true })).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByRole('button', { name: m, exact: true })).toHaveAttribute('aria-pressed', 'true');
  });

  test('recording a manual sale with a custom price and past date creates a delivered, paid order', async ({ page }) => {
    const { productName } = fixture();
    await page.goto('/admin/orders');
    await page.getByRole('button', { name: 'Manual sale' }).click();
    const dialog = page.getByRole('dialog');
    const d = new Date(Date.now() - 3 * 86_400_000);
    const day = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    await dialog.getByLabel('Sale date').fill(day);
    await dialog.getByLabel('Add product').fill(productName);
    await dialog.getByRole('button', { name: new RegExp(productName) }).click();
    await dialog.getByLabel('Qty sold').fill('2');
    await dialog.getByLabel('Unit price (৳)').fill('850');
    const buyer = `Shop Buyer ${Date.now()}`;
    await dialog.getByLabel('Customer name (optional)').fill(buyer);
    await expect(dialog.getByText('৳1,700').last()).toBeVisible();
    await dialog.getByRole('button', { name: 'Record sale' }).click();
    await expect(page.getByText(/Sale recorded as order/)).toBeVisible();
    await expect(dialog).toBeHidden();

    await page.getByPlaceholder('Order no., phone or name').fill(buyer);
    const row = page.getByRole('row', { name: new RegExp(buyer) });
    await expect(row).toContainText('1,700');
    await expect(row).toContainText(/Paid/i);
  });
});
