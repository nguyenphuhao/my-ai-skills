import { handle } from "@/lib/http";
import { getRules, putRules } from "@/lib/store";
export const dynamic = "force-dynamic";
export const GET = () => handle(async () => ({ content: await getRules() }));
export const PUT = (req: Request) => handle(async () => putRules(await req.json()));
