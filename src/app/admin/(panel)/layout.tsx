import Link from "next/link";
import { redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/shell";
import { SignOut } from "@/components/admin/sign-out";
import { currentProfile } from "@/lib/supabase/server";
export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const me = await currentProfile(); if (!me) redirect("/admin/login");
  if (!me.role) return <div className="lgn"><div><h1>بانتظار الصلاحية</h1><p>حسابك مسجّل، لكن المالك لم يحدد دورك بعد. يحدده من قسم «المستخدمون».</p><SignOut /><Link className="btn ghost" href="/">العودة إلى الموقع</Link></div></div>;
  return <AdminShell me={me}>{children}</AdminShell>;
}
