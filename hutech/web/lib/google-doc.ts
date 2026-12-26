/** Đổi kết quả đọc Google Doc (documents.get) thành bản sao gọn để hiện trên website. */

export type Run = { t: string; b?: true; i?: true; sup?: true; ins?: string; del?: string };
export type Block =
  | { kind: "text"; heading: number; align?: "center" | "right"; bullet?: true; runs: Run[] }
  | { kind: "table"; rows: Block[][][] }
  | { kind: "break" };

export type DocSuggestion = {
  status: "OPEN" | "ACCEPTED" | "REJECTED" | string;
  before: string;
  after: string;
  /** Lời người viết trả lời ngay trên đề xuất trong Google Docs, nguyên dạng API trả về. */
  replies: unknown[];
};
export type DocCopy = {
  documentId: string;
  revisionId: string;
  title: string;
  syncedAt: string;
  blocks: Block[];
  suggestions: Record<string, DocSuggestion>;
};

/* eslint-disable @typescript-eslint/no-explicit-any -- JSON của Google, chỉ đọc vài trường */

const first = (x: unknown) => (Array.isArray(x) && typeof x[0] === "string" ? x[0] : undefined);

function runs(elements: any[]): Run[] {
  const out: Run[] = [];
  for (const e of elements ?? []) {
    const t = e.textRun;
    if (!t) {
      if (e.inlineObjectElement) out.push({ t: "[Hình]" });
      else if (e.footnoteReference) out.push({ t: e.footnoteReference.footnoteNumber ?? "*", sup: true });
      continue;
    }
    const text = String(t.content ?? "").replace(/\n$/, "").replace(/\u000b/g, "\n");
    if (!text) continue;
    const s = t.textStyle ?? {};
    const r: Run = { t: text };
    if (s.bold || s.weightedFontFamily?.weight >= 600) r.b = true;
    if (s.italic) r.i = true;
    if (s.baselineOffset === "SUPERSCRIPT") r.sup = true;
    const ins = first(t.suggestedInsertionIds);
    const del = first(t.suggestedDeletionIds);
    if (ins) r.ins = ins;
    if (del) r.del = del;
    out.push(r);
  }
  // API trả chữ mới trước chữ cũ; người đọc quen thấy chữ cũ trước.
  const id = (r: Run) => r.ins ?? r.del;
  for (let i = 0; i < out.length; ) {
    let j = i + 1;
    while (j < out.length && id(out[i]) && id(out[j]) === id(out[i])) j++;
    const group = out.slice(i, j);
    out.splice(i, j - i, ...group.filter((r) => r.del), ...group.filter((r) => !r.del));
    i = j;
  }
  return out;
}

function blocks(content: any[]): Block[] {
  const out: Block[] = [];
  for (const c of content ?? []) {
    if (c.paragraph) {
      const p = c.paragraph;
      if (p.elements?.some((e: any) => e.pageBreak)) out.push({ kind: "break" });
      const style: string = p.paragraphStyle?.namedStyleType ?? "";
      const b: Block = {
        kind: "text",
        heading: style === "TITLE" ? 1 : Number(/^HEADING_(\d)$/.exec(style)?.[1] ?? 0),
        runs: runs(p.elements),
      };
      if (p.paragraphStyle?.alignment === "CENTER") b.align = "center";
      if (p.paragraphStyle?.alignment === "END") b.align = "right";
      if (p.bullet) b.bullet = true;
      if (b.runs.length) out.push(b);
    } else if (c.table) {
      out.push({ kind: "table", rows: (c.table.tableRows ?? []).map((r: any) => (r.tableCells ?? []).map((x: any) => blocks(x.content))) });
    } else if (c.tableOfContents) {
      out.push(...blocks(c.tableOfContents.content).map((b) => (b.kind === "text" ? { ...b, heading: 0 } : b)));
    }
  }
  return out;
}

export function* allRuns(bs: Block[]): Generator<Run> {
  for (const b of bs) {
    if (b.kind === "text") yield* b.runs;
    if (b.kind === "table") for (const row of b.rows) for (const cell of row) yield* allRuns(cell);
  }
}

/** Đề xuất đã đóng không còn dấu trong bài, chỉ còn câu tóm tắt: Replace: “a” with “b”. */
function fromSummary(s: string) {
  const m = /^\w+: “([\s\S]*)” with “([\s\S]*)”$/.exec(s);
  if (m) return { before: m[1], after: m[2] };
  const one = /^(\w+): “([\s\S]*)”$/.exec(s);
  if (one?.[1] === "Add") return { before: "", after: one[2] };
  if (one?.[1] === "Delete") return { before: one[2], after: "" };
  return { before: "", after: "" };
}

export class DocError extends Error {}

export function convertDoc(raw: any, now: string): DocCopy {
  if (typeof raw?.documentId !== "string") throw new DocError("Không phải kết quả đọc Google Doc");
  if (raw.suggestionsViewMode !== "SUGGESTIONS_INLINE" || raw.commentsViewMode !== "COMMENTS_VIEW_MODE_INCLUDED")
    throw new DocError("Phải đọc Doc với suggestionsViewMode = SUGGESTIONS_INLINE và commentsIncluded = true");

  const flat = (tabs: any[]): any[] => (tabs ?? []).flatMap((t) => [t, ...flat(t.childTabs)]);
  const bodies = raw.tabs ? flat(raw.tabs).map((t) => t.documentTab?.body) : [raw.body];
  const bs = bodies.flatMap((b) => blocks(b?.content));

  const marks: Record<string, { before: string; after: string }> = {};
  for (const r of allRuns(bs)) {
    if (r.ins) (marks[r.ins] ??= { before: "", after: "" }).after += r.t;
    if (r.del) (marks[r.del] ??= { before: "", after: "" }).before += r.t;
  }
  const suggestions: DocCopy["suggestions"] = {};
  for (const [id, m] of Object.entries(marks)) suggestions[id] = { status: "OPEN", ...m, replies: [] };
  for (const s of raw.suggestions ?? []) {
    const replies = (s.replies ?? []).filter((r: any) => !["ACCEPT", "REJECT"].includes(r.suggestionAction));
    suggestions[s.suggestionId] = { status: s.status, ...(marks[s.suggestionId] ?? fromSummary(s.summaryText ?? "")), replies };
  }
  return { documentId: raw.documentId, revisionId: raw.revisionId ?? "", title: raw.title ?? "", syncedAt: now, blocks: bs, suggestions };
}
