import "server-only";
import { notFound } from "next/navigation";
import { ApiError, getEssay, list } from "./store";

export async function loadEssay(id: string) {
  try {
    const [essay, changes, sources, evidence, questions] = await Promise.all([
      getEssay(id), list(id, "changes"), list(id, "sources"), list(id, "evidence"), list(id, "questions"),
    ]);
    return { essay, changes, sources, evidence, questions };
  } catch (e) {
    if (e instanceof ApiError && e.status !== 500) notFound();
    throw e;
  }
}
export type PageProps = { params: Promise<{ id: string }> };
