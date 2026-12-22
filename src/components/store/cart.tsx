"use client";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
type Row = { id: string; q: number };
type Cart = { rows: Row[]; ready: boolean; count: number; add: (id: string, q: number, max: number) => void; set: (id: string, q: number) => void; remove: (id: string) => void; clear: () => void };
const Ctx = createContext<Cart | null>(null);
const NONE: Cart = { rows: [], ready: false, count: 0, add() {}, set() {}, remove() {}, clear() {} };
export const useCart = () => useContext(Ctx) ?? NONE;
export function CartProvider({ children }: { children: React.ReactNode }) {
  const [rows, setRows] = useState<Row[]>([]), [ready, setReady] = useState(false);
  useEffect(() => {
    const load = () => { try { setRows(JSON.parse(localStorage.getItem("lg-cart") || "[]")); } catch { setRows([]); } setReady(true); }, on = (e: StorageEvent) => e.key === "lg-cart" && load();
    load(); addEventListener("storage", on); return () => removeEventListener("storage", on);
  }, []);
  const put = useCallback((f: (r: Row[]) => Row[]) => setRows(r => { const n = f(r); try { localStorage.setItem("lg-cart", JSON.stringify(n)); } catch {} return n; }), []);
  return <Ctx.Provider value={{ rows, ready, count: rows.reduce((a, r) => a + r.q, 0),
    add: (id, q, max) => put(r => r.some(x => x.id === id) ? r.map(x => x.id === id ? { ...x, q: Math.min(max, x.q + q) } : x) : [...r, { id, q: Math.min(max, q) }]), set: (id, q) => put(r => r.map(x => x.id === id ? { ...x, q } : x)), remove: id => put(r => r.filter(x => x.id !== id)), clear: () => put(() => []) }}>{children}</Ctx.Provider>;
}
