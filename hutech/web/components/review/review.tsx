"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import type { DocCopy } from "@/lib/google-doc";
import type { Change, Essay, Evidence, Question, Source } from "@/lib/schema";
import { cn } from "@/lib/utils";
import { outline, visibleChanges } from "@/lib/view";
import { Icon, type IconName } from "../icon";
import { ChangeCard, type Decide } from "./change-card";
import { DocPage } from "./doc-page";
import { PANEL_TITLE, SidePanel, type Panel } from "./side-panel";

const RAIL: { id: Panel | null; label: string; icon: IconName }[] = [
  { id: null, label: "Đề xuất", icon: "comment" },
  { id: "evidence", label: PANEL_TITLE.evidence, icon: "image" },
  { id: "sources", label: PANEL_TITLE.sources, icon: "book" },
  { id: "progress", label: PANEL_TITLE.progress, icon: "checklist" },
];
const GAP = 12;

export function Review({ essay, doc, changes, evidence, sources, questions, due, sync }: {
  essay: Essay; doc: DocCopy | null; changes: Change[]; evidence: Evidence[]; sources: Source[]; questions: Question[]; due: string; sync: string;
}) {
  const router = useRouter();
  const [panel, setPanel] = useState<Panel | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [tops, setTops] = useState<Record<string, number>>({});
  const [height, setHeight] = useState(0);
  const stage = useRef<HTMLDivElement>(null);
  const cards = useRef(new Map<string, HTMLElement>());

  const shown = useMemo(() => visibleChanges(doc, changes), [doc, changes]);
  const headings = useMemo(() => outline(doc, changes), [doc, changes]);
  const bySuggestion = useMemo(() => new Map(changes.flatMap((c) => (c.suggestionId ? [[c.suggestionId, c] as const] : []))), [changes]);
  const pending = useMemo(() => shown.filter((x) => x.change.status === "pending").map((x) => x.change), [shown]);
  const current = shown.find((x) => x.change.id === picked)?.change ?? pending[0] ?? null;
  const active = current?.id ?? null;

  const markOf = useCallback(
    (c: Change) => (c.suggestionId ? stage.current?.querySelector<HTMLElement>(`[data-s="${CSS.escape(c.suggestionId)}"]`) : null) ?? null,
    [],
  );

  const pick = useCallback((id: string, scroll = false) => {
    setPicked(id);
    setAsking(false);
    setError("");
    if (!scroll) return;
    const c = changes.find((x) => x.id === id);
    const target = (c && markOf(c)) ?? cards.current.get(id);
    target?.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, [changes, markOf]);
  const onPick = useCallback((id: string) => pick(id), [pick]);

  const step = useCallback((dir: number) => {
    if (!pending.length) return;
    const i = pending.findIndex((c) => c.id === active);
    pick(pending[i < 0 ? 0 : (i + dir + pending.length) % pending.length].id, true);
  }, [active, pending, pick]);

  const decide: Decide = useCallback(async (change, status, note = "") => {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`/api/essays/${essay.id}/changes/${change.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, decidedVia: "web", note }),
      });
      if (!res.ok) throw new Error((await res.json()).error);
      const i = pending.findIndex((c) => c.id === change.id);
      const next = status === "pending" ? change : (pending[i + 1] ?? pending[i - 1]);
      setPicked(next?.id ?? null);
      setAsking(false);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error && e.message ? e.message : "Không lưu được. Kiểm tra website còn chạy không.");
    } finally {
      setBusy(false);
    }
  }, [busy, essay.id, pending, router]);

  // Thẻ nằm ngang với chỗ sửa; thẻ đang chọn giữ đúng vị trí, thẻ khác tránh ra.
  const place = useCallback(() => {
    const box = stage.current;
    if (!box) return;
    const zero = box.getBoundingClientRect().top;
    const items = shown.flatMap(({ change }) => {
      const el = cards.current.get(change.id);
      const mark = markOf(change);
      return el ? [{ id: change.id, h: el.offsetHeight + GAP, want: mark ? Math.max(0, mark.getBoundingClientRect().top - zero - 14) : 0 }] : [];
    });
    const out: Record<string, number> = {};
    const a = Math.max(0, items.findIndex((x) => x.id === active));
    if (items.length) {
      const room = items.slice(0, a).reduce((n, x) => n + x.h, 0);
      let y = Math.max(items[a].want, room);
      out[items[a].id] = y;
      for (let i = a - 1; i >= 0; i--) out[items[i].id] = y = Math.min(items[i].want, y - items[i].h);
      // Chồng thẻ phía trên không được tràn lên khỏi trang
      for (let i = 0, floor = 0; i < a; i++) { out[items[i].id] = Math.max(out[items[i].id], floor); floor = out[items[i].id] + items[i].h; }
      let end = out[items[a].id] + items[a].h;
      for (let i = a + 1; i < items.length; i++) { out[items[i].id] = Math.max(items[i].want, end); end = out[items[i].id] + items[i].h; }
      setHeight(end);
    }
    setTops((old) => (Object.keys(out).length === Object.keys(old).length && Object.entries(out).every(([k, v]) => old[k] === v) ? old : out));
  }, [active, markOf, shown]);

  useLayoutEffect(() => {
    place();
    const ro = new ResizeObserver(place);
    if (stage.current) ro.observe(stage.current);
    for (const el of cards.current.values()) ro.observe(el);
    return () => ro.disconnect();
  }, [place, panel]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (e.metaKey || e.ctrlKey || e.altKey || e.repeat || t.closest("input,textarea,select,[role=dialog]")) return;
      const key = e.key.toLowerCase();
      if (key === "j") step(1);
      else if (key === "k") step(-1);
      else if (key === "u" && current && current.status !== "pending") decide(current, "pending");
      else if (current?.status === "pending" && key === "a") decide(current, "approved");
      else if (current?.status === "pending" && key === "r") decide(current, "rejected");
      else if (current?.status === "pending" && key === "e") { setPanel(null); setAsking(true); }
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [current, decide, step]);

  const here = headings.findLast((h) => active && h.changeIds.includes(active))?.id;

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-20 flex flex-wrap items-center gap-x-4 gap-y-1 bg-background px-4 py-2">
        <Link href="/" aria-label="Về danh sách bài" className="grid size-11 place-items-center rounded-lg">
          {/* eslint-disable-next-line @next/next/no-img-element -- logo svg tĩnh */}
          <img src="/logo.svg" alt="" className="size-9" />
        </Link>
        <div className="min-w-0 flex-[1_1_16rem]">
          <h1 className="truncate text-lg leading-6">{essay.title}</h1>
          <p className="text-[0.8125rem] text-muted-foreground">{essay.subject} · {due} · {sync}</p>
        </div>
        <div className="flex flex-wrap items-center gap-1">
          <span className="mr-1 text-sm text-muted-foreground">{pending.length ? `Còn ${pending.length} đề xuất` : "Không còn đề xuất nào"}</span>
          <Button variant="ghost" size="icon" title="Đề xuất trước (K)" aria-label="Đề xuất trước" className="text-foreground" disabled={!pending.length} onClick={() => step(-1)}><Icon name="up" /></Button>
          <Button variant="ghost" size="icon" title="Đề xuất sau (J)" aria-label="Đề xuất sau" className="text-foreground" disabled={!pending.length} onClick={() => step(1)}><Icon name="down" /></Button>
          {essay.docId && (
            <a href={`https://docs.google.com/document/d/${essay.docId}/edit`} target="_blank" rel="noreferrer" className={buttonVariants({ variant: "secondary" })}>Mở trong Google Docs</a>
          )}
        </div>
      </header>

      {error && <p role="alert" className="mx-4 rounded-lg bg-warn px-4 py-2 text-sm text-warn-ink">{error}</p>}

      <div className="flex flex-1 flex-col-reverse min-[940px]:flex-row min-[940px]:items-start">
        <nav aria-label="Dàn ý" className="sticky top-16 hidden max-h-[calc(100vh-4rem)] w-56 shrink-0 overflow-y-auto pt-6 pr-1 pb-6 pl-4 min-[1240px]:block">
          <h2 className="mb-2 px-3 text-[0.8125rem] font-medium text-muted-foreground">Dàn ý</h2>
          {headings.length === 0 && <p className="px-3 text-sm text-muted-foreground">Doc chưa có tiêu đề nào.</p>}
          {headings.map((h) => {
            const n = h.changeIds.filter((id) => pending.some((c) => c.id === id)).length;
            return (
              <a key={h.id} href={`#${h.id}`} aria-current={h.id === here ? "location" : undefined} style={{ paddingLeft: `${0.75 + Math.max(0, h.level - 1) * 0.6}rem` }}
                className={cn("flex min-h-10 items-center justify-between gap-2 rounded-[20px] py-1.5 pr-3 text-sm leading-5 hover:bg-muted", h.id === here && "bg-accent font-medium hover:bg-accent")}>
                <span className="line-clamp-2">{h.text}</span>
                {n > 0 && <span aria-label={`${n} đề xuất`} className="min-w-5.5 rounded-full bg-primary px-1 text-center text-xs leading-5.5 font-medium text-primary-foreground">{n}</span>}
              </a>
            );
          })}
        </nav>

        <main className="min-w-0 flex-1 px-4 pt-4 pb-12">
          <div ref={stage} style={{ "--cards": `${height}px` } as React.CSSProperties} className="relative mx-auto flex max-w-[74rem] flex-col justify-center gap-5 min-[940px]:min-h-(--cards) min-[940px]:flex-row min-[940px]:items-start">
            <div className="min-w-0 min-[940px]:w-[42.5rem] min-[940px]:shrink">
              {doc ? (
                <DocPage blocks={doc.blocks} bySuggestion={bySuggestion} active={active} onPick={onPick} />
              ) : (
                <div className="border bg-card px-8 py-20 text-center">
                  <p className="text-lg">Chưa có bản sao của Google Doc</p>
                  <p className="mt-1 text-muted-foreground">Trong Claude Code, nhắn: “đồng bộ Google Doc lên website”.</p>
                </div>
              )}
            </div>
            {panel ? (
              <div className="min-w-0 min-[940px]:sticky min-[940px]:top-20 min-[940px]:max-h-[calc(100vh-6rem)] min-[940px]:w-[26rem] min-[940px]:shrink-0 min-[940px]:overflow-y-auto min-[940px]:max-[1100px]:w-[20rem]">
                <SidePanel panel={panel} essay={essay} changes={changes} current={current} evidence={evidence} sources={sources} questions={questions} busy={busy} onClose={() => setPanel(null)} onDecide={decide} />
              </div>
            ) : (
              <div aria-label="Đề xuất của Claude" role="region" className="flex min-w-0 flex-col gap-3 min-[940px]:relative min-[940px]:w-75 min-[940px]:shrink-0">
                {shown.length === 0 && <p className="px-3 py-2 text-sm text-muted-foreground">Khi Claude đề xuất sửa, thẻ duyệt sẽ hiện ở đây, cạnh chỗ cần sửa.</p>}
                {shown.map(({ change, anchored }) => (
                  <div
                    key={change.id}
                    ref={(el) => { if (el) cards.current.set(change.id, el); return () => { cards.current.delete(change.id); }; }}
                    style={{ "--top": `${tops[change.id] ?? 0}px` } as React.CSSProperties}
                    className="min-[940px]:absolute min-[940px]:top-(--top) min-[940px]:w-full min-[940px]:motion-safe:transition-[top] min-[940px]:motion-safe:duration-200"
                  >
                    <ChangeCard
                      change={change} anchored={anchored} evidence={evidence.filter((e) => change.evidenceIds.includes(e.id))}
                      active={change.id === active} asking={asking && change.id === active} busy={busy}
                      onPick={() => { if (change.id !== active) pick(change.id); }} onDecide={decide}
                      onEvidence={() => { pick(change.id); setPanel("evidence"); }}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        </main>

        <div role="group" aria-label="Bảng bên cạnh" className="flex shrink-0 justify-center gap-1 px-2 pt-4 min-[940px]:sticky min-[940px]:top-16 min-[940px]:w-24 min-[940px]:flex-col min-[940px]:items-center">
          {RAIL.map(({ id, label, icon }) => (
            <button key={label} type="button" aria-pressed={panel === id} onClick={() => setPanel(id)} className={cn("group flex w-20 flex-col items-center gap-1 pb-2 text-xs font-medium text-muted-foreground", panel === id && "text-accent-foreground")}>
              <span className={cn("grid h-8 w-14 place-items-center rounded-full group-hover:bg-muted", panel === id && "bg-accent group-hover:bg-accent")}><Icon name={icon} /></span>
              {label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
