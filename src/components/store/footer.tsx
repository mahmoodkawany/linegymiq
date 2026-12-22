import Link from "next/link";
import { intl, waLink } from "@/lib/utils";
import type { Category, MenuItem, Settings } from "@/lib/types";
import { A, Logo } from "./bits";
import { Socials } from "./contact";
export const Footer = ({ s, items, categories }: { s: Settings; items: MenuItem[]; categories: Category[] }) => <footer id="ft"><div className="wrap"><div className="fb"><Link className="logo" href="/"><Logo s={s} /></Link><p>{s.about}</p><Socials s={s} /></div>
  <nav aria-label="روابط الموقع"><h2>الموقع</h2>{items.map((i, n) => <A key={n} to={i.link}>{i.label}</A>)}</nav><nav aria-label="الفئات"><h2>الفئات</h2>{categories.slice(0, 9).map(c => <Link key={c.id} href={`/products?category=${c.id}`}>{c.name}</Link>)}</nav>
  <div><h2>تواصل معنا</h2>{s.phone && <a href={`tel:+${intl(s.phone)}`} dir="ltr">{s.phone}</a>}{s.whatsapp && <a href={waLink(s, "مرحباً، لدي استفسار")} target="_blank" rel="noopener">واتساب <bdi dir="ltr">{s.whatsapp}</bdi></a>}{s.email && <a href={`mailto:${s.email}`}>{s.email}</a>}{s.address && <span>{s.address}</span>}<Link href="/contact">أرسل لنا رسالة</Link></div></div>
  <div className="wrap cp"><span>© {new Date().getFullYear()} {s.name} {s.nameAr}. جميع الحقوق محفوظة.</span></div></footer>;
