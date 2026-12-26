import { handle } from "@/lib/http";
import { documentStatus, putDocument } from "@/lib/store";
type Ctx = { params: Promise<{ id: string }> };
export const GET = (_: Request, { params }: Ctx) => handle(async () => documentStatus((await params).id));
export const PUT = (req: Request, { params }: Ctx) =>
  handle(async () => putDocument((await params).id, await req.json()));
