import { handle } from "@/lib/http";
import { addItem, asCollection, list } from "@/lib/store";
type Ctx = { params: Promise<{ id: string; collection: string }> };
export const GET = (req: Request, { params }: Ctx) =>
  handle(async () => {
    const { id, collection } = await params;
    const items = await list(id, asCollection(collection));
    const status = new URL(req.url).searchParams.get("status");
    return status ? items.filter((x) => "status" in x && x.status === status) : items;
  });
export const POST = (req: Request, { params }: Ctx) =>
  handle(async () => {
    const { id, collection } = await params;
    return addItem(id, asCollection(collection), await req.json());
  }, 201);
