import { useSyncExternalStore } from "react";
import {
  ErrorResponse,
  InMemoryWebStorage,
  UserManager,
  WebStorageStateStore,
  type User,
} from "oidc-client-ts";

import { safeReturnTo } from "./returnTo";

/**
 * Phiên đăng nhập OIDC với Keycloak (Authorization Code + PKCE, client `portflow-web`).
 * Token chỉ nằm trong bộ nhớ (F01 §13); F5 khôi phục bằng silent sign-in (`prompt=none` qua iframe)
 * nếu phiên SSO của Keycloak còn.
 */

export const oidcConfig = {
  authority: import.meta.env.VITE_OIDC_AUTHORITY ?? "http://localhost:8180/realms/portflow",
  clientId: import.meta.env.VITE_OIDC_CLIENT_ID ?? "portflow-web",
};

export const CALLBACK_PATH = "/auth/callback";
export const SILENT_CALLBACK_PATH = "/auth/silent";

export type LoginReason = "logged-out" | "session-expired" | "idp-unavailable" | "callback-error";

const origin = window.location.origin;

export const userManager = new UserManager({
  authority: oidcConfig.authority,
  client_id: oidcConfig.clientId,
  redirect_uri: origin + CALLBACK_PATH,
  silent_redirect_uri: origin + SILENT_CALLBACK_PATH,
  post_logout_redirect_uri: `${origin}/login?reason=logged-out`,
  scope: "openid profile email",
  // Token trong bộ nhớ; state PKCE (ngắn hạn) vẫn ở localStorage để sống qua lần chuyển trang sang Keycloak.
  userStore: new WebStorageStateStore({ store: new InMemoryWebStorage() }),
  automaticSilentRenew: true,
  silentRequestTimeoutInSeconds: 5,
  monitorSession: false,
  loadUserInfo: false,
});

/* ---------- Khôi phục phiên khi mở app / F5 ---------- */

type RestoreStatus = "pending" | "done";

let restoreStatus: RestoreStatus = "pending";
let restorePromise: Promise<void> | undefined;
let idpUnavailable = false;
const restoreListeners = new Set<() => void>();

function setRestoreDone() {
  restoreStatus = "done";
  restoreListeners.forEach((listener) => listener());
}

/** Thử silent sign-in đúng một lần mỗi lần tải trang. */
export function restoreSession(): Promise<void> {
  restorePromise ??= (async () => {
    try {
      if (!(await userManager.getUser())) await userManager.signinSilent();
    } catch (error) {
      // `login_required` là trả lời bình thường của Keycloak khi chưa có phiên SSO;
      // lỗi khác (không tải được metadata, iframe quá hạn) nghĩa là Keycloak không truy cập được.
      idpUnavailable = !(error instanceof ErrorResponse);
    } finally {
      setRestoreDone();
    }
  })();
  return restorePromise;
}

export function useRestoreStatus(): RestoreStatus {
  return useSyncExternalStore(
    (listener) => {
      restoreListeners.add(listener);
      return () => restoreListeners.delete(listener);
    },
    () => restoreStatus,
  );
}

export function isIdpUnavailable() {
  return idpUnavailable;
}

/* ---------- Đăng nhập / callback / đăng xuất ---------- */

interface LoginState {
  returnTo?: string;
}

export async function login(options: { returnTo?: string | null; loginHint?: string } = {}) {
  const state: LoginState = { returnTo: safeReturnTo(options.returnTo) };
  await userManager.signinRedirect({ state, login_hint: options.loginHint });
}

let callbackPromise: Promise<string> | undefined;

/** Đổi `code` lấy token; trả về đường dẫn cần quay lại. Chạy một lần (StrictMode gọi effect hai lần). */
export function completeLogin(): Promise<string> {
  callbackPromise ??= userManager.signinCallback().then((user) => {
    setRestoreDone();
    return safeReturnTo((user?.state as LoginState | undefined)?.returnTo);
  });
  return callbackPromise;
}

const channel =
  typeof BroadcastChannel === "undefined" ? undefined : new BroadcastChannel("portflow-auth");

channel?.addEventListener("message", (event: MessageEvent) => {
  if (event.data === "logout") {
    void userManager.removeUser().finally(() => window.location.assign("/login?reason=logged-out"));
  }
});

/** Đăng xuất khỏi Keycloak (kết thúc phiên SSO) và báo các tab khác. */
export async function logout() {
  channel?.postMessage("logout");
  try {
    await userManager.signoutRedirect();
  } catch {
    // Keycloak không truy cập được: ít nhất xóa token phía SPA.
    await userManager.removeUser();
    window.location.assign("/login?reason=logged-out");
  }
}

/* ---------- Token cho HTTP ---------- */

let renewing: Promise<boolean> | undefined;

/** Làm mới token (bằng refresh token); các lời gọi đồng thời dùng chung một lần. */
export function renewToken(): Promise<boolean> {
  renewing ??= userManager
    .signinSilent()
    .then((user: User | null) => !!user)
    .catch(() => false)
    .finally(() => {
      renewing = undefined;
    });
  return renewing;
}

export async function accessToken(): Promise<string | undefined> {
  const user = await userManager.getUser();
  return user && !user.expired ? user.access_token : undefined;
}

export const accountConsoleUrl = `${oidcConfig.authority}/account`;
