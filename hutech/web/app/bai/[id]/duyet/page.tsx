import { ChangeReview } from "@/components/change-review";
import { loadEssay, type PageProps } from "@/lib/load";

export default async function Page({ params }: PageProps) {
  const { id } = await params;
  const { changes, sources, evidence } = await loadEssay(id);
  return <ChangeReview key={id} essayId={id} changes={changes} sources={sources} evidence={evidence} />;
}
