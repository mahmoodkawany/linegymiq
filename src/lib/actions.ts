"use server";
import { updateTag } from "next/cache";
import { createClient } from "@supabase/supabase-js";
import { currentProfile } from "./supabase/server";
import type { Role } from "./types";

/** تُستدعى بعد كل حفظ من لوحة التحكم لتظهر التعديلات على الموقع فوراً */
export async function refreshStore() { if ((await currentProfile())?.role) updateTag("store"); }

/** إضافة عضو: للمالك فقط، وتحتاج المفتاح السري على الخادم */
export async function addMember(v: { email: string; password: string; name: string; role: Role }): Promise<{ error?: string }> {
  const me = await currentProfile(); if (me?.role !== "owner") return { error: "إضافة الأعضاء للمالك فقط." };
  if (!/^\S+@\S+\.\S+$/.test(v.email) || String(v.password).length < 10 || !["manager", "content", "sales"].includes(v.role)) return { error: "أدخل بريداً صحيحاً، وكلمة مرور من 10 أحرف على الأقل، ودوراً." };
  const key = process.env.SUPABASE_SECRET_KEY; if (!key) return { error: "أضف SUPABASE_SECRET_KEY في إعدادات الاستضافة أولاً، أو أنشئ الحساب من Supabase ثم حدد دوره هنا." };
  const adm = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, key, { auth: { persistSession: false } });
  const { data, error } = await adm.auth.admin.createUser({ email: v.email, password: v.password, email_confirm: true, user_metadata: { name: v.name } });
  if (error || !data.user) return { error: /registered|exists/i.test(error?.message ?? "") ? "هذا البريد مسجّل من قبل." : "تعذّر إنشاء الحساب. تحقق من البيانات." };
  const r = await adm.from("profiles").update({ role: v.role, name: v.name }).eq("id", data.user.id); return r.error ? { error: "أُنشئ الحساب لكن لم يُحفظ دوره. حدده من القائمة." } : {};
}
