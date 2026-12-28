# Đề bài cuối khóa — AI trong Testing

Làm ở nhà, cá nhân, sau buổi 10. Hạn nộp: giảng viên thông báo.

## Đề bài

Dùng Claude Code và plugin web-test-toolkit (bản 0.10.1), tự chạy trọn quy trình test cho một site bạn chưa làm trong lớp:

- **Site:** Restful Booker Platform — `https://automationintesting.online` (khách sạn "Shady Meadows B&B": xem phòng, kiểm tra phòng trống, đặt phòng, gửi liên hệ, trang Admin).
- **Đi đủ bốn bước, qua đủ bốn gate do chính bạn duyệt:** G1 requirements → G2 test plan → G3 quality gate → G4 bug report, rồi xuất `bugs.csv`.
- **Chỗ được chấm nhiều nhất là phần bạn đã kiểm và sửa so với bản AI viết.** Không chấm đầu ra có giống một đáp án nào hay không.

## Cách làm

Mở một thư mục **trống, mới** cho bài này (không dùng lại thư mục Toolshop), mở Claude Code trong thư mục đó.

| Bước | Gõ vào Claude Code | Bạn kiểm trước khi duyệt | Gate |
|---|---|---|---|
| 0 | `/web-test-toolkit:setup` | Báo đủ Playwright, Chromium, MCP | — |
| 1 | `Phân tích requirement trang https://automationintesting.online. Chưa có tài liệu.` | REQ suy luận không được ghi "Đã xác nhận"; viết ít nhất 3 câu hỏi cho PO | G1 |
| 2 | `Thiết kế test case cho https://automationintesting.online từ requirements.md đã duyệt.` | P0 đúng là thứ chặn phát hành; kỳ vọng so được đúng sai; soát độ phủ còn 0 chỗ sót; cột Tool có lý do | G2 |
| 3 | `Sinh script Playwright cho test plan đã duyệt của https://automationintesting.online, rồi chạy.` | Đọc vài script: locator theo vai trò, nhãn; kỳ vọng không bị nới lỏng | — |
| 4 | `Chạy toàn bộ test của https://automationintesting.online và báo quality gate.` | Đọc quality-gate.md từ trên xuống | — |
| 5 | `Chẩn đoán từng case fail trên trang thật và đề xuất cách xử lý. Chưa sửa gì.` | Mỗi case fail vào đúng một nhóm; chỉ đồng ý sửa lỗi script; chạy lại cả bộ | G3 |
| 6 | `Làm bug report cho https://automationintesting.online.` | Tự chọn dấu hiệu lạ nào thành bug; tự tái hiện từng bug; sửa mức độ, ưu tiên, khuyến nghị | G4 |
| 7 | `Xuất bugs.csv.` | — | — |

Mỗi gate là một điểm dừng: không cần làm hết trong một lần.

## Lưu ý riêng cho site này

- **Dữ liệu giả.** Đặt phòng, gửi liên hệ chỉ dùng tên và email giả (`@example.com`, tiền tố `e2e`).
- **Trang Admin.** Muốn test phần Admin thì tự đăng nhập trong cửa sổ trình duyệt mà toolkit mở; tự gõ tài khoản, mật khẩu. Không dán mật khẩu vào chat.
- **Site dùng chung.** Người khác cũng đang test trên site này: phòng, lượt đặt có thể bị đổi hoặc xóa bất cứ lúc nào. Test fail vì dữ liệu đổi là chuyện môi trường, không phải bug.
- **Không làm quá tải site.** Không chạy lặp liên tục; crawl để mặc định.

## Nộp bài

Nén thư mục `artifacts/automationintesting.online/` thành một file zip, **bỏ ra** trước khi nén:

- `.auth/` (phiên đăng nhập đã lưu)
- `test-results/` và `html-report/`
- mọi file `trace.zip` (kể cả trong `bugs/BUG-NNN/`)

Các mục trên chứa mật khẩu đã gõ và token phiên. Có thể nhờ Claude: `Nén thư mục bài nộp, bỏ .auth, test-results, html-report và mọi trace.zip.`

Kèm thêm file **`ghi-chu-sua.md`**: ít nhất 3 chỗ bạn đã sửa đầu ra của AI, mỗi chỗ theo mẫu:

```
## 1. <file> · <mã REQ / TC / BUG>
- AI viết: …
- Tôi sửa thành: …
- Vì sao: …
```

## Rubric chấm

| Tiêu chí | Trọng số | Đạt khi |
|---|---|---|
| Requirements (G1) | 20% | Mỗi REQ có nguồn và trạng thái đúng. Có ít nhất 3 câu hỏi cho PO hợp lý. Không REQ suy đoán nào bị ghi là Đã xác nhận |
| Test plan (G2) | 25% | Mọi REQ P0 có TC. Kết quả kỳ vọng đo được. Soát độ phủ không còn lỗ. Cột Tool có lý do |
| Thực thi (G3) | 20% | Script chạy được, locator theo vai trò và nhãn. Mọi case fail đã được phân loại |
| Bug report (G4) | 20% | Mỗi bug có bước tái hiện và bằng chứng. Không có bug báo nhầm. Khuyến nghị phát hành có lý do |
| Giải trình | 15% | `ghi-chu-sua.md` chỉ ra ít nhất 3 chỗ đã sửa đầu ra của AI và vì sao |

## Kẹt thì sao

- Xem lại slide và tài liệu các buổi: `vi-du-self-heal.md` (buổi 8), `vi-du-bug-report.md` (buổi 9).
- Script báo "Chưa cài Playwright": chạy lại `/web-test-toolkit:setup`.
- Mọi case MCP bị báo skip: mở một phiên Claude Code mới (MCP chỉ nạp khi mở phiên).
- Vẫn kẹt: gửi câu hỏi kèm ảnh chụp màn hình cho giảng viên.
