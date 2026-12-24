---
trigger: always_on
description: Quy ước giao diện PortFlow Web để các màn hình của 7 người đồng đều nhau.
---

# Quy ước giao diện PortFlow Web

- **Tiếng Việt 100%:** nhãn, trạng thái, nút, câu báo lỗi, dòng gợi ý. Không để lộ mã kỹ thuật như `PENDING_APPROVAL`; nhãn trạng thái lấy từ `src/shared/lib/statusLabels.ts`.
- **Ngày và tiền:** `DD/MM/YYYY`, có giờ thì `DD/MM/YYYY HH:mm`, theo giờ Việt Nam. Cột tiền căn phải, dấu chấm tách hàng nghìn. Dùng `DateText`, `MoneyText`.
- **Màu, bo góc, font:** lấy từ `src/app/theme.ts`, không tự đặt màu riêng cho từng trang.

## Bố cục
- Trang danh sách: `PageHeader` → `FilterBar` → bảng. Cùng kiểu tiêu đề và phân trang.
- Trang chi tiết và màn duyệt 2 cột: thẳng mép trên, các khung cùng hàng cao bằng nhau.
- Màn duyệt cho xem file PDF và phần ghi chú cạnh nhau, không bắt người duyệt chuyển tab.
- Màn hình nhỏ không được tràn ngang; bảng rộng thì cuộn trong khung bảng.

## Thao tác
- Làm xong thì hiện thông báo nhỏ vài giây rồi tắt, không để thanh cảnh báo cố định đẩy trang xuống.
- Nút chưa đủ điều kiện thì khóa và có dòng giải thích khi rê chuột. Không có quyền thì ẩn hẳn.
- Đang gửi thì nút hiện trạng thái tải và không bấm được lần nữa.
- Thao tác khó hoàn tác (từ chối, hủy, khóa kỳ, phát hành) phải có bước xác nhận.
- Mở xem hoặc duyệt xong hồ sơ thì tự đánh dấu đã đọc ở chuông thông báo.
- Luôn có trạng thái đang tải, rỗng và lỗi.
