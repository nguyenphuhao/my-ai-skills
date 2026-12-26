import { Review } from "@/components/review/review";
import { loadEssay, type PageProps } from "@/lib/load";
import { docWork } from "@/lib/reconcile";
import { clock, dueText } from "@/lib/view";

export const dynamic = "force-dynamic";

export default async function Page({ params }: PageProps) {
  const { id } = await params;
  const { essay, doc, changes, sources, evidence, questions } = await loadEssay(id);
  const work = docWork(changes, doc);
  const waiting = work.accept.length + work.reject.length;
  const sync = !doc ? "chưa đồng bộ Google Doc" : waiting ? `${waiting} quyết định chờ Claude đưa vào Google Doc` : `đồng bộ lúc ${clock(doc.syncedAt)}`;
  return <Review key={id} essay={essay} doc={doc} changes={changes} evidence={evidence} sources={sources} questions={questions} due={dueText(essay.dueDate)} sync={sync} />;
}
