import "server-only";
import { createClient } from "@supabase/supabase-js";
import { DEFAULT_SETTINGS, norm } from "./utils";
import type { Brand, Category, MenuItem, Page, PageLink, Section, Settings, StoreCtx, StoreProduct } from "./types";

/* قراءة عامة مخزّنة مؤقتاً بوسم store. لوحة التحكم تلغي الوسم بعد كل حفظ فتظهر التعديلات فوراً. */
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
  auth: { persistSession: false, autoRefreshToken: false },
  global: { fetch: (u, o) => fetch(u, { ...o, next: { revalidate: 300, tags: ["store"] } } as RequestInit) },
});
const must = <T,>(r: { data: T | null; error: { message: string } | null }): T => { if (r.error) throw new Error(r.error.message); return r.data as T; };

export async function getShell(): Promise<{ settings: Settings; categories: Category[]; main: MenuItem[]; footer: MenuItem[]; pages: PageLink[] }> {
  const [s, c, m, p] = await Promise.all([db.from("settings").select("data").eq("id", "site").maybeSingle(), db.from("categories").select("*").order("sort"), db.from("menus").select("*"), db.from("pages").select("slug,title,in_menu,in_footer").neq("slug", "home").order("created_at")]);
  const menus = must<{ id: string; items: MenuItem[] }[]>(m), pages = must<PageLink[]>(p);
  const build = (k: "main" | "footer") => { const l = [...(menus.find(x => x.id === k)?.items ?? []), ...pages.filter(x => k === "main" ? x.in_menu : x.in_footer).map(x => ({ label: x.title, link: "/" + x.slug }))]; return l.filter((x, i) => l.findIndex(y => y.link === x.link) === i); };
  return { settings: { ...DEFAULT_SETTINGS, ...(must(s) as { data: Settings } | null)?.data }, categories: must<Category[]>(c), main: build("main"), footer: build("footer"), pages };
}
export const getBrands = async () => must<Brand[]>(await db.from("brands").select("*").order("sort"));
export const getPage = async (slug: string) => must<Page | null>(await db.from("pages").select("*").eq("slug", slug).maybeSingle());
export const getProduct = async (slug: string) => must<StoreProduct | null>(await db.from("store_products").select("*").eq("slug", slug).maybeSingle());
export const getSimilar = async (p: StoreProduct) => p.category_id ? must<StoreProduct[]>(await db.from("store_products").select("*").eq("category_id", p.category_id).neq("id", p.id).order("created_at", { ascending: false }).limit(4)) : [];
export const getSlugs = async () => must<{ slug: string; updated_at: string }[]>(await db.from("products").select("slug,updated_at").limit(5000));

export type Filters = { q: string; category: string; brand: string; stock: string; off: boolean; min: string; max: string; sort: string; page: number };
export function readFilters(sp: Record<string, string | string[] | undefined>): Filters {
  const g = (k: string) => String((Array.isArray(sp[k]) ? sp[k][0] : sp[k]) ?? "").slice(0, 100), num = (k: string) => /^\d{1,10}$/.test(g(k)) ? g(k) : "";
  return { q: g("q"), category: /^[a-z0-9-]*$/.test(g("category")) ? g("category") : "", brand: /^[0-9a-f-]{36}$/.test(g("brand")) ? g("brand") : "", stock: g("stock"), off: g("off") === "1", min: num("min"), max: num("max"), sort: g("sort") || "new", page: Math.max(1, Math.min(9999, Number(num("page")) || 1)) };
}
export async function searchProducts(f: Filters, per: number) {
  let q = db.from("store_products").select("*", { count: "exact" });
  for (const w of norm(f.q).replace(/[%_\\]/g, " ").split(/\s+/).filter(Boolean).slice(0, 6)) q = q.ilike("search", `%${w}%`);
  if (f.category) q = q.eq("category_id", f.category); if (f.brand) q = q.eq("brand_id", f.brand); if (f.stock === "in") q = q.gt("qty", 0); if (f.stock === "out") q = q.eq("qty", 0);
  if (f.off) q = q.gt("off", 0); if (f.min) q = q.gte("now_price", Number(f.min)); if (f.max) q = q.lte("now_price", Number(f.max));
  q = f.sort === "up" ? q.order("now_price") : f.sort === "down" ? q.order("now_price", { ascending: false }) : q.order("created_at", { ascending: false });
  const from = (f.page - 1) * per, r = await q.order("id").range(from, from + per - 1);
  if (r.error?.code === "PGRST103") return { items: [], count: r.count ?? 0 }; return { items: must<StoreProduct[]>(r), count: r.count ?? 0 };
}

/** يجلب المنتجات التي تحتاجها أقسام الصفحة فقط */
export async function sectionCtx(sections: Section[], settings: Settings, categories: Category[]): Promise<StoreCtx> {
  const on = sections.filter(s => s.on !== false), has = (t: string) => on.some(s => s.type === t), P = () => db.from("store_products").select("*").order("created_at", { ascending: false });
  const offersQ = has("offers") ? db.from("offers").select("*, offer_products(product_id)").order("created_at", { ascending: false }) : null, bannersQ = has("banners") ? db.from("banners").select("*").order("sort") : null;
  const [offers, banners] = await Promise.all([offersQ, bannersQ]); const ol = offers ? must<StoreCtx["offers"]>(offers) : [];
  const qs = on.filter(s => s.type === "products").map(s => { const n = Math.min(24, Number(s.limit) || 8); return s.mode === "featured" ? P().eq("featured", true).limit(n) : s.mode === "offers" ? P().gt("off", 0).limit(n) : s.mode === "cat" ? P().eq("category_id", s.cat || "-").limit(n) : s.mode === "manual" ? P().in("id", s.ids?.length ? s.ids : ["00000000-0000-0000-0000-000000000000"]) : P().limit(n); });
  const ids = [...new Set(ol.flatMap(o => o.offer_products.slice(0, 5).map(x => x.product_id)))]; if (ids.length) qs.push(P().in("id", ids));
  const all = (await Promise.all(qs)).flatMap(r => must<StoreProduct[]>(r)), products = [...new Map(all.map(p => [p.id, p])).values()].sort((a, b) => b.created_at.localeCompare(a.created_at));
  return { settings, categories, banners: banners ? must<StoreCtx["banners"]>(banners) : [], offers: ol, products };
}
