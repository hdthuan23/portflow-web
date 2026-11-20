import { Tag } from "antd";

const labels: Record<string, string> = {
  DRAFT: "Nháp",
  SUBMITTED: "Đã trình",
  UNDER_REVIEW: "Đang duyệt",
  REVISION_REQUESTED: "Yêu cầu sửa",
  APPROVED: "Đã duyệt",
  SIGNED: "Đã ký",
  ISSUED: "Đã phát hành",
  PAID: "Đã thanh toán",
  CANCELLED: "Đã hủy",
  REJECTED: "Bị từ chối",
};

export function CustomerPaymentStatus({ status }: { status: string }) {
  return <Tag data-status={status}>{labels[status] ?? status}</Tag>;
}
