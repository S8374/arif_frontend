import { expect, test } from '@playwright/test';
import { ADMIN } from './fixture';

test.describe('admin finance', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/admin/login');
    await page.getByLabel('Email').fill(ADMIN.email);
    await page.getByLabel('Password').fill(ADMIN.password);
    await page.getByRole('button', { name: 'Sign in' }).click();
    await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
  });

  test('recording an investment raises capital and cash, not revenue', async ({ page }) => {
    const stat = (label: string) => page.getByRole('group', { name: label, exact: true }).locator('[data-slot=stat-value]');
    const amount = async (label: string) => Number((await stat(label).textContent())!.replace(/[^\d.-]/g, ''));

    await page.goto('/admin/finance');
    await expect(stat('Total invested (all time)')).toContainText('৳');
    const capitalBefore = await amount('Total invested (all time)');
    const cashBefore = await amount('Cash available');
    const revenueBefore = await stat('Net revenue').textContent();

    await page.goto('/admin/investments');
    const investor = `E2E Owner ${Date.now()}`;
    await page.getByRole('button', { name: 'Add investor' }).click();
    await page.getByRole('dialog').getByLabel('Name').fill(investor);
    await page.getByRole('dialog').getByRole('button', { name: 'Save' }).click();
    await expect(page.getByRole('dialog')).toBeHidden();
    await page.getByRole('button', { name: 'Record investment' }).click();
    const dialog = page.getByRole('dialog');
    await dialog.getByLabel('Investor').selectOption({ label: investor });
    await dialog.getByLabel('Amount (৳)').fill('12345');
    await dialog.getByLabel(/Received in/).selectOption({ label: 'Main Bank Account' });
    await dialog.getByRole('button', { name: 'Save' }).click();
    await expect(dialog).toBeHidden();

    await page.goto('/admin/finance');
    await expect.poll(() => amount('Total invested (all time)')).toBe(capitalBefore + 12345);
    expect(await amount('Cash available')).toBe(cashBefore + 12345);
    expect(await stat('Net revenue').textContent()).toBe(revenueBefore);
  });

  test('trial balance and balance sheet report as balanced', async ({ page }) => {
    await page.goto('/admin/accounting');
    await page.getByRole('button', { name: 'Balance sheet' }).click();
    await expect(page.getByText('Assets = Liabilities + Equity')).toBeVisible();
    await page.getByRole('button', { name: 'Trial balance' }).click();
    await expect(page.getByText('Total debits equal total credits')).toBeVisible();
  });
});
