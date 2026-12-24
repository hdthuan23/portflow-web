---
name: e2e-browser-qa
description: Chạy thử luồng nghiệp vụ PortFlow trên trình duyệt với các tài khoản mẫu, dùng sau khi gộp TEST hoặc trước khi đưa lên master.
---

# Chạy thử trên trình duyệt

Chỉ chạy trên máy local. Dữ liệu tạo ra là thật trong DB local, nên báo người dùng trước khi chạy cả luồng.

## 1. Chuẩn bị
- Ghi lại commit đang test của **cả 2 repo**. Cả hai phải là `TEST` mới nhất.
- Trong `../portflow-api`: `docker compose --profile auth up -d`, rồi chạy Host (`:8080`) và E-Sign Simulator (`:8090`) theo `README.md`.
- Trong `portflow-web`: `npm run dev` (`:5173`).
- `http://localhost:8080/actuator/health` phải báo ổn. Chưa ổn thì dừng, không test tiếp.
- Tài khoản mẫu xem `README.md`. Mã OTP lấy ở `http://localhost:5173/sms-inbox`.

## 2. Luồng cần chạy
| # | Luồng | Phải thấy |
|---|---|---|
| 1 | Kinh doanh tạo khách hàng, hợp đồng → Trưởng phòng duyệt → Pháp chế ghi chú trả sửa → sửa, gửi lại → Giám đốc duyệt, ký OTP | PDF có mộc đỏ, trạng thái đúng từng bước |
| 2 | Lập phụ lục, tạo bảng giá ưu đãi | Chặn trùng ngày, xem trước đơn giá đúng |
| 3 | Khai thác tạo kỳ, nhập sản lượng 2 bước, nhập CSV đạt và lỗi → Trưởng phòng khóa ký OTP → mở lại, sửa, khóa lại | Không thấy tiền hợp đồng, chữ ký cũ bị xóa khi mở lại |
| 4 | Kế toán lập bảng thanh toán, ghi nhận sai lệch → tính lại → trình duyệt → Kế toán trưởng ký OTP → Giám đốc ký → phát hành, tạo bảng điều chỉnh | Còn sai lệch thì nút đối soát bị khóa, số tiền đúng |
| 5 | Ký điện tử, Ủy quyền, Audit từng phòng ban; Admin kiểm tra chuỗi hash | Mỗi vai trò chỉ thấy phần của mình, chuỗi hash hợp lệ |

Thử thêm ca bị chặn: mở URL không có quyền, bấm đúp nút gửi, 2 tab cùng duyệt một hồ sơ, OTP sai, ADMIN cố duyệt.

## 3. Khi gặp lỗi
Lần theo thứ tự: tab Network (API trả gì) → dữ liệu trong DB → code. Sửa ở nơi gây lỗi, không vá tạm ở giao diện. Không sửa DB bằng tay để đi tiếp.

## 4. Báo kết quả
Bảng: luồng, tài khoản, đạt/lỗi/chưa chạy, ảnh chụp hoặc bằng chứng. Mỗi lỗi ghi bước tái hiện, mong đợi, thực tế, `correlationId`, và thuộc API hay web.
