"use client";
import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
export function Strip({ children, count }: { children: React.ReactNode; count: number }) {
  const r = useRef<HTMLDivElement>(null), go = (n: number) => { const s = r.current!, i = Math.round(Math.abs(s.scrollLeft) / s.clientWidth); s.children[(i + n + count) % count].scrollIntoView({ behavior: "smooth", block: "nearest", inline: "start" }); };
  return <><div className="strip" ref={r}>{children}</div>{count > 1 && <div className="wrap sn"><button onClick={() => go(-1)} aria-label="البنر السابق"><ChevronRight /></button><button onClick={() => go(1)} aria-label="البنر التالي"><ChevronLeft /></button></div>}</>;
}
