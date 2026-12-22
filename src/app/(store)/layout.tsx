import type { Metadata } from "next";
import { CartProvider } from "@/components/store/cart";
import { FloatingWa, Header } from "@/components/store/chrome";
import { Footer } from "@/components/store/footer";
import { getShell } from "@/lib/data";
export async function generateMetadata(): Promise<Metadata> { const { settings: s } = await getShell(); return { title: { default: s.seoTitle || s.name, template: `%s | ${s.name}` }, description: s.seoDesc, openGraph: { siteName: s.name, locale: "ar_IQ", type: "website", images: ["/img/hero.jpg"] } }; }
export default async function StoreLayout({ children }: { children: React.ReactNode }) { const d = await getShell(); return <CartProvider><Header s={d.settings} items={d.main} /><main id="main">{children}</main><Footer s={d.settings} items={d.footer} categories={d.categories} /><FloatingWa s={d.settings} /></CartProvider>; }
