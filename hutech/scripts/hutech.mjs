#!/usr/bin/env node
// Cầu nối giữa skill và website duyệt bài. Không cần cài gói nào.
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, openSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { data, home, plugin, python, rulesFile, web } from "./duong-dan.mjs";

const pidFile = path.join(home, "web.pid");
const base = process.env.HUTECH_URL || "http://localhost:3939";

const HELP = `Cách dùng: node hutech.mjs <lệnh>
  cai-dat                    cài website và Python venv (cần pnpm, python3)
  start | stop               bật / tắt website
  buoc-0                     in quy tắc, trạng thái bài, quyết định duyệt, câu hỏi mở
  get    <đường dẫn>         đọc, vd: get essays/<id>/changes?status=approved
  post   <đường dẫn>         thêm; JSON đọc từ stdin
  patch  <đường dẫn>         sửa; JSON đọc từ stdin
  put-state <id>             ghi state.md; nội dung Markdown đọc từ stdin
  dong-bo-doc <id> [file]    nạp kết quả đọc Google Doc (từ file, hoặc stdin)
  bang-chung    <tham số>    ảnh trang PDF có tô màu (--help để xem tham số)
  kiem-tra-nop  <tham số>    kiểm tra bản PDF trước khi nộp (--help để xem tham số)
Tài liệu của người dùng: ${home}`;

const die = (m) => { console.error(m); process.exit(1); };

async function api(method, p, body) {
  let res;
  try {
    res = await fetch(`${base}/api/${p}`, {
      method,
      headers: { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    die(`Website chưa chạy ở ${base}. Chạy lệnh "start" trước.`);
  }
  const json = await res.json().catch(() => ({ error: `HTTP ${res.status}` }));
  if (!res.ok) die(`Lỗi ${res.status}: ${json.error}`);
  return json;
}

async function alive() {
  try {
    const r = await fetch(`${base}/api/health`, { signal: AbortSignal.timeout(5000) });
    const j = await r.json();
    return j.app === "hutech-web" ? j : null;
  } catch { return null; }
}

async function start() {
  const running = await alive();
  if (running?.webDir === web && running.dataDir === data) return;
  if (!existsSync(path.join(web, "node_modules"))) die(`CHƯA CÀI website cho phiên bản plugin này. Dùng skill hutech:cai-dat.`);
  if (running) await stop(); // bản cũ còn chạy sau khi plugin cập nhật
  mkdirSync(data, { recursive: true });
  const logFile = path.join(home, "web.log");
  const log = openSync(logFile, "a");
  const child = spawn("pnpm", ["dev"], { cwd: web, detached: true, stdio: ["ignore", log, log], env: { ...process.env, HUTECH_HOME: home } });
  child.on("error", () => die("Không chạy được pnpm. Dùng skill hutech:cai-dat."));
  child.unref();
  writeFileSync(pidFile, String(child.pid));
  for (let i = 0; i < 60; i++) {
    await new Promise((r) => setTimeout(r, 1000));
    if (await alive()) return;
  }
  die(`Website không lên sau 60 giây. Xem log: ${logFile}`);
}

async function stop() {
  if (!(await alive())) return;
  const pid = existsSync(pidFile) ? Number(readFileSync(pidFile, "utf8")) : 0;
  try { process.kill(-pid || NaN, "SIGTERM"); } catch { die(`Website ở ${base} không do lệnh start bật. Tắt nó ở nơi đã bật rồi thử lại.`); }
  for (let i = 0; i < 20 && (await alive()); i++) await new Promise((r) => setTimeout(r, 250));
  if (await alive()) die("Không tắt được website.");
  rmSync(pidFile, { force: true });
}

const run = (cmd, args, opts = {}) => {
  const r = spawnSync(cmd, args, { stdio: "inherit", ...opts });
  if (r.error) die(`Không chạy được ${cmd}: ${r.error.message}`);
  if (r.status) process.exit(r.status);
};
function install() {
  mkdirSync(data, { recursive: true });
  run("pnpm", ["install", "--frozen-lockfile"], { cwd: web });
  if (!existsSync(python)) run("python3", ["-m", "venv", path.join(home, ".venv")]);
  run(python, ["-m", "pip", "install", "--quiet", "pillow"]);
  console.log(`Đã cài. Tài liệu của người dùng: ${home}`);
}
function py(script) {
  if (!existsSync(python)) die("CHƯA CÀI Python venv. Dùng skill hutech:cai-dat.");
  run(python, [path.join(plugin, "scripts", script), ...process.argv.slice(3)]);
}

const stdin = () => {
  if (process.stdin.isTTY) die("Cần nội dung từ stdin (heredoc).");
  return readFileSync(0, "utf8");
};
const jsonIn = () => { try { return JSON.parse(stdin()); } catch (e) { die(`JSON không hợp lệ: ${e.message}`); } };
/** Kết quả công cụ MCP có thể bị bọc nhiều lớp; tìm đúng phần tài liệu. */
function findDoc(v) {
  if (typeof v === "string") {
    const from = v.search(/[[{]/);
    const to = Math.max(v.lastIndexOf("}"), v.lastIndexOf("]")) + 1;
    if (from < 0) return null;
    // Cả chuỗi là JSON, hoặc JSON nằm giữa vài dòng chữ khác
    for (const s of [v, v.slice(from, to)]) {
      try { return findDoc(JSON.parse(s)); } catch { /* thử cách kế tiếp */ }
    }
    return null;
  }
  if (!v || typeof v !== "object") return null;
  if (typeof v.documentId === "string" && (v.tabs || v.body)) return v;
  for (const x of Object.values(v)) { const d = findDoc(x); if (d) return d; }
  return null;
}
async function syncDoc(id, file) {
  const doc = findDoc(file ? readFileSync(file, "utf8") : stdin());
  if (!doc) die("Không thấy tài liệu Google Doc trong dữ liệu đưa vào (có thể file bị cắt).");
  const r = await api("PUT", `essays/${id}/document`, doc);
  for (const m of r.moved) console.log(`${m.change} -> ${m.status} (duyệt qua ${m.via})`);
  printWork(r.work);
}
function printWork(w) {
  const ids = (xs) => xs.map((x) => `${x.change} = ${x.suggestionId}`).join(", ") || "không";
  console.log(`CẦN CHẤP NHẬN trong Doc: ${ids(w.accept)}`);
  console.log(`CẦN BÁC trong Doc: ${ids(w.reject)}`);
  if (w.unlinked.length) console.log(`CHƯA CÓ ĐỀ XUẤT trong Doc: ${w.unlinked.join(", ")}`);
  if (w.lost.length) console.log(`ĐỀ XUẤT BỊ XOÁ khỏi Doc, cần hỏi người viết: ${w.lost.join(", ")}`);
  for (const x of w.replies) console.log(`TRẢ LỜI TRONG DOC cho ${x.change}: ${JSON.stringify(x.replies)}`);
}
const print = (v) => console.log(JSON.stringify(v, null, 2));

async function buoc0() {
  console.log(readFileSync(rulesFile(), "utf8"));
  await start();
  const { activeEssayId: id, essays } = await api("GET", "essays");
  console.log(`===== Website: ${base} · thư mục dữ liệu: ${data} =====`);
  if (!id) return console.log("CHƯA CÓ BÀI NÀO.");
  const [essay, state, changes, questions, doc] = await Promise.all([
    api("GET", `essays/${id}`), api("GET", `essays/${id}/state`),
    api("GET", `essays/${id}/changes`), api("GET", `essays/${id}/questions`),
    api("GET", `essays/${id}/document`),
  ]);
  const by = (s) => changes.filter((c) => c.status === s);
  const revised = new Set(changes.map((c) => c.revisionOf));
  console.log(`Bài đang làm: ${JSON.stringify(essay, null, 2)}`);
  if (essays.length > 1) console.log(`Các bài khác: ${essays.filter((e) => e.id !== id).map((e) => e.id).join(", ")}`);
  console.log(`\n===== state.md =====\n${state.content || "(chưa có)"}`);
  console.log(`===== Thay đổi =====\nChờ duyệt: ${by("pending").map((c) => `${c.id} (${c.section}: ${c.reason})`).join("; ") || "không"}`);
  console.log(`Bản sao Google Doc: ${doc.syncedAt ? `đồng bộ lúc ${doc.syncedAt}` : "CHƯA CÓ"}`);
  printWork(doc.work);
  for (const c of by("needs_revision")) if (!revised.has(c.id)) console.log(`CẦN SỬA LẠI ${c.id} (${c.section}): ${c.note}`);
  if (changes.length) console.log(`Xem nội dung: node "${path.join(plugin, "scripts/hutech.mjs")}" get essays/${id}/changes`);
  console.log(`\n===== Câu hỏi mở =====`);
  const open = questions.filter((q) => q.status === "open");
  console.log(open.map((q) => `${q.id} [${q.askedTo}] ${q.question}`).join("\n") || "không");
}

const [cmd, arg] = process.argv.slice(2);
const need = () => (arg ? arg.replace(/^\/?(api\/)?/, "") : die(HELP));
if (cmd === "start") { await start(); console.log(`Website đang chạy: ${base}`); }
else if (cmd === "stop") { await stop(); console.log("Website đã tắt."); }
else if (cmd === "cai-dat") install();
else if (cmd === "bang-chung") py("bang_chung.py");
else if (cmd === "kiem-tra-nop") py("kiem_tra_nop.py");
else if (cmd === "buoc-0") await buoc0();
else if (cmd === "get") print(await api("GET", need()));
else if (cmd === "post") print(await api("POST", need(), jsonIn()));
else if (cmd === "patch") print(await api("PATCH", need(), jsonIn()));
else if (cmd === "dong-bo-doc") await syncDoc(need(), process.argv[4]);
else if (cmd === "put-state") print(await api("PUT", `essays/${need()}/state`, { content: stdin() }));
else die(HELP);
