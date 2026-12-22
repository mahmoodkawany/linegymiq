import type { Metadata } from "next";
import { CategoryWall } from "@/components/store/sections";
import { getShell } from "@/lib/data";
export const revalidate = 300;
export const metadata: Metadata = { title: "الفئات", alternates: { canonical: "/categories" } };
export default async function Categories() { const { categories } = await getShell(); return <section className="cpg"><div className="wrap"><h1>الفئات</h1></div><CategoryWall list={categories} /></section>; }
