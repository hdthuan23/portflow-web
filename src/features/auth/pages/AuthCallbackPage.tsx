import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { hasAuthParams } from "react-oidc-context";

import { FullPageSpinner } from "../components/FullPageSpinner";
import { completeLogin } from "../oidc";
import { loginPath } from "../returnTo";

/** Keycloak chuyển về đây với `?code&state`: đổi code lấy token rồi quay lại trang ban đầu. */
export function AuthCallbackPage() {
  const navigate = useNavigate();

  useEffect(() => {
    if (!hasAuthParams()) {
      // Mở lại callback (back / F5) sau khi code đã dùng.
      navigate("/", { replace: true });
      return;
    }
    completeLogin().then(
      (returnTo) => navigate(returnTo, { replace: true }),
      () => navigate(loginPath(undefined, "callback-error"), { replace: true }),
    );
  }, [navigate]);

  return <FullPageSpinner tip="Đang đăng nhập…" />;
}
