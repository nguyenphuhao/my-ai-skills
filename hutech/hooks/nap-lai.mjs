// SessionStart (compact|resume): đưa rules.md và state.md trở lại ngữ cảnh.
// Chỉ chạy cho phiên đã dùng skill hutech, để không làm phiền phiên của dự án khác.
import { createReadStream, readFileSync } from "node:fs";
import path from "node:path";
import { createInterface } from "node:readline";
import { data, plugin, rulesFile as findRules } from "../scripts/duong-dan.mjs";

const LIMIT = 9500; // Claude Code cắt phần nạp vào ở 10.000 ký tự
const read = (f) => { try { return readFileSync(f, "utf8").trim(); } catch { return ""; } };

const USED = [/<command-name>\/hutech:/, /"skill"\s*:\s*"hutech:/];
async function usedHutech(transcript) {
  if (!transcript) return false;
  try {
    for await (const line of createInterface({ input: createReadStream(transcript) }))
      if (USED.some((re) => re.test(line))) return true;
  } catch { /* không đọc được transcript thì coi như không dùng */ }
  return false;
}

let input = {};
try { input = JSON.parse(readFileSync(0, "utf8")); } catch { /* bỏ qua */ }
if (!(await usedHutech(input.transcript_path))) process.exit(0);

let id = "";
try { id = JSON.parse(read(path.join(data, "essays.json"))).activeEssayId || ""; } catch { /* chưa có bài */ }

const rulesFile = findRules();
const stateFile = id ? path.join(data, id, "state.md") : "";
const fit = (text, max, file) =>
  text.length <= max ? text : `${text.slice(0, max)}\n[BỊ CẮT: đọc đủ tại ${file} trước khi làm tiếp]`;

const head = `Phiên này đang dùng plugin hutech và vừa được ${input.source === "compact" ? "compact" : "mở lại"}. ` +
  `Quy tắc và trạng thái dưới đây được đọc lại từ file, dùng thay cho bản tóm tắt nếu hai bên khác nhau. ` +
  `Trước khi sửa bài, chạy: node "${path.join(plugin, "scripts/hutech.mjs")}" buoc-0`;
const rules = fit(read(rulesFile), 6200, rulesFile);
const room = LIMIT - head.length - rules.length - 200;
const state = id ? fit(read(stateFile) || "(chưa có state.md)", Math.max(500, room), stateFile) : "(chưa có bài nào)";
process.stdout.write(`${head}\n\n===== rules.md =====\n${rules}\n\n===== state.md (bài: ${id || "chưa có"}) =====\n${state}\n`);
