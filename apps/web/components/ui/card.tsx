import { cn } from "@/lib/utils";

export function Card({ children, className, id }: { children: React.ReactNode; className?: string; id?: string }) {
  return <section id={id} className={cn("rounded-[1.35rem] border border-[var(--sqv-line)] bg-white/65 p-5 shadow-[0_12px_38px_rgba(41,39,36,0.04)] backdrop-blur-sm", className)}>{children}</section>;
}

