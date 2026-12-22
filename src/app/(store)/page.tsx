import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Sections } from "@/components/store/sections";
import { getPage, getShell, sectionCtx } from "@/lib/data";
export const revalidate = 300;
export async function generateMetadata(): Promise<Metadata> { const p = await getPage("home"); return { ...(p?.seo_title ? { title: { absolute: p.seo_title } } : {}), ...(p?.seo_desc ? { description: p.seo_desc } : {}), alternates: { canonical: "/" } }; }
export default async function Home() { const [p, d] = await Promise.all([getPage("home"), getShell()]); if (!p) notFound(); return <Sections list={p.sections} ctx={await sectionCtx(p.sections, d.settings, d.categories)} />; }
