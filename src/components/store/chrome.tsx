"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, Search, ShoppingCart } from "lucide-react";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { nf, waLink } from "@/lib/utils";
import type { MenuItem, Settings } from "@/lib/types";
import { A, Logo, WaIcon } from "./bits";
import { useCart } from "./cart";
import { Socials } from "./contact";

export function Header({ s, items }: { s: Settings; items: MenuItem[] }) {
  const path = usePathname(), cart = useCart(), [open, setOpen] = useState(false);
  return <header id="hd"><div className="wrap"><Dialog open={open} onOpenChange={setOpen}><DialogTrigger className="ib only-n" aria-label="القائمة"><Menu /></DialogTrigger><DialogContent title={s.name} hideTitle kind="side"><nav onClick={() => setOpen(false)}>{items.map((i, n) => <A key={n} to={i.link}>{i.label}</A>)}</nav><Socials s={s} /></DialogContent></Dialog>
    <Link className="logo" href="/" aria-label={s.name}><Logo s={s} /></Link><nav aria-label="القائمة الرئيسية">{items.map((i, n) => <A key={n} to={i.link} aria-current={i.link === path ? "page" : undefined}>{i.label}</A>)}</nav>
    <div className="ha"><Link className="ib" href="/products?find=1" aria-label="البحث"><Search size={22} /></Link><Link className="ib" href="/cart" aria-label={`السلة، ${cart.count} منتج`}><ShoppingCart size={22} />{cart.count > 0 && <sup>{nf(cart.count, s)}</sup>}</Link></div></div></header>;
}
export function FloatingWa({ s }: { s: Settings }) {
  const path = usePathname(), [on, setOn] = useState(false); useEffect(() => { const f = () => setOn(scrollY > 420); f(); addEventListener("scroll", f, { passive: true }); return () => removeEventListener("scroll", f); }, []);
  if (!s.whatsapp || !s.showHomeWa || !on || /^\/(products|cart|contact)/.test(path)) return null;
  return <a id="wf" href={waLink(s, "مرحباً، لدي استفسار")} target="_blank" rel="noopener" aria-label="تواصل عبر واتساب"><WaIcon size={28} /></a>;
}
