---
name: add-feature-page
description: Thêm màn hình hoặc phân hệ mới trong portflow-web, gồm API, hook, trang, route, menu theo quyền và test.
---

# Thêm màn hình

Xem trước một feature gần giống. Ví dụ đủ thành phần: `src/features/pricing`.

1. **Chốt API:** đọc spec trong `docs/` và controller, DTO trong `../portflow-api`. Thiếu trường thì báo bên API, không đoán.
2. **`api/`:** khai báo kiểu và hàm gọi qua `http`. Đường dẫn bắt đầu bằng `/v1/...` vì `http` đã có sẵn `/api`.
3. **`hooks/`:** hook React Query với query key riêng. Danh sách dùng `useListQuery`, ghi dữ liệu dùng `useIdempotentMutation` và invalidate đúng key.
4. **`pages/`, `components/`:** dùng lại `PageHeader`, `FilterBar`, `StatusTag`, `MoneyText`, `DateText`, `ProblemAlert`, `EmptyState`. Theo `.agents/rules/portflow-ui-rules.md`.
5. **`index.ts`:** export page để route dùng.
6. **Route** (`src/app/router.tsx`): `lazyPage(...)` bọc trong `guarded([...])` với tên quyền dạng `Pricing.Read`.
7. **Menu** (`src/app/layout/navigation.tsx`): thêm mục nếu cần, `anyOf` khớp với quyền của route.
8. **Test:** hiển thị dữ liệu, rỗng, lỗi, không có quyền, và thao tác chính của màn hình.
9. Chạy skill `verify-web`.
