// Đăng nhập — các TC Tool=PW của nhóm Đăng nhập trong artifacts/practicesoftwaretesting.com/test-plan.md.
import { test, expect } from './fixtures.mjs';

// Form đăng nhập phải bắt đầu khi chưa đăng nhập.
test.use({ storageState: { cookies: [], origins: [] } });

test.describe('practicesoftwaretesting.com — Đăng nhập', () => {
  // TC-018 — Sai thông tin không đăng nhập được (REQ-018)
  test('TC-018 [P0] Sai thông tin không đăng nhập được', async ({ page }) => {
    await page.goto('/auth/login');

    // Email giả và mật khẩu sai rõ ràng: không dùng tài khoản thật nào.
    await page.getByLabel('Email address').fill('khongtontai@example.com');
    await page.getByPlaceholder('Your password').fill('mat-khau-sai-123');
    await page.getByRole('button', { name: 'Login' }).click();

    // Kỳ vọng: có thông báo lỗi; vẫn ở /auth/login; menu vẫn hiện "Sign in".
    await expect(page.getByText(/invalid email or password/i)).toBeVisible();
    await expect(page).toHaveURL(/\/auth\/login/);
    await expect(page.getByRole('link', { name: 'Sign in' })).toBeVisible();
  });
});
