import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"),
  title: { default: "Secretária que Vende", template: "%s · Secretária que Vende" },
  description: "Inteligência que acolhe. Atendimento que converte.",
  openGraph: { title: "Secretária que Vende", description: "Atendimento humanizado, inteligência comercial e evolução profissional para clínicas.", type: "website" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="pt-BR"><body>{children}</body></html>;
}

