"use client";
import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Minus, Plus, X } from "lucide-react";
import { Dialog, DialogClose, DialogContent } from "@/components/ui/dialog";
import { img } from "@/lib/utils";

export function Zoom({ images, at, onClose }: { images: string[]; at: number | null; onClose: () => void }) {
  return <Dialog open={at !== null} onOpenChange={o => !o && onClose()}>{at !== null && <Body images={images} start={at} />}</Dialog>;
}
function Body({ images, start }: { images: string[]; start: number }) {
  const [i, setI] = useState(start), [z, setZ] = useState(1), [p, setP] = useState([0, 0]), drag = useRef<number[] | null>(null), many = images.length > 1;
  const go = (n: number) => { setI(x => (x + n + images.length) % images.length); setZ(1); setP([0, 0]); }, scale = (v: number) => { v = Math.min(4, Math.max(1, v)); setZ(v); if (v === 1) setP([0, 0]); };
  return <DialogContent title="عرض الصورة" kind="full" onKeyDown={e => { if (many && e.key === "ArrowLeft") go(1); if (many && e.key === "ArrowRight") go(-1); }}>
    <div className="zb"><button aria-label="تصغير" onClick={() => scale(z - .75)}><Minus /></button><button aria-label="تكبير" onClick={() => scale(z + .75)}><Plus /></button>{many && <><button aria-label="السابقة" onClick={() => go(-1)}><ChevronRight /></button><button aria-label="التالية" onClick={() => go(1)}><ChevronLeft /></button></>}<DialogClose aria-label="إغلاق"><X /></DialogClose></div>
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <div className="zs" onWheel={e => scale(z - Math.sign(e.deltaY) * .3)}><img src={img(images[i])} alt="" draggable={false} style={{ transform: `translate(${p[0]}px,${p[1]}px) scale(${z})` }} onDoubleClick={() => scale(z > 1 ? 1 : 2.5)}
      onPointerDown={e => { drag.current = [e.clientX - p[0], e.clientY - p[1]]; e.currentTarget.setPointerCapture(e.pointerId); }} onPointerMove={e => { if (drag.current && z > 1) setP([e.clientX - drag.current[0], e.clientY - drag.current[1]]); }} onPointerUp={() => { drag.current = null; }} /></div>
  </DialogContent>;
}
export function GalleryGrid({ images }: { images: string[] }) {
  const [at, setAt] = useState<number | null>(null);
  // eslint-disable-next-line @next/next/no-img-element
  return <><div className={`gal g${Math.min(4, images.length)}`}>{images.map((v, i) => <button key={v + i} aria-label="تكبير الصورة" onClick={() => setAt(i)}><img src={img(v)} alt="" loading="lazy" /></button>)}</div><Zoom images={images} at={at} onClose={() => setAt(null)} /></>;
}
