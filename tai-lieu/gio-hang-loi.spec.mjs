// Bản có 2 lỗi cố ý cho bài thực hành buổi 5: chạy, đọc báo lỗi, rồi sửa cho pass.
// Giỏ hàng — các TC Tool=PW của nhóm Giỏ hàng trong artifacts/practicesoftwaretesting.com/test-plan.md.
import { test, expect } from './fixtures.mjs';

test.describe('practicesoftwaretesting.com — Giỏ hàng', () => {
  // TC-014 — Thêm vào giỏ đúng số lượng (REQ-013)
  test('TC-014 [P0] Thêm vào giỏ đúng số lượng', async ({ page }) => {
    // Mở sản phẩm theo tên, không theo mã: trang demo nạp lại dữ liệu nên mã sản phẩm đổi.
    await page.goto('/');
    await page.getByText('Combination Pliers').first().click();
    await expect(page.getByRole('heading', { name: 'Combination Pliers' })).toBeVisible();

    const soLuong = page.locator('[data-test="quantity"]');
    await page.getByRole('button', { name: 'Increase quantity' }).click();
    await page.getByRole('button', { name: 'Increase quantity' }).click();
    await expect(soLuong).toHaveValue('3');
    await page.getByRole('button', { name: 'Decrease quantity' }).click();
    await expect(soLuong).toHaveValue('2');

    await page.getByRole('button', { name: 'Add to basket' }).click();

    // Kỳ vọng: biểu tượng giỏ trên menu hiện số 2.
    await expect(page.locator('[data-test="cart-quantity"]')).toHaveText('3');
  });
});
