import { Suspense } from "react";
import { LoginForm } from "@/components/login-form";

export default function LoginPage() {
  return <Suspense fallback={<div className="grid min-h-screen place-items-center bg-[var(--sqv-cream)] text-sm text-[var(--sqv-muted)]">Carregando acesso…</div>}><LoginForm /></Suspense>;
}

