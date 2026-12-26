import { diffWordsWithSpace } from "diff";

export function WordDiff({ before, after }: { before: string; after: string }) {
  // NFC: cùng một chữ tiếng Việt có thể được mã hoá hai cách, không tính là khác nhau.
  const parts = diffWordsWithSpace(before.normalize("NFC"), after.normalize("NFC"));
  const same = parts.filter((p) => !p.added && !p.removed).reduce((n, p) => n + p.value.trim().length, 0);
  // Câu bị viết lại quá nhiều thì diff từng từ thành vụn: hiện hẳn hai câu.
  if (before && after && same < 0.6 * Math.max(before.length, after.length)) {
    return (
      <div className="grid gap-3 font-essay text-[1.05rem] leading-8 whitespace-pre-wrap">
        <p><span className="block font-sans text-xs text-muted-foreground">Trước</span><del className="rounded-sm bg-st-rejected box-decoration-clone px-0.5 text-st-rejected-fg no-underline">{before}</del></p>
        <p><span className="block font-sans text-xs text-muted-foreground">Sau</span><ins className="rounded-sm bg-st-approved box-decoration-clone px-0.5 text-st-approved-fg no-underline">{after}</ins></p>
      </div>
    );
  }
  return (
    <p className="font-essay text-[1.05rem] leading-8 whitespace-pre-wrap">
      {parts.map((p, i) =>
        p.added ? (
          <ins key={i} className="rounded-sm bg-st-approved px-0.5 text-st-approved-fg no-underline">{p.value}</ins>
        ) : p.removed ? (
          <del key={i} className="rounded-sm bg-st-rejected px-0.5 text-st-rejected-fg">{p.value}</del>
        ) : (
          <span key={i}>{p.value}</span>
        ),
      )}
    </p>
  );
}
