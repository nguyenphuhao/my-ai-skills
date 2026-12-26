"use client";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import type { Evidence, Source } from "@/lib/schema";
import { cn } from "@/lib/utils";

const CHECKS = [
  ["concept", "Cùng khái niệm?"],
  ["population", "Cùng đối tượng?"],
  ["direction", "Cùng chiều và độ mạnh?"],
  ["primary", "Nguồn sơ cấp?"],
] as const;
const RESULT = {
  dat: ["Đạt", "text-good-ink"],
  luu_y: ["Lưu ý", "text-warn-ink"],
  khong_dat: ["Không đạt", "text-bad-ink"],
  chua_kiem: ["Chưa kiểm", "text-muted-foreground"],
} as const;

export function EvidenceCard({ essayId, evidence: e, source }: { essayId: string; evidence: Evidence; source?: Source }) {
  return (
    <article className="border-t py-4 first:border-t-0 first:pt-0">
      {source && <p className="text-muted-foreground">{source.authors} ({source.year})</p>}
      <blockquote className="mt-1 font-essay text-base leading-6">{e.claimInEssay}</blockquote>
      {e.images.map((im) => {
        const src = `/api/essays/${essayId}/files/${encodeURIComponent(im.path)}`;
        const where = [im.printedPage && `trang in ${im.printedPage}`, `trang PDF ${im.pdfPage}`].filter(Boolean).join(" · ");
        const alt = im.caption || `Trang nguồn, ${where}`;
        return (
          <figure key={im.path} className="mt-3">
            <Dialog>
              <DialogTrigger aria-label={`Phóng to ${where}`} className="block w-full cursor-zoom-in border bg-white">
                {/* eslint-disable-next-line @next/next/no-img-element -- ảnh local phục vụ qua API */}
                <img src={src} alt={alt} className="w-full" />
              </DialogTrigger>
              <DialogContent className="max-h-[94vh] overflow-auto sm:max-w-[94vw]">
                <DialogTitle className="pr-10">{where}</DialogTitle>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt={alt} className="mx-auto max-w-full" />
              </DialogContent>
            </Dialog>
            <figcaption className="mt-1.5 text-xs text-muted-foreground">{where}{im.caption && `. ${im.caption}`}</figcaption>
          </figure>
        );
      })}
      {e.images.length > 0 && (
        <p className="mt-1 flex gap-4 text-xs text-muted-foreground">
          <span><i className="mr-1.5 inline-block size-3 bg-[#ffe27a] align-[-1px]" />Chỗ được trích</span>
          <span><i className="mr-1.5 inline-block size-3 bg-[#cbe0ff] align-[-1px]" />Cần lưu ý</span>
        </p>
      )}
      <h3 className="mt-4 mb-1 font-medium">Câu trích có đứng vững không?</h3>
      <dl>
        {CHECKS.map(([key, label]) => {
          const [text, tone] = RESULT[e.checks[key].result];
          return (
            <div key={key} className="grid grid-cols-[1fr_auto] gap-x-3 border-t py-2">
              <dt>{label}</dt>
              <dd className={cn("font-medium", tone)}>{text}</dd>
              {e.checks[key].note && <dd className="col-span-2 text-muted-foreground">{e.checks[key].note}</dd>}
            </div>
          );
        })}
      </dl>
      {e.verdict && <p className="mt-2 rounded-lg bg-muted px-3 py-2.5"><b className="font-medium">Kết luận:</b> {e.verdict}</p>}
    </article>
  );
}
