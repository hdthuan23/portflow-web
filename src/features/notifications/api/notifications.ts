import { http } from "@/shared/lib/http";
import type { PageResponse } from "@/shared/types/api";

export interface NotificationItem {
  id: string;
  type: string;
  title: string;
  body: string;
  link: string | null;
  createdAt: string;
  readAt: string | null;
}
export async function fetchNotifications(page: number, size: number) {
  return (
    await http.get<PageResponse<NotificationItem>>("/v1/notifications", { params: { page, size } })
  ).data;
}
export async function fetchUnreadCount() {
  return (await http.get<{ count: number }>("/v1/notifications/unread-count")).data.count;
}
export async function markRead(id: string) {
  await http.put(`/v1/notifications/${encodeURIComponent(id)}/read`);
}
export async function markAllRead() {
  await http.put("/v1/notifications/read-all");
}
