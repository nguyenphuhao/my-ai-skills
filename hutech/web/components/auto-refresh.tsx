"use client";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** Skill ghi dữ liệu từ bên ngoài, nên trang tự đọc lại khi đang được nhìn thấy. */
export function AutoRefresh() {
  const router = useRouter();
  useEffect(() => {
    const tick = () => document.visibilityState === "visible" && router.refresh();
    const t = setInterval(tick, 5000);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(t);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [router]);
  return null;
}
