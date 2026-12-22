"use client";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import type { Brand, Category, Settings } from "@/lib/types";
import type { Filters as F } from "@/lib/data";

/* الفلاتر تُكتب في رابط الصفحة، والنتائج تأتي من القاعدة مباشرة */
export function Shop({ f, title, count, categories, brands, s, children }: { f: F; title: string; count: string; categories: Category[]; brands: Brand[]; s: Settings; children: React.ReactNode }) {
  const router = useRouter(), path = usePathname(), sp = useSearchParams(), [pending, start] = useTransition(), [open, setOpen] = useState(false), t = useRef<ReturnType<typeof setTimeout>>(undefined), inp = useRef<HTMLInputElement>(null), find = sp.get("find");
  useEffect(() => { if (find) inp.current?.focus(); }, [find]); useEffect(() => () => clearTimeout(t.current), []);
  const set = (k: string, v: string, wait = 0) => { clearTimeout(t.current); t.current = setTimeout(() => { const n = new URLSearchParams(location.search); if (v) n.set(k, v); else n.delete(k); n.delete("page"); n.delete("find"); start(() => router.replace(`${path}?${n}`, { scroll: false })); }, wait); };
  const key = `${f.category}|${f.brand}|${f.stock}|${f.off}`, reset = () => { document.querySelectorAll<HTMLInputElement>("#q,#f-min,#f-max").forEach(e => { e.value = ""; }); start(() => router.replace(path, { scroll: false })); };
  return <section className="shop"><div className="wrap"><header className="shd"><h1>{title}</h1><label className="srch" htmlFor="q"><Search size={20} className="ic" /><input ref={inp} id="q" type="search" placeholder="ابحث باسم الجهاز أو رقم المنتج" defaultValue={f.q} onChange={e => set("q", e.target.value.trim(), 350)} /></label></header>
    <div className="shg"><aside className={`flt ${open ? "open" : ""}`} aria-label="الفلاتر"><div className="fh"><b>تصفية النتائج</b><button aria-label="إغلاق الفلاتر" onClick={() => setOpen(false)}><X /></button></div><div key={key} className="contents">
      <label className="f" htmlFor="f-cat"><span>الفئة</span><select id="f-cat" defaultValue={f.category} onChange={e => set("category", e.target.value)}><option value="">كل الفئات</option>{categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
      <label className="f" htmlFor="f-brand"><span>العلامة التجارية</span><select id="f-brand" defaultValue={f.brand} onChange={e => set("brand", e.target.value)}><option value="">كل العلامات</option>{brands.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}</select></label>
      <label className="f" htmlFor="f-st"><span>حالة التوفر</span><select id="f-st" defaultValue={f.stock} onChange={e => set("stock", e.target.value)}><option value="">الكل</option><option value="in">متوفر</option><option value="out">غير متوفر</option></select></label>
      <label className="ck" htmlFor="f-off"><input id="f-off" type="checkbox" defaultChecked={f.off} onChange={e => set("off", e.target.checked ? "1" : "")} /><span>المنتجات المخفّضة فقط</span></label></div>
      <div className="f"><span>السعر ({s.currency})</span><div className="two"><input id="f-min" aria-label="أقل سعر" type="number" min={0} inputMode="numeric" placeholder="من" defaultValue={f.min} onChange={e => set("min", e.target.value, 450)} /><input id="f-max" aria-label="أعلى سعر" type="number" min={0} inputMode="numeric" placeholder="إلى" defaultValue={f.max} onChange={e => set("max", e.target.value, 450)} /></div></div>
      <button className="btn line" onClick={reset}>مسح الفلاتر</button><button className="btn dark only-m" onClick={() => setOpen(false)}>عرض النتائج</button></aside>
      <div><div className="bar"><span id="cnt" aria-live="polite">{count}</span><button className="btn line only-m" onClick={() => setOpen(true)}><SlidersHorizontal size={20} />الفلاتر</button><label htmlFor="f-sort"><span className="vh">الترتيب</span><select id="f-sort" key={f.sort} defaultValue={f.sort} onChange={e => set("sort", e.target.value)}><option value="new">الأحدث</option><option value="up">السعر: من الأقل</option><option value="down">السعر: من الأعلى</option></select></label></div><div className={pending ? "pending" : ""}>{children}</div></div></div></div></section>;
}
