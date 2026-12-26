import { handle } from "@/lib/http";
import { asCollection, patchItem } from "@/lib/store";
type Ctx = { params: Promise<{ id: string; collection: string; itemId: string }> };
export const PATCH = (req: Request, { params }: Ctx) =>
  handle(async () => {
    const { id, collection, itemId } = await params;
    return patchItem(id, asCollection(collection), itemId, await req.json());
  });
