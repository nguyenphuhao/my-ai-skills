import { handle } from "@/lib/http";
import { activateEssay } from "@/lib/store";
export const POST = (_: Request, { params }: { params: Promise<{ id: string }> }) =>
  handle(async () => activateEssay((await params).id));
