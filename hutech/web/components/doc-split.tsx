"use client";
import { ExternalLink } from "lucide-react";
import { useState } from "react";
import { buttonVariants } from "@/components/ui/button";
import type { Change, Evidence, Source } from "@/lib/schema";
import { cn } from "@/lib/utils";
import { ChangeReview } from "./change-review";
import { EvidenceCard } from "./evidence-card";

export function DocSplit({ essayId, docId, changes, sources, evidence }: {
  essayId: string; docId: string; changes: Change[]; sources: Source[]; evidence: Evidence[];
}) {
  const [mode, setMode] = useState<"edit" | "preview">("edit");
  const [side, setSide] = useState<"changes" | "evidence">("changes");
  const url = `https://docs.google.com/document/d/${docId}`;
  const tab = (on: boolean) => cn("h-7 rounded-full px-3 text-sm text-muted-foreground hover:bg-muted", on && "bg-accent font-medium text-accent-foreground");

  return (
    <div className="grid flex-1 lg:h-[calc(100vh-3.1rem)] lg:flex-none lg:grid-cols-[3fr_2fr]">
      <section className="flex min-h-[70vh] flex-col border-r" aria-label="Google Doc">
        <div className="flex items-center gap-1 border-b px-3 py-2">
          <button className={tab(mode === "edit")} aria-pressed={mode === "edit"} onClick={() => setMode("edit")}>Soạn thảo</button>
          <button className={tab(mode === "preview")} aria-pressed={mode === "preview"} onClick={() => setMode("preview")}>Chỉ xem</button>
          <a href={`${url}/edit`} target="_blank" rel="noreferrer" className={cn(buttonVariants({ variant: "outline", size: "sm" }), "ml-auto")}>
            Mở tab mới <ExternalLink />
          </a>
        </div>
        <iframe key={mode} src={`${url}/${mode}`} title="Google Doc của bài" className="w-full flex-1 bg-white" />
        <p className="border-t px-3 py-1.5 text-xs text-muted-foreground">
          Khung trống hoặc đòi đăng nhập? Trình duyệt đang chặn cookie của Google trong khung nhúng: thử “Chỉ xem” hoặc mở tab mới.
        </p>
      </section>
      <section className="flex min-h-0 flex-col overflow-hidden" aria-label="Thay đổi và bằng chứng">
        <div className="flex gap-1 border-b px-3 py-2">
          <button className={tab(side === "changes")} aria-pressed={side === "changes"} onClick={() => setSide("changes")}>Thay đổi</button>
          <button className={tab(side === "evidence")} aria-pressed={side === "evidence"} onClick={() => setSide("evidence")}>Bằng chứng</button>
        </div>
        {side === "changes" ? (
          <ChangeReview narrow essayId={essayId} changes={changes} sources={sources} evidence={evidence} />
        ) : (
          <div className="grid gap-3 overflow-y-auto p-4">
            {evidence.length === 0 && <p className="text-muted-foreground">Chưa có bằng chứng nào.</p>}
            {evidence.map((e) => <EvidenceCard key={e.id} essayId={essayId} evidence={e} source={sources.find((s) => s.id === e.sourceId)} />)}
          </div>
        )}
      </section>
    </div>
  );
}
