import { handle } from "@/lib/http";
import { ApiError, readEvidenceImage } from "@/lib/store";
export async function GET(_: Request, { params }: { params: Promise<{ id: string; name: string }> }) {
  const { id, name } = await params;
  try {
    const png = await readEvidenceImage(id, name);
    return new Response(new Uint8Array(png), {
      headers: { "Content-Type": "image/png", "Cache-Control": "no-cache" },
    });
  } catch (e) {
    return handle(async () => {
      throw e instanceof ApiError ? e : new Error(String(e));
    });
  }
}
