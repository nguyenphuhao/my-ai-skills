"use client";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import type { Change, Evidence, Status } from "@/lib/schema";
import { cn } from "@/lib/utils";
import { Icon } from "../icon";
import { WordDiff } from "../word-diff";

export type Decide = (change: Change, status: Status, note?: string) => Promise<void>;

const DONE: Partial<Record<Status, [string, string]>> = {
  approved: ["Đã chấp nhận.", "Claude sẽ đưa vào Google Doc."],
  rejected: ["Đã bác.", "Claude sẽ gỡ đề xuất khỏi Google Doc."],
};

export function ChangeCard({ change: c, anchored, evidence, active, asking, busy, onPick, onDecide, onEvidence }: {
  change: Change; anchored: boolean; evidence: Evidence[]; active: boolean; asking: boolean; busy: boolean;
  onPick: () => void; onDecide: Decide; onEvidence: () => void;
}) {
  const [note, setNote] = useState("");
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => { if (asking) input.current?.focus(); }, [asking]);

  if (c.status !== "pending") {
    const [title, text] = DONE[c.status] ?? ["Đã gửi:", `“${c.note}”. Claude sẽ sửa lại.`];
    return (
      <div className="flex items-center gap-2 rounded-xl bg-muted px-3.5 py-2 text-sm">
        <p className="flex-1 text-muted-foreground"><b className="font-medium text-foreground">{title}</b> {text}</p>
        <Button variant="ghost" className="px-3" disabled={busy} onClick={() => onDecide(c, "pending")}>Hoàn tác</Button>
      </div>
    );
  }

  const [verb, what] = !c.before.trim() ? ["Thêm:", `“${c.after.trim()}”`] : !c.after.trim() ? ["Xoá:", `“${c.before.trim()}”`] : ["Thay:", `“${c.before.trim()}” bằng “${c.after.trim()}”`];
  const worst = evidence.flatMap((e) => Object.values(e.checks)).some((k) => k.result !== "dat");
  const page = evidence[0]?.images[0]?.printedPage;
  return (
    <section
      id={`the-${c.id}`}
      aria-label={`Đề xuất ${c.id}`}
      onClick={onPick}
      className={cn("rounded-xl px-3.5 py-3 text-sm [overflow-wrap:anywhere]", active ? "elevation-1 bg-card" : "cursor-pointer bg-muted")}
    >
      <div className="flex items-center">
        <p className="flex-1 font-medium">Claude <span className="font-normal text-muted-foreground">{c.section}</span></p>
        <Button variant="ghost" size="icon" title="Chấp nhận (A)" aria-label="Chấp nhận đề xuất" disabled={busy} className="text-suggest-ink" onClick={(e) => { e.stopPropagation(); onDecide(c, "approved"); }}><Icon name="check" /></Button>
        <Button variant="ghost" size="icon" title="Bác (R)" aria-label="Bác đề xuất" disabled={busy} className="-mr-2 text-muted-foreground" onClick={(e) => { e.stopPropagation(); onDecide(c, "rejected"); }}><Icon name="close" /></Button>
      </div>
      {anchored ? (
        <p className={cn(!active && "line-clamp-4")}><b className="font-medium">{verb}</b> {what}</p>
      ) : (
        <>
          <WordDiff before={c.before} after={c.after} />
          <p className="mt-1 text-xs text-muted-foreground">{c.location && `${c.location}. `}Chưa thấy trong bản sao của bài.</p>
        </>
      )}
      <p className="mt-1.5 text-muted-foreground">{c.reason}</p>
      {c.revisionOf && <p className="mt-1 text-xs text-muted-foreground">Sửa lại từ {c.revisionOf}</p>}
      {evidence.length > 0 && (
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); onEvidence(); }}
          className="mt-2.5 flex min-h-11 w-full items-center gap-2.5 rounded-lg border bg-card px-2.5 py-1.5 text-left hover:bg-muted"
        >
          <Icon name="image" className="size-6 shrink-0 text-muted-foreground" />
          <span className="flex-1">Xem câu gốc{page && `, trang ${page}`}</span>
          {worst && <span className="rounded-full bg-warn px-2 text-xs leading-5 font-medium text-warn-ink">Cần xem</span>}
        </button>
      )}
      {active && (
        <form className="mt-2.5 flex gap-1.5" onSubmit={(e) => { e.preventDefault(); if (note.trim()) onDecide(c, "needs_revision", note); }}>
          <input
            ref={input}
            aria-label="Trả lời để Claude sửa lại"
            placeholder="Trả lời để Claude sửa lại"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Escape") e.currentTarget.blur(); }}
            className="h-11 min-w-0 flex-1 rounded-full border border-input bg-card px-4 outline-none focus:border-primary focus:ring-1 focus:ring-primary"
          />
          {note.trim() && <Button type="submit" className="h-11 px-4" disabled={busy}>Gửi</Button>}
        </form>
      )}
    </section>
  );
}
