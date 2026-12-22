import type { Metadata } from "next";
import Link from "next/link";
import { Package, SearchX } from "lucide-react";
import { Shop } from "@/components/store/filters";
import { ProductCard } from "@/components/store/product-card";
import { getBrands, getShell, readFilters, searchProducts } from "@/lib/data";
import { nf } from "@/lib/utils";
type P = { searchParams: Promise<Record<string, string | string[] | undefined>> };
export async function generateMetadata({ searchParams }: P): Promise<Metadata> { const f = readFilters(await searchParams), { categories } = await getShell(), c = categories.find(x => x.id === f.category); return { title: c?.name ?? (f.off ? "العروض" : "المنتجات"), ...(c?.description ? { description: `${c.name}: ${c.description}` } : {}), alternates: { canonical: c ? `/products?category=${c.id}` : "/products" } }; }
export default async function Products({ searchParams }: P) {
  const sp = await searchParams, f = readFilters(sp), [d, brands] = await Promise.all([getShell(), getBrands()]), s = d.settings, per = Math.min(60, Math.max(3, Number(s.perPage) || 12)), { items, count } = await searchProducts(f, per), pages = Math.ceil(count / per);
  const active = f.q || f.category || f.brand || f.stock || f.off || f.min || f.max, link = (n: number) => { const u = new URLSearchParams(Object.entries(sp).flatMap(([k, v]) => k !== "page" && typeof v === "string" ? [[k, v]] : [])); if (n > 1) u.set("page", String(n)); return `/products?${u}`; };
  return <Shop f={f} title={d.categories.find(c => c.id === f.category)?.name ?? (f.off ? "العروض" : "المنتجات")} count={count ? `${nf(count, s)} منتج` : ""} categories={d.categories} brands={brands} s={s}>
    {items.length ? <div className="pgrid g3">{items.map(p => <ProductCard key={p.id} p={p} s={s} />)}</div> : active ? <div className="empty"><SearchX size={38} /><h2>لا توجد نتائج مطابقة</h2><p>جرّب كلمة أخرى أو وسّع نطاق السعر.</p></div> : <div className="empty"><Package size={38} /><h2>المنتجات في الطريق</h2><p>نجهّز المعرض الآن. راسلنا إن كنت تبحث عن جهاز محدد.</p><Link className="btn dark" href="/contact">اتصل بنا</Link></div>}
    {pages > 1 && <nav className="pg" aria-label="صفحات المنتجات">{Array.from({ length: pages }, (_, i) => i + 1).filter(n => n === 1 || n === pages || Math.abs(n - f.page) < 3).map(n => <Link key={n} href={link(n)} aria-current={n === f.page ? "page" : undefined}>{nf(n, s)}</Link>)}</nav>}</Shop>;
}
