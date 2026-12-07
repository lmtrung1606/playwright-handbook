import { test, expect } from '../fixtures/base.fixture.js';

test.describe('Chặng 1 - Demo mẫu: BrowserContext Isolation & Auto-waiting', () => {
  test('Mỗi BrowserContext cô lập hoàn toàn phiên đăng nhập (Admin vs Member) @smoke', async ({ browser }) => {
    // Tạo 2 BrowserContext độc lập trên cùng 1 Browser instance (nhanh, nhẹ, không chung cookie/localStorage)
    const adminContext = await browser.newContext();
    const memberContext = await browser.newContext();

    const adminPage = await adminContext.newPage();
    const memberPage = await memberContext.newPage();

    await test.step('Admin đăng nhập trên context A', async () => {
      await adminPage.goto('/');
      await adminPage.getByLabel('Email').fill('admin@autobase.local');
      await adminPage.getByLabel('Password').fill('Admin@123');
      await adminPage.getByRole('button', { name: 'Sign in' }).click();
      await expect(adminPage.getByTestId('session-badge')).toHaveText(
        'Signed in as admin@autobase.local (admin)',
      );
    });

    await test.step('Member mở trang trên context B vẫn ở trạng thái Guest hoàn toàn độc lập', async () => {
      await memberPage.goto('/');
      await expect(memberPage.getByTestId('session-badge')).toHaveText('Guest session');
    });

    await adminContext.close();
    await memberContext.close();
  });

  test('Auto-waiting tự động chờ nút hết disabled sau 600ms mà KHÔNG cần waitForTimeout @smoke', async ({
    sandboxPage,
    page,
  }) => {
    await page.getByRole('button', { name: 'Prepare Submit (600ms delay)' }).click();

    // Nút Confirm Order đang bị disabled trong 600ms đầu, nhưng click() tự động chờ bước Actionability: Enabled!
    await page.getByRole('button', { name: 'Confirm Order' }).click();

    await expect(sandboxPage.statusBanner).toHaveText('Order confirmed!');
  });
});
