import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderWithProviders } from "@/test/render";
import { meFixture } from "@/test/fixtures";
import { SigningPanel } from "./ESignPages";
const api = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn() }));
vi.mock("@/shared/lib/http", () => ({ http: api }));
const session = {
  id: "session-1",
  status: "IN_PROGRESS",
  attempt: 1,
  createdAt: "2026-11-10T03:00:00Z",
  expiresAt: "2026-11-17T03:00:00Z",
  fileSha256: "a".repeat(64),
  signedFileId: null,
  lastError: null,
  signers: [{ name: "Người ký", email: "signer@example.test", order: 1 }],
  timeline: [],
};
beforeEach(() => {
  vi.clearAllMocks();
  api.get.mockResolvedValue({ data: { items: [session], total: 1 } });
  api.post.mockResolvedValue({ data: { status: "CANCELLED" } });
});
it("chặn gửi thêm khi đã có phiên đang ký và ẩn hủy nếu thiếu quyền", async () => {
  renderWithProviders(<SigningPanel documentId="contract-1" canSend />);
  await screen.findByText("Người ký · signer@example.test");
  expect(screen.queryByRole("button", { name: "Gửi ký" })).not.toBeInTheDocument();
  expect(screen.getByText("Hợp đồng được gửi ký tự động sau khi duyệt")).toBeInTheDocument();
  expect(api.post).not.toHaveBeenCalled();
  expect(screen.queryByRole("button", { name: "Hủy ký" })).not.toBeInTheDocument();
});
it("hủy cần lý do và gửi khóa idempotency", async () => {
  const user = userEvent.setup();
  renderWithProviders(<SigningPanel documentId="contract-1" />, {
    me: meFixture({ permissions: ["Contract.Read", "ESign.Cancel"] }),
  });
  await user.click(await screen.findByRole("button", { name: "Hủy ký" }));
  const confirm = screen.getByRole("button", { name: "Xác nhận hủy ký" });
  expect(confirm).toBeDisabled();
  await user.type(screen.getByLabelText("Lý do hủy ký"), "Khách yêu cầu điều chỉnh");
  await user.click(confirm);
  await waitFor(() =>
    expect(api.post).toHaveBeenCalledWith(
      "/v1/signing-sessions/session-1/cancel",
      { reason: "Khách yêu cầu điều chỉnh" },
      expect.objectContaining({ headers: { "Idempotency-Key": expect.any(String) } }),
    ),
  );
});
it("hiển thị tệp ký chỉ khi có bản đã ký", async () => {
  api.get.mockResolvedValue({
    data: { items: [{ ...session, status: "SIGNED", signedFileId: "signed-file" }], total: 1 },
  });
  renderWithProviders(<SigningPanel documentId="contract-1" />);
  expect(await screen.findByRole("button", { name: "Tải PDF đã ký" })).toBeEnabled();
  expect(screen.queryByRole("button", { name: "Hủy ký" })).not.toBeInTheDocument();
});

it("hợp đồng chưa có phiên chờ gửi tự động, không gọi endpoint gửi ký thủ công", async () => {
  api.get.mockResolvedValue({ data: { items: [], total: 0 } });
  renderWithProviders(<SigningPanel documentId="contract-1" canSend />);
  await screen.findByText("Hồ sơ chưa có phiên ký");
  expect(screen.queryByRole("button", { name: "Gửi ký" })).not.toBeInTheDocument();
  expect(screen.getByText("Hợp đồng được gửi ký tự động sau khi duyệt")).toBeInTheDocument();
  expect(api.post).not.toHaveBeenCalled();
});
