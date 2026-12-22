import Link from "next/link";
import Image from "next/image";
import { cn, date, img, money, nf, waLink } from "@/lib/utils";
import type { Category, Section, StoreCtx, StoreProduct } from "@/lib/types";
import { Btn, Paras, Pic, WaIcon } from "./bits";
import { Contact } from "./contact";
import { Hero } from "./hero";
import { ProductCard } from "./product-card";
import { Strip } from "./strip";
import { GalleryGrid } from "./zoom";

/* شريط اسم الفئة يأخذ لون خلفية الصورة الأصلية، والصور المرفوعة تأخذ الفحمي */
const TONE: Record<string, string> = { run: "or", fit: "lt", free: "or", mass: "lt", comm: "or", train: "lt", body: "dk", home: "dk", acc: "dk" };
export function CategoryWall({ list }: { list: Category[] }) {
  const nine = list.length === 9;
  return <div className={cn("cts", nine && "n9")}>{list.map((c, i) => { const n = /^\/img\/([a-z]+)\.jpg$/.exec(c.image)?.[1] ?? "", w = nine && [0, 5, 6].includes(i); return <Link key={c.id} className={cn("ct", w && "w2", TONE[n] ?? "dk")} href={`/products?category=${c.id}`}><Pic v={w && TONE[n] ? `/img/${n}w.jpg` : c.image} sizes={w ? "(max-width:820px) 100vw, 50vw" : undefined} /><span><b>{c.name}</b><small>{c.description}</small></span></Link>; })}</div>;
}
const Head = ({ s, to, more }: { s: Section; to?: string; more?: string }) => <header className="sh"><div>{s.title && <h2>{s.title}</h2>}{s.text && <p>{s.text}</p>}</div>{to && <Link className="lnk" href={to}>{more}</Link>}</header>;
const Promo = ({ title, text, image, b1, l1 }: { title?: string; text?: string; image?: string; b1?: string; l1?: string }) => <div className="promo">{img(image) && <Image src={img(image)} alt="" fill sizes="100vw" />}<div className="wrap"><div><h2>{title}</h2>{text && <p>{text}</p>}<Btn label={b1} to={l1} className="btn dark big" /></div></div></div>;
export function pick(s: Section, all: StoreProduct[]) {
  let l = all; if (s.mode === "featured") l = l.filter(p => p.featured); if (s.mode === "offers") l = l.filter(p => p.off > 0); if (s.mode === "cat") l = l.filter(p => p.category_id === s.cat); if (s.mode === "manual") l = (s.ids ?? []).map(id => l.find(p => p.id === id)).filter((p): p is StoreProduct => !!p);
  return l.slice(0, Number(s.limit) || 8);
}
function Body({ s, c }: { s: Section; c: StoreCtx }) {
  const st = c.settings;
  switch (s.type) {
    case "hero": return <Hero s={s} />;
    case "titleimg": return <div className="timg">{img(s.image) && <Image src={img(s.image)} alt="" fill sizes="100vw" priority />}<div className="wrap"><h1>{s.title}</h1>{s.text && <p>{s.text}</p>}</div></div>;
    case "imgtext": return <div className={cn("split", s.side === "left" && "flip")}><div className="sp"><Pic v={s.image} sizes="(max-width:820px) 100vw, 50vw" /></div><div className="sx"><h2>{s.title}</h2><Paras t={s.text} /><Btn label={s.b1} to={s.l1} className="btn dark" /></div></div>;
    case "text": return <div className="wrap prose"><h2>{s.title}</h2><div><Paras t={s.text} /></div></div>;
    case "promo": return <Promo {...s} />;
    case "banners": { const l = c.banners.filter(b => b.active); return l.length ? <Strip count={l.length}>{l.map(b => <Promo key={b.id} title={b.title} text={b.description} image={b.image} b1={b.button} l1={b.link} />)}</Strip> : null; }
    case "offers": return c.offers.length ? <div className="wrap"><Head s={s} /><div className="ofs">{c.offers.map(o => <article className="of" key={o.id}><div className="op"><b>{nf(o.percent, st)}٪</b><span>خصم</span></div><div className="ob"><h3>{o.title}</h3>{o.description && <p>{o.description}</p>}{o.ends_on && <small>ينتهي في {date(o.ends_on, st)}</small>}<div className="ol">{o.offer_products.slice(0, 5).map(x => c.products.find(p => p.id === x.product_id)).filter(p => !!p).map(p => <Link key={p.id} href={`/products/${p.slug}`}><Pic v={p.images[0]} alt="" sizes="60px" /><span>{p.name}</span><b>{money(p.now_price, st)}</b></Link>)}</div></div></article>)}</div></div> : null;
    case "categories": { const l = c.categories.filter(x => x.active).slice(0, Number(s.limit) || 9); return l.length ? <><div className="wrap"><Head s={s} to="/categories" more="كل الفئات" /></div><CategoryWall list={l} /></> : null; }
    case "products": { const l = pick(s, c.products); return l.length ? <div className="wrap"><Head s={s} to={s.mode === "cat" && s.cat ? `/products?category=${s.cat}` : s.mode === "offers" ? "/products?off=1" : "/products"} more="عرض الكل" /><div className="pgrid">{l.map(p => <ProductCard key={p.id} p={p} s={st} />)}</div></div> : null; }
    case "gallery": return s.images?.length ? <div className="wrap"><Head s={s} /><GalleryGrid images={s.images} /></div> : null;
    case "cards": return <div className="wrap"><Head s={s} /><div className="cds">{s.items?.map((i, n) => <article key={n}>{img(i.image) && <Pic v={i.image} sizes="(max-width:820px) 100vw, 40vw" />}<div><h3>{i.title}</h3><p>{i.text}</p></div></article>)}</div></div>;
    case "features": return <div className={cn("feat", !img(s.image) && "solo")}>{img(s.image) && <div className="fi"><Pic v={s.image} sizes="(max-width:820px) 100vw, 40vw" /></div>}<div className="fx"><h2>{s.title}</h2><dl>{s.items?.map((i, n) => <div key={n}><dt>{i.title}</dt><dd>{i.text}</dd></div>)}</dl></div></div>;
    case "cta": return <div className={cn("cta", !img(s.image) && "solo")}><div className="cx"><h2>{s.title}</h2>{s.text && <p>{s.text}</p>}<div className="row"><Btn label={s.b1} to={s.l1} className="btn dark big" />{s.l1 === "/contact" && st.whatsapp && <a className="btn wa big" href={waLink(st, "مرحباً، لدي استفسار")} target="_blank" rel="noopener"><WaIcon />واتساب</a>}</div></div>{img(s.image) && <div className="ci"><Pic v={s.image} sizes="(max-width:820px) 100vw, 50vw" /></div>}</div>;
    case "contact": return <Contact title={s.title} text={s.text} s={st} />;
    default: return null;
  }
}
const shown = (s: Section, c: StoreCtx) => s.on !== false && (s.type !== "banners" || c.banners.some(b => b.active)) && (s.type !== "offers" || c.offers.length > 0) && (s.type !== "products" || pick(s, c.products).length > 0);
/** يرسم أقسام أي صفحة. يستخدمه الموقع والمحرر البصري معاً. */
export const Sections = ({ list, ctx, selected }: { list: Section[]; ctx: StoreCtx; selected?: string }) => <>{list.filter(s => shown(s, ctx)).map(s => <section key={s.id} data-sid={s.id} className={cn("sec", `k-${s.type}`, `tone-${s.tone || "white"}`, selected === s.id && "sel")}><Body s={s} c={ctx} /></section>)}</>;
