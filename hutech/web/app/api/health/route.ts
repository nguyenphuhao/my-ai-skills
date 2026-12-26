import { handle } from "@/lib/http";
import { dataDir } from "@/lib/store";
export const dynamic = "force-dynamic";
export const GET = () => handle(async () => ({ app: "hutech-web", dataDir, webDir: process.cwd() }));
