// Chạy trên bản build với thư mục dữ liệu tạm; không đụng tới tài liệu thật.
import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { request } from "node:http";
import { tmpdir } from "node:os";
import path from "node:path";
import { after, before, test } from "node:test";
import { docMau } from "./doc-mau.mjs";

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
  assert.match(out.stdout, new RegExp(`CHƯA CÓ ĐỀ XUẤT trong Doc: .*${c.id}`));
  assert.match(out.stdout, /dấu \$HOME và "nháy"/);
  const bad = cli(["patch", `essays/thu/changes/${c.id}`], '{"status":"rejected","decidedVia":"web"}');
  assert.notEqual(bad.status, 0);
  assert.match(bad.stderr, /Đã duyệt/);
});

test("đồng bộ Google Doc: gắn đề xuất và đối chiếu quyết định hai chiều", async () => {
  await api("POST", "essays", { id: "doc", title: "Bài có Doc", subject: "Môn", docId: "DOC1" });
  const add = async (b, a) => (await api("POST", "essays/doc/changes", { section: "1", before: b, after: a, reason: "thử" })).json.id;
  const [web, docs, bac, cho] = [await add("một", "hai"), await add("ba", "bốn"), await add("năm", "sáu"), await add("", "câu thêm")];
  const get = async (id) => (await api("GET", "essays/doc/changes")).json.find((c) => c.id === id);
  const thay = (id, b, a) => [{ ins: id, t: a }, { del: id, t: b }];
  const p = [{ h: "Mở đầu" }, ["x ", ...thay("s1", "một", "hai"), " y ", ...thay("s2", "ba", "bốn")], [...thay("s3", "năm", "sáu"), { ins: "s4", t: " câu thêm" }]];

  // Lần đầu: bốn đề xuất còn mở, website tự gắn
  let r = await api("PUT", "essays/doc/document", docMau("DOC1", p));
  assert.equal(r.status, 200, JSON.stringify(r.json));
  assert.deepEqual(await Promise.all([web, docs, bac, cho].map(async (x) => (await get(x)).suggestionId)), ["s1", "s2", "s3", "s4"]);

  const saved = JSON.parse(readFileSync(path.join(data, "doc/document.json"), "utf8"));
  assert.deepEqual(saved.blocks[1].runs.slice(1, 3).map((r) => r.t), ["một", "hai"], "chữ cũ trước, chữ mới sau");

  // Quyết định trên website thành việc cần làm trong Doc; không tự đánh dấu đã áp dụng được
  await api("PATCH", `essays/doc/changes/${web}`, { status: "approved", decidedVia: "web" });
  await api("PATCH", `essays/doc/changes/${bac}`, { status: "rejected", decidedVia: "web" });
  assert.equal((await api("PATCH", `essays/doc/changes/${web}`, { status: "applied" })).status, 409);
  const w = (await api("GET", "essays/doc/document")).json.work;
  assert.deepEqual([w.accept, w.reject], [[{ change: web, suggestionId: "s1" }], [{ change: bac, suggestionId: "s3" }]]);

  // Claude làm xong s1, s3; người viết tự chấp nhận s2 trong Docs
  r = await api("PUT", "essays/doc/document", docMau("DOC1", [{ h: "Mở đầu" }, ["x hai y bốn"], ["năm", { ins: "s4", t: " câu thêm" }]], [["s1", "ACCEPTED"], ["s2", "ACCEPTED"], ["s3", "REJECTED"], ["s4", "OPEN"]]));
  assert.deepEqual([(await get(web)).status, (await get(web)).decidedVia], ["applied", "web"]);
  assert.deepEqual([(await get(docs)).status, (await get(docs)).decidedVia], ["applied", "docs"]);
  assert.equal((await get(bac)).status, "rejected");
  assert.equal((await get(cho)).status, "pending");
  assert.deepEqual([r.json.work.accept, r.json.work.reject], [[], []]);
  assert.equal((await api("PATCH", `essays/doc/changes/${bac}`, { status: "pending" })).status, 409, "đề xuất đã đóng thì không hoàn tác");

  // Người viết xoá đề xuất s4 khỏi Doc: báo để hỏi, không đoán
  r = await api("PUT", "essays/doc/document", docMau("DOC1", [["x hai y bốn"]], [["s1", "ACCEPTED"]]));
  assert.deepEqual(r.json.work.lost, [cho]);
});

test("đồng bộ Google Doc: duyệt trong Docs trước lần đồng bộ đầu, và dữ liệu sai", async () => {
  const c = (await api("POST", "essays/doc/changes", { section: "1", before: "cũ", after: "mới", reason: "thử" })).json.id;
  const dong = docMau("DOC1", [["mới"]], [["s9", "ACCEPTED", "Replace: “cũ” with “mới”"]]);
  // Kết quả công cụ MCP bọc trong khối chữ, như file Claude Code lưu ra
  const out = cli(["dong-bo-doc", "doc"], JSON.stringify([{ type: "text", text: JSON.stringify({ content: dong }) }]));
  assert.equal(out.status, 0, out.stderr);
  assert.match(out.stdout, new RegExp(`${c} -> applied \\(duyệt qua docs\\)`));
  const raw = JSON.stringify({ content: dong });
  for (const form of [raw, JSON.stringify(raw), `Kết quả:\n${raw}\n(hết)`]) assert.equal(cli(["dong-bo-doc", "doc"], form).status, 0, form.slice(0, 40));
  assert.equal((await api("PUT", "essays/doc/document", { ...dong, documentId: "KHAC" })).status, 400);
  assert.equal((await api("PUT", "essays/doc/document", { ...dong, suggestionsViewMode: "PREVIEW_WITHOUT_SUGGESTIONS" })).status, 400);
  assert.notEqual(cli(["dong-bo-doc", "doc"], '{"documentId":"DOC1","ta').status, 0, "file bị cắt");
});

test("sửa quy tắc trên web: lưu ở thư mục người dùng, hook đọc bản đó", async () => {
  assert.match((await api("GET", "rules")).json.content, /Không phỏng đoán/, "chưa sửa thì dùng bản gốc của plugin");
  await api("PUT", "rules", { content: "# Mới" });
  assert.equal(readFileSync(rules, "utf8"), "# Mới\n");
  assert.doesNotMatch(readFileSync(path.join(plugin, "rules.md"), "utf8"), /# Mới/);
  assert.equal((await api("PUT", "rules", { content: "  " })).status, 400);
});

test("hook chỉ nạp lại cho phiên đã dùng hutech, và không vượt 10.000 ký tự", async () => {
  await api("POST", "essays/thu/activate", {});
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
