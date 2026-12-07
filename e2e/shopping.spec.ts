import { expect, test } from '@playwright/test';
import { ADMIN, fixture, uniquePhone } from './fixture';

test.describe('customer journey', () => {
  test('browse → product → bag → COD checkout → track → admin fulfils @mobile', async ({ page, browser }) => {
    const { productName, slug, categorySlug } = fixture();
    const phone = uniquePhone();

    // Category listing shows the seeded product
    await page.goto(`/category/${categorySlug}`);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await page.getByRole('link', { name: new RegExp(productName) }).first().click();

    // Product page: size required before adding
    await expect(page).toHaveURL(new RegExp(`/product/${slug}`));
    await expect(page.getByRole('heading', { name: productName })).toBeVisible();
    await expect(page.getByText('৳990').first()).toBeVisible();
    await page.getByRole('button', { name: 'Add to bag' }).click();
    await expect(page.getByText(/Please select size/i)).toBeVisible();
    await page.getByRole('button', { name: 'M', exact: true }).click();
    await page.getByRole('button', { name: 'Add to bag' }).click();

    // Drawer shows server-priced line, go to checkout
    const drawer = page.getByRole('dialog');
    await expect(drawer.getByText(productName)).toBeVisible();
    await drawer.getByRole('link', { name: 'Checkout' }).click();

    // Checkout as guest
    await expect(page.getByRole('heading', { name: 'Checkout' })).toBeVisible();
    await page.getByLabel('Full name').fill('E2E Buyer');
    await page.getByLabel('Mobile number').fill(phone);
    await page.getByLabel('Address', { exact: true }).fill('House 12, Road 4');
    await page.getByLabel('District').selectOption('Dhaka');
    await page.getByLabel('Area / Thana').fill('Dhanmondi');
    // Delivery charge for Dhaka is applied server-side: 990 + 60
    await expect(page.getByRole('button', { name: /Place order · ৳1,050/ })).toBeVisible();
    await page.getByRole('button', { name: /Place order/ }).click();

    await expect(page.getByRole('heading', { name: /Your order is placed/ })).toBeVisible();
    const orderNumber = (await page.getByText(/ORD-\d{4}-\d+/).first().textContent())!.match(/ORD-\d{4}-\d+/)![0];

    // Public tracking
    await page.getByRole('link', { name: 'Track order', exact: true }).click();
    await expect(page.getByRole('heading', { name: `Order ${orderNumber}` })).toBeVisible();
    await expect(page.getByText('Pending').first()).toBeVisible();

    // Admin confirms the order (separate browser context = separate session)
    const adminCtx = await browser.newContext({ viewport: { width: 1400, height: 900 } });
    const admin = await adminCtx.newPage();
    await admin.goto('/admin/login');
    await admin.getByLabel('Email').fill(ADMIN.email);
    await admin.getByLabel('Password').fill(ADMIN.password);
    await admin.getByRole('button', { name: 'Sign in' }).click();
    await expect(admin.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
    await admin.goto('/admin/orders');
    await admin.getByPlaceholder('Order no., phone or name').fill(orderNumber);
    await admin.getByText(orderNumber).click();
    await expect(admin.getByRole('heading', { name: `Order ${orderNumber}` })).toBeVisible();
    await admin.getByRole('button', { name: 'Mark as confirmed' }).click();
    await admin.getByRole('button', { name: 'Confirm' }).click();
    await expect(admin.getByRole('button', { name: 'Mark as processing' })).toBeVisible();
    await adminCtx.close();

    // Customer sees the new status
    await page.reload();
    await expect(page.getByText('Confirmed').first()).toBeVisible();
  });

  test('register, then the account area shows the profile', async ({ page }) => {
    const email = `e2e${Date.now()}@test.dev`;
    await page.goto('/register');
    await page.getByLabel('Full name').fill('E2E Member');
    await page.getByLabel('Email').fill(email);
    await page.getByLabel('Mobile number').fill(uniquePhone());
    await page.getByLabel('Password', { exact: true }).fill('Secret123');
    await page.getByLabel('Confirm password').fill('Secret123');
    await page.getByRole('button', { name: 'Create account' }).click();
    await expect(page.getByRole('heading', { name: 'Hello, E2E' })).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'Email', exact: true })).toHaveValue(email);
    // Session survives a full reload (refresh-cookie rotation)
    await page.reload();
    await expect(page.getByRole('heading', { name: 'Hello, E2E' })).toBeVisible();
  });
});

test.describe('access control', () => {
  test('admin pages redirect anonymous users to the admin login', async ({ page }) => {
    await page.goto('/admin/finance');
    await expect(page).toHaveURL(/\/admin\/login\?next=%2Fadmin%2Ffinance/);
  });

  test('wrong password shows a generic error', async ({ page }) => {
    await page.goto('/admin/login');
    await page.getByLabel('Email').fill(ADMIN.email);
    await page.getByLabel('Password').fill('wrong-password');
    await page.getByRole('button', { name: 'Sign in' }).click();
    await expect(page.getByText('Invalid email or password')).toBeVisible();
  });
});
