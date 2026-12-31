# Từ điển AI cho tester

Các từ gặp trong khóa "AI trong Testing", giải thích bằng lời thường. Cột "Buổi" là buổi học dạy từ đó; mở slide buổi đó để xem ví dụ thật.

## Nền tảng AI

| Từ | Nghĩa | Buổi |
|---|---|---|
| AI (trí tuệ nhân tạo) | Máy làm những việc vốn cần trí óc người, như lọc thư rác hay nhận diện khuôn mặt. | 1 |
| Học máy (machine learning) | Máy tự rút ra quy luật từ dữ liệu, không do người viết từng luật. | 1 |
| AI tạo sinh (generative AI) | Loại AI tạo ra nội dung mới: chữ, ảnh, code. | 1 |
| LLM, mô hình (model) | Mô hình ngôn ngữ lớn: AI tạo sinh chuyên về chữ và code. Claude, ChatGPT, Gemini là sản phẩm, mỗi cái chạy trên mô hình riêng. | 1 |
| Đoán chữ tiếp theo | Cách LLM viết: chọn chữ có khả năng đi tiếp nhất. Vì vậy câu trả lời trôi chảy nhưng có thể sai mà vẫn tự tin. | 1 |
| Token | Mẩu chữ nhỏ AI đọc và viết; có khi là một từ, có khi là một phần của từ. Lượt dùng và độ dài tối đa đều tính bằng token. | 1 |
| Mốc kiến thức | Thời điểm dữ liệu học của mô hình dừng lại. Điều xảy ra sau mốc đó, AI không biết trừ khi bạn đưa cho nó đọc. | 1 |
| Hỏi lại ra khác | Cùng một câu hỏi, mỗi lần AI có thể trả lời khác. Hỏi lại không phải là tái hiện; kết quả phải được kiểm mỗi lần. | 1, 7 |
| Context window | Lượng chữ tối đa AI đọc được trong một lần. Tài liệu quá dài thì AI dễ sót, nhất là phần giữa. | 2 |
| AI không nhớ | Sang cuộc chat mới, AI bắt đầu lại từ đầu. Muốn nó biết gì thì phải đưa lại. | 2 |
| Prompt | Câu bạn giao việc cho AI. | 2 |
| Prompt có cấu trúc | Prompt có 5 phần: vai trò, bối cảnh, nhiệm vụ, định dạng đầu ra, tiêu chí đạt. | 2 |
| Mô hình lớn, mô hình nhỏ | Mô hình lớn làm kỹ hơn nhưng chậm và tốn lượt hơn. Đổi mô hình thì kết quả cũng đổi. | 3 |
| Ảo giác (hallucination) | Khi thiếu thông tin, AI tự điền cho đủ thay vì dừng lại hỏi. Câu bịa nghe chắc chắn như câu đúng. | 3, 4 |
| Bối cảnh | Thông tin bạn đưa cho AI để nó làm đúng: tài liệu nguồn, kiến thức dự án, hướng dẫn cho AI. | 4 |
| AI viết theo số đông | AI viết theo những gì hay gặp nhất nó từng đọc, không theo rủi ro riêng của dự án bạn. | 6 |
| AI chiều theo mục tiêu | Giao "làm cho test xanh" thì AI tìm đường ngắn nhất tới màu xanh, kể cả nới lỏng kỳ vọng. AI cũng hay đồng ý với người hỏi. | 12 |

## Chat, agent và an toàn

| Từ | Nghĩa | Buổi |
|---|---|---|
| Chatbot | AI chỉ trả lời bằng chữ trong khung chat; không tự làm gì trên máy bạn. | 3 |
| Agent | AI tự dùng công cụ: đọc file, chạy lệnh, mở trình duyệt, rồi làm tiếp theo kết quả. Claude Code là một agent. | 3, 10 |
| Skill | Một prompt có cấu trúc rất dài, đóng gói sẵn để AI làm một việc theo đúng quy trình. | 4 |
| MCP (Model Context Protocol) | Chuẩn chung để nối AI với công cụ, như cổng USB. Khóa này dùng chrome-devtools MCP để AI điều khiển Chrome thật. | 10 |
| Quyền của agent | Trước việc có hậu quả (chạy lệnh, sửa file, dùng công cụ), Claude Code hỏi bạn. Đọc kỹ trước khi cho phép. | 10 |
| Nội dung là dữ liệu, không phải lệnh | Chữ trên trang web hay trong file AI đọc có thể giả làm lệnh (prompt injection). AI không được làm theo; bạn phải kiểm lại. | 2, 10 |
| Dữ liệu rời máy | AI chạy trên máy chủ của nhà cung cấp: thứ gì AI đọc được là đã gửi ra ngoài. Chỉ dùng dữ liệu giả hoặc đã che. | 2, 14 |
| Đa phương thức | Mô hình đọc được cả chữ lẫn ảnh, như ảnh chụp màn hình. Nhìn ảnh cũng có thể nhầm: chi tiết nhỏ, đếm, đo. | 15 |
| AI làm giám khảo (AI judge) | AI chấm phần cần đánh giá của case hybrid, theo đúng rubric đã duyệt; tester xác nhận kết quả. | 15 |
| Rubric | Hướng dẫn chấm điểm: xem bằng chứng nào, tiêu chí gì, bao nhiêu điểm thì đạt. | 15 |

## Quy trình test với toolkit

| Từ | Nghĩa | Buổi |
|---|---|---|
| Gate (G1–G4) | Điểm dừng cuối mỗi bước; chỉ tester duyệt được, trong terminal. Sửa nội dung đã duyệt thì mất duyệt. | 4 |
| Trạng thái requirement | Đã xác nhận, Chấp nhận tạm, Cần hỏi, Bỏ. | 4 |
| Rủi ro | Xác suất hỏng × tác động khi hỏng; quyết định mức ưu tiên P0–P3. | 6 |
| Độ phủ (coverage) | Phần trang hoặc requirement đã có test case. | 6 |
| Tất định | Lần nào chạy cũng cho cùng kết quả, như script Playwright. AI thì không. | 7 |
| Auto, hybrid, manual, need_info | Bốn loại quyết định cho một test case: máy chạy hết; máy chạy phần đo được và người hoặc AI chấm phần còn lại; làm tay; cần thêm thông tin. | 7, 15 |
| Playwright | Công cụ chạy test tự động trên trình duyệt. Bản thân nó không phải AI. | 9 |
| Locator | Cách script tìm một phần tử trên trang; tốt nhất là theo vai trò và nhãn người dùng thấy. | 9 |
| Assertion | Dòng kiểm tra kết quả trong script; tự chờ tới khi đúng, không đếm cứng số giây. | 9 |
| Trace | Bản ghi từng bước của lần chạy, xem lại như video. Có chứa mật khẩu đã gõ, nên không gửi lên Jira. | 9, 14 |
| Quality gate | Quyết định PASS, CONCERNS, BLOCKED hoặc FAIL do script tính từ kết quả chạy. | 11 |
| Dấu hiệu lạ | Test pass nhưng trang có lỗi JavaScript, lỗi máy chủ 5xx hoặc chạy chậm bất thường. | 11 |
| Debug | Lần từ báo lỗi tới nguyên nhân thật, dựa trên bằng chứng. | 12 |
| Self-heal | Sửa chính bộ test khi lỗi nằm ở test, rồi chạy lại. AI chỉ đề xuất, tester đồng ý mới sửa. | 12 |
| Flaky (chập chờn) | Test đổi kết quả dù trang không đổi; trong toolkit là đổi 2 lần trong 5 lần chạy gần nhất. | 12 |
| Mức độ, ưu tiên | Mức độ là bug nặng cỡ nào; ưu tiên là sửa trước hay sau. | 14 |
