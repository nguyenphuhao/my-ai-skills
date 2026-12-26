"use client";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import type { Evidence, Source } from "@/lib/schema";
import { cn } from "@/lib/utils";

const CHECKS = [
  ["concept", "Cùng khái niệm"],
  ["population", "Cùng đối tượng / mẫu"],
  ["direction", "Cùng chiều và độ mạnh"],
  ["primary", "Nguồn sơ cấp"],
] as const;

const RESULT = {
  dat: ["Đạt", "bg-st-approved text-st-approved-fg"],
  luu_y: ["Lưu ý", "bg-st-pending text-st-pending-fg"],
  khong_dat: ["Không đạt", "bg-st-rejected text-st-rejected-fg"],
  chua_kiem: ["Chưa kiểm", "bg-st-applied text-st-applied-fg"],
} as const;

export function EvidenceCard({ essayId, evidence: e, source }: { essayId: string; evidence: Evidence; source?: Source }) {
  return (
    <article id={e.id} className="scroll-mt-16 rounded-xl border bg-card p-4">
      <p className="text-xs text-muted-foreground">
        {e.id}{source && ` · ${source.authors} (${source.year})`}
      </p>
      <blockquote className="mt-2 font-essay text-base leading-7">{e.claimInEssay}</blockquote>
      <div className="mt-3 grid gap-3">
        {e.images.map((im) => {
          const src = `/api/essays/${essayId}/files/${encodeURIComponent(im.path)}`;
          const where = [im.printedPage && `trang in ${im.printedPage}`, `trang PDF ${im.pdfPage}`].filter(Boolean).join(" · ");
          const alt = im.caption || `Trang nguồn, ${where}`;
          return (
            <figure key={im.path}>
              <Dialog>
                <DialogTrigger className="block w-full cursor-zoom-in overflow-hidden rounded-lg border bg-white">
                  {/* eslint-disable-next-line @next/next/no-img-element -- ảnh local phục vụ qua API */}
                  <img src={src} alt={alt} className="max-h-72 w-full object-contain object-top" />
                </DialogTrigger>
                <DialogContent className="max-h-[94vh] overflow-auto sm:max-w-[94vw]">
                  <DialogTitle className="pr-8">{where}</DialogTitle>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt={alt} className="mx-auto max-w-full" />
                </DialogContent>
              </Dialog>
              <figcaption className="mt-1 text-xs text-muted-foreground">{where}{im.caption && ` — ${im.caption}`}</figcaption>
            </figure>
          );
        })}
      </div>
      <dl className="mt-3 divide-y text-sm">
        {CHECKS.map(([key, label]) => {
          const c = e.checks[key];
          const [text, tone] = RESULT[c.result];
          return (
            <div key={key} className="grid grid-cols-[1fr_auto] gap-x-3 py-2">
              <dt>{label}</dt>
              <dd className={cn("h-5 rounded-full px-2 text-xs leading-5 font-medium", tone)}>{text}</dd>
              {c.note && <dd className="col-span-2 text-muted-foreground">{c.note}</dd>}
            </div>
          );
        })}
      </dl>
      {e.verdict && <p className="mt-2 rounded-lg bg-muted px-3 py-2 text-sm"><b className="font-medium">Kết luận:</b> {e.verdict}</p>}
    </article>
  );
}
