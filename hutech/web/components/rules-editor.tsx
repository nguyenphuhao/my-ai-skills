"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

/** Hook chỉ nạp lại được 10.000 ký tự gồm cả state.md, nên giữ quy tắc dưới mức này. */
const LIMIT = 6000;

export function RulesEditor({ initial }: { initial: string }) {
  const router = useRouter();
  const [draft, setDraft] = useState<string | null>(null);
  const [msg, setMsg] = useState("");
  const value = draft ?? initial;

  async function save() {
    setMsg("Đang lưu…");
    try {
      const res = await fetch("/api/rules", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: value }),
      });
      if (!res.ok) throw new Error((await res.json()).error);
      setDraft(null);
      setMsg("Đã lưu. Có hiệu lực từ lần Claude đọc lại quy tắc kế tiếp.");
      router.refresh();
    } catch (e) {
      setMsg(e instanceof Error ? `Chưa lưu được: ${e.message}` : "Chưa lưu được.");
    }
  }

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-4xl flex-col gap-3 p-4 md:p-8">
      <div className="flex items-center gap-3">
        <Link href="/" aria-label="Về danh sách bài" className="grid size-11 place-items-center">
          {/* eslint-disable-next-line @next/next/no-img-element -- logo svg tĩnh */}
          <img src="/logo.svg" alt="" className="size-9" />
        </Link>
        <h1 className="text-2xl">Quy tắc của Claude</h1>
      </div>
      <p className="text-sm text-muted-foreground">Mọi skill đọc file này trước khi làm. Bản bạn sửa lưu ở thư mục tài liệu trên máy, cập nhật plugin không ghi đè.</p>
      <Textarea aria-label="Nội dung rules.md" value={value} onChange={(e) => { setDraft(e.target.value); setMsg(""); }} className="min-h-[60vh] flex-1 rounded-xl bg-card p-4 font-mono text-sm leading-6" />
      <div className="flex flex-wrap items-center gap-3">
        <Button onClick={save} disabled={draft === null || !value.trim()}>Lưu quy tắc</Button>
        {draft !== null && <Button variant="ghost" onClick={() => { setDraft(null); setMsg(""); }}>Bỏ thay đổi</Button>}
        <span role="status" className="text-sm text-muted-foreground">{msg}</span>
        <span className={`ml-auto text-xs tabular-nums ${value.length > LIMIT ? "text-destructive" : "text-muted-foreground"}`}>
          {value.length.toLocaleString("vi")} / {LIMIT.toLocaleString("vi")} ký tự{value.length > LIMIT && " — quá dài, sau compact có thể không nạp đủ"}
        </span>
      </div>
    </div>
  );
}
