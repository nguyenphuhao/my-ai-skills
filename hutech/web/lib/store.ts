import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import path from "node:path";
import {
  changeInput, changePatch, essayInput, evidenceInput, questionInput, slug, sourceInput,
  TRANSITIONS, STATUS_LABEL,
  type Change, type CollectionName, type Collections, type Essay, type Evidence, type Source,
} from "./schema";
import { convertDoc, DocError, type DocCopy } from "./google-doc";
import { docWork, isOpen, link, reconcile } from "./reconcile";

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

// Tài liệu nằm ngoài plugin, để cập nhật hay gỡ plugin không làm mất. Phải khớp scripts/duong-dan.mjs.
const HOME = path.resolve(/* turbopackIgnore: true */ process.env.HUTECH_HOME || path.join(homedir(), "hutech-tieu-luan"));
const DATA = path.join(HOME, "data");
const RULES = path.join(HOME, "rules.md");
const DEFAULT_RULES = path.join(process.cwd(), "../rules.md");

// Mọi lần đọc-sửa-ghi xếp hàng qua một khoá, để web và skill không đè lên nhau.
const g = globalThis as unknown as { __hutechLock?: Promise<unknown> };
function locked<T>(fn: () => Promise<T>): Promise<T> {
  const run = (g.__hutechLock ?? Promise.resolve()).then(fn, fn);
  g.__hutechLock = run.catch(() => undefined);
  return run;
}

async function writeAtomic(file: string, content: string) {
  await mkdir(path.dirname(file), { recursive: true });
  const tmp = `${file}.${randomUUID()}.tmp`;
  try {
    await writeFile(tmp, content, "utf8");
    await rename(tmp, file);
  } catch (e) {
    await rm(tmp, { force: true });
    throw e;
  }
}

async function readText(file: string): Promise<string | null> {
  try {
    return await readFile(file, "utf8");
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw e;
  }
}

async function readJson<T>(file: string, empty: T): Promise<T> {
  const raw = await readText(file);
  if (raw === null) return empty;
  try {
    return JSON.parse(raw) as T;
  } catch {
    // Không coi file hỏng là rỗng: lần ghi sau sẽ xoá mất dữ liệu.
    throw new ApiError(500, `File dữ liệu bị hỏng, cần sửa tay: ${path.relative(DATA, file)}`);
  }
}

const writeJson = (file: string, v: unknown) => writeAtomic(file, JSON.stringify(v, null, 2) + "\n");

function dir(id: string) {
  if (!slug.safeParse(id).success) throw new ApiError(400, "ID bài không hợp lệ");
  return path.join(DATA, id);
}

/* ---------- Bài ---------- */

type Index = { activeEssayId: string | null; essays: string[] };
const INDEX = path.join(DATA, "essays.json");
const readIndex = () => readJson<Index>(INDEX, { activeEssayId: null, essays: [] });

export async function getEssay(id: string): Promise<Essay> {
  const e = await readJson<Essay | null>(path.join(dir(id), "essay.json"), null);
  if (!e) throw new ApiError(404, `Không có bài "${id}"`);
  return e;
}

export async function listEssays() {
  const index = await readIndex();
  return { activeEssayId: index.activeEssayId, essays: await Promise.all(index.essays.map(getEssay)) };
}

export const createEssay = (body: unknown) =>
  locked(async () => {
    const input = essayInput.parse(body);
    const index = await readIndex();
    if (index.essays.includes(input.id)) throw new ApiError(409, `Đã có bài "${input.id}"`);
    const now = new Date().toISOString();
    const essay: Essay = { ...input, createdAt: now, updatedAt: now };
    await writeJson(path.join(dir(input.id), "essay.json"), essay);
    await writeJson(INDEX, { activeEssayId: input.id, essays: [...index.essays, input.id] });
    return essay;
  });

export const patchEssay = (id: string, body: unknown) =>
  locked(async () => {
    const { createdAt, updatedAt: _old, ...current } = await getEssay(id);
    void _old;
    if (typeof body !== "object" || body === null) throw new ApiError(400, "Body phải là object JSON");
    if ("id" in body && body.id !== id) throw new ApiError(400, "Không đổi được ID bài");
    const next = essayInput.parse({ ...current, ...body });
    const essay: Essay = { ...next, createdAt, updatedAt: new Date().toISOString() };
    await writeJson(path.join(dir(id), "essay.json"), essay);
    return essay;
  });

export const activateEssay = (id: string) =>
  locked(async () => {
    await getEssay(id);
    const index = await readIndex();
    await writeJson(INDEX, { ...index, activeEssayId: id });
    return { activeEssayId: id };
  });

/* ---------- Danh sách trong một bài ---------- */

const META = {
  changes: { prefix: "td", input: changeInput },
  sources: { prefix: "ng", input: sourceInput },
  evidence: { prefix: "bc", input: evidenceInput },
  questions: { prefix: "ch", input: questionInput },
} as const;

export function asCollection(name: string): CollectionName {
  if (!Object.hasOwn(META, name)) throw new ApiError(404, `Không có mục "${name}"`);
  return name as CollectionName;
}

const file = (id: string, c: CollectionName) => path.join(dir(id), `${c}.json`);

export async function list<C extends CollectionName>(id: string, c: C): Promise<Collections[C][]> {
  await getEssay(id);
  return readJson<Collections[C][]>(file(id, c), []);
}

async function requireIds(id: string, c: CollectionName, ids: string[]) {
  const have = new Set((await list(id, c)).map((x) => x.id));
  const missing = ids.filter((x) => !have.has(x));
  if (missing.length) throw new ApiError(400, `Không có trong ${c}: ${missing.join(", ")}`);
}

async function checkRefs(id: string, c: CollectionName, item: unknown) {
  if (c === "changes") {
    const x = item as Change;
    await requireIds(id, "sources", x.sourceIds);
    await requireIds(id, "evidence", x.evidenceIds);
    if (x.revisionOf) {
      const old = (await list(id, "changes")).find((y) => y.id === x.revisionOf);
      if (old?.status !== "needs_revision")
        throw new ApiError(400, "revisionOf phải trỏ tới một thay đổi đang ở trạng thái needs_revision");
    }
  }
  if (c === "evidence") await requireIds(id, "sources", [(item as Evidence).sourceId]);
}

export const addItem = (id: string, c: CollectionName, body: unknown) =>
  locked(async () => {
    const input = META[c].input.parse(body);
    const items = (await list(id, c)) as { id: string }[];
    await checkRefs(id, c, input);
    const n = Math.max(0, ...items.map((x) => Number(x.id.split("-")[1]) || 0)) + 1;
    const base = { id: `${META[c].prefix}-${n}`, ...input, createdAt: new Date().toISOString() };
    const item =
      c === "changes"
        ? { ...base, status: "pending", note: "", decidedVia: null, decidedAt: null, appliedAt: null, suggestionId: null }
        : base;
    let next = [...items, item];
    const doc = c === "changes" ? await getDocument(id) : null;
    if (doc) next = link(next as Change[], doc);
    await writeJson(file(id, c), next);
    return next.at(-1);
  });

function decide(change: Change, body: unknown, doc: DocCopy | null): Change {
  const p = changePatch.parse(body);
  if (!TRANSITIONS[change.status].includes(p.status))
    throw new ApiError(409, `${change.id} đang "${STATUS_LABEL[change.status]}", không chuyển sang "${STATUS_LABEL[p.status]}" được`);
  const now = new Date().toISOString();
  if (p.status === "applied" && change.suggestionId)
    throw new ApiError(409, `${change.id} có đề xuất trong Google Doc: chấp nhận đề xuất đó rồi đồng bộ lại, website tự chuyển trạng thái`);
  if (p.status === "pending" && change.suggestionId && !isOpen(change, doc))
    throw new ApiError(409, `Đề xuất của ${change.id} đã đóng trong Google Doc, không hoàn tác ở đây được`);
  if (p.status === "applied") return { ...change, status: "applied", appliedAt: now };
  if (p.status === "pending") return { ...change, status: "pending", note: "", decidedVia: null, decidedAt: null };
  if (!p.decidedVia) throw new ApiError(400, "Thiếu decidedVia (web hoặc chat)");
  const note = p.note?.trim() ?? "";
  if (p.status === "needs_revision" && !note) throw new ApiError(400, "Cần ghi chú muốn sửa lại thế nào");
  if (p.decidedVia === "chat" && !note)
    throw new ApiError(400, "Duyệt qua chat phải ghi nguyên văn lời người viết vào note");
  return { ...change, status: p.status, note, decidedVia: p.decidedVia, decidedAt: now };
}

export const patchItem = (id: string, c: CollectionName, itemId: string, body: unknown) =>
  locked(async () => {
    const items = (await list(id, c)) as (Collections[CollectionName])[];
    const i = items.findIndex((x) => x.id === itemId);
    if (i < 0) throw new ApiError(404, `Không có ${itemId}`);
    let next: Collections[CollectionName];
    if (c === "changes") next = decide(items[i] as Change, body, await getDocument(id));
    else {
      if (typeof body !== "object" || body === null) throw new ApiError(400, "Body phải là object JSON");
      const { id: keep, createdAt, ...current } = items[i];
      const input = META[c].input.parse({ ...current, ...body });
      await checkRefs(id, c, input);
      next = { id: keep, ...input, createdAt } as Source;
    }
    items[i] = next;
    await writeJson(file(id, c), items);
    return next;
  });

/* ---------- Bản sao Google Doc ---------- */

export async function getDocument(id: string) {
  await getEssay(id);
  return readJson<DocCopy | null>(path.join(dir(id), "document.json"), null);
}

export async function documentStatus(id: string) {
  const doc = await getDocument(id);
  const changes = await list(id, "changes");
  return { syncedAt: doc?.syncedAt ?? null, revisionId: doc?.revisionId ?? null, work: docWork(changes, doc) };
}

export const putDocument = (id: string, body: unknown) =>
  locked(async () => {
    const essay = await getEssay(id);
    const now = new Date().toISOString();
    let doc: DocCopy;
    try {
      doc = convertDoc(body, now);
    } catch (e) {
      throw e instanceof DocError ? new ApiError(400, e.message) : e;
    }
    if (doc.documentId !== essay.docId)
      throw new ApiError(400, `Đây là Doc ${doc.documentId}, còn bài "${id}" gắn với ${essay.docId || "(chưa có docId)"}`);
    const before = await list(id, "changes");
    const after = reconcile(before, doc, now);
    await writeJson(path.join(dir(id), "document.json"), doc);
    await writeJson(file(id, "changes"), after);
    const moved = after.filter((c, i) => c.status !== before[i].status).map((c) => ({ change: c.id, status: c.status, via: c.decidedVia }));
    return { revisionId: doc.revisionId, moved, work: docWork(after, doc) };
  });

/* ---------- state.md, rules.md, ảnh ---------- */

const markdown = (v: unknown) => {
  const content = (v as { content?: unknown } | null)?.content;
  if (typeof content !== "string" || !content.trim()) throw new ApiError(400, "Cần { content: chuỗi không rỗng }");
  return content.endsWith("\n") ? content : content + "\n";
};

export async function getState(id: string) {
  await getEssay(id);
  return (await readText(path.join(dir(id), "state.md"))) ?? "";
}
export const putState = (id: string, body: unknown) =>
  locked(async () => {
    await getEssay(id);
    await writeAtomic(path.join(dir(id), "state.md"), markdown(body));
    return { ok: true };
  });

export async function getRules() {
  const t = (await readText(RULES)) ?? (await readText(DEFAULT_RULES));
  if (t === null) throw new ApiError(500, "Không thấy rules.md");
  return t;
}
export const putRules = (body: unknown) =>
  locked(async () => {
    await writeAtomic(RULES, markdown(body));
    return { ok: true };
  });

export async function readEvidenceImage(id: string, name: string) {
  if (!/^[\w.-]+\.png$/i.test(name)) throw new ApiError(400, "Tên ảnh không hợp lệ");
  try {
    return await readFile(path.join(dir(id), "evidence", name));
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") throw new ApiError(404, `Không có ảnh ${name}`);
    throw e;
  }
}

export const evidenceDir = (id: string) => path.join(dir(id), "evidence");
export const dataDir = DATA;
