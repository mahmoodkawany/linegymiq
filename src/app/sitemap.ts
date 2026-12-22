import type { MetadataRoute } from "next";
import { getShell, getSlugs } from "@/lib/data";
export const revalidate = 3600;
export default async function sitemap(): Promise<MetadataRoute.Sitemap> { const b = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000", [d, p] = await Promise.all([getShell(), getSlugs()]); return [{ url: b, priority: 1 }, { url: `${b}/products` }, { url: `${b}/categories` }, ...d.pages.map(x => ({ url: `${b}/${x.slug}` })), ...d.categories.map(c => ({ url: `${b}/products?category=${c.id}` })), ...p.map(x => ({ url: `${b}/products/${x.slug}`, lastModified: x.updated_at }))]; }
