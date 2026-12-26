import type { Metadata } from "next";
import { Be_Vietnam_Pro, Source_Serif_4 } from "next/font/google";
import { AutoRefresh } from "@/components/auto-refresh";
import "./globals.css";

const ui = Be_Vietnam_Pro({ variable: "--font-ui", subsets: ["latin", "vietnamese"], weight: ["400", "500", "600"] });
const doc = Source_Serif_4({ variable: "--font-doc", subsets: ["latin", "vietnamese"] });

export const metadata: Metadata = {
  title: "Duyệt tiểu luận",
  description: "Duyệt những gì AI đề xuất thay đổi trong bài",
};

const theme = `try{const t=localStorage.theme;if(t==="dark"||(!t&&matchMedia("(prefers-color-scheme: dark)").matches))document.documentElement.classList.add("dark")}catch{}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" className={`${ui.variable} ${doc.variable} h-full antialiased`} suppressHydrationWarning>
      <body className="min-h-full">
        <script dangerouslySetInnerHTML={{ __html: theme }} />
        {children}
        <AutoRefresh />
      </body>
    </html>
  );
}
