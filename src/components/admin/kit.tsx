"use client";
import { closestCenter, type CollisionDetection, DndContext, pointerWithin, KeyboardSensor, PointerSensor, useSensor, useSensors } from "@dnd-kit/core";
import { arrayMove, rectSortingStrategy, SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { ArrowDown, ArrowUp, GripVertical } from "lucide-react";
import { cn } from "@/lib/utils";

export const IB = ({ label, className, children, ...p }: { label: string } & React.ComponentProps<"button">) => <button type="button" className={cn("ib", className)} aria-label={label} title={label} {...p}>{children}</button>;
export const Top = ({ t, children }: { t: React.ReactNode; children?: React.ReactNode }) => <div className="ahd"><h1>{t}</h1><div className="row">{children}</div></div>;
export const Pill = ({ c, children }: { c?: string; children: React.ReactNode }) => <span className={cn("pill", c)}>{children}</span>;
export const Empty = ({ icon, t, d, children }: { icon: React.ReactNode; t: string; d: string; children?: React.ReactNode }) => <div className="empty">{icon}<h2>{t}</h2><p>{d}</p>{children}</div>;
export const uid = () => Array.from(crypto.getRandomValues(new Uint8Array(8)), b => "abcdefghjkmnpqrstuvwxyz23456789"[b % 31]).join("");
/* نعتمد موضع المؤشر، لأن القسم المفتوح أطول بكثير من بقية الأقسام */
const hit: CollisionDetection = a => { const p = pointerWithin(a); return p.length ? p : closestCenter(a); };
/** قائمة تُرتَّب بالسحب أو بلوحة المفاتيح */
export function Sortable({ ids, onMove, grid, children }: { ids: string[]; onMove: (from: number, to: number) => void; grid?: boolean; children: React.ReactNode }) {
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));
  return <DndContext id={ids[0] ?? "empty"} sensors={sensors} collisionDetection={hit} onDragEnd={e => { if (e.over && e.active.id !== e.over.id) onMove(ids.indexOf(String(e.active.id)), ids.indexOf(String(e.over.id))); }}><SortableContext items={ids} strategy={grid ? rectSortingStrategy : verticalListSortingStrategy}>{children}</SortableContext></DndContext>;
}
export function useRow(id: string) { const s = useSortable({ id }); return { ref: s.setNodeRef, style: { transform: CSS.Translate.toString(s.transform), transition: s.transition, position: "relative" as const, zIndex: s.isDragging ? 5 : undefined, opacity: s.isDragging ? .6 : undefined }, grip: <span className="gr" title="اسحب للترتيب" aria-label="اسحب للترتيب" {...s.attributes} {...s.listeners}><GripVertical size={18} /></span> }; }
export const UpDown = ({ i, n, go }: { i: number; n: number; go: (to: number) => void }) => <span className="ud"><IB label="أعلى" disabled={i === 0} onClick={() => go(i - 1)}><ArrowUp size={18} /></IB><IB label="أسفل" disabled={i === n - 1} onClick={() => go(i + 1)}><ArrowDown size={18} /></IB></span>;
export const move = arrayMove;
export function csv(name: string, head: string[], rows: unknown[][]) { const q = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""').replace(/^[=+\-@]/, "'$&")}"`; download(`linegymiq-${name}.csv`, "\ufeff" + [head, ...rows].map(r => r.map(q).join(",")).join("\n"), "text/csv"); }
export function download(name: string, data: string, type: string) { const u = URL.createObjectURL(new Blob([data], { type })), a = document.createElement("a"); a.href = u; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(u), 2000); }
