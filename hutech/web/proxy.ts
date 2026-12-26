import { NextResponse, type NextRequest } from "next/server";

const LOCAL = /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/;

/**
 * API không có đăng nhập, nên chỉ nhận yêu cầu từ chính máy này: trang web lạ
 * đang mở trong trình duyệt không được đọc dữ liệu hay duyệt thay người viết.
 */
export function proxy(req: NextRequest) {
  const deny = (error: string) => NextResponse.json({ error }, { status: 403 });
  if (!LOCAL.test(req.headers.get("host") ?? "")) return deny("Chỉ nhận yêu cầu từ localhost");
  if (req.method !== "GET" && req.method !== "HEAD") {
    const origin = req.headers.get("origin");
    if (origin && origin !== `http://${req.headers.get("host")}`) return deny("Sai nguồn gửi");
    if (!req.headers.get("content-type")?.startsWith("application/json"))
      return deny("Cần Content-Type: application/json");
  }
  return NextResponse.next();
}

export const config = { matcher: "/((?!_next/).*)" };
