import { handle } from "@/lib/http";
import { createEssay, listEssays } from "@/lib/store";
export const dynamic = "force-dynamic";
export const GET = () => handle(listEssays);
export const POST = (req: Request) => handle(async () => createEssay(await req.json()), 201);
