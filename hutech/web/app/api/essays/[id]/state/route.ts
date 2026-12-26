import { handle } from "@/lib/http";
import { getState, putState } from "@/lib/store";
type Ctx = { params: Promise<{ id: string }> };
export const GET = (_: Request, { params }: Ctx) =>
  handle(async () => ({ content: await getState((await params).id) }));
export const PUT = (req: Request, { params }: Ctx) =>
  handle(async () => putState((await params).id, await req.json()));
