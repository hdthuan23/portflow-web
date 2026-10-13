import { useAuth } from "react-oidc-context";

import { useRestoreStatus } from "./oidc";

export type AuthStatus = "loading" | "authenticated" | "anonymous";

/** Đã có token chưa; "loading" khi UserManager đang khởi tạo hoặc chưa thử khôi phục phiên. */
export function useAuthStatus(): AuthStatus {
  const auth = useAuth();
  const restore = useRestoreStatus();
  if (auth.isAuthenticated) return "authenticated";
  if (auth.isLoading || restore === "pending") return "loading";
  return "anonymous";
}
