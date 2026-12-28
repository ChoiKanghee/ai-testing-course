# Ví dụ bug report thật — buổi 9

Ghi lại lần làm bug report trên Toolshop (`practicesoftwaretesting.com`), ngày 28/12/2026, toolkit 0.10.1. Đầu vào là lần chạy đã duyệt G3 ở buổi 8 (`2026-12-28T02-12-28Z`, 32/33 pass).

## Điểm xuất phát

- G1, G2, G3 đã duyệt. G4 chưa có.
- Không TC fail nào là bug thật: TC-031 là kỳ vọng chưa rõ (chờ PO); ba lỗi script đã self-heal.
- "Dấu hiệu lạ" ở các TC đã pass:
  - TC-023 (P0): HTTP 500 ở `GET https://api.practicesoftwaretesting.com/users/refresh`
  - TC-001 (P1): `TypeError: Cannot read properties of undefined (reading 'name')`
  - 24–25 TC: lỗi 401 và `ERROR {message: Unauthorized}` trong console (REQ-028, chờ PO)

## Bước 1 — AI tái hiện từng dấu hiệu trên trang thật

**HTTP 500.** Gọi địa chỉ làm mới phiên khi chưa đăng nhập:

```
/users/me       → 401   (đúng: chưa xác thực)
/users/refresh  → 500   (trang "Server Error")
```

Ảnh: `img/b09-refresh-500.jpg`.

**TypeError.** Báo cáo chỉ ghi "TC-001 có TypeError", không ghi trang nào. TC-001 mở 12 trang, nên AI mở lại từng trang và ghi lỗi theo trang:

```
/category/special-tools :: ERROR TypeError: Cannot read properties of undefined (reading 'name')
```

Chỉ đúng một trang. Trên trang đó: "Category: Special Tools", "There are no products found.", mục By category trống. Danh sách danh mục của API (`/categories/tree`) chỉ có Hand Tools, Power Tools, Other; menu thì vẫn có "Special Tools". Ảnh: `img/b09-special-tools.jpg`.

## Bước 2 — AI hỏi tester dấu hiệu nào thành bug

Theo toolkit, một dấu hiệu lạ (TC vẫn pass) chỉ thành bug khi tester đồng ý. AI hỏi, kèm đề xuất:

| Dấu hiệu | AI đề xuất |
|---|---|
| HTTP 500 /users/refresh | Đưa vào: Major, Highest |
| TypeError ở Special Tools | Đưa vào: Minor, High |
| Lỗi 401 lặp ở mọi trang | **Không** đưa vào, chỉ ghi là rủi ro còn mở (REQ-028 chờ PO) |

Tester chọn **cả ba**. AI làm theo, ghi lý do vào bug, và đề xuất hạ ưu tiên BUG-003 xuống Medium.

## Bước 3 — Viết bug-report.md

- Tạo từ mẫu của toolkit, giữ đúng tên các field (`**Mức độ:**`, `**Các bước tái hiện:**`…) vì bước xuất CSV đọc chúng.
- Một nguyên nhân một bug: lỗi 401 ở 25 TC là **một** bug (BUG-003).
- "Lần đầu phát hiện" là lần chạy đầu tiên đã thấy dấu hiệu đó: `2026-12-25T10-10-37Z`.
- Bằng chứng chép vào `bugs/BUG-NNN/` (Playwright xóa `test-results/` sau mỗi lần chạy). Chỉ ghi ảnh và file văn bản, không ghi trace.
- Kiểm định dạng bằng chính bộ đọc của toolkit: 3 bug, 0 lỗi.

| BUG | Tiêu đề | Mức độ | Ưu tiên | TC |
|---|---|---|---|---|
| BUG-001 | Gọi làm mới phiên khi chưa đăng nhập thì server trả lỗi 500 | Major | Highest | TC-023 |
| BUG-002 | Trang danh mục Special Tools trống và báo lỗi JavaScript | Minor | High | TC-001 |
| BUG-003 | Mọi trang báo lỗi 401 trong console khi chưa đăng nhập | Minor | Medium | 25 TC |

**Khuyến nghị:** Phát hành có điều kiện. Mọi TC P0, P1 pass; BUG-001 là lỗi server ở API xác thực, cần dev xem trước. Điều kiện: dev xác nhận BUG-001 không ảnh hưởng đăng nhập (hoặc sửa); PO trả lời REQ-028 và câu hỏi của TC-031.

**Rủi ro còn mở:** 8 REQ chờ trả lời; 16 REQ chấp nhận tạm; TC-031 (nút hiện mật khẩu không có tên); hiệu năng chưa có ngưỡng (CLS người dùng thật 0,45); dữ liệu giả đã tạo trên trang demo dùng chung.

## Bước 4 — Tester duyệt G4

AI mở lệnh duyệt trong panel Terminal; tester đọc "Việc của bạn trước khi duyệt" rồi tự gõ `G4`:

```
Duyệt G4 — bug-report.md — practicesoftwaretesting.com
…
Trạng thái hiện tại: chờ duyệt
Đã review bug-report.md? Gõ G4 để duyệt với tên "Nguyễn Văn A" (Enter để huỷ): G4
✅ G4 đã duyệt — Nguyễn Văn A — 2026-12-28 09:45 (bug-report.md).
```

## Bước 5 — Xuất bugs.csv cho Jira

```
Đã xuất 3 bug → artifacts/practicesoftwaretesting.com/bugs.csv
CSV không mang được file đính kèm: sau khi import, đính kèm ảnh trong bugs/BUG-NNN/ vào từng ticket, rồi điền Jira key vào bug-report.md.
Không đính kèm trace.zip: trace ghi lại mật khẩu gõ vào form và token phiên của tài khoản test.
Lịch sử: đã lưu bộ file đã duyệt của đợt test này vào lich-su/2026-12-28_0945
```

- Mỗi bug một dòng: Summary, Issue Type (Bug), Priority, Description (gồm mọi field), Environment, Labels (web-test, site, mức độ, mã TC). Ảnh: `img/b09-bugs-csv.jpg`.
- `lich-su/2026-12-28_0945/` giữ bản đã duyệt của requirements.md, test-plan.md, quality-gate.md, bug-report.md và bugs.csv. Vòng test sau ghi đè các file ở ngoài, nhưng thư mục này còn nguyên.

## Bài học

- Báo cáo có thể nói "có lỗi" mà không nói lỗi ở đâu; tái hiện trên trang thật mới ra được bước cho dev.
- Tester có quyền chọn khác đề xuất của AI. Việc của AI là ghi lý do rõ ràng, không cãi lại.
- Sửa bug report trước khi duyệt; sửa sau thì mất duyệt (riêng điền mã Jira thì không).
