"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Box, Eye, FileText, Flag, Grid2X2, Home, LayoutDashboard, List, LogOut, Mail, Menu, Percent, Settings2, ShieldCheck, ShoppingBag, Tag, Users } from "lucide-react";
import { Logo } from "@/components/store/bits";
import { supabase } from "@/lib/supabase/client";
import { nf } from "@/lib/utils";
import type { Profile } from "@/lib/types";
import { AdminProvider, useAdmin } from "./data";
const NAV = [["", "لوحة المعلومات", LayoutDashboard], ["products", "المنتجات", Box], ["categories", "الفئات", Grid2X2], ["brands", "العلامات التجارية", Tag], ["orders", "الطلبات", ShoppingBag], ["customers", "العملاء", Users], ["pages", "الصفحات", FileText], ["home", "الصفحة الرئيسية", Home], ["banners", "البنرات", Flag], ["offers", "العروض", Percent], ["messages", "الرسائل", Mail], ["menus", "القوائم", List], ["settings", "إعدادات الموقع", Settings2], ["users", "المستخدمون", ShieldCheck]] as const;
export const AdminShell = ({ me, children }: { me: Profile; children: React.ReactNode }) => <AdminProvider me={me}><Frame>{children}</Frame></AdminProvider>;
function Frame({ children }: { children: React.ReactNode }) {
  const a = useAdmin(), path = usePathname(), router = useRouter(), [open, setOpen] = useState(false), k = path.split("/")[2] ?? "", n: Record<string, number> = { orders: a.orders.filter(o => o.status === "new").length, messages: a.messages.filter(m => !m.read).length };
  return <div className="ash"><aside className={`asd ${open ? "open" : ""}`}><Link className="logo" href="/admin"><Logo s={a.s} /></Link><nav aria-label="لوحة التحكم">{NAV.filter(x => a.may(x[0])).map(([id, l, I]) => <Link key={id} href={id ? `/admin/${id}` : "/admin"} aria-current={k === id ? "page" : undefined} onClick={() => setOpen(false)}><span className="ics"><I size={20} /></span><span>{l}</span>{n[id] > 0 && <i>{nf(n[id], a.s)}</i>}</Link>)}<button onClick={async () => { await supabase().auth.signOut(); router.replace("/admin/login"); router.refresh(); }}><span className="ics"><LogOut size={20} /></span><span>تسجيل الخروج</span></button></nav></aside>{open && <button className="fixed inset-0 z-20 bg-black/60 lg:hidden" aria-label="إغلاق القائمة" onClick={() => setOpen(false)} />}
    <div className="amn"><header className="atp"><button className="ib amb" aria-label="القائمة" onClick={() => setOpen(true)}><Menu /></button><b>{NAV.find(x => x[0] === k)?.[1]}</b><Link className="btn line sm" href="/" target="_blank" prefetch={false}><Eye size={18} />عرض الموقع</Link></header><div id="ac">{a.may(k) ? children : <div className="pan"><p>لا تملك صلاحية هذا القسم.</p></div>}</div></div></div>;
}
