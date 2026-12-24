# AGENTS.md — portflow-web (Frontend)

<!-- LÕI CHUNG: BẮT ĐẦU. Phần này giống hệt nhau ở portflow-api và portflow-web. Sửa thì mở PR ở cả 2 repo. Người giữ: Bảo -->
## 1. Dự án
PortFlow là web quản lý dịch vụ cảng, gồm 2 repo clone cạnh nhau trong cùng một thư mục: `portflow-api` (backend) và `portflow-web` (frontend).

Luồng chính: Khách hàng → Hợp đồng & Phụ lục → Danh mục & Bảng giá → Sản lượng 2 bước & khóa kỳ → Bảng thanh toán & điều chỉnh → Ký điện tử → Thông báo & Audit.

9 vai trò: `ADMIN` (chỉ quản trị, không được duyệt), `DIRECTOR`, `SALES`, `SALES_MANAGER`, `LEGAL`, `OPERATIONS`, `OPERATIONS_LEAD`, `ACCOUNTANT`, `CHIEF_ACCOUNTANT`.

## 2. Nguồn đặc tả
- Spec F01–F11 chỉ có một bản gốc: `portflow-web/docs/`. Đọc file của phân hệ đang làm trước khi sửa code.
- Spec chưa rõ hoặc khác với code thì hỏi lại người giao việc, không tự đoán nghiệp vụ.

## 3. Quy trình
- Thứ tự: spec → `advisor` → `implement` → `test` → `review` → PR vào `TEST`.
- Thành viên tự mở PR và gộp vào `TEST` theo skill `merge-integration` sau khi qua kiểm tra. `TEST` chạy ổn hết luồng thì Thuận rà lại và merge lên `master`.
- Tính năng đụng cả 2 repo: chốt API → code API → code web → chạy E2E. Merge PR API trước, PR web sau.
- Đổi API thì mô tả PR phải ghi: endpoint, trường thêm/bỏ/đổi tên, mã lỗi, quyền, và link PR bên repo kia.
- Task Jira chỉ chuyển sang hoàn thành khi code đã có trên `TEST`.

## 4. Không được làm
- Không `git push --force`, không tự merge hay push lên `master`.
- Không commit hoặc push khi người dùng chưa đồng ý.
- Không xóa, skip hay nới lỏng test cũ để cho xanh.
- Không sửa code của phân hệ khác ngoài phạm vi được giao. Cần thì báo người phụ trách.
- Không commit secret, file nháp cục bộ hay file Excel backlog nội bộ.
- Không báo "xong" khi chưa chạy kiểm tra. Bước nào chưa chạy được thì nói rõ.
<!-- LÕI CHUNG: KẾT THÚC -->

## 5. Frontend dùng gì
React 19, TypeScript, Ant Design 6, TanStack Query 5, React Router 7, React Hook Form + Zod, Vite, Vitest. Dùng `npm`. Kiến trúc chi tiết xem `README.md`.

- `src/app`: vỏ ứng dụng, `router.tsx`, menu `layout/navigation.tsx`, `theme.ts`.
- `src/features/<feature>`: mỗi phân hệ một thư mục, thường gồm `pages`, `components`, `api`, `hooks`, `lib` và `index.ts`.
- `src/shared`: component, hook, tiện ích dùng chung.
- `docs/`: bản gốc spec F01–F11 của cả 2 repo.

## 6. Luật frontend
- **Ranh giới feature:** chỉ import feature khác qua `index.ts` của nó, hoặc dùng `src/shared`. Import bằng alias `@/`.
- **Gọi API:** chỉ qua `http` trong thư mục `api/`. Không gọi `fetch` hay `axios` trong component.
- **Ghi dữ liệu:** dùng `useIdempotentMutation`, xong thì invalidate đúng query liên quan.
- **Quyền:** route dùng `guarded([...])`, nút dùng `<Can>`. Nút theo trạng thái hồ sơ thì theo `allowedActions` nếu API có trả. Ẩn nút không thay cho kiểm tra quyền ở backend.
- **Lỗi:** hiển thị qua `ProblemAlert` và thông điệp theo `errorCode`. Lỗi sửa đồng thời dùng `useConflictModal`.
- **Tiền, ngày, trạng thái:** dùng `MoneyText`, `DateText`, `StatusTag` và hàm trong `src/shared/lib/format.ts`. Không tự tính lại tiền ở web, lấy số từ API.
- **Logic nghiệp vụ hiển thị:** đặt thành hàm thuần để test được, không nhét trong component.
- **Bí mật:** không đưa vào code hoặc biến `VITE_*`. Token không lưu vào localStorage.
- **Giao diện:** theo `.agents/rules/portflow-ui-rules.md`. Đọc file này trước khi sửa màn hình.
- **API chưa có hoặc thiếu trường:** ghi rõ cần gì để bên `portflow-api` làm, không tự đoán tên trường. Dữ liệu giả chỉ để trong test, hoặc tạm thời và phải ghi rõ.

## 7. Skill
| Khi nào | Skill |
|---|---|
| Kiểm tra trước khi báo xong hoặc tạo PR | `verify-web` |
| Thêm màn hình hoặc phân hệ | `add-feature-page` |
| Chạy thử luồng thật theo vai trò | `e2e-browser-qa` |
| Dựng màn hình từ Figma hoặc đưa lên Figma | `figma-ui` |
| Gộp PR vào `TEST` | `merge-integration` |
