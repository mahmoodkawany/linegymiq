import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
export const buttonVariants = cva("btn", { variants: { variant: { default: "dark", brand: "or", whatsapp: "wa", outline: "line", ghost: "ghost" }, size: { default: "", sm: "sm", lg: "big" } }, defaultVariants: { variant: "default", size: "default" } });
export function Button({ className, variant, size, type = "button", ...p }: React.ComponentProps<"button"> & VariantProps<typeof buttonVariants>) { return <button type={type} className={cn(buttonVariants({ variant, size }), className)} {...p} />; }
