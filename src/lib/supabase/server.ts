import "server-only";
import { cookies } from "next/headers";
import { cache } from "react";
import { createServerClient } from "@supabase/ssr";
import type { Profile } from "../types";

export async function serverClient() {
  const jar = await cookies();
  return createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    cookies: { getAll: () => jar.getAll(), setAll: l => { try { l.forEach(c => jar.set(c.name, c.value, c.options)); } catch { /* مكونات الخادم لا تكتب الكوكيز، والتجديد يتم في proxy.ts */ } } },
  });
}
/** الحساب الحالي ودوره، من القاعدة لا من الكوكيز وحدها */
export const currentProfile = cache(async (): Promise<Profile | null> => {
  const db = await serverClient(), { data: { user } } = await db.auth.getUser(); if (!user) return null;
  const { data } = await db.from("profiles").select("*").eq("id", user.id).maybeSingle(); return data;
});
