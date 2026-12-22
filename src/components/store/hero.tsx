"use client";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { img } from "@/lib/utils";
import type { Section } from "@/lib/types";
import { Btn } from "./bits";
export function Hero({ s }: { s: Section }) {
  const calm = useReducedMotion(), up = (d: number) => calm ? {} : { initial: { y: 26 }, animate: { y: 0 }, transition: { duration: .7, delay: d, ease: [.2, .7, .2, 1] as const } };
  return <div className="hero">{img(s.image) && <Image className="hi" src={img(s.image)} alt="" fill priority sizes="100vw" />}<div className="wrap"><div className="ht"><motion.h1 {...up(0)}>{s.title}</motion.h1><motion.p {...up(.08)}>{s.text}</motion.p><motion.div className="row" {...up(.16)}><Btn label={s.b1} to={s.l1} className="btn or big" /><Btn label={s.b2} to={s.l2} className="btn ghost big" /></motion.div></div></div></div>;
}
