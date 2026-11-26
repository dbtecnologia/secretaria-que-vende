"use client";

import { FormEvent, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Eye, EyeOff, Loader2, ShieldCheck } from "lucide-react";
import { createBrowserSupabaseClient } from "@sqv/database";
import { BrandMark } from "@/components/brand-mark";
import { Button } from "@/components/ui/button";

export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [isSignup, setIsSignup] = useState(params.get("mode") === "signup");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true); setMessage(null);
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") ?? "");
    const password = String(form.get("password") ?? "");
    const supabase = createBrowserSupabaseClient();
    if (isSignup && !supabase) {
      setMessage("O cadastro de equipe será liberado quando o Supabase estiver conectado. Use o acesso de administrador.");
      setLoading(false);
      return;
    }
    if (!supabase) {
      const response = await fetch("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) });
      const result = await response.json() as { error?: string };
      if (!response.ok) setMessage(result.error ?? "Não foi possível entrar.");
      else router.push("/app");
      setLoading(false);
      return;
    }
    const result = isSignup ? await supabase.auth.signUp({ email, password }) : await supabase.auth.signInWithPassword({ email, password });
    if (result.error) {
      if (!isSignup) {
        const adminResponse = await fetch("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) });
        if (adminResponse.ok) { router.push("/app"); setLoading(false); return; }
      }
      setMessage(result.error.message);
    } else if (isSignup) setMessage("Conta criada. Verifique seu e-mail para confirmar o acesso.");
    else router.push("/app");
    setLoading(false);
  }

  return <main className="grid min-h-screen bg-[var(--sqv-cream)] lg:grid-cols-[.82fr_1.18fr]"><section className="paper-grain relative hidden overflow-hidden bg-[var(--sqv-ink)] p-10 text-white lg:flex lg:flex-col lg:justify-between"><Link href="/" className="focus-ring w-fit"><BrandMark inverse /></Link><div className="relative z-10 max-w-lg pb-8"><p className="text-xs font-semibold tracking-[.16em] text-[var(--sqv-champagne)]">SECRETÁRIA QUE VENDE</p><h1 className="display-font mt-5 text-6xl leading-[.95] tracking-[-0.05em]">O cuidado também pode ter método.</h1><p className="mt-6 max-w-md text-sm leading-7 text-white/60">Entre para organizar sua operação, apoiar sua equipe e acompanhar o que acontece depois de cada conversa.</p></div><div className="absolute -bottom-24 -right-12 h-80 w-80 rounded-full border border-[var(--sqv-champagne)]/25" /><div className="absolute -bottom-12 -right-1 h-48 w-48 rounded-full border border-[var(--sqv-champagne)]/15" /></section><section className="flex items-center justify-center px-6 py-12 sm:px-10"><div className="w-full max-w-md"><Link href="/" className="focus-ring mb-12 inline-flex items-center gap-2 text-xs font-semibold text-[var(--sqv-muted)] hover:text-[var(--sqv-ink)]"><ArrowLeft size={14} /> Voltar para a página inicial</Link><div className="lg:hidden"><BrandMark /></div><div className="mt-12 lg:mt-0"><p className="text-xs font-semibold tracking-[.14em] text-[var(--sqv-gold)]">{isSignup ? "COMECE PELO ESSENCIAL" : "BEM-VINDA DE VOLTA"}</p><h2 className="display-font mt-4 text-5xl leading-none tracking-[-0.04em]">{isSignup ? "Crie seu espaço." : "Vamos continuar."}</h2><p className="mt-4 text-sm leading-6 text-[var(--sqv-muted)]">{isSignup ? "Configure sua clínica e veja a operação por um novo ângulo." : "Acesse o painel da sua clínica com segurança."}</p></div><form onSubmit={submit} className="mt-9 space-y-5"><label className="block"><span className="mb-2 block text-xs font-semibold">E-mail profissional</span><input required name="email" type="email" placeholder="voce@clinica.com.br" className="focus-ring w-full rounded-xl border border-[var(--sqv-line)] bg-white px-4 py-3 text-sm outline-none transition-colors placeholder:text-[var(--sqv-muted)]/60 focus:border-[var(--sqv-gold)]" /></label><label className="block"><span className="mb-2 block text-xs font-semibold">Senha</span><span className="relative block"><input required minLength={8} name="password" type={showPassword ? "text" : "password"} placeholder="Mínimo de 8 caracteres" className="focus-ring w-full rounded-xl border border-[var(--sqv-line)] bg-white px-4 py-3 pr-12 text-sm outline-none transition-colors placeholder:text-[var(--sqv-muted)]/60 focus:border-[var(--sqv-gold)]" /><button type="button" onClick={() => setShowPassword(!showPassword)} className="focus-ring absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-[var(--sqv-muted)]" aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></span></label>{message && <div className="rounded-xl border border-[var(--sqv-champagne)] bg-[var(--sqv-champagne)]/20 px-4 py-3 text-xs leading-5 text-[var(--sqv-ink)]">{message}</div>}<Button type="submit" disabled={loading} size="lg" className="w-full">{loading ? <><Loader2 size={17} className="mr-2 animate-spin" /> Aguarde</> : isSignup ? "Criar conta" : "Entrar no painel"}</Button></form><div className="mt-7 flex items-center gap-2 text-xs text-[var(--sqv-muted)]"><ShieldCheck size={15} className="text-[var(--sqv-green)]" /> Seus dados ficam protegidos por autenticação segura.</div><p className="mt-8 text-center text-sm text-[var(--sqv-muted)]">{isSignup ? "Já tem uma conta?" : "Ainda não tem uma conta?"} <button onClick={() => { setIsSignup(!isSignup); setMessage(null); }} className="font-semibold text-[var(--sqv-gold)] hover:underline">{isSignup ? "Entrar" : "Começar agora"}</button></p></div></section></main>;
}

