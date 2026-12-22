import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Paras } from "@/components/store/bits";
import { Price, ProductCard } from "@/components/store/product-card";
import { BuyBox, Gallery } from "@/components/store/product-view";
import { getProduct, getShell, getSimilar } from "@/lib/data";
import { img, nf, STOCK, stock } from "@/lib/utils";
export const revalidate = 300;
export const generateStaticParams = async () => [];
type P = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> { const p = await getProduct((await params).slug); return p ? { title: p.name, description: p.description.slice(0, 160) || p.name, alternates: { canonical: `/products/${p.slug}` }, openGraph: { title: p.name, images: p.images.slice(0, 1).map(img) } } : {}; }
export default async function ProductPage({ params }: P) {
  const p = await getProduct((await params).slug); if (!p) notFound(); const [{ settings: s }, similar] = await Promise.all([getShell(), getSimilar(p)]), st = stock(p, s), specs = p.specs.filter(x => x.k || x.v);
  const ld = { "@context": "https://schema.org", "@type": "Product", name: p.name, description: p.description || undefined, sku: p.sku || undefined, image: p.images.map(v => new URL(img(v), process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").href), brand: p.brand_name ? { "@type": "Brand", name: p.brand_name } : undefined, offers: { "@type": "Offer", price: p.now_price, priceCurrency: "IQD", availability: `https://schema.org/${p.qty > 0 ? "InStock" : "OutOfStock"}` } };
  return <><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} /><section className="pd"><div className="wrap"><nav className="crumb" aria-label="مسار الصفحة"><Link href="/">الرئيسية</Link><Link href="/products">المنتجات</Link>{p.category_id && <Link href={`/products?category=${p.category_id}`}>{p.category_name}</Link>}</nav>
    <div className="pdg"><Gallery images={p.images} name={p.name} /><div className="pi"><small className={`st ${st}`}>{STOCK[st]}</small><h1>{p.name}</h1><div className="pp"><Price p={p} s={s} />{p.off > 0 && <i className="b2">خصم {nf(p.off, s)}٪</i>}</div>
      <dl className="meta">{p.sku && <div><dt>رقم المنتج</dt><dd dir="ltr">{p.sku}</dd></div>}{p.brand_name && <div><dt>العلامة التجارية</dt><dd>{p.brand_name}</dd></div>}{p.category_id && <div><dt>الفئة</dt><dd><Link href={`/products?category=${p.category_id}`}>{p.category_name}</Link></dd></div>}</dl><BuyBox p={p} s={s} /></div></div>
    {(p.description || specs.length > 0) && <div className="pds">{p.description && <div><h2>الوصف</h2><div className="prs"><Paras t={p.description} /></div></div>}{specs.length > 0 && <div><h2>المواصفات</h2><table><tbody>{specs.map((x, i) => <tr key={i}><th scope="row">{x.k}</th><td>{x.v}</td></tr>)}</tbody></table></div>}</div>}</div></section>
    {similar.length > 0 && <section className="sec tone-mist"><div className="wrap"><header className="sh"><h2>منتجات مشابهة</h2></header><div className="pgrid">{similar.map(x => <ProductCard key={x.id} p={x} s={s} />)}</div></div></section>}</>;
}
