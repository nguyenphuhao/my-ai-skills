"use client";
import { BookOpen, FileText, Image as ImageIcon, LayoutDashboard, ListChecks, ScrollText } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ThemeToggle } from "./theme-toggle";
import { cn } from "@/lib/utils";

type Item = { id: string; title: string };

export function Shell({ essays, current, pending, children }: {
  essays: Item[]; current: string | null; pending: number; children: React.ReactNode;
}) {
  const path = usePathname();
  const router = useRouter();
  const base = `/bai/${current}`;
  const nav = [
    ...(current
      ? [
          { href: base, label: "Tổng quan", icon: LayoutDashboard },
          { href: `${base}/duyet`, label: "Duyệt thay đổi", icon: ListChecks, count: pending },
          { href: `${base}/doc`, label: "Google Doc", icon: FileText },
          { href: `${base}/nguon`, label: "Nguồn", icon: BookOpen },
          { href: `${base}/bang-chung`, label: "Bằng chứng", icon: ImageIcon },
        ]
      : []),
    { href: "/quy-tac", label: "Quy tắc", icon: ScrollText, count: 0 },
  ];

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-20 border-b bg-background/95 backdrop-blur">
        <div className="flex flex-wrap items-center gap-x-4 justify-between gap-y-1 px-4 py-2">
          {essays.length > 0 && (
            <select
              aria-label="Chọn bài"
              className="h-8 max-w-60 truncate rounded-lg border border-input bg-card px-2 text-sm font-medium"
              value={current ?? ""}
              onChange={(e) => router.push(`/bai/${e.target.value}`)}
            >
              {!current && <option value="">Chọn bài…</option>}
              {essays.map((e) => <option key={e.id} value={e.id}>{e.title}</option>)}
            </select>
          )}
          <nav className="order-last flex w-full gap-1 overflow-x-auto md:order-none md:w-auto md:flex-1" aria-label="Màn hình">
            {nav.map(({ href, label, icon: Icon, count }) => (
              <Link
                key={href}
                href={href}
                aria-current={path === href ? "page" : undefined}
                className={cn(
                  "flex h-8 shrink-0 items-center gap-1.5 rounded-lg px-2.5 text-sm text-muted-foreground hover:bg-muted hover:text-foreground",
                  path === href && "bg-accent font-medium text-accent-foreground hover:bg-accent hover:text-accent-foreground",
                )}
              >
                <Icon className="size-4" />
                {label}
                {!!count && (
                  <span className="rounded-full bg-st-pending px-1.5 text-xs font-medium text-st-pending-fg tabular-nums">{count}</span>
                )}
              </Link>
            ))}
          </nav>
          <ThemeToggle />
        </div>
      </header>
      <main className="flex flex-1 flex-col">{children}</main>
    </div>
  );
}
