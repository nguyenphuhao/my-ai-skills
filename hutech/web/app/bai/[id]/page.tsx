import { Check, ExternalLink } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { loadEssay, type PageProps } from "@/lib/load";
import { STEPS } from "@/lib/schema";
import { cn } from "@/lib/utils";

/** Số ngày còn lại theo lịch Việt Nam. */
function daysLeft(due: string) {
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh" }).format(new Date());
  return Math.round((Date.parse(due) - Date.parse(today)) / 86_400_000);
}

export default async function Page({ params }: PageProps) {
  const { id } = await params;
  const { essay, changes, questions } = await loadEssay(id);
  const pending = changes.filter((c) => c.status === "pending").length;
  const waiting = changes.filter((c) => c.status === "approved").length;
  const open = questions.filter((q) => q.status === "open");
  const left = essay.dueDate ? daysLeft(essay.dueDate) : null;

  return (
    <div className="mx-auto w-full max-w-5xl p-4 md:p-8">
      <p className="text-sm text-muted-foreground">{essay.subject}</p>
      <h1 className="mt-1 max-w-3xl text-2xl font-semibold text-balance">{essay.title}</h1>
      {essay.assignment && <p className="mt-2 max-w-3xl whitespace-pre-wrap text-muted-foreground">{essay.assignment}</p>}

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <Link href={`/bai/${id}/duyet`} className={buttonVariants({ size: "lg" })}>
          {pending ? `Duyệt ${pending} thay đổi` : "Xem các thay đổi"}
        </Link>
        {essay.docId && (
          <a href={`https://docs.google.com/document/d/${essay.docId}/edit`} target="_blank" rel="noreferrer" className={buttonVariants({ size: "lg", variant: "outline" })}>
            Mở Google Doc <ExternalLink />
          </a>
        )}
        {waiting > 0 && <span className="text-sm text-muted-foreground">{waiting} thay đổi đã duyệt, chờ Claude áp dụng</span>}
      </div>

      <div className="mt-8 grid gap-8 md:grid-cols-[1fr_18rem]">
        <section>
          <h2 className="font-semibold">Câu hỏi đang mở</h2>
          {open.length === 0 && <p className="mt-2 text-muted-foreground">Không có câu hỏi nào.</p>}
          <ul className="mt-2 divide-y rounded-xl border bg-card empty:hidden">
            {open.map((q) => (
              <li key={q.id} className="px-4 py-3">
                <p>{q.question}</p>
                <p className="mt-0.5 text-sm text-muted-foreground">
                  {q.askedTo === "giang-vien" ? "Hỏi giảng viên" : "Bạn trả lời trong chat"}{q.context && ` · ${q.context}`}
                </p>
              </li>
            ))}
          </ul>
          <h2 className="mt-8 font-semibold">Quy định dùng AI</h2>
          <p className={cn("mt-2 whitespace-pre-wrap", !essay.aiPolicy && "text-muted-foreground")}>
            {essay.aiPolicy || "Chưa ghi. Cần hỏi giảng viên hoặc xem lại đề."}
          </p>
        </section>

        <aside>
          <h2 className="font-semibold">Hạn nộp</h2>
          {left === null ? (
            <p className="mt-2 text-muted-foreground">Chưa có hạn nộp.</p>
          ) : (
            <p className="mt-1">
              <span className={cn("text-3xl font-semibold tabular-nums", left <= 3 && "text-destructive")}>
                {left < 0 ? `Quá ${-left} ngày` : left === 0 ? "Hôm nay" : `${left} ngày`}
              </span>
              <span className="block text-sm text-muted-foreground">{essay.dueDate.split("-").reverse().join("/")}</span>
            </p>
          )}
          <h2 className="mt-8 font-semibold">Các bước</h2>
          <ol className="mt-2 grid gap-1">
            {STEPS.map((s) => (
              <li
                key={s.n}
                aria-current={s.n === essay.step ? "step" : undefined}
                className={cn("flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm", s.n > essay.step && "text-muted-foreground", s.n === essay.step && "bg-accent font-medium text-accent-foreground")}
              >
                <span className="grid size-5 place-items-center tabular-nums">{s.n < essay.step ? <Check className="size-4" /> : s.n}</span>
                {s.label}
              </li>
            ))}
          </ol>
        </aside>
      </div>
    </div>
  );
}
