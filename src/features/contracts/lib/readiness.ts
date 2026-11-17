export interface ReadinessInput {
  customerActive: boolean | undefined;
  datesValid: boolean;
  serviceCount: number;
  attachmentCount: number;
  serviceTerms: string | null | undefined;
}

export interface ReadinessItem {
  key: string;
  label: string;

  ok: boolean | undefined;
  advisory?: boolean;
}

export function readinessItems(input: ReadinessInput): ReadinessItem[] {
  return [
    {
      key: "customer",
      label:
        input.customerActive === false
          ? "The customer is suspended"
          : input.customerActive === true
            ? "Khách hàng đang hoạt động"
            : "Trạng thái khách hàng: hệ thống kiểm tra khi gửi",
      ok: input.customerActive,
    },
    { key: "dates", label: "Thời hạn hợp lệ (bắt đầu ≤ kết thúc)", ok: input.datesValid },
    {
      key: "services",
      label: input.serviceCount > 0 ? `${input.serviceCount} services` : "No services yet",
      ok: input.serviceCount > 0,
    },
    {
      key: "content",
      label: "Nội dung/tệp bắt buộc: hệ thống kiểm tra theo cấu hình khi gửi",
      ok: input.attachmentCount > 0 || !!input.serviceTerms?.trim() ? true : undefined,
      advisory: true,
    },
  ];
}

export function isReady(items: ReadinessItem[]): boolean {
  return items.filter((item) => !item.advisory).every((item) => item.ok !== false);
}
