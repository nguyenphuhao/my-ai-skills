import { redirect } from "next/navigation";
import { Shell } from "@/components/shell";
import { listEssays } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function Home() {
  const { activeEssayId, essays } = await listEssays();
  if (activeEssayId) redirect(`/bai/${activeEssayId}`);
  return (
    <Shell essays={essays} current={null} pending={0}>
      <div className="m-auto max-w-md p-8 text-center">
        <h1 className="text-xl font-semibold">Chưa có bài nào</h1>
        <p className="mt-2 text-muted-foreground">
          Trong Claude Code, gõ <code className="rounded bg-muted px-1.5 py-0.5">/hutech:tieu-luan</code>. Claude sẽ hỏi môn, đề và Google Doc rồi tạo bài ở đây.
        </p>
      </div>
    </Shell>
  );
}
