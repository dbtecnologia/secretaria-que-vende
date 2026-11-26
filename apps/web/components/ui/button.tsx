import { forwardRef } from "react";
import { cn } from "@/lib/utils";

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "quiet" | "inverse"; size?: "sm" | "md" | "lg" };

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button({ className, variant = "primary", size = "md", ...props }, ref) {
  return <button ref={ref} className={cn("focus-ring inline-flex items-center justify-center rounded-full font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50", { "bg-[var(--sqv-ink)] text-white hover:bg-[var(--sqv-gold)]": variant === "primary", "border border-[var(--sqv-line)] bg-white/50 text-[var(--sqv-ink)] hover:border-[var(--sqv-gold)] hover:bg-white": variant === "secondary", "text-[var(--sqv-muted)] hover:text-[var(--sqv-ink)]": variant === "quiet", "bg-white text-[var(--sqv-ink)] hover:bg-[var(--sqv-champagne)]": variant === "inverse", "px-3 py-2 text-xs": size === "sm", "px-4 py-2.5 text-sm": size === "md", "px-6 py-3.5 text-sm": size === "lg" }, className)} {...props} />;
});

