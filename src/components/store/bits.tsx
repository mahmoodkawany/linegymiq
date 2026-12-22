import Image from "next/image";
import Link from "next/link";
import { ImageIcon } from "lucide-react";
import { cn, href, img, isExt } from "@/lib/utils";
import type { Settings } from "@/lib/types";

export function Pic({ v, alt = "", className, sizes = "(max-width:860px) 50vw, 25vw", priority }: { v?: string | null; alt?: string; className?: string; sizes?: string; priority?: boolean }) {
  const s = img(v); return s ? <Image src={s} alt={alt} width={900} height={1000} sizes={sizes} className={className} priority={priority} /> : <span className={cn("noimg", className)}><ImageIcon size={34} aria-hidden /></span>;
}
export const A = ({ to, children, ...p }: { to?: string | null } & Omit<React.ComponentProps<"a">, "href">) => isExt(to) ? <a href={href(to)} target="_blank" rel="noopener" {...p}>{children}</a> : <Link href={href(to)} {...p}>{children}</Link>;
export const Btn = ({ label, to, className = "btn" }: { label?: string; to?: string; className?: string }) => label ? <A to={to} className={className}>{label}</A> : null;
export const WaIcon = ({ size = 20 }: { size?: number }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden className="shrink-0"><path d="M12 2.5a9.4 9.4 0 0 0-8.1 14.2L2.500 21.500l5-1.300A9.400 9.400 0 1 0 12 2.500zm0 1.800a7.600 7.600 0 1 1-3.900 14.100l-.4-.2-2.700.7.7-2.600-.2-.4A7.600 7.600 0 0 1 12 4.300zM8.700 7.600c-.2 0-.5 0-.7.300-.3.300-.9.900-.9 2.100s.9 2.400 1 2.600c.2.200 1.800 2.800 4.400 3.800 2.200.9 2.600.7 3.100.7.500-.1 1.500-.6 1.700-1.200.2-.6.2-1.100.2-1.200-.1-.1-.3-.2-.5-.3l-1.800-.9c-.2-.1-.4-.1-.6.1l-.8 1c-.1.200-.3.200-.5.100-.3-.1-1.100-.4-2-1.200-.8-.7-1.300-1.500-1.400-1.800-.1-.2 0-.4.100-.5l.4-.5.300-.4c.1-.2 0-.3 0-.5l-.8-1.900c-.2-.5-.4-.4-.6-.4z" /></svg>;
export const Logo = ({ s }: { s: Settings }) => img(s.logo) ? <Image src={img(s.logo)} alt={s.name} width={180} height={44} /> : <><i /><b dir="ltr">{s.name}</b></>;
export const Paras = ({ t }: { t?: string }) => <>{(t ?? "").split(/\n{2,}/).filter(Boolean).map((x, i) => <p key={i} className="whitespace-pre-line">{x}</p>)}</>;
