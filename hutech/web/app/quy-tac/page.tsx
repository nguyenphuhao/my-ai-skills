import { RulesEditor } from "@/components/rules-editor";
import { getRules } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function Page() {
  return <RulesEditor initial={await getRules()} />;
}
