"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { supabase } from "@/lib/supabase/client";
export function LoginForm() {
  const router = useRouter(), [err, setErr] = useState(""), [busy, setBusy] = useState(false);
  const go = async (e: React.FormEvent<HTMLFormElement>) => { e.preventDefault(); const f = new FormData(e.currentTarget); setBusy(true); setErr(""); const { error } = await supabase().auth.signInWithPassword({ email: String(f.get("email")).trim(), password: String(f.get("password")) }); if (error) { setBusy(false); return setErr(error.status === 429 ? "محاولات كثيرة. انتظر دقيقة ثم حاول مجدداً." : /invalid/i.test(error.message) ? "البريد أو كلمة المرور غير صحيحة." : "تعذّر تسجيل الدخول. تحقق من الاتصال وحاول مجدداً."); } router.replace("/admin"); router.refresh(); };
  return <form className="grid gap-4" onSubmit={go}><label className="f" htmlFor="email"><span>البريد الإلكتروني</span><input id="email" name="email" type="email" dir="ltr" autoComplete="username" required /></label><label className="f" htmlFor="password"><span>كلمة المرور</span><input id="password" name="password" type="password" dir="ltr" autoComplete="current-password" required /></label>{err && <p role="alert" className="font-medium text-[#ffb4a2]">{err}</p>}<button className="btn or big" type="submit" disabled={busy}>{busy ? "جارٍ الدخول…" : "تسجيل الدخول"}</button></form>;
}
