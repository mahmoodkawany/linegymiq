"use client";
import { Dialog as D } from "radix-ui";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
export const Dialog = D.Root, DialogTrigger = D.Trigger, DialogClose = D.Close;
/** kind: صندوق في الوسط، أو قائمة جانبية، أو شاشة كاملة لتكبير الصور */
export function DialogContent({ title, kind = "box", wide, children, hideTitle, ...p }: { title: string; kind?: "box" | "side" | "full"; wide?: boolean; hideTitle?: boolean; children: React.ReactNode } & Omit<React.ComponentProps<typeof D.Content>, "title">) {
  return <D.Portal><D.Overlay className="fixed inset-0 z-50 bg-black/70" /><D.Content dir="rtl" aria-describedby={undefined} {...p} className={cn("fixed z-50 outline-none", kind === "box" && ["top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-paper rounded-lg p-7 max-h-[90dvh] overflow-y-auto w-[calc(100vw-32px)]", wide ? "max-w-[820px]" : "max-w-[460px]"], kind === "side" && "side inset-y-0 right-0 w-[min(340px,88vw)] bg-ink text-white px-5 py-3.5 overflow-y-auto", kind === "full" && "inset-0 bg-[#0d0d0f]")}>
    {kind === "full" ? <D.Title className="sr-only">{title}</D.Title> : <div className="fh mb-4"><D.Title className={cn("font-display text-2xl font-extrabold", hideTitle && "logo")}>{hideTitle ? <><i /><b dir="ltr">{title}</b></> : title}</D.Title><D.Close aria-label="إغلاق"><X /></D.Close></div>}{children}
  </D.Content></D.Portal>;
}
