# Billing Sprint 1 – phạm vi đã đánh Done trên Jira

Nhánh này đưa lên phần lập bảng thanh toán từ hợp đồng ACTIVE và kỳ sản lượng mẫu đã khóa.
Phạm vi: SCRUM-54 (PB-F07-01), SCRUM-86, SCRUM-87, SCRUM-91.

Chạy migration và seed dev, đăng nhập kế toán, mở `/billing/new`, chọn hợp đồng và một kỳ chưa lập bảng.
Màn hình lấy dịch vụ, sản lượng, bảng giá từ DB; backend kiểm tra hợp đồng và giá rồi tính dòng phí, thuế, tổng.
Sau khi lưu, màn lập bảng hiển thị số bảng, tổng tiền và từng dòng vừa tính. Seed có nhiều kỳ mẫu để luyện demo hai lần.

Phần đối soát, chỉnh tay, Workflow, bảng điều chỉnh, ký và phát hành nằm ngoài phạm vi nhánh này.
Kỳ/sản lượng trong nhánh là dữ liệu mẫu phục vụ Sprint 1; chưa tích hợp Volume thật.
