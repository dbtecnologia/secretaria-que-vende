import { cn } from "@/lib/utils";

export function Badge({ children, tone = "neutral" }: { children: React.ReactNode; tone?: "neutral" | "success" | "gold" | "warning" }) {
  return <span className={cn("inline-flex items-center rounded-full px-2.5 py-1 text-[0.68rem] font-semibold", tone === "neutral" && "bg-black/[0.045] text-[var(--sqv-muted)]", tone === "success" && "bg-[var(--sqv-green)]/10 text-[var(--sqv-green)]", tone === "gold" && "bg-[var(--sqv-champagne)]/35 text-[var(--sqv-gold)]", tone === "warning" && "bg-[#b27d48]/10 text-[#956634]")}>{children}</span>;
}

