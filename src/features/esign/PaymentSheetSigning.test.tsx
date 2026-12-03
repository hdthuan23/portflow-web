import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderWithProviders } from "@/test/render";
import { meFixture } from "@/test/fixtures";
import { PaymentSheetSigning } from "./ESignPages";

const api = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn() }));
vi.mock("@/shared/lib/http", () => ({ http: api }));
const sheet = {
  id: "sheet-1",
  number: "PS-202611-00001",
  status: "APPROVED",
  periodFrom: "2026-11-01",
  periodTo: "2026-11-30",
  currency: "VND",
  subtotal: 1000000,
  taxTotal: 100000,
  grandTotal: 1100000,
  version: 7,
  requiresESign: true,
  revision: 1,
  workflowInstanceId: null,
};
function setup(
  status = "APPROVED",
  permissions = [
    "PaymentSheet.Read",
    "PaymentSheet.SendESign",
    "PaymentSheet.Publish",
    "ESign.Read",
  ],
) {
  api.get.mockImplementation((url: string) =>
    Promise.resolve({
      data: url.includes("payment-sheets")
        ? { sheet: { ...sheet, status }, lines: [] }
        : { items: [], total: 0 },
    }),
  );
  api.post.mockResolvedValue({ data: { sessionId: "session-1" } });
  return renderWithProviders(<PaymentSheetSigning id="sheet-1" />, {
    me: meFixture({ permissions }),
  });
}
beforeEach(() => vi.clearAllMocks());
it("gửi bảng đã duyệt đến đúng API Billing với khóa idempotency", async () => {
  const user = userEvent.setup();
  setup();
  await user.click(await screen.findByRole("button", { name: "Gửi ký" }));
  await waitFor(() =>
    expect(api.post).toHaveBeenCalledWith(
      "/v1/payment-sheets/sheet-1/send-esign",
      null,
      expect.objectContaining({ headers: { "Idempotency-Key": expect.any(String) } }),
    ),
  );
  expect(screen.queryByRole("button", { name: "Phát hành" })).not.toBeInTheDocument();
});
it("chỉ hiện phát hành khi đã ký và gửi phiên bản đang xem", async () => {
  const user = userEvent.setup();
  setup("SIGNED");
  await user.click(await screen.findByRole("button", { name: "Phát hành" }));
  await user.click(screen.getByRole("button", { name: "Xác nhận" }));
  await waitFor(() =>
    expect(api.post).toHaveBeenCalledWith(
      "/v1/payment-sheets/sheet-1/issue",
      { expectedVersion: 7 },
      expect.objectContaining({
        headers: { "Idempotency-Key": expect.any(String), "If-Match": '"7"' },
      }),
    ),
  );
  expect(screen.queryByRole("button", { name: "Gửi ký" })).not.toBeInTheDocument();
});
it("ẩn hành động ký và phát hành với tài khoản chỉ đọc", async () => {
  setup("SIGNED", ["PaymentSheet.Read", "ESign.Read"]);
  await screen.findByText("PS-202611-00001");
  expect(screen.queryByRole("button", { name: "Phát hành" })).not.toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Gửi ký" })).not.toBeInTheDocument();
});
