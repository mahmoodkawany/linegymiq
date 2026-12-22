import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Sections } from "@/components/store/sections";
import { getPage, getShell, sectionCtx } from "@/lib/data";
/* كل صفحة تُنشأ من لوحة التحكم تظهر هنا فور نشرها */
export const revalidate = 300;
export const generateStaticParams = async () => [];
type P = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> { const { slug } = await params, p = await getPage(slug); return p ? { title: p.seo_title || p.title, ...(p.seo_desc ? { description: p.seo_desc } : {}), alternates: { canonical: `/${p.slug}` } } : {}; }
export default async function CmsPage({ params }: P) { const { slug } = await params; if (slug === "home") notFound(); const [p, d] = await Promise.all([getPage(slug), getShell()]); if (!p) notFound(); return <Sections list={p.sections} ctx={await sectionCtx(p.sections, d.settings, d.categories)} />; }
