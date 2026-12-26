import { diffWordsWithSpace } from "diff";

export function WordDiff({ before, after }: { before: string; after: string }) {
  // NFC: cùng một chữ tiếng Việt có thể được mã hoá hai cách, không tính là khác nhau.
  const parts = diffWordsWithSpace(before.normalize("NFC"), after.normalize("NFC"));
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
