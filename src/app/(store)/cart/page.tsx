import type { Metadata } from "next";
import { CartPage } from "@/components/store/cart-page";
import { getShell } from "@/lib/data";
export const metadata: Metadata = { title: "سلة الطلب", robots: { index: false } };
export default async function Cart() { return <CartPage s={(await getShell()).settings} />; }
