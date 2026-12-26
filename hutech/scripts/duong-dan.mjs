// Mã nằm trong plugin (bị thay mỗi lần cập nhật); tài liệu nằm ở thư mục riêng của người dùng.
import { existsSync } from "node:fs";
import { homedir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const plugin = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const web = path.join(plugin, "web");
export const home = path.resolve(process.env.HUTECH_HOME || path.join(homedir(), "hutech-tieu-luan"));
export const data = path.join(home, "data");
export const python = path.join(home, ".venv/bin/python");
/** Bản quy tắc người dùng đã sửa trên website, nếu có; không thì bản gốc trong plugin. */
export const rulesFile = () => {
  const own = path.join(home, "rules.md");
  return existsSync(own) ? own : path.join(plugin, "rules.md");
};
