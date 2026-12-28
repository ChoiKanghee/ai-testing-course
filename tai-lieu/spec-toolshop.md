# Spec Toolshop: Tài khoản, Liên hệ, Tìm kiếm

> Tài liệu **giả lập** cho bài thực hành của khóa. Đây không phải spec thật của Practice Software Testing.
> Phiên bản 1.0, ngày 2026-12-25. Phạm vi: các trang khách chưa đăng nhập dùng được.

## 1. Đăng ký tài khoản

- R1.1 Bắt buộc: họ, tên, ngày sinh, quốc gia, email, mật khẩu.
- R1.2 Người đăng ký phải đủ 18 tuổi trở lên, tính theo ngày sinh.
- R1.3 Mật khẩu dài ít nhất 10 ký tự, có chữ hoa, chữ thường và ít nhất 1 chữ số.
- R1.4 Mỗi email chỉ đăng ký được một tài khoản.
- R1.5 Đăng ký thành công thì chuyển tới trang đăng nhập.

## 2. Đăng nhập

- R2.1 Đăng nhập bằng email và mật khẩu.
- R2.2 Sai email hoặc mật khẩu thì hiện "Invalid email or password", không nói rõ sai ở trường nào.
- R2.3 Sai mật khẩu 3 lần liên tiếp thì khóa tài khoản 15 phút.
- R2.4 Có link "Quên mật khẩu": nhập email để nhận link đặt lại mật khẩu.

## 3. Liên hệ

- R3.1 Bắt buộc: email, chủ đề (Subject), nội dung (Message).
- R3.2 Nội dung dài từ 50 đến 250 ký tự.
- R3.3 Được đính kèm 1 file .txt hoặc .pdf, tối đa 2 MB.
- R3.4 Gửi thành công thì hiện thông báo cảm ơn.

## 4. Tìm kiếm và danh sách sản phẩm

- R4.1 Tìm theo tên sản phẩm, không phân biệt chữ hoa chữ thường.
- R4.2 Không có kết quả thì hiện "There are no products found."
- R4.3 Sắp xếp được theo tên (A–Z, Z–A) và theo giá (thấp–cao, cao–thấp).
- R4.4 Mỗi lần thêm vào giỏ được từ 1 đến 10 sản phẩm.
