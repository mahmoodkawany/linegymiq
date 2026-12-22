import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { OrderStatus, Settings, StoreProduct } from "./types";

export const cn = (...a: ClassValue[]) => twMerge(clsx(a));

export const DEFAULT_SETTINGS: Settings = { name: "LINEGYMIQ", nameAr: "لاين جم", logo: "", about: "", phone: "", whatsapp: "", email: "", address: "", mapUrl: "", instagram: "", facebook: "", tiktok: "", youtube: "", telegram: "", currency: "د.ع", digits: "latn", perPage: 12, lowStock: 3, showHomeWa: true, seoTitle: "LINEGYMIQ لاين جم", seoDesc: "" };
export const GOVERNORATES = ["بغداد", "البصرة", "نينوى", "أربيل", "السليمانية", "دهوك", "حلبجة", "كركوك", "الأنبار", "ديالى", "صلاح الدين", "بابل", "كربلاء", "النجف", "واسط", "القادسية", "المثنى", "ذي قار", "ميسان"];
export const SOCIALS = [["instagram", "إنستغرام"], ["facebook", "فيسبوك"], ["tiktok", "تيك توك"], ["youtube", "يوتيوب"], ["telegram", "تيليغرام"]] as const;
export const ORDER_STATUS: Record<OrderStatus, string> = { new: "جديد", prep: "قيد التجهيز", ship: "تم الشحن", done: "مكتمل", cancel: "ملغي" };
export const STOCK = { ok: "متوفر", low: "كمية محدودة", out: "غير متوفر" };
export const LIBRARY = ["hero", "about", "offer", "run", "fit", "body", "free", "mass", "home", "comm", "acc", "train"].map(n => `/img/${n}.jpg`);

/** مسار الصورة: صورة أصلية من المشروع أو اسم ملف في مخزن media */
export const img = (v?: string | null) => !v ? "" : /^\/img\/[a-z]+\.jpg$/.test(v) ? v : /^[\w-]+\.[a-z0-9]+$/i.test(v) ? `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/media/${v}` : "";
export const href = (v?: string | null) => v && (/^\/(?!\/)/.test(v) || /^https:\/\//.test(v)) ? v : "/";
export const isExt = (v?: string | null) => /^https:\/\//.test(v ?? "");
export const nf = (n: number, s: Settings) => new Intl.NumberFormat(s.digits === "arab" ? "ar-IQ-u-nu-arab" : "en-US", { maximumFractionDigits: 0 }).format(Number(n) || 0);
export const money = (n: number, s: Settings) => `${nf(n, s)}\u00a0${s.currency}`;
export const date = (v: string, s: Settings, time = false) => new Intl.DateTimeFormat(`ar-IQ-u-nu-${s.digits === "arab" ? "arab" : "latn"}`, { dateStyle: "medium", ...(time ? { timeStyle: "short" as const } : {}), timeZone: "Asia/Baghdad" }).format(new Date(v.length === 10 ? `${v}T12:00:00Z` : v));
export const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Baghdad" }).format(new Date());
export const stock = (p: { qty: number }, s: Settings) => p.qty <= 0 ? "out" as const : p.qty <= (Number(s.lowStock) || 0) ? "low" as const : "ok" as const;
export const intl = (v: string) => { let d = String(v || "").replace(/[٠-٩]/g, c => String("٠١٢٣٤٥٦٧٨٩".indexOf(c))).replace(/\D/g, ""); if (d.startsWith("00")) d = d.slice(2); if (d.startsWith("0")) d = "964" + d.slice(1); return d; };
export const okPhone = (v: string) => { const n = intl(v).length; return n >= 10 && n <= 15; };
export const waLink = (s: Settings, text: string) => { const n = intl(s.whatsapp); return n ? `https://wa.me/${n}?text=${encodeURIComponent(text)}` : ""; };
/** توحيد الحروف العربية للبحث، مطابق لدالة norm_ar في القاعدة */
export const norm = (t?: string | null) => String(t ?? "").toLowerCase().replace(/[\u064B-\u0652\u0640]/g, "").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي");
export const productText = (p: StoreProduct, s: Settings) => `مرحباً ${s.nameAr}، أريد طلب هذا المنتج:\n${p.name}${p.sku ? `\nرقم المنتج: ${p.sku}` : ""}\nالسعر: ${money(p.now_price, s)}`;

export function errText(e: unknown): string {
  const m = (e as { message?: string })?.message ?? "", c = (e as { code?: string })?.code ?? "";
  if (/out_of_stock:(.+)/.test(m)) return `الكمية المتوفرة من «${/out_of_stock:(.+)/.exec(m)![1]}» لا تكفي.`;
  if (/item_unavailable/.test(m)) return "أحد المنتجات لم يعد متوفراً. حدّث السلة وحاول مجدداً."; if (/rate_limited/.test(m)) return "أرسلت طلبات كثيرة خلال وقت قصير. حاول بعد دقائق.";
  if (/bad_phone/.test(m)) return "رقم الهاتف غير صحيح."; if (/bad_input|bad_items/.test(m)) return "بعض البيانات غير مكتملة أو أطول من المسموح.";
  if (c === "23505") return /sku/.test(m) ? "رقم المنتج مستخدم لمنتج آخر." : "هذا الرابط أو الرقم مستخدم من قبل."; if (c === "23514") return "إحدى القيم غير مقبولة. راجع الحقول.";
  if (c === "42501" || /forbidden|row-level security|Unauthorized/i.test(m)) return "لا تملك صلاحية هذا الإجراء."; if (/fetch|network/i.test(m)) return "تعذّر الاتصال. تحقق من الإنترنت وأعد المحاولة."; if (/size|large/i.test(m)) return "حجم الصورة أكبر من المسموح (8 ميغابايت).";
  return "حدث خطأ غير متوقع. أعد المحاولة.";
}
