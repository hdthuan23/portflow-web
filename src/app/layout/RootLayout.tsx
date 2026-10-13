import { Outlet } from "react-router-dom";

import { SessionExpiredModal } from "@/features/auth";

/** Gốc của mọi route: thành phần toàn cục cần router (modal hết phiên dùng URL hiện tại làm returnTo). */
export function RootLayout() {
  return (
    <>
      <Outlet />
      <SessionExpiredModal />
    </>
  );
}
