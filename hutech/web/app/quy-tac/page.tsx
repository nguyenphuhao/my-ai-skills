import { RulesEditor } from "@/components/rules-editor";
import { Shell } from "@/components/shell";
import { getRules, list, listEssays } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function Page() {
  const { activeEssayId, essays } = await listEssays();
  const changes = activeEssayId ? await list(activeEssayId, "changes") : [];
  return (
    <Shell essays={essays} current={activeEssayId} pending={changes.filter((c) => c.status === "pending").length}>
      <RulesEditor initial={await getRules()} />
    </Shell>
  );
}
