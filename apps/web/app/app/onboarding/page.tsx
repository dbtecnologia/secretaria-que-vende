"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, Check, ChevronLeft, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

const steps = ["Sua clínica", "Sua equipe", "Sua IA"];

export default function OnboardingPage() {
  const [step, setStep] = useState(0);
  const router = useRouter();
  const next = () => step < 2 ? setStep(step + 1) : router.push("/app");

  return <div className="mx-auto max-w-4xl">
    <Link href="/app" className="focus-ring inline-flex items-center gap-2 text-xs font-semibold text-[var(--sqv-muted)] hover:text-[var(--sqv-ink)]"><ChevronLeft size={14} /> Voltar ao dashboard</Link>
    <div className="mt-10 grid gap-12 lg:grid-cols-[.7fr_1.3fr]">
      <div><p className="text-xs font-semibold tracking-[.15em] text-[var(--sqv-gold)]">PRIMEIROS PASSOS</p><h1 className="display-font mt-4 text-5xl leading-none tracking-[-0.04em]">Vamos preparar sua casa.</h1><p className="mt-5 text-sm leading-7 text-[var(--sqv-muted)]">Três escolhas simples para deixar o espaço pronto para sua equipe.</p><div className="mt-9 space-y-4">{steps.map((item, index) => <div key={item} className="flex items-center gap-3 text-sm"><span className={`grid h-7 w-7 place-items-center rounded-full border text-xs font-semibold ${index < step ? "border-[var(--sqv-green)] bg-[var(--sqv-green)] text-white" : index === step ? "border-[var(--sqv-ink)] bg-[var(--sqv-ink)] text-white" : "border-[var(--sqv-line)] text-[var(--sqv-muted)]"}`}>{index < step ? <Check size={14} /> : index + 1}</span><span className={index === step ? "font-semibold" : "text-[var(--sqv-muted)]"}>{item}</span></div>)}</div></div>
      <div className="rounded-[1.75rem] border border-[var(--sqv-line)] bg-white/72 p-7 shadow-[0_18px_60px_rgba(41,39,36,.05)] sm:p-9">
        {step === 0 && <div><p className="text-xs font-semibold text-[var(--sqv-gold)]">01 / 03</p><h2 className="mt-3 text-xl font-semibold">Como devemos chamar sua clínica?</h2><p className="mt-2 text-sm text-[var(--sqv-muted)]">Esse nome aparece para a equipe dentro do painel.</p><label className="mt-7 block"><span className="mb-2 block text-xs font-semibold">Nome da clínica</span><input defaultValue="Clínica Aurora" className="focus-ring w-full rounded-xl border border-[var(--sqv-line)] bg-white px-4 py-3 text-sm outline-none focus:border-[var(--sqv-gold)]" /></label><label className="mt-5 block"><span className="mb-2 block text-xs font-semibold">Fuso horário</span><select defaultValue="America/Sao_Paulo" className="focus-ring w-full rounded-xl border border-[var(--sqv-line)] bg-white px-4 py-3 text-sm outline-none focus:border-[var(--sqv-gold)]"><option value="America/Sao_Paulo">Brasília — UTC−03:00</option><option value="America/Manaus">Manaus — UTC−04:00</option></select></label></div>}
        {step === 1 && <div><p className="text-xs font-semibold text-[var(--sqv-gold)]">02 / 03</p><h2 className="mt-3 text-xl font-semibold">Quem vai cuidar desse espaço?</h2><p className="mt-2 text-sm text-[var(--sqv-muted)]">Você poderá convidar mais pessoas depois.</p><div className="mt-7 space-y-3">{["Marina Alves · Administradora", "Adicionar secretária", "Adicionar médico"].map((item, index) => <div key={item} className="flex items-center justify-between rounded-xl border border-[var(--sqv-line)] px-4 py-3"><span className="text-sm">{item}</span>{index === 0 ? <span className="text-xs text-[var(--sqv-green)]">Você</span> : <button type="button" className="text-xs font-semibold text-[var(--sqv-gold)]">Adicionar</button>}</div>)}</div></div>}
        {step === 2 && <div><p className="text-xs font-semibold text-[var(--sqv-gold)]">03 / 03</p><h2 className="mt-3 text-xl font-semibold">Como a Clara deve começar?</h2><p className="mt-2 text-sm text-[var(--sqv-muted)]">O modo Copiloto é o ponto de partida recomendado.</p><div className="mt-7 rounded-2xl border-2 border-[var(--sqv-gold)] bg-[var(--sqv-cream)] p-5"><div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-full bg-[var(--sqv-gold)] text-white"><Sparkles size={18} /></span><div><p className="font-semibold">Copiloto</p><p className="text-xs text-[var(--sqv-muted)]">Sugere respostas. Sua equipe aprova o envio.</p></div><Check size={18} className="ml-auto text-[var(--sqv-green)]" /></div></div><div className="mt-3 rounded-2xl border border-[var(--sqv-line)] p-5 opacity-60"><p className="font-semibold">Híbrido</p><p className="mt-1 text-xs text-[var(--sqv-muted)]">Executa apenas tarefas administrativas autorizadas.</p></div></div>}
        <div className="mt-9 flex items-center justify-between border-t border-[var(--sqv-line)] pt-6">{step > 0 ? <Button variant="quiet" onClick={() => setStep(step - 1)}><ChevronLeft size={15} className="mr-1" /> Voltar</Button> : <span />}<Button onClick={next}>{step < 2 ? <>Continuar <ArrowRight size={15} className="ml-2" /></> : <>Ir para o dashboard <ArrowRight size={15} className="ml-2" /></>}</Button></div>
      </div>
    </div>
  </div>;
}

