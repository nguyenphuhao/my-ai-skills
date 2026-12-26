"use client";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { STATUSES, STATUS_LABEL, type Change, type Evidence, type Source, type Status } from "@/lib/schema";
import { cn } from "@/lib/utils";
import { EvidenceCard } from "./evidence-card";
import { StatusBadge } from "./status-badge";
import { WordDiff } from "./word-diff";

type Props = { essayId: string; changes: Change[]; sources: Source[]; evidence: Evidence[]; narrow?: boolean };
const DECIDED: Status[] = ["approved", "rejected", "needs_revision"];

export function ChangeReview({ essayId, changes, sources, evidence, narrow }: Props) {
  const router = useRouter();
  const [filter, setFilter] = useState<Status | "all">("pending");
  const [section, setSection] = useState("");
  const [picked, setPicked] = useState<string | null>(null);
  const [asking, setAsking] = useState(false);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const noteRef = useRef<HTMLTextAreaElement>(null);

  const sections = useMemo(() => [...new Set(changes.map((c) => c.section))], [changes]);
  const shown = useMemo(
    () => changes.filter((c) => (filter === "all" || c.status === filter) && (!section || c.section === section)),
    [changes, filter, section],
  );
  const current = shown.find((c) => c.id === picked) ?? shown[0];

  const select = useCallback((id: string | null) => {
    setPicked(id);
    setAsking(false);
    setNote("");
    setError("");
  }, []);

  const move = useCallback(
    (step: number) => {
      if (!current) return;
      const next = shown[shown.indexOf(current) + step];
      if (next) select(next.id);
    },
    [current, shown, select],
  );

  const decide = useCallback(
    async (status: Status, withNote = "") => {
      if (!current || busy) return;
      setBusy(true);
      setError("");
      try {
        const res = await fetch(`/api/essays/${essayId}/changes/${current.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status, decidedVia: "web", note: withNote }),
        });
        if (!res.ok) throw new Error((await res.json()).error);
        const i = shown.indexOf(current);
        select(filter === "all" ? current.id : ((shown[i + 1] ?? shown[i - 1])?.id ?? null));
        router.refresh();
      } catch (e) {
        setError(e instanceof Error && e.message ? e.message : "Không lưu được. Kiểm tra web còn chạy không.");
      } finally {
        setBusy(false);
      }
    },
    [busy, current, essayId, filter, router, select, shown],
  );

  useEffect(() => {
    if (asking) noteRef.current?.focus();
  }, [asking]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (e.metaKey || e.ctrlKey || e.altKey || e.repeat || t.closest("input,textarea,select,[role=dialog]")) return;
      const key = e.key.toLowerCase();
      if (key === "j") move(1);
      else if (key === "k") move(-1);
      else if (current?.status === "pending" && key === "a") decide("approved");
      else if (current?.status === "pending" && key === "r") decide("rejected");
      else if (current?.status === "pending" && key === "e") setAsking(true);
      else if (current && DECIDED.includes(current.status) && key === "u") decide("pending");
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [current, decide, move]);

  const revised = current && changes.find((c) => c.revisionOf === current.id);
  const linked = current && {
    sources: sources.filter((s) => current.sourceIds.includes(s.id)),
    evidence: evidence.filter((e) => current.evidenceIds.includes(e.id)),
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex flex-wrap items-center gap-1 border-b px-4 py-2">
        {(["pending", "approved", "needs_revision", "rejected", "applied", "all"] as const).map((f) => {
          const n = f === "all" ? changes.length : changes.filter((c) => c.status === f).length;
          return (
            <button
              key={f}
              aria-pressed={filter === f}
              onClick={() => { setFilter(f); select(null); }}
              className={cn("h-7 rounded-full px-3 text-sm text-muted-foreground hover:bg-muted", filter === f && "bg-accent font-medium text-accent-foreground")}
            >
              {f === "all" ? "Tất cả" : STATUS_LABEL[f as (typeof STATUSES)[number]]} <span className="tabular-nums">{n}</span>
            </button>
          );
        })}
        <select
          aria-label="Lọc theo mục"
          value={section}
          onChange={(e) => { setSection(e.target.value); select(null); }}
          className="ml-auto h-7 max-w-52 rounded-lg border border-input bg-card px-2 text-sm"
        >
          <option value="">Mọi mục của bài</option>
          {sections.map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>

      {!current ? (
        <p className="m-auto max-w-sm p-8 text-center text-muted-foreground">
          {changes.length ? "Không có thay đổi nào khớp bộ lọc này." : "Chưa có đề xuất nào. Khi Claude đề xuất sửa bài, thay đổi sẽ hiện ở đây để bạn duyệt."}
        </p>
      ) : (
        <div className={cn("grid min-h-0 flex-1 grid-rows-[auto_1fr]", !narrow && "md:grid-cols-[17rem_1fr] md:grid-rows-1")}>
          <ol className={cn("overflow-y-auto border-b", narrow ? "max-h-44" : "max-h-56 md:max-h-[calc(100vh-6.5rem)] md:border-r md:border-b-0")}>
            {shown.map((c) => (
              <li key={c.id}>
                <button
                  onClick={() => select(c.id)}
                  aria-current={c === current}
                  className={cn("w-full border-b px-4 py-2.5 text-left hover:bg-muted", c === current && "bg-accent hover:bg-accent")}
                >
                  <span className="flex items-center justify-between gap-2 text-sm font-medium">
                    <span className="truncate">{c.section}</span>
                    {filter === "all" && <StatusBadge status={c.status} />}
                  </span>
                  <span className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">{c.reason}</span>
                </button>
              </li>
            ))}
          </ol>

          <section className={cn("overflow-y-auto p-4", narrow ? "max-h-[calc(100vh-17rem)]" : "md:max-h-[calc(100vh-6.5rem)] md:px-8 md:py-6")}>
            <div className="mx-auto max-w-3xl">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-lg font-semibold">{current.section}</h1>
                <StatusBadge status={current.status} />
                <span className="ml-auto text-xs text-muted-foreground">{current.id}{current.revisionOf && ` · sửa lại từ ${current.revisionOf}`}</span>
              </div>
              {current.location && <p className="text-sm text-muted-foreground">{current.location}</p>}

              <div className="mt-4 rounded-xl border bg-card px-5 py-4">
                <WordDiff before={current.before} after={current.after} />
              </div>
              <p className="mt-3 text-sm"><b className="font-medium">Lý do:</b> {current.reason}</p>
              {current.note && (
                <p className="mt-2 rounded-lg bg-muted px-3 py-2 text-sm">
                  <b className="font-medium">{current.decidedVia === "chat" ? "Bạn trả lời trong chat:" : "Ghi chú của bạn:"}</b> {current.note}
                </p>
              )}
              {revised && <p className="mt-2 text-sm text-muted-foreground">Đã có bản sửa lại: {revised.id}</p>}

              <div className="sticky bottom-0 -mx-1 mt-4 bg-background/95 px-1 py-3">
                {current.status === "pending" && !asking && (
                  <div className="flex flex-wrap gap-2">
                    <Button size="lg" disabled={busy} onClick={() => decide("approved")}>Duyệt <Key>A</Key></Button>
                    <Button size="lg" variant="outline" disabled={busy} onClick={() => setAsking(true)}>Sửa lại <Key>E</Key></Button>
                    <Button size="lg" variant="destructive" disabled={busy} onClick={() => decide("rejected")}>Bác <Key>R</Key></Button>
                    <span className="ml-auto self-center text-xs text-muted-foreground">J / K: chuyển thay đổi</span>
                  </div>
                )}
                {current.status === "pending" && asking && (
                  <form onSubmit={(e) => { e.preventDefault(); decide("needs_revision", note); }} className="grid gap-2">
                    <label htmlFor="note" className="text-sm font-medium">Muốn AI sửa lại thế nào?</label>
                    <Textarea
                      id="note" ref={noteRef} value={note} onChange={(e) => setNote(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Escape") setAsking(false);
                        if (e.key === "Enter" && (e.metaKey || e.ctrlKey) && note.trim()) decide("needs_revision", note);
                      }}
                    />
                    <div className="flex gap-2">
                      <Button type="submit" disabled={busy || !note.trim()}>Gửi yêu cầu sửa <Key>⌘↵</Key></Button>
                      <Button type="button" variant="ghost" onClick={() => setAsking(false)}>Huỷ</Button>
                    </div>
                  </form>
                )}
                {DECIDED.includes(current.status) && !revised && (
                  <Button variant="outline" disabled={busy} onClick={() => decide("pending")}>Đưa về chờ duyệt <Key>U</Key></Button>
                )}
                {error && <p role="alert" className="mt-2 text-sm text-destructive">{error}</p>}
              </div>

              {!!linked?.sources.length && (
                <div className="mt-4">
                  <h2 className="text-sm font-semibold">Nguồn liên quan</h2>
                  <ul className="mt-1 grid gap-1 text-sm">
                    {linked.sources.map((s) => <li key={s.id}><SourceLink source={s} /></li>)}
                  </ul>
                </div>
              )}
              {!!linked?.evidence.length && (
                <div className="mt-5 grid gap-3">
                  <h2 className="text-sm font-semibold">Bằng chứng</h2>
                  {linked.evidence.map((e) => (
                    <EvidenceCard key={e.id} essayId={essayId} evidence={e} source={sources.find((s) => s.id === e.sourceId)} />
                  ))}
                </div>
              )}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

function Key({ children }: { children: React.ReactNode }) {
  return <kbd className="rounded border border-current/25 px-1 font-sans text-[0.7rem] opacity-75">{children}</kbd>;
}

export function sourceHref(s: Source) {
  if (s.driveFileId) return `https://drive.google.com/file/d/${s.driveFileId}/view`;
  if (s.doi) return `https://doi.org/${s.doi.replace(/^https?:\/\/(dx\.)?doi\.org\//, "")}`;
  return s.url;
}

function SourceLink({ source: s }: { source: Source }) {
  const label = `${s.authors} (${s.year}). ${s.title}`;
  const href = sourceHref(s);
  return href ? <a href={href} target="_blank" rel="noreferrer" className="text-primary underline-offset-4 hover:underline">{label}</a> : <>{label}</>;
}
