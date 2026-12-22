"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { AlertDialog as AD } from "radix-ui";
import { toast } from "sonner";
import { refreshStore } from "@/lib/actions";
import { supabase } from "@/lib/supabase/client";
import { DEFAULT_SETTINGS, errText } from "@/lib/utils";
import type { Banner, Brand, Category, Customer, MenuItem, Message, Offer, Order, Page, Profile, Settings, StoreCtx, StoreProduct } from "@/lib/types";

type DB = { products: StoreProduct[]; categories: Category[]; brands: Brand[]; banners: Banner[]; offers: Offer[]; pages: Page[]; menus: { id: string; items: MenuItem[] }[]; settings: { data: Settings }[]; orders: Order[]; customers: Customer[]; messages: Message[]; profiles: Profile[] };
export type Col = keyof DB;
const Q: Record<Col, [table: string, select: string, order: string, asc: boolean]> = {
  products: ["store_products", "*", "created_at", false], categories: ["categories", "*", "sort", true], brands: ["brands", "*", "sort", true], banners: ["banners", "*", "sort", true], offers: ["offers", "*, offer_products(product_id)", "created_at", false], pages: ["pages", "*", "created_at", true],
  menus: ["menus", "*", "id", true], settings: ["settings", "data", "id", true], orders: ["orders", "*, order_items(*)", "created_at", false], customers: ["customers", "*", "created_at", false], messages: ["messages", "*", "created_at", false], profiles: ["profiles", "*", "created_at", true] };
const EMPTY = Object.fromEntries(Object.keys(Q).map(k => [k, []])) as unknown as DB;
type Ctx = DB & { me: Profile; s: Settings; ready: boolean; store: StoreCtx; load: (...c: Col[]) => Promise<void>; run: (fn: () => PromiseLike<{ error: unknown } | void | undefined>, cols: Col[], ok?: string) => Promise<boolean>; ask: (title: string, text: string, ok?: string) => Promise<boolean>; may: (k: string) => boolean };
const C = createContext<Ctx | null>(null);
export const useAdmin = () => useContext(C)!;
export const ALLOW: Record<string, string[]> = { content: ["", "products", "categories", "brands", "pages", "home", "banners", "offers", "menus"], sales: ["", "products", "orders", "customers", "messages"] };

export function AdminProvider({ me, children }: { me: Profile; children: React.ReactNode }) {
  const [db, setDb] = useState<DB>(EMPTY), [ready, setReady] = useState(false), [q, setQ] = useState<{ title: string; text: string; ok: string } | null>(null), res = useRef<((v: boolean) => void) | null>(null), again = useRef<ReturnType<typeof setTimeout>>(undefined);
  const load = useCallback(async (...cols: Col[]) => {
    const c = supabase(), out: Partial<DB> = {};
    await Promise.all(cols.map(async k => { const [t, sel, by, asc] = Q[k], rows: unknown[] = []; for (let from = 0; ; from += 1000) { const { data, error } = await c.from(t).select(sel).order(by, { ascending: asc }).range(from, from + 999); if (error) { toast.error(errText(error)); return; } rows.push(...(data ?? [])); if ((data?.length ?? 0) < 1000) break; } (out as Record<string, unknown>)[k] = rows; }));
    setDb(d => ({ ...d, ...out }));
  }, []);
  const sales = me.role !== "content", owner = me.role === "owner";
  useEffect(() => {
    const priv: Col[] = [...(sales ? ["orders", "customers", "messages"] as Col[] : []), ...(owner ? ["profiles"] as Col[] : [])];
    load("products", "categories", "brands", "banners", "offers", "pages", "menus", "settings", ...priv).then(() => setReady(true)); if (!sales) return;
    const c = supabase(), ch = c.channel("admin").on("postgres_changes", { event: "INSERT", schema: "public", table: "orders" }, () => { toast.info("وصل طلب جديد"); load("orders", "customers"); }).on("postgres_changes", { event: "INSERT", schema: "public", table: "messages" }, () => { toast.info("وصلت رسالة جديدة"); load("messages"); }).subscribe();
    const vis = () => { if (document.visibilityState === "visible") load("orders", "messages", "customers"); }; document.addEventListener("visibilitychange", vis);
    return () => { c.removeChannel(ch); document.removeEventListener("visibilitychange", vis); };
  }, [load, sales, owner]);
  const v = useMemo<Ctx>(() => {
    const s = { ...DEFAULT_SETTINGS, ...db.settings[0]?.data };
    return { ...db, me, s, ready, load, store: { settings: s, categories: db.categories, banners: db.banners, offers: db.offers.filter(o => o.active), products: db.products.filter(p => p.active) }, may: k => me.role === "owner" || me.role === "manager" || (ALLOW[me.role ?? ""] ?? []).includes(k),
      run: async (fn, cols, ok) => { try { const r = await fn(); if (r?.error) throw r.error; } catch (e) { toast.error(errText(e)); return false; } await Promise.all([load(...cols), refreshStore().catch(() => {})]); if (ok) toast.success(ok);
        /* تحديث ثانٍ: زائر فتح الصفحة لحظة الحفظ قد يعيد تخزين نسخة قديمة */
        clearTimeout(again.current); again.current = setTimeout(() => { refreshStore().catch(() => {}); }, 2500); return true; },
      ask: (title, text, ok = "حذف") => new Promise(r => { res.current = r; setQ({ title, text, ok }); }) };
  }, [db, me, ready, load]);
  const answer = (x: boolean) => { res.current?.(x); res.current = null; setQ(null); };
  return <C.Provider value={v}>{children}<AD.Root open={!!q} onOpenChange={o => !o && answer(false)}><AD.Portal><AD.Overlay className="fixed inset-0 z-[60] bg-black/70" /><AD.Content dir="rtl" className="fixed top-1/2 left-1/2 z-[60] w-[calc(100vw-32px)] max-w-[440px] -translate-x-1/2 -translate-y-1/2 rounded-lg bg-paper p-7"><AD.Title className="font-display text-2xl font-extrabold">{q?.title}</AD.Title><AD.Description className="mt-2.5 mb-5">{q?.text}</AD.Description><div className="row"><AD.Action className="btn dark" onClick={() => answer(true)}>{q?.ok}</AD.Action><AD.Cancel className="btn line">إلغاء</AD.Cancel></div></AD.Content></AD.Portal></AD.Root></C.Provider>;
}
