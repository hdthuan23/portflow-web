# Frontend Customer

Nhánh `f02-customer` tạo từ master của portflow-web. Diff chỉ chứa frontend module này và phần tích hợp cần thiết; những module có sẵn trên master được giữ nguyên.

Code cập nhật nằm trong `src/features/customers/`: UI danh sách/chi tiết, tìm kiếm, form tạo/sửa, tạm ngưng/kích hoạt, tổng quan, lịch sử và dữ liệu liên quan. Route `/customers`, `/customers/:id` đã có trong nền. API dùng endpoint Customer của backend C#; giữ tương thích `alerts` từ DTO hiện có và `expiringSoon` từ F02. Liên kết Contract/Pricing/Billing sử dụng module đã có trong repo.

## Chạy

```powershell
git switch f02-customer
npm.cmd ci
Copy-Item .env.example .env.local
npm.cmd run dev -- --host 127.0.0.1
```

Mở http://localhost:5173. Backend mặc định http://localhost:8080, cấu hình API_PROXY_TARGET trong .env.local nếu khác. Keycloak mặc định http://localhost:8180/realms/portflow, public client portflow-web; cần redirect URI /auth/callback và /auth/silent trên origin của frontend. Cấp quyền module cho tài khoản ở backend.

## Kiểm tra

```powershell
npm.cmd run build
npm.cmd run test -- --run src/features/customers
```

Backend tương ứng nằm ở nhánh f02-customer của repo portflow-api. Các section liên quan phụ thuộc module Contract/Pricing/Billing; UI hiển thị trạng thái thiếu quyền/không khả dụng khi dịch vụ liên quan chưa tích hợp.

Không đưa .env.local, token, node_modules hay dist lên Git.
