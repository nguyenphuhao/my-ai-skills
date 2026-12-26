import type { Block, DocCopy } from "./google-doc";
import { allRuns } from "./google-doc";
import { isOpen } from "./reconcile";
import type { Change } from "./schema";

export type Heading = { id: string; text: string; level: number; changeIds: string[] };

/** Dàn ý của bài, kèm những thay đổi nằm trong từng mục. */
export function outline(doc: DocCopy | null, changes: Change[]): Heading[] {
  const bySuggestion = new Map(changes.map((c) => [c.suggestionId, c.id]));
  const out: Heading[] = [];
  doc?.blocks.forEach((b, i) => {
    if (b.kind === "text" && b.heading)
      out.push({ id: `muc-${i}`, text: b.runs.map((r) => (r.ins ? "" : r.t)).join(""), level: b.heading, changeIds: [] });
    const cur = out.at(-1);
    if (!cur) return;
    for (const r of allRuns([b])) {
      const c = bySuggestion.get(r.ins ?? r.del ?? "");
      if (c && !cur.changeIds.includes(c)) cur.changeIds.push(c);
    }
  });
  return out;
}

/** Thay đổi còn cần hiện cạnh bài, theo thứ tự xuất hiện trong bài; chưa có chỗ thì lên đầu. */
export function visibleChanges(doc: DocCopy | null, changes: Change[]) {
  const order = new Map<string, number>();
  if (doc) for (const r of allRuns(doc.blocks)) for (const id of [r.ins, r.del]) if (id && !order.has(id)) order.set(id, order.size);
  const at = (c: Change) => (c.suggestionId ? (order.get(c.suggestionId) ?? -1) : -1);
  return changes
    .filter((c) => c.status === "pending" || c.status === "approved" || isOpen(c, doc) || (!c.suggestionId && c.status === "needs_revision" && !changes.some((x) => x.revisionOf === c.id)))
    .map((c) => ({ change: c, anchored: at(c) >= 0 }))
    .sort((a, b) => at(a.change) - at(b.change));
}

export const previewText = (blocks: Block[]) =>
  blocks.flatMap((b, i) => (b.kind === "text" ? [{ key: i, heading: b.heading > 0, runs: b.runs }] : []));

/** Số ngày còn lại theo lịch Việt Nam. */
export function daysLeft(due: string) {
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh" }).format(new Date());
  return Math.round((Date.parse(due) - Date.parse(today)) / 86_400_000);
}
export const dueText = (due: string) => {
  if (!due) return "chưa có hạn nộp";
  const n = daysLeft(due);
  return n < 0 ? `quá hạn ${-n} ngày` : n === 0 ? "nộp hôm nay" : `còn ${n} ngày`;
};
export const clock = (iso: string) =>
  new Intl.DateTimeFormat("vi", { timeZone: "Asia/Ho_Chi_Minh", hour: "2-digit", minute: "2-digit", day: "2-digit", month: "2-digit" }).format(new Date(iso));
