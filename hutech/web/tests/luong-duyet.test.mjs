// Chạy trên bản build với thư mục dữ liệu tạm; không đụng tới tài liệu thật.
import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { request } from "node:http";
import { tmpdir } from "node:os";
import path from "node:path";
import { after, before, test } from "node:test";

const tmp = mkdtempSync(path.join(tmpdir(), "hutech-"));
const data = path.join(tmp, "data");
const rules = path.join(tmp, "rules.md");
const PORT = 3941;
const URL_ = `http://localhost:${PORT}`;
const plugin = path.resolve(import.meta.dirname, "../..");
let server;

const api = async (method, p, body, headers = { "Content-Type": "application/json" }) => {
  const r = await fetch(`${URL_}/api/${p}`, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  return { status: r.status, json: await r.json() };
};
const cli = (args, input = "") =>
  spawnSync("node", [path.join(plugin, "scripts/hutech.mjs"), ...args], { input, encoding: "utf8", env: { ...process.env, HUTECH_URL: URL_, HUTECH_HOME: tmp } });
const change = (n, extra = {}) => ({ section: "Mở đầu", before: `cũ ${n}`, after: `mới ${n}`, reason: "thử", ...extra });

before(async () => {
  server = spawn("node_modules/.bin/next", ["start", "-H", "localhost", "-p", String(PORT)], {
    env: { ...process.env, HUTECH_HOME: tmp }, stdio: "ignore",
  });
  for (let i = 0; i < 60; i++) {
    try { if ((await fetch(`${URL_}/api/health`)).ok) return; } catch { /* chưa lên */ }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error("server không lên");
});
after(() => { server?.kill(); rmSync(tmp, { recursive: true, force: true }); });

test("tạo bài và từ chối dữ liệu sai", async () => {
  assert.equal((await api("POST", "essays", { id: "thu", title: "Bài thử", subject: "Môn thử" })).status, 201);
  assert.equal((await api("POST", "essays", { id: "thu", title: "x", subject: "y" })).status, 409);
  assert.equal((await api("POST", "essays", { id: "../x", title: "x", subject: "y" })).status, 400);
  assert.equal((await api("PATCH", "essays/thu", { docId: "https://docs.google.com/x" })).status, 400);
  assert.equal((await api("PATCH", "essays/thu", { step: 4 })).json.step, 4);
  assert.equal((await api("GET", "essays/khong-co")).status, 404);
});

test("chỉ thay đổi đã duyệt mới áp dụng được", async () => {
  const c = (await api("POST", "essays/thu/changes", change(1))).json;
  const p = `essays/thu/changes/${c.id}`;
  assert.equal(c.status, "pending");
  assert.equal((await api("PATCH", p, { status: "applied" })).status, 409);
  assert.equal((await api("PATCH", p, { status: "approved" })).status, 400, "thiếu decidedVia");
  assert.equal((await api("PATCH", p, { status: "approved", decidedVia: "chat" })).status, 400, "duyệt qua chat phải có lời gốc");
  assert.equal((await api("PATCH", p, { status: "approved", decidedVia: "web", after: "lén đổi" })).status, 400);
  assert.equal((await api("PATCH", p, { status: "approved", decidedVia: "web" })).json.status, "approved");
  assert.ok((await api("PATCH", p, { status: "applied" })).json.appliedAt);
  assert.equal((await api("PATCH", p, { status: "pending" })).status, 409, "đã áp dụng thì không quay lại");
});

test("bản sửa lại phải trỏ tới mục đang cần sửa", async () => {
  const c = (await api("POST", "essays/thu/changes", change(2))).json;
  assert.equal((await api("POST", "essays/thu/changes", change(3, { revisionOf: c.id }))).status, 400);
  assert.equal((await api("PATCH", `essays/thu/changes/${c.id}`, { status: "needs_revision", decidedVia: "web" })).status, 400);
  await api("PATCH", `essays/thu/changes/${c.id}`, { status: "needs_revision", decidedVia: "web", note: "ngắn hơn" });
  assert.equal((await api("POST", "essays/thu/changes", change(3, { revisionOf: c.id }))).status, 201);
});

test("không trỏ tới nguồn không có", async () => {
  assert.equal((await api("POST", "essays/thu/changes", change(4, { sourceIds: ["ng-99"] }))).status, 400);
});

test("ghi cùng lúc không mất dữ liệu", async () => {
  const n = (await api("GET", "essays/thu/questions")).json.length;
  await Promise.all(Array.from({ length: 40 }, (_, i) => api("POST", "essays/thu/questions", { question: `câu ${i}` })));
  const qs = (await api("GET", "essays/thu/questions")).json;
  assert.equal(qs.length, n + 40);
  assert.equal(new Set(qs.map((q) => q.id)).size, qs.length);
  assert.deepEqual(readdirSync(path.join(data, "thu")).filter((f) => f.endsWith(".tmp")), []);
});

test("file hỏng thì báo lỗi, không ghi đè", async () => {
  const f = path.join(data, "thu/sources.json");
  writeFileSync(f, "{hỏng");
  const src = { authors: "A", year: "2020", title: "T", primary: true };
  assert.equal((await api("POST", "essays/thu/sources", src)).status, 500);
  assert.equal(readFileSync(f, "utf8"), "{hỏng");
  rmSync(f);
});

test("trang web lạ không gọi được API", async () => {
  const body = { question: "x" };
  assert.equal((await api("POST", "essays/thu/questions", body, { "Content-Type": "text/plain" })).status, 403);
  assert.equal((await api("POST", "essays/thu/questions", body, { "Content-Type": "application/json", Origin: "https://evil.example" })).status, 403);
  const status = await new Promise((ok, no) =>
    request({ host: "localhost", port: PORT, path: "/api/essays", headers: { Host: "evil.example" } }, (r) => { r.resume(); ok(r.statusCode); }).on("error", no).end());
  assert.equal(status, 403);
});

test("hutech.mjs đọc được quyết định và ghi state.md", async () => {
  const c = (await api("POST", "essays/thu/changes", change(5))).json;
  await api("PATCH", `essays/thu/changes/${c.id}`, { status: "approved", decidedVia: "web" });
  assert.equal(cli(["put-state", "thu"], "- Bước 4, dấu $HOME và \"nháy\"\n").status, 0);
  const out = cli(["buoc-0"]);
  assert.equal(out.status, 0, out.stderr);
  assert.match(out.stdout, new RegExp(`ĐÃ DUYỆT, CHƯA ÁP DỤNG: .*${c.id}`));
  assert.match(out.stdout, /dấu \$HOME và "nháy"/);
  const bad = cli(["patch", `essays/thu/changes/${c.id}`], '{"status":"rejected","decidedVia":"web"}');
  assert.notEqual(bad.status, 0);
  assert.match(bad.stderr, /Đã duyệt/);
});

test("sửa quy tắc trên web: lưu ở thư mục người dùng, hook đọc bản đó", async () => {
  assert.match((await api("GET", "rules")).json.content, /Không phỏng đoán/, "chưa sửa thì dùng bản gốc của plugin");
  await api("PUT", "rules", { content: "# Mới" });
  assert.equal(readFileSync(rules, "utf8"), "# Mới\n");
  assert.doesNotMatch(readFileSync(path.join(plugin, "rules.md"), "utf8"), /# Mới/);
  assert.equal((await api("PUT", "rules", { content: "  " })).status, 400);
});

test("hook chỉ nạp lại cho phiên đã dùng hutech, và không vượt 10.000 ký tự", () => {
  const transcript = path.join(tmp, "t.jsonl");
  const run = () => spawnSync("node", [path.join(plugin, "hooks/nap-lai.mjs")], {
    input: JSON.stringify({ source: "compact", transcript_path: transcript }), encoding: "utf8", env: { ...process.env, HUTECH_HOME: tmp },
  }).stdout;
  writeFileSync(transcript, '{"text":"có nhắc hutech:tieu-luan trong danh sách skill"}\n');
  assert.equal(run(), "");
  writeFileSync(transcript, '{"input":{"skill":"hutech:tieu-luan"}}\n');
  assert.match(run(), /# Mới[\s\S]*Bước 4/);
  writeFileSync(path.join(data, "thu/state.md"), "dài ".repeat(5000));
  const long = run();
  assert.ok(long.length < 10_000, String(long.length));
  assert.match(long, /BỊ CẮT/);
});
