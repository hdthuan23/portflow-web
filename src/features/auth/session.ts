import { createContext, useContext } from "react";

import type { Me } from "./api/me";

export interface Session {
  me: Me;
  hasPermission(permission: string): boolean;
}

export const SessionContext = createContext<Session | null>(null);

export function createSession(me: Me): Session {
  const permissions = new Set(me.permissions);
  return { me, hasPermission: (permission) => permissions.has(permission) };
}

/** Người đang đăng nhập; chỉ dùng bên trong `SessionProvider` (các route đã đăng nhập). */
export function useSession(): Session {
  const session = useContext(SessionContext);
  if (!session) throw new Error("useSession() phải nằm trong <SessionProvider>");
  return session;
}

/** Ẩn/hiện UI theo quyền. Chỉ là tiện ích hiển thị — backend vẫn kiểm quyền thật. */
export function usePermission(...anyOf: string[]): boolean {
  const { hasPermission } = useSession();
  return anyOf.some(hasPermission);
}
