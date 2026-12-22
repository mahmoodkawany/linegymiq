import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";

/* يجدد جلسة المدير ويحوّل غير المسجّلين إلى صفحة الدخول. الصلاحيات نفسها تُفرض في القاعدة. */
export async function proxy(req: NextRequest) {
  let res = NextResponse.next({ request: req });
  const db = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    cookies: { getAll: () => req.cookies.getAll(), setAll: l => { l.forEach(c => req.cookies.set(c.name, c.value)); res = NextResponse.next({ request: req }); l.forEach(c => res.cookies.set(c.name, c.value, c.options)); } },
  });
  const { data: { user } } = await db.auth.getUser(), login = req.nextUrl.pathname === "/admin/login";
  if (!user && !login) return NextResponse.redirect(new URL("/admin/login", req.url)); return res;
}
export const config = { matcher: ["/admin/:path*"] };
