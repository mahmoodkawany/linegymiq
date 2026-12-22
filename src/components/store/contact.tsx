"use client";
import { useState } from "react";
import { Check, Mail, MapPin, Phone } from "lucide-react";
import { supabase } from "@/lib/supabase/client";
import { errText, intl, isExt, okPhone, SOCIALS, waLink } from "@/lib/utils";
import type { Settings } from "@/lib/types";
import { WaIcon } from "./bits";

type Rule = { req?: boolean; type?: string; min?: number };
/** نموذج بسيط بالتحقق: القيم والأخطاء ورسائلها بالعربية */
export function useForm<K extends string>(rules: Record<K, Rule>) {
  const keys = Object.keys(rules) as K[], [v, setV] = useState(() => Object.fromEntries(keys.map(k => [k, ""])) as Record<K, string>), [e, setE] = useState<Partial<Record<K, string>>>({});
  const check = () => { const r: Partial<Record<K, string>> = {}; for (const k of keys) { const x = v[k].trim(), u = rules[k]; if (u.req && !x) r[k] = "هذا الحقل مطلوب"; else if (u.type === "tel" && x && !okPhone(x)) r[k] = "أدخل رقم هاتف صحيحاً، مثل 07701234567"; else if (u.type === "email" && x && !/^\S+@\S+\.\S+$/.test(x)) r[k] = "صيغة البريد غير صحيحة"; else if (x && u.min && x.length < u.min) r[k] = "النص قصير جداً"; } setE(r); const f = keys.find(k => r[k]); if (f) document.getElementById(`f-${f}`)?.focus(); return !f; };
  return { v, e, check, set: (k: K, x: string) => { setV(o => ({ ...o, [k]: x })); if (e[k]) setE(o => ({ ...o, [k]: "" })); }, reset: () => setV(Object.fromEntries(keys.map(k => [k, ""])) as Record<K, string>), rules };
}
export function Field<K extends string>({ f, k, label, wide, options, area, auto }: { f: ReturnType<typeof useForm<K>>; k: K; label: string; wide?: boolean; options?: string[]; area?: boolean; auto?: string }) {
  const u = f.rules[k], ltr = u.type === "tel" || u.type === "email", p = { id: `f-${k}`, name: k, value: f.v[k], "aria-invalid": !!f.e[k], "aria-describedby": f.e[k] ? `e-${k}` : undefined, onChange: (e: React.ChangeEvent<HTMLInputElement & HTMLSelectElement & HTMLTextAreaElement>) => f.set(k, e.target.value) };
  return <label className={`f ${wide ? "w" : ""}`} htmlFor={p.id}><span>{label}{!u.req && <i> (اختياري)</i>}</span>{options ? <select {...p}><option value="">اختر</option>{options.map(o => <option key={o}>{o}</option>)}</select> : area ? <textarea rows={5} maxLength={4000} {...p} /> : <input type={u.type || "text"} maxLength={160} dir={ltr ? "ltr" : undefined} autoComplete={auto} {...p} />}{f.e[k] && <em id={`e-${k}`}>{f.e[k]}</em>}</label>;
}
export const Socials = ({ s }: { s: Settings }) => { const l = SOCIALS.filter(([k]) => isExt(s[k])); return l.length ? <div className="soc">{l.map(([k, n]) => <a key={k} href={s[k]} target="_blank" rel="noopener">{n}</a>)}</div> : null; };
function Info({ s }: { s: Settings }) {
  const addr = <><MapPin size={20} /><span><small>العنوان</small><b>{s.address || "موقعنا"}</b>{isExt(s.mapUrl) && <u>افتح الموقع على الخريطة</u>}</span></>;
  return <><div className="ci2">{s.phone && <a href={`tel:+${intl(s.phone)}`}><Phone size={20} /><span><small>الهاتف</small><b dir="ltr">{s.phone}</b></span></a>}{s.whatsapp && <a href={waLink(s, "مرحباً، لدي استفسار")} target="_blank" rel="noopener"><WaIcon /><span><small>واتساب</small><b dir="ltr">{s.whatsapp}</b></span></a>}{s.email && <a href={`mailto:${s.email}`}><Mail size={20} /><span><small>البريد الإلكتروني</small><b dir="ltr">{s.email}</b></span></a>}
    {isExt(s.mapUrl) ? <a href={s.mapUrl} target="_blank" rel="noopener">{addr}</a> : s.address && <div>{addr}</div>}</div>
    {s.address && <iframe title="الموقع على الخريطة" className="mt-4 h-64 w-full rounded-md border-0" loading="lazy" referrerPolicy="no-referrer-when-downgrade" src={`https://www.google.com/maps?q=${encodeURIComponent(s.address)}&hl=ar&output=embed`} />}<Socials s={s} /></>;
}
export function Contact({ title, text, s }: { title?: string; text?: string; s: Settings }) {
  const f = useForm({ name: { req: true, min: 2 }, phone: { req: true, type: "tel" }, email: { type: "email" }, subject: { req: true, min: 2 }, body: { req: true, min: 2 } }), [st, setSt] = useState<"" | "busy" | "done">(""), [err, setErr] = useState("");
  const send = async (e: React.FormEvent) => { e.preventDefault(); if (!f.check()) return; setSt("busy"); setErr(""); const { error } = await supabase().rpc("send_message", { p: f.v }); if (error) { setErr(errText(error)); setSt(""); } else { f.reset(); setSt("done"); } };
  return <div className="wrap con"><div><h1>{title}</h1><p className="lead">{text}</p><Info s={s} /></div>
    {st === "done" ? <div className="done" role="status"><span><Check size={40} /></span><h2>وصلت رسالتك</h2><p>شكراً لك، سنعود إليك قريباً.</p><button className="btn line" onClick={() => setSt("")}>إرسال رسالة أخرى</button></div>
      : <form className="fm" onSubmit={send} noValidate><Field f={f} k="name" label="الاسم" auto="name" /><Field f={f} k="phone" label="رقم الهاتف" auto="tel" /><Field f={f} k="email" label="البريد الإلكتروني" auto="email" /><Field f={f} k="subject" label="عنوان الرسالة" /><Field f={f} k="body" label="الرسالة" area wide />{err && <p className="err w" role="alert">{err}</p>}<button className="btn or big w" disabled={st === "busy"}>{st === "busy" ? "جارٍ الإرسال…" : "إرسال الرسالة"}</button></form>}</div>;
}
