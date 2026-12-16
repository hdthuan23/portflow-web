import { statusLabel, type StatusKind } from "@/shared/lib/statusLabels";
import type { AuditKind } from "../api/audit";

const actionLabels: Record<string, string> = {
  // Volume
  PERIOD_CREATED: "Tạo kỳ sản lượng",
  PERIOD_LOCKED: "Khóa kỳ sản lượng",
  PERIOD_REOPENED: "Mở lại kỳ sản lượng",
  PERIOD_DELETED: "Xóa kỳ sản lượng",
  RECORDS_BATCH_UPSERTED: "Cập nhật dữ liệu sản lượng",
  RECORD_UPDATED: "Cập nhật dòng sản lượng",
  RECORD_DELETED: "Xóa dòng sản lượng",
  RECORD_CONFIRMED: "Xác nhận sản lượng",
  RECORDS_CONFIRMED: "Xác nhận sản lượng",
  HOLD_ACQUIRED: "Giữ kỳ phục vụ thanh toán",
  HOLD_RELEASED: "Nhả giữ kỳ sản lượng",
  IMPORT_COMMITTED: "Hoàn tất nhập dữ liệu sản lượng",
  // Billing
  CREATED: "Lập bảng thanh toán",
  SOURCE_CORRECTION_REQUESTED: "Ghi nhận sai lệch nguồn",
  RECALCULATED: "Tính lại bảng thanh toán",
  RECONCILED: "Xác nhận đối soát",
  SUBMITTED: "Trình duyệt",
  UNDER_REVIEW: "Đang rà soát / phê duyệt",
  APPROVED: "Phê duyệt hoàn tất",
  REJECTED: "Từ chối hồ sơ",
  REVISION: "Yêu cầu chỉnh sửa",
  SIGNING: "Bắt đầu phiên ký điện tử",
  SIGNED: "Ký điện tử hoàn tất",
  SIGNING_FAILED: "Ký điện tử thất bại / hủy",
  ISSUED: "Phát hành bảng thanh toán",
  ADJUSTMENT_CREATED: "Tạo bảng điều chỉnh",
  ADJUSTMENT_LINE_ADDED: "Thêm dòng điều chỉnh",
  // Hợp đồng, phụ lục & Ký điện tử
  CONTRACT_CREATED: "Tạo hợp đồng nháp",
  CONTRACT_UPDATED: "Cập nhật hợp đồng",
  CONTRACT_METADATA_UPDATED: "Cập nhật thông tin hợp đồng",
  CONTRACT_DELETED: "Xóa hợp đồng nháp",
  CONTRACT_CLONED: "Nhân bản hợp đồng",
  CONTRACT_SUBMITTED: "Trình duyệt hợp đồng",
  CONTRACT_APPROVED: "Phê duyệt hợp đồng",
  CONTRACT_ACTIVATED: "Hợp đồng bắt đầu có hiệu lực",
  CONTRACT_CANCELLED: "Hủy hợp đồng",
  CONTRACT_EXPIRED: "Hợp đồng hết hạn",
  ADDENDUM_CREATED: "Tạo phụ lục nháp",
  ADDENDUM_UPDATED: "Cập nhật phụ lục",
  ADDENDUM_SUBMITTED: "Trình duyệt phụ lục",
  ADDENDUM_APPROVED: "Phê duyệt phụ lục",
  ADDENDUM_EFFECTIVE: "Áp dụng phụ lục",
  ADDENDUM_CANCELLED: "Hủy phụ lục",
  SIGNING_STARTED: "Bắt đầu phiên ký điện tử",
  SIGNING_COMPLETED: "Ký điện tử hoàn tất",
  SIGNING_RETRY_REQUIRED: "Phiên ký cần xử lý lại",
  SIGNING_CANCELLED: "Hủy phiên ký",
  SIGNING_MANUAL_RETRY: "Thử ký lại thủ công",
  // Pricing & Catalog
  PRICE_LIST_CREATED: "Tạo bảng giá nháp",
  PRICE_LIST_CREATED_FROM_ADDENDUM: "Tạo bảng giá từ phụ lục",
  PRICE_LIST_HEADER_UPDATED: "Cập nhật thông tin bảng giá",
  PRICE_LIST_LINES_REPLACED: "Cập nhật dòng giá",
  PRICE_LIST_VERSION_CREATED: "Tạo phiên bản bảng giá mới",
  PRICE_LIST_SUBMITTED: "Gửi duyệt bảng giá",
  PRICE_LIST_APPROVED_FROM_ADDENDUM: "Phê duyệt bảng giá qua phụ lục",
  PRICE_LIST_EFFECTIVE: "Bảng giá bắt đầu hiệu lực",
  PRICE_LIST_SUPERSEDED: "Bảng giá bị thay thế",
  PRICE_LIST_EXPIRED: "Bảng giá hết hiệu lực",
  PRICE_LIST_REJECTED: "Bảng giá bị từ chối",
  PRICE_LIST_REVISED: "Mở sửa lại bảng giá",
  PRICE_LIST_CANCELLED: "Hủy bảng giá nháp",
  PRICE_LIST_VALIDITY_SHORTENED: "Rút ngắn hiệu lực bảng giá",
  PRICE_LIST_BILLING_USED: "Dùng bảng giá lập thanh toán",
  SERVICE_GROUP_CREATED: "Tạo nhóm dịch vụ",
  SERVICE_CREATED: "Tạo dịch vụ",
  SERVICE_UPDATED: "Cập nhật dịch vụ",
  SERVICE_DEACTIVATED: "Ngưng sử dụng dịch vụ",
  // Khách hàng
  CUSTOMER_CREATED: "Tạo khách hàng",
  CUSTOMER_UPDATED: "Cập nhật khách hàng",
  CUSTOMER_SUSPENDED: "Tạm ngưng khách hàng",
  CUSTOMER_REACTIVATED: "Kích hoạt lại khách hàng",
  // Chung, Workflow & Bảo mật
  ATTEMPT_DENIED: "Truy cập bị từ chối",
  ENTITY_UPDATE: "Cập nhật thông tin",
  ENTITY_INSERT: "Tạo mới bản ghi",
  ENTITY_DELETE: "Xóa bản ghi",
  EXPORTED: "Xuất nhật ký CSV",
  DOCUMENT_APPROVED: "Phê duyệt hồ sơ",
  DOCUMENT_REJECTED: "Từ chối hồ sơ",
  REVISION_REQUESTED: "Yêu cầu chỉnh sửa",
  STEP_ASSIGNED: "Giao bước phê duyệt",
  STEP_APPROVED: "Phê duyệt bước",
  STEP_REJECTED: "Từ chối bước",
  WORKFLOW_CANCELLED: "Hủy luồng duyệt",
  SUSPENDED: "Tạm ngưng",
  REACTIVATED: "Kích hoạt lại",
};

const entityTypeLabels: Record<string, string> = {
  VOLUME_PERIOD: "Kỳ sản lượng",
  VOLUME_RECORD: "Dòng sản lượng",
  CONTRACT: "Hợp đồng",
  ADDENDUM: "Phụ lục hợp đồng",
  PRICE_LIST: "Bảng giá",
  SERVICE_GROUP: "Nhóm dịch vụ",
  SERVICE: "Dịch vụ",
  CUSTOMER: "Khách hàng",
  PAYMENT_SHEET: "Bảng thanh toán",
  SIGNING_SESSION: "Phiên ký điện tử",
  WORKFLOW_INSTANCE: "Phiên phê duyệt",
  USER: "Người dùng",
  VOLUME_IMPORT: "Đợt nhập sản lượng",
  BILLING_HOLD: "Giữ kỳ thanh toán",
  WORKFLOW_STEP: "Bước phê duyệt",
  HTTP_REQUEST: "Yêu cầu bị từ chối",
  AuditExport: "Lần xuất audit",
  AUDIT_QUERY: "Tra cứu audit",
};

const fieldLabels: Record<string, string> = {
  status: "Trạng thái",
  Status: "Trạng thái",
  periodFrom: "Từ ngày",
  PeriodFrom: "Từ ngày",
  periodTo: "Đến ngày",
  PeriodTo: "Đến ngày",
  contractId: "Mã hợp đồng",
  ContractId: "Mã hợp đồng",
  notes: "Ghi chú",
  Notes: "Ghi chú",
  lockSeq: "Số lần khóa",
  LockSeq: "Số lần khóa",
  volumeLockSeq: "Lần khóa sản lượng",
  VolumeLockSeq: "Lần khóa sản lượng",
  reopenReason: "Lý do mở lại",
  ReopenReason: "Lý do mở lại",
  quantity: "Sản lượng",
  Quantity: "Sản lượng",
  serviceCode: "Mã dịch vụ",
  ServiceCode: "Mã dịch vụ",
  occurredOn: "Ngày phát sinh",
  OccurredOn: "Ngày phát sinh",
  uom: "Đơn vị tính",
  Uom: "Đơn vị tính",
  subtotal: "Thành tiền trước thuế",
  Subtotal: "Thành tiền trước thuế",
  taxTotal: "Tiền thuế",
  TaxTotal: "Tiền thuế",
  grandTotal: "Tổng thanh toán",
  GrandTotal: "Tổng thanh toán",
  priceUsageId: "Mã ảnh chụp bảng giá",
  PriceUsageId: "Mã ảnh chụp bảng giá",
  lines: "Danh sách dòng phí",
  Lines: "Danh sách dòng phí",
  originalId: "Bảng gốc tham chiếu",
  OriginalId: "Bảng gốc tham chiếu",
  effect: "Hướng điều chỉnh",
  Effect: "Hướng điều chỉnh",
};

const kindLabels: Record<AuditKind, string> = {
  BUSINESS: "Nghiệp vụ",
  TECHNICAL: "Hệ thống / Dữ liệu",
  SECURITY: "An ninh & Quyền",
};

const kindColors: Record<AuditKind, string> = {
  BUSINESS: "blue",
  TECHNICAL: "default",
  SECURITY: "volcano",
};

const extraStatusLabels: Record<string, string> = {
  OPEN: "Đang mở",
  LOCKED: "Đã khóa",
  REOPENED: "Đã mở lại",
  PENDING_RECONCILE: "Chờ đối soát",
  CONFIRMED: "Đã xác nhận",
};

const ENTITY_TO_STATUS_KIND: Record<string, StatusKind> = {
  PAYMENT_SHEET: "PAYMENT_SHEET",
  CONTRACT: "CONTRACT",
  ADDENDUM: "ADDENDUM",
  PRICE_LIST: "PRICE_LIST",
  CUSTOMER: "CUSTOMER",
  WORKFLOW_INSTANCE: "WORKFLOW",
};

export function auditKindLabel(kind: AuditKind): string {
  return kindLabels[kind] ?? kind;
}

export function auditKindColor(kind: AuditKind): string {
  return kindColors[kind] ?? "default";
}

export function auditActionLabel(action: string): string {
  return actionLabels[action] ?? action;
}

export function auditEntityTypeLabel(entityType: string): string {
  return entityTypeLabels[entityType] ?? entityType;
}

export const auditEntityTypeOptions = [
  "VOLUME_PERIOD", "VOLUME_RECORD", "VOLUME_IMPORT", "BILLING_HOLD", "PAYMENT_SHEET",
  "CONTRACT", "ADDENDUM", "PRICE_LIST", "CUSTOMER", "SIGNING_SESSION",
  "WORKFLOW_INSTANCE", "WORKFLOW_STEP", "USER", "HTTP_REQUEST", "AuditExport", "AUDIT_QUERY",
].map((value) => ({ value, label: `${auditEntityTypeLabel(value)} (${value})` }));

export const auditActionOptions = Object.keys(actionLabels).map((value) => ({
  value,
  label: `${auditActionLabel(value)} (${value})`,
}));

export function auditFieldLabel(field: string): string {
  return fieldLabels[field] ?? field;
}

export function auditStatusLabel(entityType: string, status: string | null | undefined): string {
  if (!status) return "Khởi tạo";
  const mappedKind = ENTITY_TO_STATUS_KIND[entityType];
  if (mappedKind) {
    const label = statusLabel(mappedKind, status);
    if (label !== status) return label;
  }
  return extraStatusLabels[status] ?? status;
}

export function formatAuditDiffValue(value: unknown): string {
  if (value === undefined || value === null) return "—";
  if (typeof value === "number") return value.toLocaleString("vi-VN");
  if (typeof value === "boolean") return value ? "Có" : "Không";
  if (typeof value === "string") {
    if (value === "CREDIT") return "Giảm công nợ (CREDIT)";
    if (value === "DEBIT") return "Tăng công nợ (DEBIT)";
    return extraStatusLabels[value] ?? value;
  }
  if (Array.isArray(value)) {
    return `${value.length} mục: ${JSON.stringify(value)}`;
  }
  return JSON.stringify(value);
}
