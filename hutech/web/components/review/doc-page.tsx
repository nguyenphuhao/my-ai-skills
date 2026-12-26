"use client";
import { memo } from "react";
import type { Block, Run } from "@/lib/google-doc";
import type { Change } from "@/lib/schema";
import { cn } from "@/lib/utils";

type Ctx = { bySuggestion: Map<string, Change>; active: string | null; onPick: (id: string) => void };

/** Trang giấy: hiện bản sao Google Doc với đề xuất nằm ngay trong câu. */
export const DocPage = memo(function DocPage({ blocks, ...ctx }: { blocks: Block[] } & Ctx) {
  return (
    <article lang="vi" className="border bg-card px-[clamp(1.25rem,5.5vw,4.25rem)] py-[clamp(1.5rem,6vw,4.5rem)] font-essay text-[1.125rem] leading-[1.6] [overflow-wrap:anywhere]">
      <Blocks blocks={blocks} prefix="muc-" {...ctx} />
    </article>
  );
});

function Blocks({ blocks, prefix, ...ctx }: { blocks: Block[]; prefix?: string } & Ctx) {
  return blocks.map((b, i) => {
    if (b.kind === "break") return <hr key={i} className="my-8 border-dashed" />;
    if (b.kind === "table")
      return (
        <div key={i} className="mb-4 overflow-x-auto">
          <table className="w-full border-collapse text-base">
            <tbody>
              {b.rows.map((row, r) => (
                <tr key={r}>{row.map((cell, c) => <td key={c} className="border p-2 align-top [&>p]:mb-0"><Blocks blocks={cell} {...ctx} /></td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    const Tag = b.heading ? (`h${Math.min(6, b.heading + 1)}` as "h2") : "p";
    return (
      <Tag
        key={i}
        id={b.heading && prefix ? `${prefix}${i}` : undefined}
        className={cn(
          "scroll-mt-24 whitespace-pre-wrap",
          b.heading ? "mt-6 mb-3 font-bold first:mt-0" : "mb-4",
          b.heading === 1 && "text-[1.2rem]",
          b.align === "center" && "text-center",
          b.align === "right" && "text-right",
          b.bullet && "ml-6 list-item list-disc",
        )}
      >
        {b.runs.map((r, j) => <RunView key={j} run={r} gap={!!r.ins && b.runs[j - 1]?.del === r.ins} {...ctx} />)}
      </Tag>
    );
  });
}

function RunView({ run: r, gap, bySuggestion, active, onPick }: { run: Run; /** đứng ngay sau chữ cũ của cùng đề xuất */ gap: boolean } & Ctx) {
  const id = r.ins ?? r.del;
  const face = cn(r.b && "font-bold", r.i && "italic", r.sup && "align-super text-[0.7em]");
  if (!id) return face ? <span className={face}>{r.t}</span> : r.t;

  const change = bySuggestion.get(id);
  // Đã quyết định trên website: hiện bài như kết quả, dù Doc chưa đổi.
  if (change?.status === "approved" && r.del) return null;
  if (change?.status === "rejected" && r.ins) return null;
  const settled = change?.status === "approved" || change?.status === "rejected";
  const mark = settled
    ? "bg-transparent"
    : cn(
        change ? "text-suggest-ink" : "text-muted-foreground",
        change && active === change.id ? "bg-suggest-active" : change ? "bg-suggest" : "bg-muted",
        r.del ? "line-through" : "underline underline-offset-3",
        gap && "ml-1",
      );
  if (!change) return <span data-s={id} title="Đề xuất không phải của Claude. Duyệt trong Google Docs." className={cn(face, mark)}>{r.t}</span>;
  return (
    <a
      data-s={id}
      href={`#the-${change.id}`}
      onClick={(e) => { e.preventDefault(); onPick(change.id); }}
      className={cn("rounded-[3px] outline-offset-2", face, mark)}
    >
      {r.ins ? <ins className="[text-decoration:inherit]">{r.t}</ins> : <del className="[text-decoration:inherit]">{r.t}</del>}
    </a>
  );
}
