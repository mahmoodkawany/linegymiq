"use client";
import { useEffect, useId, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ImageIcon, Plus, Replace, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Pic } from "@/components/store/bits";
import { Zoom } from "@/components/store/zoom";
import { supabase } from "@/lib/supabase/client";
import { cn, errText, LIBRARY, norm } from "@/lib/utils";
import { useAdmin } from "./data";
import { IB, move, Sortable, uid, UpDown, useRow } from "./kit";

/* eslint-disable @typescript-eslint/no-explicit-any */
export type Obj = Record<string, any>;
export type Def = { k: string; l: string; t?: "text" | "area" | "num" | "date" | "bool" | "sel" | "link" | "img" | "imgs" | "rows" | "prods" | "tel" | "password"; w?: boolean; req?: boolean; h?: string; p?: string; dir?: "ltr"; rows?: number; min?: number; max?: number; step?: number; o?: [string, string][]; f?: Def[]; add?: string; main?: boolean; check?: (v: any, o: Obj) => string };
export type Errors = Record<string, string>;

export function validate(defs: Def[], o: Obj): Errors { const r: Errors = {}; for (const d of defs) { const v = o[d.k], m = d.req && (v == null || v === "" || (typeof v === "string" && !v.trim()) || (Array.isArray(v) && !v.length)) ? "هذا الحقل مطلوب" : d.check?.(v, o) || ""; if (m) r[d.k] = m; } if (Object.keys(r).length) { toast.error("راجع الحقول المحددة بالأحمر."); setTimeout(() => document.querySelector("[data-bad=true]")?.scrollIntoView({ block: "center", behavior: "smooth" }), 30); } return r; }

/** تصغير الصورة وتحويلها إلى WebP قبل الرفع */
async function shrink(file: File): Promise<Blob> {
  if (file.type === "image/gif") return file; const b = await createImageBitmap(file), k = Math.min(1, 1800 / Math.max(b.width, b.height)), c = document.createElement("canvas"); c.width = Math.round(b.width * k); c.height = Math.round(b.height * k); c.getContext("2d")!.drawImage(b, 0, 0, c.width, c.height);
  return new Promise(r => c.toBlob(x => r(x && (x.size < file.size || k < 1) ? x : file), "image/webp", .86));
}
export async function upload(file?: File): Promise<string> {
  if (!file) return ""; if (!/^image\/(jpeg|png|webp|gif|avif)$/.test(file.type)) { toast.error("اختر صورة بصيغة JPG أو PNG أو WebP."); return ""; }
  try { const b = await shrink(file), n = `${uid()}${uid()}.${b.type.split("/")[1].replace("jpeg", "jpg")}`, { error } = await supabase().storage.from("media").upload(n, b, { contentType: b.type, cacheControl: "31536000" }); if (error) throw error; return n; } catch (e) { toast.error(errText(e)); return ""; }
}
function Pick({ label, many, cls = "btn line sm", busy, onFiles, children }: { label: string; many?: boolean; cls?: string; busy?: boolean; onFiles: (f: File[]) => void; children?: React.ReactNode }) {
  const r = useRef<HTMLInputElement>(null); return <><button type="button" className={cls} disabled={busy} aria-label={label} title={label} onClick={() => r.current?.click()}>{children ?? <><ImageIcon size={18} />{busy ? "جارٍ الرفع…" : label}</>}</button><input ref={r} type="file" accept="image/*" multiple={many} hidden onChange={e => { onFiles([...(e.target.files ?? [])]); e.target.value = ""; }} /></>;
}
function Library({ open, close, pick }: { open: boolean; close: () => void; pick: (v: string) => void }) {
  const [l, setL] = useState<string[]>([]); useEffect(() => { if (open) supabase().storage.from("media").list("", { limit: 300, sortBy: { column: "created_at", order: "desc" } }).then(r => setL((r.data ?? []).filter(x => x.id).map(x => x.name))); }, [open]);
  return <Dialog open={open} onOpenChange={o => !o && close()}><DialogContent title="مكتبة الصور" wide><div className="lib">{[...l, ...LIBRARY].map(v => <button type="button" key={v} aria-label="اختيار الصورة" onClick={() => { pick(v); close(); }}><Pic v={v} sizes="140px" /></button>)}</div></DialogContent></Dialog>;
}
function OneImage({ v, set }: { v?: string; set: (v: string) => void }) {
  const [busy, setBusy] = useState(false), [lib, setLib] = useState(false);
  return <div className="im1"><div className="th"><Pic v={v} sizes="130px" /></div><div className="row"><Pick label={v ? "استبدال" : "رفع صورة"} busy={busy} onFiles={async f => { setBusy(true); const n = await upload(f[0]); setBusy(false); if (n) set(n); }} /><button type="button" className="btn line sm" onClick={() => setLib(true)}>من المكتبة</button>{v && <button type="button" className="btn line sm" onClick={() => set("")}>إزالة</button>}</div><Library open={lib} close={() => setLib(false)} pick={set} /></div>;
}
function Tile({ id, i, a, main, set, zoom }: { id: string; i: number; a: string[]; main?: boolean; set: (a: string[]) => void; zoom: () => void }) {
  const r = useRow(id); return <figure ref={r.ref} style={r.style}><button type="button" className="big" aria-label="معاينة الصورة" onClick={zoom}><Pic v={a[i]} sizes="240px" /></button>{main && i === 0 && <figcaption>الرئيسية</figcaption>}<div className="imt">{r.grip}{main && i > 0 && <IB label="تعيين كصورة رئيسية" onClick={() => set(move(a, i, 0))}><Star size={18} /></IB>}<IB label="تقديم" disabled={!i} onClick={() => set(move(a, i, i - 1))}><ArrowRight size={18} /></IB><IB label="تأخير" disabled={i === a.length - 1} onClick={() => set(move(a, i, i + 1))}><ArrowLeft size={18} /></IB><Pick label="استبدال" cls="ib" onFiles={async f => { const n = await upload(f[0]); if (n) set(a.map((x, k) => k === i ? n : x)); }}><Replace size={18} /></Pick><IB label="حذف" onClick={() => set(a.filter((_, k) => k !== i))}><Trash2 size={18} /></IB></div></figure>;
}
function Images({ a, max, main, set }: { a: string[]; max: number; main?: boolean; set: (a: string[]) => void }) {
  const [busy, setBusy] = useState(false), [lib, setLib] = useState(false), [over, setOver] = useState(false), [z, setZ] = useState<number | null>(null), ids = a.map((v, i) => `${v}#${a.slice(0, i).filter(x => x === v).length}`);
  const add = async (f: File[]) => { const room = max - a.length; if (f.length > room) toast.error(`الحد الأقصى ${max} صور.`); setBusy(true); const n = (await Promise.all(f.slice(0, room).map(upload))).filter(Boolean); setBusy(false); if (n.length) set([...a, ...n]); };
  return <div className="imn">{a.length > 0 && <Sortable ids={ids} grid onMove={(i, j) => set(move(a, i, j))}><div className="ims">{a.map((_, i) => <Tile key={ids[i]} id={ids[i]} i={i} a={a} main={main} set={set} zoom={() => setZ(i)} />)}</div></Sortable>}
    {a.length < max && <div className={cn("dz", over && "ov")} onDragOver={e => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={e => { e.preventDefault(); setOver(false); add([...e.dataTransfer.files]); }}><ImageIcon size={28} /><p>اسحب الصور إلى هنا أو</p><div className="row"><Pick label="رفع صور" many busy={busy} cls="btn dark sm" onFiles={add} /><button type="button" className="btn line sm" onClick={() => setLib(true)}>من المكتبة</button></div></div>}
    <Library open={lib} close={() => setLib(false)} pick={v => set([...a, v])} /><Zoom images={a} at={z} onClose={() => setZ(null)} /></div>;
}
function Row({ id, i, n, o, d, set, mv, del }: { id: string; i: number; n: number; o: Obj; d: Def; set: (o: Obj) => void; mv: (j: number) => void; del: () => void }) {
  const r = useRow(id); return <div ref={r.ref} style={r.style} className={cn("rw", d.f!.length > 2 && "tall")}>{r.grip}<div className="rwf">{d.f!.map(x => <Field key={x.k} d={x} o={o} set={(k, v) => set({ ...o, [k]: v })} />)}</div><div className="rwa"><UpDown i={i} n={n} go={mv} /><IB label="حذف" onClick={del}><Trash2 size={18} /></IB></div></div>;
}
function Rows({ a, d, set }: { a: Obj[]; d: Def; set: (a: Obj[]) => void }) {
  const [keys, setKeys] = useState<string[]>([]); const ids = a.map((_, i) => keys[i] ?? `k${i}`), mv = (i: number, j: number) => { setKeys(move(ids, i, j)); set(move(a, i, j)); };
  return <div className="rws"><Sortable ids={ids} onMove={mv}><div className="rwl">{a.map((o, i) => <Row key={ids[i]} id={ids[i]} i={i} n={a.length} o={o} d={d} set={x => set(a.map((y, k) => k === i ? x : y))} mv={j => mv(i, j)} del={() => { setKeys(ids.filter((_, k) => k !== i)); set(a.filter((_, k) => k !== i)); }} />)}</div></Sortable><button type="button" className="btn line sm" onClick={() => { setKeys([...ids, uid()]); set([...a, d.f!.some(x => x.k === "q") ? { q: 1 } : {}]); }}><Plus size={18} />{d.add}</button></div>;
}
function Products({ a, set }: { a: string[]; set: (a: string[]) => void }) {
  const { products } = useAdmin(), [q, setQ] = useState(""); return <div className="prs2"><input type="search" placeholder="ابحث عن منتج" aria-label="ابحث عن منتج" value={q} onChange={e => setQ(e.target.value)} /><div className="pl">{products.length ? products.filter(p => norm(p.name + (p.sku ?? "")).includes(norm(q))).slice(0, 80).map(p => <label className="ck" key={p.id}><input type="checkbox" checked={a.includes(p.id)} onChange={e => set(e.target.checked ? [...a, p.id] : a.filter(x => x !== p.id))} /><span>{p.name}</span></label>) : <p className="hint">أضف منتجات أولاً ثم اخترها هنا.</p>}</div><small className="hp">المحدد: {a.length}</small></div>;
}
function LinkPick({ id, v, set }: { id: string; v: string; set: (v: string) => void }) {
  const { pages, categories } = useAdmin(), ops: [string, string][] = [["", "بدون رابط"], ["/", "الرئيسية"], ["/products", "كل المنتجات"], ["/products?off=1", "العروض"], ["/categories", "الفئات"], ...pages.filter(p => p.slug !== "home").map((p): [string, string] => ["/" + p.slug, "صفحة: " + p.title]), ...categories.map((c): [string, string] => ["/products?category=" + c.id, "فئة: " + c.name])], [ext, setExt] = useState(!!v && !ops.some(o => o[0] === v));
  return <div className="stk"><select id={id} value={ext ? "url" : v} onChange={e => { const u = e.target.value === "url"; setExt(u); set(u ? "" : e.target.value); }}>{ops.map(([k, l]) => <option key={k} value={k}>{l}</option>)}<option value="url">رابط خارجي…</option></select>{ext && <><input type="url" dir="ltr" placeholder="https://" aria-label="الرابط الخارجي" value={v} onChange={e => set(e.target.value.trim())} />{v && !/^https:\/\//.test(v) && <em>يجب أن يبدأ الرابط بـ https://</em>}</>}</div>;
}
export function Field({ d, o, set, err }: { d: Def; o: Obj; set: (k: string, v: any) => void; err?: string }) {
  const id = useId(), v = o[d.k], S = (x: any) => set(d.k, x);
  if (d.t === "bool") return <label className={cn("ck", d.w && "w")} htmlFor={id}><input id={id} type="checkbox" checked={!!v} onChange={e => S(e.target.checked)} /><span>{d.l}</span></label>;
  const group = ["img", "imgs", "rows", "prods", "link"].includes(d.t ?? ""), Tag = group ? "div" : "label", c = { id, "aria-invalid": !!err };
  const input = d.t === "area" ? <textarea {...c} rows={d.rows || 4} value={v ?? ""} onChange={e => S(e.target.value)} /> : d.t === "num" ? <input {...c} type="number" inputMode="numeric" min={d.min ?? 0} max={d.max} step={d.step} value={v ?? ""} onChange={e => S(e.target.value === "" ? null : Number(e.target.value))} /> : d.t === "sel" ? <select {...c} value={v ?? ""} onChange={e => S(e.target.value)}>{d.o!.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
    : d.t === "link" ? <LinkPick id={id} v={v ?? ""} set={S} /> : d.t === "img" ? <OneImage v={v} set={S} /> : d.t === "imgs" ? <Images a={v ?? []} max={d.max!} main={d.main} set={S} /> : d.t === "rows" ? <Rows a={v ?? []} d={d} set={S} /> : d.t === "prods" ? <Products a={v ?? []} set={S} /> : <input {...c} type={d.t ?? "text"} dir={d.dir} maxLength={d.max || 200} placeholder={d.p} value={v ?? ""} autoComplete={d.t === "password" ? "new-password" : "off"} onChange={e => S(e.target.value)} />;
  return <Tag className={cn("f", d.w && "w")} data-bad={!!err} {...(group ? { role: "group", "aria-label": d.l } : { htmlFor: id })}><span>{d.l}{d.req && <b className="rq"> *</b>}</span>{input}{d.h && <small className="hp">{d.h}</small>}{err && <em>{err}</em>}</Tag>;
}
export const Form = ({ defs, o, set, errors, one }: { defs: Def[]; o: Obj; set: (k: string, v: any) => void; errors?: Errors; one?: boolean }) => <div className={cn("fm afm", one && "one")}>{defs.map(d => <Field key={d.k} d={d} o={o} set={set} err={errors?.[d.k]} />)}</div>;
/** يحذّر قبل مغادرة الصفحة إن وُجدت تعديلات غير محفوظة */
export function useUnsaved(dirty: boolean) { useEffect(() => { if (!dirty) return; const f = (e: BeforeUnloadEvent) => e.preventDefault(); addEventListener("beforeunload", f); return () => removeEventListener("beforeunload", f); }, [dirty]); }
