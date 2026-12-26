import { diffWordsWithSpace } from "diff";

const DEL = "bg-suggest text-suggest-ink line-through";
const INS = "bg-suggest text-suggest-ink underline underline-offset-3";

/** Dùng cho thay đổi chưa có chỗ trong bản sao của bài. */
export function WordDiff({ before, after }: { before: string; after: string }) {
  // NFC: cùng một chữ tiếng Việt có thể được mã hoá hai cách, không tính là khác nhau.
  const [a, b] = [before.normalize("NFC"), after.normalize("NFC")];
  const parts = diffWordsWithSpace(a, b);
  const same = parts.filter((p) => !p.added && !p.removed).reduce((n, p) => n + p.value.trim().length, 0);
  const box = "font-essay text-base leading-7 whitespace-pre-wrap";
  // Câu bị viết lại quá nhiều thì diff từng từ thành vụn: hiện hẳn hai câu.
  if (a && b && same < 0.6 * Math.max(a.length, b.length))
    return <p className={box}><del className={DEL}>{a}</del> <ins className={INS}>{b}</ins></p>;
  return (
    <p className={box}>
      {parts.map((p, i) => p.added ? <ins key={i} className={INS}>{p.value}</ins> : p.removed ? <del key={i} className={DEL}>{p.value}</del> : <span key={i}>{p.value}</span>)}
    </p>
  );
}
