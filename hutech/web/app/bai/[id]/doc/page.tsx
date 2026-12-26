import { DocSplit } from "@/components/doc-split";
import { loadEssay, type PageProps } from "@/lib/load";

export default async function Page({ params }: PageProps) {
  const { id } = await params;
  const { essay, changes, sources, evidence } = await loadEssay(id);
  if (!essay.docId)
    return <p className="m-auto p-8 text-muted-foreground">Bài này chưa gắn Google Doc. Đưa link cho Claude trong phiên /hutech:tieu-luan.</p>;
  return <DocSplit essayId={id} docId={essay.docId} changes={changes} sources={sources} evidence={evidence} />;
}
