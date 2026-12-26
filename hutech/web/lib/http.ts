import { ZodError } from "zod";
import { ApiError } from "./store";

/** Bọc một route: trả JSON, đổi lỗi thành thông báo đọc được. */
export async function handle(fn: () => Promise<unknown>, okStatus = 200) {
  try {
    return Response.json(await fn(), { status: okStatus });
  } catch (e) {
    if (e instanceof ApiError) return Response.json({ error: e.message }, { status: e.status });
    if (e instanceof ZodError)
      return Response.json(
        { error: e.issues.map((i) => `${i.path.join(".") || "(body)"}: ${i.message}`).join("; ") },
        { status: 400 },
      );
    if (e instanceof SyntaxError) return Response.json({ error: "JSON không hợp lệ" }, { status: 400 });
    console.error(e);
    return Response.json({ error: "Lỗi máy chủ, xem log" }, { status: 500 });
  }
}
