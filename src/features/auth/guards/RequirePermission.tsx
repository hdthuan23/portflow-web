import type { ReactNode } from "react";

import { ForbiddenPage } from "../pages/ForbiddenPage";
import { usePermission } from "../session";

/** Trang chỉ dành cho người có ít nhất một quyền trong `anyOf`; không có → trang 403 trong layout. */
export function RequirePermission({ anyOf, children }: { anyOf: string[]; children: ReactNode }) {
  return usePermission(...anyOf) ? children : <ForbiddenPage />;
}
