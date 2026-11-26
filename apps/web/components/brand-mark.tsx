import Image from "next/image";
import { cn } from "@/lib/utils";

export function BrandMark({ compact = false, inverse = false, className }: { compact?: boolean; inverse?: boolean; className?: string }) {
  if (!inverse) {
    return <span className={cn("block overflow-hidden", compact ? "h-10 w-10 rounded-full" : "w-[280px] max-w-[76vw]", className)} aria-label="Secretária que Vende"><Image src="/logo.png" alt="Secretária que Vende — Inteligência que acolhe. Atendimento que converte." width={1600} height={450} priority={!compact} className={cn("h-auto", compact ? "h-10 w-auto max-w-none object-cover object-left" : "w-full")} /></span>;
  }

  return (
    <div className={cn("flex items-center gap-3", inverse ? "text-white" : "text-[var(--sqv-ink)]")}>
      <span className="relative grid h-10 w-10 place-items-center rounded-full border border-[var(--sqv-gold)]/60 bg-[var(--sqv-champagne)]/35">
        <span className="display-font text-xl text-[var(--sqv-gold)]">S</span>
        <span className="absolute -bottom-0.5 right-1 h-2 w-2 rounded-full bg-[var(--sqv-green)]" />
      </span>
      {!compact && <span className="leading-none"><span className="display-font block text-[1.18rem] tracking-[-0.03em]">Secretária</span><span className="text-[0.68rem] font-semibold tracking-[0.18em] text-[var(--sqv-gold)]">QUE VENDE</span></span>}
    </div>
  );
}

