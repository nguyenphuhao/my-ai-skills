import type { Metadata } from "next";
import { Google_Sans } from "next/font/google";
import { AutoRefresh } from "@/components/auto-refresh";
import "./globals.css";

const ui = Google_Sans({ variable: "--font-ui", subsets: ["latin", "vietnamese"], weight: ["400", "500"] });

export const metadata: Metadata = {
  title: "Duyệt tiểu luận",
  description: "Duyệt những gì Claude đề xuất sửa trong bài",
};

const theme = `try{const t=localStorage.theme;if(t==="dark"||(!t&&matchMedia("(prefers-color-scheme: dark)").matches))document.documentElement.classList.add("dark")}catch{}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" className={`${ui.variable} h-full antialiased`} suppressHydrationWarning>
      <body className="min-h-full">
        <script dangerouslySetInnerHTML={{ __html: theme }} />
        {children}
        <AutoRefresh />
      </body>
    </html>
  );
}
