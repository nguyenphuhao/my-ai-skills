// Dựng JSON giống kết quả đọc Google Doc. Mỗi đoạn là mảng: chuỗi, hoặc { ins|del: id, t }.
export function docMau(documentId, paragraphs, suggestions = []) {
  const run = (r) => {
    if (typeof r === "string") return { textRun: { content: r, textStyle: {} } };
    const e = { textRun: { content: r.t, textStyle: {} } };
    if (r.ins) e.textRun.suggestedInsertionIds = [r.ins];
    if (r.del) e.textRun.suggestedDeletionIds = [r.del];
    return e;
  };
  return {
    documentId, revisionId: "rev", title: "Doc mẫu", suggestionsViewMode: "SUGGESTIONS_INLINE", commentsViewMode: "COMMENTS_VIEW_MODE_INCLUDED",
    suggestions: suggestions.map(([suggestionId, status, summaryText = "", replies = []]) => ({ suggestionId, status, summaryText, replies })),
    tabs: [{ documentTab: { body: { content: paragraphs.map((p) => {
      const h = !Array.isArray(p);
      const runs = h ? [p.h] : p;
      return { paragraph: { elements: [...runs.map(run), run("\n")], paragraphStyle: { namedStyleType: h ? `HEADING_${p.level ?? 1}` : "NORMAL_TEXT" } } };
    }) } } }],
  };
}
