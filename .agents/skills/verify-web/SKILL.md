---
name: verify-web
description: Chạy bộ kiểm tra frontend portflow-web (typecheck, lint, vitest, build). Dùng trước khi báo xong việc, tạo PR hoặc sau khi gộp nhánh.
---

# Kiểm tra frontend

Chạy từ gốc repo `portflow-web`. `package-lock.json` vừa đổi thì chạy `npm ci` trước.

```
npm run typecheck
npm run lint
npx vitest run
npm run build
```

- Trong lúc code có thể chạy riêng một feature: `npx vitest run src/features/<feature>`. Trước khi tạo PR phải chạy đủ.
- Dùng `npx vitest run`, không dùng `npm test`, vì lệnh đó có thể chạy ở chế độ theo dõi và không tự kết thúc.

## Khi có test lỗi
1. Chạy lại riêng file lỗi để biết lỗi thật hay chập chờn.
2. Kiểm tra lỗi đã có trên `TEST` từ trước chưa. Có thì ghi rõ "lỗi có sẵn", không giấu.
3. Không tìm thấy chữ hoặc nút: xem `git log` của component. Nhãn đổi có chủ đích thì cập nhật test, không phải thì sửa code.
4. Không xóa hoặc skip test.

## Kiểm tra bằng mắt
Có sửa giao diện thì mở màn hình đó bằng đúng vai trò, xem ở cỡ máy tính và cỡ nhỏ, và xem console có lỗi không.

## Báo kết quả
Ghi từng lệnh: đạt, lỗi (kèm số test và tên test) hoặc chưa chạy (kèm lý do).
