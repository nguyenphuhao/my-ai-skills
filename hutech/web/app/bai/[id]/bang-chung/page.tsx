import { EvidenceCard } from "@/components/evidence-card";
import { loadEssay, type PageProps } from "@/lib/load";

export default async function Page({ params }: PageProps) {
  const { id } = await params;
  const { sources, evidence } = await loadEssay(id);
  const groups = sources.map((s) => ({ s, items: evidence.filter((e) => e.sourceId === s.id) })).filter((x) => x.items.length);
  return (
    <div className="mx-auto w-full max-w-7xl p-4 md:p-8">
      <h1 className="text-xl font-semibold">Bằng chứng trích dẫn</h1>
      <p className="mt-1 text-sm text-muted-foreground">Tô vàng: chỗ được trích. Tô xanh: chỗ cần lưu ý. Bấm ảnh để phóng to.</p>
      {groups.length === 0 && <p className="mt-8 text-muted-foreground">Chưa có bằng chứng nào.</p>}
      {groups.map(({ s, items }) => (
        <section key={s.id} className="mt-8">
          <h2 className="font-semibold">{s.authors} ({s.year})</h2>
          <p className="text-sm text-muted-foreground">{s.title}</p>
          <div className="mt-3 grid items-start gap-4 lg:grid-cols-2">
            {items.map((e) => <EvidenceCard key={e.id} essayId={id} evidence={e} />)}
          </div>
        </section>
      ))}
    </div>
  );
}
