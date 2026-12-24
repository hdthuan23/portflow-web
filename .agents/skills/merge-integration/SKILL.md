---
name: merge-integration
description: Quy trình chung cho cả nhóm khi gộp PR frontend vào nhánh TEST của portflow-web, xử lý conflict và kiểm tra khớp với API.
---

# Gộp nhánh frontend vào `TEST`

1. **Chuẩn bị:** `git fetch origin`, cây làm việc sạch, `TEST` khớp `origin/TEST`. Tạo nhánh tạm từ `TEST` để thử gộp.
2. **API trước:** PR có cần thay đổi bên `portflow-api` không, thay đổi đó đã có trên `TEST` của API chưa. Chưa có thì khoan gộp.
3. **Soi trước file hay đụng nhau:**
   - `src/app/router.tsx`, `src/app/layout/navigation.tsx`
   - `src/shared/lib/statusLabels.ts`, `src/shared/lib/problem.ts`, component trong `src/shared`
   - `package.json`, `package-lock.json`: gộp `package.json` trước rồi chạy `npm install` để tạo lại lock, không sửa tay file lock.
   - `docs/`: hai bên cùng sửa một quy tắc thì hỏi người phụ trách phân hệ liên quan để chốt.
4. **Gỡ conflict:** đọc cả hai bên, giữ đủ code và test của mỗi bạn. Khác nhau về nghiệp vụ thì hỏi người phụ trách.
5. **Dữ liệu giả:** tìm chỗ còn dùng dữ liệu tạm và nối sang API thật.
6. **Kiểm tra:** chạy skill `verify-web`. Gộp xong một đợt thì chạy skill `e2e-browser-qa`.
7. **Tóm tắt trước khi gộp:** conflict ở đâu, chọn cách nào, kết quả từng lệnh, việc còn lại. Chỉ gộp vào `TEST` khi người thực hiện đã kiểm tra và đồng ý.

Chỉ báo Thuận khi `TEST` của **cả 2 repo** đã qua kiểm tra và chạy hết luồng E2E.

Không `git push --force`. Không tự merge lên `master`. Không commit file nháp hay Excel backlog.
