"use client";
import { Button } from "@/components/ui/button";

export function ThemeToggle() {
  return (
    <Button
      variant="ghost"
      className="px-3"
      onClick={() => {
        const dark = document.documentElement.classList.toggle("dark");
        localStorage.theme = dark ? "dark" : "light";
      }}
    >
      <span className="hidden dark:inline">Giao diện sáng</span>
      <span className="dark:hidden">Giao diện tối</span>
    </Button>
  );
}
