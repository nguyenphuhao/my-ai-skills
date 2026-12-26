"use client";
import Link from "next/link";
import { Button, buttonVariants } from "@/components/ui/button";
import { STATUS_LABEL, STEPS, type Change, type Essay, type Evidence, type Question, type Source } from "@/lib/schema";
import { cn } from "@/lib/utils";
import { EvidenceCard } from "../evidence-card";
import { Icon } from "../icon";
import { ThemeToggle } from "../theme-toggle";
import type { Decide } from "./change-card";

export type Panel = "evidence" | "sources" | "progress";
export const PANEL_TITLE: Record<Panel, string> = { evidence: "Bằng chứng", sources: "Nguồn", progress: "Tiến độ" };
const VIA = { web: "trên website", docs: "trong Google Docs", chat: "trong chat" };

export function SidePanel({ panel, essay, changes, current, evidence, sources, questions, busy, onClose, onDecide }: {
  panel: Panel; essay: Essay; changes: Change[]; current: Change | null; evidence: Evidence[]; sources: Source[]; questions: Question[];
  busy: boolean; onClose: () => void; onDecide: Decide;
}) {
  const sourceOf = (id: string) => sources.find((s) => s.id === id);
  const linked = evidence.filter((e) => current?.evidenceIds.includes(e.id));
  const rest = evidence.filter((e) => !linked.includes(e));
  const open = questions.filter((q) => q.status === "open");
  const past = changes.filter((c) => c.decidedVia).sort((a, b) => (b.decidedAt ?? "").localeCompare(a.decidedAt ?? ""));

  return (
    <aside aria-label={PANEL_TITLE[panel]} className="rounded-xl border bg-card px-4.5 pt-2 pb-5 text-sm">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-medium">{PANEL_TITLE[panel]}</h2>
        <Button variant="ghost" size="icon" aria-label="Đóng bảng" className="-mr-2.5 text-muted-foreground" onClick={onClose}><Icon name="close" /></Button>
      </div>

      {panel === "evidence" && (
        <>
          {evidence.length === 0 && <p className="text-muted-foreground">Chưa có bằng chứng nào.</p>}
          {linked.map((e) => <EvidenceCard key={e.id} essayId={essay.id} evidence={e} source={sourceOf(e.sourceId)} />)}
          {linked.length > 0 && current?.status === "pending" && (
            <div className="flex flex-wrap gap-2 pb-2">
              <Button disabled={busy} onClick={() => onDecide(current, "approved")}>Chấp nhận câu mới</Button>
              <Button variant="outline" disabled={busy} onClick={() => onDecide(current, "rejected")}>Giữ câu cũ</Button>
            </div>
          )}
          {rest.length > 0 && (
            <details open={linked.length === 0} className="border-t pt-3">
              <summary className="cursor-pointer py-1 font-medium">{linked.length ? "Bằng chứng khác trong bài" : "Tất cả bằng chứng"} ({rest.length})</summary>
              <div className="pt-3">{rest.map((e) => <EvidenceCard key={e.id} essayId={essay.id} evidence={e} source={sourceOf(e.sourceId)} />)}</div>
            </details>
          )}
        </>
      )}

      {panel === "sources" && (
        <ul>
          {sources.length === 0 && <li className="text-muted-foreground">Chưa có nguồn nào.</li>}
          {sources.map((s) => (
            <li key={s.id} className="border-t py-3 first:border-t-0">
              <p className="font-medium">{s.authors} ({s.year})</p>
              <p>{s.title}</p>
              <p className="text-muted-foreground">
                {[s.venue, s.primary ? "Sơ cấp" : "Thứ cấp", s.fullTextRead ? "đã đọc toàn văn" : "chưa đọc toàn văn", s.citedIn.length ? `trích ${s.citedIn.length} câu` : "chưa trích"].filter(Boolean).join(" · ")}
              </p>
              <p className="mt-1 flex flex-wrap gap-x-4">
                {s.driveFileId && <Out href={`https://drive.google.com/file/d/${s.driveFileId}/view`}>Mở PDF</Out>}
                {s.doi && <Out href={`https://doi.org/${s.doi.replace(/^https?:\/\/(dx\.)?doi\.org\//, "")}`}>DOI</Out>}
                {s.url && <Out href={s.url}>Trang gốc</Out>}
              </p>
              {s.citedIn.length > 0 && (
                <details className="mt-1">
                  <summary className="cursor-pointer text-muted-foreground">Câu đang trích</summary>
                  {s.citedIn.map((c, i) => <p key={i} className="mt-1.5 font-essay text-base leading-6">{c}</p>)}
                </details>
              )}
            </li>
          ))}
        </ul>
      )}

      {panel === "progress" && (
        <>
          <ol>
            {STEPS.map((s) => (
              <li key={s.n} aria-current={s.n === essay.step ? "step" : undefined}
                className={cn("flex min-h-10 items-center gap-2.5 rounded-full px-3", s.n === essay.step && "bg-accent font-medium text-accent-foreground", s.n > essay.step && "text-muted-foreground")}>
                <span className="grid w-5 place-items-center tabular-nums">{s.n < essay.step ? <Icon name="check" className="size-4.5" /> : s.n}</span>{s.label}
              </li>
            ))}
          </ol>
          <h3 className="mt-5 mb-1 font-medium">Câu hỏi đang mở</h3>
          {open.length === 0 && <p className="text-muted-foreground">Không có câu hỏi nào.</p>}
          {open.map((q) => (
            <p key={q.id} className="mt-1.5 rounded-lg bg-muted px-3 py-2.5">{q.question} <span className="text-muted-foreground">{q.askedTo === "giang-vien" ? "Hỏi giảng viên." : "Trả lời trong chat với Claude."}</span></p>
          ))}
          <h3 className="mt-5 mb-1 font-medium">Quy định dùng AI</h3>
          <p className={cn("whitespace-pre-wrap", !essay.aiPolicy && "text-muted-foreground")}>{essay.aiPolicy || "Chưa ghi. Cần hỏi giảng viên hoặc xem lại đề."}</p>
          {past.length > 0 && (
            <details className="mt-5">
              <summary className="cursor-pointer font-medium">Đã quyết định ({past.length})</summary>
              {past.map((c) => (
                <p key={c.id} className="border-t py-2"><b className="font-medium">{STATUS_LABEL[c.status]}</b> <span className="text-muted-foreground">{c.decidedVia && VIA[c.decidedVia]} · {c.section}</span><br />{(c.after || c.before).trim()}{c.note && <span className="text-muted-foreground"> “{c.note}”</span>}</p>
              ))}
            </details>
          )}
          <div className="mt-5 flex items-center justify-between border-t pt-3">
            <Link href="/quy-tac" className={cn(buttonVariants({ variant: "ghost" }), "-ml-3 px-3")}>Quy tắc của Claude</Link>
            <ThemeToggle />
          </div>
        </>
      )}
    </aside>
  );
}

function Out({ href, children }: { href: string; children: React.ReactNode }) {
  return <a href={href} target="_blank" rel="noreferrer" className="py-1 font-medium text-primary hover:underline">{children}</a>;
}
