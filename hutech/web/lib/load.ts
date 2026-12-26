import "server-only";
import { notFound } from "next/navigation";
import { ApiError, getDocument, getEssay, list } from "./store";

export async function loadEssay(id: string) {
  try {
    const [essay, doc, changes, sources, evidence, questions] = await Promise.all([
      getEssay(id), getDocument(id), list(id, "changes"), list(id, "sources"), list(id, "evidence"), list(id, "questions"),
    ]);
    return { essay, doc, changes, sources, evidence, questions };
  } catch (e) {
    if (e instanceof ApiError && e.status !== 500) notFound();
    throw e;
  }
}
export type PageProps = { params: Promise<{ id: string }> };
