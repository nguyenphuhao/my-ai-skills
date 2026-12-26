import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";
import { buttonVariants } from "@/components/ui/button";
import { STEPS } from "@/lib/schema";
import { getDocument, list, listEssays } from "@/lib/store";
import { dueText, previewText } from "@/lib/view";

export const dynamic = "force-dynamic";

export default async function Home() {
  const { activeEssayId, essays } = await listEssays();
  const cards = await Promise.all(
    essays.map(async (essay) => {
      const [doc, changes] = await Promise.all([getDocument(essay.id), list(essay.id, "changes")]);
      return { essay, lines: previewText(doc?.blocks ?? []).slice(0, 14), pending: changes.filter((c) => c.status === "pending").length };
    }),
  );
  cards.sort((a, b) => Number(b.essay.id === activeEssayId) - Number(a.essay.id === activeEssayId) || b.essay.updatedAt.localeCompare(a.essay.updatedAt));

  return (
    <div className="mx-auto max-w-[67.5rem] px-6 pt-10 pb-14">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element -- logo svg tĩnh */}
          <img src="/logo.svg" alt="" className="size-10" />
          <h1 className="text-2xl">Bài của bạn</h1>
        </div>
        <div className="flex items-center">
          <Link href="/quy-tac" className={buttonVariants({ variant: "ghost" })}>Quy tắc của Claude</Link>
          <ThemeToggle />
        </div>
      </div>
      <p className="mt-2 text-sm text-muted-foreground">
        {essays.length ? "Thêm bài mới" : "Chưa có bài nào. Bắt đầu"}: gõ <code className="rounded-md border bg-card px-2 py-0.5 text-foreground">/hutech:tieu-luan</code> trong Claude Code.
      </p>
      <ul className="mt-7 grid grid-cols-[repeat(auto-fill,minmax(17.5rem,1fr))] gap-6">
        {cards.map(({ essay, lines, pending }) => (
          <li key={essay.id}>
            <Link href={`/bai/${essay.id}`} className="block overflow-hidden rounded-xl border bg-card hover:border-primary">
              <div aria-hidden="true" className="h-56 overflow-hidden bg-muted px-9 pt-6">
                <div className="h-full overflow-hidden bg-card px-5 pt-5 font-essay text-[0.6875rem] leading-[1.6]">
                  {lines.map((l) => (
                    <p key={l.key} className={l.heading ? "font-bold" : "mb-1"}>
                      {l.runs.map((r, i) => (r.ins || r.del ? <span key={i} className={`bg-suggest text-suggest-ink ${r.del ? "line-through" : "underline"}`}>{r.t}</span> : r.t))}
                    </p>
                  ))}
                </div>
              </div>
              <div className="border-t px-4 pt-3.5 pb-4 text-sm">
                <h2 className="line-clamp-2 text-[0.9375rem] font-medium">{essay.title}</h2>
                <p className="mt-1 text-[0.8125rem] text-muted-foreground">{essay.subject} · bước {essay.step}/{STEPS.length}</p>
                <p className="mt-2.5 flex justify-between gap-2">
                  {pending ? <b className="font-medium text-suggest-ink">{pending} đề xuất chờ duyệt</b> : <span className="text-muted-foreground">Không còn đề xuất nào</span>}
                  <span>{dueText(essay.dueDate)}</span>
                </p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
