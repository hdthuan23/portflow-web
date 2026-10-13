import { installHttpAuth } from "@/shared/lib/http";
import { queryClient } from "@/shared/lib/queryClient";

import { meQueryKey } from "./api/me";
import { accessToken, renewToken, userManager } from "./oidc";
import { emitSessionExpired } from "./sessionEvents";

/** Nối phiên OIDC vào axios và UserManager; gọi một lần lúc khởi động app. */
export function setupAuth() {
  installHttpAuth({
    accessToken,
    renew: renewToken,
    onSessionExpired: emitSessionExpired,
    // Admin vừa khóa / gỡ phòng ban: tải lại /me để SessionProvider hiện trang lỗi tài khoản.
    onAccountBlocked: () => void queryClient.invalidateQueries({ queryKey: meQueryKey }),
  });
  userManager.events.addSilentRenewError(emitSessionExpired);
}
