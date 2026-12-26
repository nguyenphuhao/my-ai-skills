import { Shell } from "@/components/shell";
import { loadEssay } from "@/lib/load";
import { listEssays } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function Layout({ children, params }: { children: React.ReactNode; params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { changes } = await loadEssay(id);
  const { essays } = await listEssays();
  return (
    <Shell essays={essays} current={id} pending={changes.filter((c) => c.status === "pending").length}>
      {children}
    </Shell>
  );
}
