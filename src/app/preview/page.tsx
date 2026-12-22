import type { Metadata } from "next";
import { Preview } from "@/components/admin/preview";
export const metadata: Metadata = { title: "معاينة", robots: { index: false } };
export default function PreviewPage() { return <Preview />; }
