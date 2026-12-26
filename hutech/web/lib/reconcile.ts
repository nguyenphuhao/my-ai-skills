import type { DocCopy } from "./google-doc";
import type { Change } from "./schema";

const norm = (s: string) => s.normalize("NFC").replace(/\s+/g, " ").trim();

/** Gắn thay đổi với đề xuất trong Doc có đúng chữ cũ và chữ mới. */
export function link(changes: Change[], doc: DocCopy): Change[] {
  const taken = new Set(changes.map((c) => c.suggestionId).filter(Boolean));
  return changes.map((c) => {
    if (c.suggestionId || c.status === "applied") return c;
    const hits = Object.entries(doc.suggestions).filter(
      ([id, s]) => !taken.has(id) && norm(s.before) === norm(c.before) && norm(s.after) === norm(c.after),
    );
    // Ưu tiên đề xuất còn mở; đề xuất đã đóng từ trước không thuộc về thay đổi mới.
    const hit = hits.find(([, s]) => s.status === "OPEN") ?? (c.status === "pending" ? hits.at(-1) : undefined);
    if (!hit) return c;
    taken.add(hit[0]);
    return { ...c, suggestionId: hit[0] };
  });
}

/** Google Doc là bản gốc: quyết định trong Doc thắng quyết định trên website. */
export function reconcile(changes: Change[], doc: DocCopy, now: string): Change[] {
  return link(changes, doc).map((c) => {
    const s = c.suggestionId ? doc.suggestions[c.suggestionId]?.status : undefined;
    if (s === "ACCEPTED" && c.status !== "applied")
      return c.status === "approved"
        ? { ...c, status: "applied", appliedAt: now }
        : { ...c, status: "applied", appliedAt: now, decidedAt: now, decidedVia: "docs", note: "" };
    if (s === "REJECTED" && (c.status === "pending" || c.status === "approved"))
      return { ...c, status: "rejected", decidedAt: now, decidedVia: "docs", note: "" };
    return c;
  });
}

export const isOpen = (c: Change, doc: DocCopy | null) =>
  !!c.suggestionId && doc?.suggestions[c.suggestionId]?.status === "OPEN";

/** Việc Claude còn phải làm trong Google Doc theo quyết định trên website. */
export function docWork(changes: Change[], doc: DocCopy | null) {
  const pick = (ok: (c: Change) => boolean) =>
    changes.filter((c) => ok(c) && isOpen(c, doc)).map((c) => ({ change: c.id, suggestionId: c.suggestionId! }));
  return {
    accept: pick((c) => c.status === "approved"),
    reject: pick((c) => c.status === "rejected" || c.status === "needs_revision"),
    /** Chưa có đề xuất tương ứng trong Doc. */
    unlinked: changes.filter((c) => !c.suggestionId && (c.status === "pending" || c.status === "approved")).map((c) => c.id),
    /** Đề xuất từng gắn nhưng không còn trong Doc (bị xoá). */
    lost: changes
      .filter((c) => doc && c.suggestionId && !doc.suggestions[c.suggestionId] && (c.status === "pending" || c.status === "approved"))
      .map((c) => c.id),
    replies: changes.flatMap((c) => {
      const r = c.suggestionId ? doc?.suggestions[c.suggestionId]?.replies : undefined;
      return r?.length && c.status === "pending" ? [{ change: c.id, replies: r }] : [];
    }),
  };
}
