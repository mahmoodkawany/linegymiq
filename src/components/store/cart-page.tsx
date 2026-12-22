"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Check, Minus, Plus, ShoppingCart, Trash2 } from "lucide-react";
import { supabase } from "@/lib/supabase/client";
import { errText, GOVERNORATES, money, nf, waLink } from "@/lib/utils";
import type { Settings, StoreProduct } from "@/lib/types";
import { Pic, WaIcon } from "./bits";
import { useCart } from "./cart";
import { Field, useForm } from "./contact";

export function CartPage({ s }: { s: Settings }) {
  const cart = useCart(), [items, setItems] = useState<StoreProduct[] | null>(null), [err, setErr] = useState(""), [busy, setBusy] = useState(false), [done, setDone] = useState<{ no: string; text: string } | null>(null);
  const f = useForm({ name: { req: true, min: 2 }, phone: { req: true, type: "tel" }, city: { req: true }, address: { req: true, min: 3 }, note: {} }), ids = cart.rows.map(r => r.id).sort().join();
  useEffect(() => { if (!cart.ready) return; let live = true; (async () => { if (!ids) return live && setItems([]); const { data, error } = await supabase().from("store_products").select("*").in("id", ids.split(",")); if (live) { if (error) setErr(errText(error)); setItems(data ?? []); } })(); return () => { live = false; }; }, [ids, cart.ready]);
  if (done) return <section className="wrap narrow"><div className="done" role="status"><span><Check size={40} /></span><h1>استلمنا طلبك</h1><p>رقم طلبك <b dir="ltr">{done.no}</b>. سنتصل بك لتأكيده.</p><div className="row">{s.whatsapp && <a className="btn wa big" href={waLink(s, done.text)} target="_blank" rel="noopener"><WaIcon />أرسل نسخة عبر واتساب</a>}<Link className="btn line big" href="/products">متابعة التسوق</Link></div></div></section>;
  if (!items) return <div className="load" />;
  const rows = cart.rows.map(r => ({ q: r.q, p: items.find(p => p.id === r.id) })).filter((r): r is { q: number; p: StoreProduct } => !!r.p), total = rows.reduce((a, r) => a + r.p.now_price * r.q, 0);
  if (!rows.length) return <section className="wrap narrow"><div className="empty"><ShoppingCart size={38} /><h1>سلتك فارغة</h1><p>{err || "أضف الأجهزة التي تعجبك ثم أكمل الطلب من هنا."}</p><Link className="btn or" href="/products">تصفّح المنتجات</Link></div></section>;
  const send = async (e: React.FormEvent) => { e.preventDefault(); if (!f.check()) return; setBusy(true); setErr(""); const { data, error } = await supabase().rpc("place_order", { p: { ...f.v, items: rows.map(r => ({ id: r.p.id, q: r.q })) } }); setBusy(false); if (error) return setErr(errText(error));
    const d = data as { no: string; total: number }; setDone({ no: d.no, text: `طلب جديد رقم ${d.no}\nالاسم: ${f.v.name}\nالهاتف: ${f.v.phone}\nالمحافظة: ${f.v.city}\nالعنوان: ${f.v.address}\n\n${rows.map(r => `• ${r.p.name} × ${r.q}`).join("\n")}\n\nالمجموع: ${money(d.total, s)}${f.v.note ? `\nملاحظة: ${f.v.note}` : ""}` }); cart.clear(); scrollTo(0, 0); };
  return <section className="wrap crt"><div><h1>سلة الطلب</h1>{rows.map(({ p, q }) => <div className="cr" key={p.id}><Link href={`/products/${p.slug}`}><Pic v={p.images[0]} alt={p.name} sizes="90px" /></Link><div><b>{p.name}</b><span>{money(p.now_price, s)}</span>{q > p.qty && <em className="err">المتوفر الآن {nf(p.qty, s)} فقط</em>}</div><div className="qty"><button aria-label="إنقاص الكمية" onClick={() => cart.set(p.id, Math.max(1, q - 1))}><Minus size={20} /></button><output>{nf(q, s)}</output><button aria-label="زيادة الكمية" onClick={() => cart.set(p.id, Math.min(Math.max(1, p.qty), q + 1))}><Plus size={20} /></button></div><button className="ib" aria-label={`حذف ${p.name}`} onClick={() => cart.remove(p.id)}><Trash2 size={20} /></button></div>)}<div className="tot"><span>المجموع</span><b>{money(total, s)}</b></div></div>
    <form className="fm" onSubmit={send} noValidate><h2 className="w">معلومات التوصيل</h2><Field f={f} k="name" label="الاسم الكامل" auto="name" /><Field f={f} k="phone" label="رقم الهاتف" auto="tel" /><Field f={f} k="city" label="المحافظة" options={GOVERNORATES} /><Field f={f} k="address" label="العنوان" auto="street-address" /><Field f={f} k="note" label="ملاحظة" area wide />{err && <p className="err w" role="alert">{err}</p>}<button className="btn or big w" disabled={busy}>{busy ? "جارٍ الإرسال…" : "تأكيد الطلب"}</button><p className="w hint">لا يوجد دفع إلكتروني. نؤكد معك السعر والتوصيل هاتفياً.</p></form></section>;
}
