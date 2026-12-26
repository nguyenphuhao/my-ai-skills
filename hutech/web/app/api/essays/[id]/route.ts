import { handle } from "@/lib/http";
import { getEssay, patchEssay } from "@/lib/store";
type Ctx = { params: Promise<{ id: string }> };
export const GET = (_: Request, { params }: Ctx) => handle(async () => getEssay((await params).id));
export const PATCH = (req: Request, { params }: Ctx) =>
  handle(async () => patchEssay((await params).id, await req.json()));
