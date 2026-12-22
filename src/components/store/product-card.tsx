"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShoppingBag } from "lucide-react";
import { money, nf, productText, STOCK, stock, waLink } from "@/lib/utils";
import type { Settings, StoreProduct } from "@/lib/types";
import { Pic, WaIcon } from "./bits";
import { useCart } from "./cart";

export function OrderButton({ p, s, big }: { p: StoreProduct; s: Settings; big?: boolean }) {
  const cart = useCart(), router = useRouter(), c = big ? " big" : "", out = p.qty <= 0;
  const w = waLink(s, out ? `مرحباً ${s.nameAr}، متى يتوفر هذا المنتج؟\n${p.name}` : productText(p, s));
  if (w) return <a className={"btn wa" + c} href={w} target="_blank" rel="noopener"><WaIcon /><span>{out ? "اسأل عن توفره" : "اطلب عبر واتساب"}</span></a>;
  if (out) return <button className={"btn off" + c} disabled>غير متوفر حالياً</button>;
  return <button className={"btn dark" + c} onClick={() => { cart.add(p.id, 1, p.qty); router.push("/cart"); }}><ShoppingBag size={20} /><span>اطلب الآن</span></button>;
}
export const Price = ({ p, s }: { p: StoreProduct; s: Settings }) => <div className="price"><b>{money(p.now_price, s)}</b>{p.off > 0 && <s>{money(p.price, s)}</s>}</div>;
export function ProductCard({ p, s }: { p: StoreProduct; s: Settings }) {
  const st = stock(p, s), to = `/products/${p.slug}`;
  return <article className="card"><Link className="ph" href={to} aria-label={p.name}><Pic v={p.images[0]} alt={p.name} /><span className="bdg">{p.featured && <i className="b1">مميز</i>}{p.off > 0 && <i className="b2">خصم {nf(p.off, s)}٪</i>}</span></Link>
    <div className="cb"><small className={`st ${st}`}>{STOCK[st]}</small><h3><Link href={to}>{p.name}</Link></h3><Price p={p} s={s} /><div className="ca"><OrderButton p={p} s={s} /><Link className="btn line" href={to}>عرض التفاصيل</Link></div></div></article>;
}
