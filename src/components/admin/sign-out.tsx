"use client";
import { supabase } from "@/lib/supabase/client";
export const SignOut = () => <button className="btn or" onClick={async () => { await supabase().auth.signOut(); location.href = "/admin/login"; }}>الدخول بحساب آخر</button>;
