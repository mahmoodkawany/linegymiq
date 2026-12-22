"use client";
import { Switch as S } from "radix-ui";
import { cn } from "@/lib/utils";
export const Switch = ({ checked, ...p }: React.ComponentProps<typeof S.Root>) => <S.Root checked={checked} {...p} className={cn("sw", checked && "on")} />;
