# Frontend ESign

Nhánh `f08-esign` tạo từ master của portflow-web. Diff chỉ chứa frontend module này và phần tích hợp cần thiết; những module có sẵn trên master được giữ nguyên.

Code cập nhật nằm trong `src/features/esign/`, kèm đăng ký route/menu `/esign` và `/admin/signing-sessions`. Có chọn hồ sơ Contract/Payment Sheet, trạng thái phiên, timeline, PDF gốc/bản ký, hủy phiên và retry Admin; màn hình Payment Sheet trong ESign gọi API đối soát/trình duyệt/phát hành của module sở hữu hồ sơ. Quyền menu/route là `ESign.Read` và `ESign.Admin`; quyền từng thao tác do API xác thực. Không thay frontend Customer/Billing/Contract.

## Chạy

```powershell
git switch f08-esign
npm.cmd ci
Copy-Item .env.example .env.local
npm.cmd run dev -- --host 127.0.0.1
```

Mở http://localhost:5173. Backend mặc định http://localhost:8080, cấu hình API_PROXY_TARGET trong .env.local nếu khác. Keycloak mặc định http://localhost:8180/realms/portflow, public client portflow-web; cần redirect URI /auth/callback và /auth/silent trên origin của frontend. Cấp quyền module cho tài khoản ở backend.

## Kiểm tra

```powershell
npm.cmd run build
npm.cmd run test -- --run src/features/esign
```

Frontend này cần backend F08 cùng adapter Contract/Billing và các endpoint hồ sơ tương ứng. Nhánh API f08-Esgin chỉ chứa core ESign/simulator, phải tích hợp adapter theo docs/f08-esign.md của repo API để chạy trọn luồng. Nhánh Billing đã có trên master chưa đồng nghĩa đã có các endpoint duyệt/ký/phát hành. Không coi kết quả build/test UI là kiểm chứng end-to-end với backend chưa tích hợp.

Không đưa .env.local, token, node_modules hay dist lên Git.
