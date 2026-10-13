import axios from "axios";

/** Body `application/problem+json` của backend (F00 §5.1). */
export interface Problem {
  type?: string;
  title?: string;
  status?: number;
  detail?: string;
  errorCode?: string;
  correlationId?: string;
  errors?: { field?: string; message?: string }[];
}

const MESSAGES: Record<string, string> = {
  AUTH_UNAUTHENTICATED: "Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại.",
  AUTH_TOKEN_EXPIRED: "Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại.",
  AUTH_INVALID_TOKEN: "Phiên đăng nhập không hợp lệ, vui lòng đăng nhập lại.",
  AUTH_USER_INACTIVE: "Tài khoản đã bị vô hiệu hóa.",
  AUTH_USER_NOT_PROVISIONED: "Tài khoản chưa được gán phòng ban.",
  AUTH_FORBIDDEN: "Bạn không có quyền thực hiện thao tác này.",
  AUTH_SOD_VIOLATION: "Tài khoản quản trị không được tham gia duyệt (tách quyền).",
  AUTH_IDP_UNAVAILABLE: "Máy chủ đăng nhập không phản hồi.",
};

export function problemOf(error: unknown): Problem | undefined {
  if (!axios.isAxiosError(error)) return undefined;
  const data: unknown = error.response?.data;
  return data && typeof data === "object" ? (data as Problem) : undefined;
}

export function errorCodeOf(error: unknown): string | undefined {
  return problemOf(error)?.errorCode;
}

export function statusOf(error: unknown): number | undefined {
  return axios.isAxiosError(error) ? error.response?.status : undefined;
}

/** Thông báo hiển thị cho người dùng: theo `errorCode`, nếu không có thì `detail`, kèm mã tra cứu. */
export function errorMessage(error: unknown): string {
  const problem = problemOf(error);
  const text =
    (problem?.errorCode && MESSAGES[problem.errorCode]) ||
    problem?.detail ||
    (axios.isAxiosError(error) && !error.response
      ? "Không kết nối được máy chủ PortFlow."
      : "Đã xảy ra lỗi.");
  return problem?.correlationId ? `${text} (Mã tra cứu: ${problem.correlationId})` : text;
}
