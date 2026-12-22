"use client";
import { useState } from "react";
import { ChevronLeft, ChevronRight, Minus, Phone, Plus, ShoppingCart } from "lucide-react";
import { toast } from "sonner";
import { date, intl } from "@/lib/utils";
import type { Settings, StoreProduct } from "@/lib/types";
import { Pic } from "./bits";
import { useCart } from "./cart";
import { OrderButton } from "./product-card";
import { Zoom } from "./zoom";

export function Gallery({ images, name }: { images: string[]; name: string }) {
  const [i, setI] = useState(0), [at, setAt] = useState<number | null>(null), n = images.length, go = (d: number) => setI(x => (x + d + n) % n);
  if (!n) return <div className="stage"><Pic /></div>;
  return <div><div className="stage"><button aria-label="تكبير الصورة" onClick={() => setAt(i)}><Pic v={images[i]} alt={name} priority sizes="(max-width:860px) 100vw, 55vw" /></button>{n > 1 && <><button className="ar r" aria-label="الصورة السابقة" onClick={() => go(-1)}><ChevronRight /></button><button className="ar l" aria-label="الصورة التالية" onClick={() => go(1)}><ChevronLeft /></button></>}</div>
    {n > 1 && <div className="ths">{images.map((v, k) => <button key={v} aria-label={`الصورة ${k + 1}`} aria-current={k === i || undefined} onClick={() => setI(k)}><Pic v={v} sizes="130px" /></button>)}</div>}<Zoom images={images} at={at} onClose={() => setAt(null)} /></div>;
}
export function BuyBox({ p, s }: { p: StoreProduct; s: Settings }) {
  const cart = useCart(), [q, setQ] = useState(1);
  return <>{p.offer_title && <p className="ofn">ضمن عرض «{p.offer_title}»{p.offer_ends ? ` حتى ${date(p.offer_ends, s)}` : ""}</p>}<div className="acts">{p.qty > 0 && <><div className="qty"><button aria-label="إنقاص الكمية" onClick={() => setQ(Math.max(1, q - 1))}><Minus size={20} /></button><output>{q}</output><button aria-label="زيادة الكمية" onClick={() => setQ(Math.min(p.qty, q + 1))}><Plus size={20} /></button></div>
    <button className="btn or big" onClick={() => { cart.add(p.id, q, p.qty); toast.success("أُضيف إلى السلة"); }}><ShoppingCart size={20} />أضف إلى السلة</button></>}<OrderButton p={p} s={s} big />{s.phone && <a className="btn line big" href={`tel:+${intl(s.phone)}`}><Phone size={20} /><span dir="ltr">{s.phone}</span></a>}</div></>;
}
