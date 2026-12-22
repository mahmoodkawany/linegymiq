"use client";
import { useEffect, useState } from "react";
import { Sections } from "@/components/store/sections";
import type { Section, StoreCtx } from "@/lib/types";
type Msg = { t: string; sections: Section[]; ctx: StoreCtx; sel: string; go: boolean };
/* تستقبل أقسام الصفحة من المحرر عبر postMessage وتعرضها كما ستظهر للزائر */
export function Preview() {
  const [m, setM] = useState<Msg | null>(null);
  useEffect(() => { const f = (e: MessageEvent) => { if (e.source !== parent || e.origin !== location.origin) return; if (e.data?.t === "hello") parent.postMessage({ t: "ready" }, location.origin); if (e.data?.t === "draw") setM(e.data); }; addEventListener("message", f); if (parent !== window) parent.postMessage({ t: "ready" }, location.origin); return () => removeEventListener("message", f); }, []);
  useEffect(() => { if (m?.go && m.sel) { const s = document.querySelector(`[data-sid="${CSS.escape(m.sel)}"]`); if (s) scrollTo({ top: s.getBoundingClientRect().top + scrollY, behavior: "smooth" }); }; }, [m]);
  return <main className="pv-body" onClickCapture={e => { e.preventDefault(); e.stopPropagation(); const s = (e.target as HTMLElement).closest<HTMLElement>("[data-sid]"); if (s) parent.postMessage({ t: "pick", id: s.dataset.sid }, location.origin); }} onSubmitCapture={e => { e.preventDefault(); e.stopPropagation(); }}>{m && (m.sections.length ? <Sections list={m.sections} ctx={m.ctx} selected={m.sel} /> : <div className="empty"><h2>الصفحة فارغة</h2><p>أضف أول قسم من القائمة الجانبية.</p></div>)}</main>;
}
