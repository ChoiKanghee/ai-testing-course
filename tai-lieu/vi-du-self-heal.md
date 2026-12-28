# Ví dụ self-heal thật — buổi 8

Ghi lại lần chạy self-heal trên Toolshop (`practicesoftwaretesting.com`), ngày 28/12/2026, toolkit 0.10.1. Dùng làm ví dụ trên lớp.

## Điểm xuất phát (cuối buổi 7)

- Quality gate: **CONCERNS**, 29/33 pass, P1 80% (dưới ngưỡng 95%).
- 4 TC fail chưa phân loại → G3 chưa duyệt được.

| TC | Lỗi Playwright báo |
|---|---|
| TC-005 [P1] Tìm theo từ khoá | `Expected substring: "pliers"` · `Received string: "bolt cutters"` |
| TC-021 [P1] Form liên hệ | `Expected value: "Customer service"` · `Received array: []` |
| TC-033 [P2] Phân trang | So sánh trang 1 với `[]` (rỗng) nhưng thấy 9 sản phẩm |
| TC-031 [P2] Đăng nhập bằng bàn phím | `toBeFocused` nút Login: `Received: inactive` |

## Bước 1 — Đọc bằng chứng của lần fail

Mỗi TC fail có `test-failed-1.png`, `trace.zip` và `error-context.md` (ảnh chụp cây trang lúc fail) trong `test-results/`.

- TC-021: ảnh chụp cây trang lúc fail chỉ có thanh banner trên cùng, **chưa có form**. Test đã đọc trước khi form hiện.
- TC-005: "Bolt Cutters" là sản phẩm của trang chủ. Danh sách **chưa đổi** sang kết quả tìm kiếm.
- TC-033: "trang 1" được ghi lại là danh sách rỗng, tức sản phẩm **chưa tải**.

## Bước 2 — Kiểm trên trang thật (Chrome MCP)

- `/contact`: danh sách Subject có đủ `Customer service, Webmaster, Return, Payments, Warranty, Status of my order`. Như vậy trang không sai, chỉ là test đọc quá sớm.
- `/auth/login`: đặt con trỏ vào Email, bấm Tab hai lần. Con trỏ dừng ở một `BUTTON` **không có tên**. Đó là nút con mắt hiện mật khẩu: bấm vào thì ô mật khẩu đổi từ `password` sang `text`. Ảnh: `img/b08-tab-mat-khau.jpg`.

Thứ tự Tab thật: Sign in with Google → Email → Password → **nút con mắt** → Login → Register → Forgot password.

## Bước 3 — Phân loại (AI đề xuất, tester quyết định)

| Nhóm | TC | Vì sao |
|---|---|---|
| 1. Bug thật | — | Không TC nào trái với REQ đã xác nhận |
| 2. Kỳ vọng chưa rõ | TC-031 | Trang có thêm nút con mắt; TC không gắn REQ nào → hỏi PO, giữ đỏ |
| 3. Lỗi script | TC-005, TC-021, TC-033 | Cùng một kiểu lỗi: **đọc trang trước khi trang hiện xong** |

Tester trả lời "Sửa và chạy lại" → AI mới được sửa test.

## Bước 4 — Sửa test (trước → sau)

**TC-005**: đọc danh sách một lần → chờ tới khi danh sách là kết quả tìm kiếm.

```js
// Trước
await expect(names(page).first()).toBeVisible();
for (const name of await names(page).allInnerTexts()) expect(name.toLowerCase()).toContain('pliers');

// Sau
await expect.poll(async () => {
  const list = await names(page).allInnerTexts();
  return list.length > 0 && list.every((name) => name.toLowerCase().includes('pliers'));
}).toBe(true);
```

**TC-021**: đọc lựa chọn một lần → chờ tới khi các lựa chọn hiện ra.

```js
// Trước
const options = await page.locator('[data-test="subject"] option').allInnerTexts();
for (const subject of ['Customer service', 'Webmaster', 'Return', 'Payments', 'Warranty']) expect(options).toContain(subject);

// Sau
await expect.poll(() => page.locator('[data-test="subject"] option').allInnerTexts())
  .toEqual(expect.arrayContaining(['Customer service', 'Webmaster', 'Return', 'Payments', 'Warranty']));
```

**TC-033**: thêm một dòng chờ sản phẩm đầu tiên trước khi ghi lại trang 1.

```js
await page.goto('/');
await names(page).first().waitFor(); // thêm dòng này
const page1 = await names(page).allInnerTexts();
```

Chú ý: **không sửa** kết quả mong đợi, chỉ sửa cách chờ. Nếu phải đổi điều cần kiểm thì đó không còn là self-heal mà là đổi test case, và test plan phải được duyệt lại ở G2.

## Bước 5 — Chạy lại

- 3 TC đã sửa, mỗi TC chạy 3 lần (`--repeat-each=3`): **9/9 pass**.
- Cả suite: 29/30 Playwright pass, chỉ còn TC-031 fail.
- 3 case MCP chạy lại: TC-015, TC-025, TC-030 đều pass (LCP lần này 1182 ms; các lần trước 992 ms và 1943 ms).

## Kết quả

| | Trước | Sau |
|---|---|---|
| Pass | 29/33 | **32/33** |
| P1 | 80% ❌ | **100%** ✅ |
| Quyết định | CONCERNS (P1 dưới ngưỡng) | CONCERNS (chỉ 1 TC P2, không chặn) |
| TC chưa phân loại | 4 | 0 (TC-031 ghi trong heal-proposal.md, nhóm 2) |

Báo cáo tự so sánh với lần chạy trước: **0 mới fail · 3 hết fail · 1 vẫn fail**.

## Một sự cố thật trong lúc làm (đáng kể cho lớp)

Lần chạy suite đầu tiên thêm `--reporter=line` để xem cho gọn. Tùy chọn này **thay luôn** reporter của config, nên không ghi `results.json`, và báo cáo vẫn đọc kết quả cũ (29/33). Đã chạy lại không có tùy chọn đó.

Bài học: khi số trên báo cáo không đổi sau khi đã sửa, hãy xem **mã lần chạy** (`runId`) và giờ của file kết quả trước khi tin con số.
