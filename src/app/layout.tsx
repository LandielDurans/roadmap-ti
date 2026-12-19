import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Manrope } from "next/font/google";
import { PHASES } from "@/content/phases";
import "./globals.css";

const sans = Manrope({
  subsets: ["latin", "latin-ext"],
  display: "swap",
  variable: "--font-manrope",
});
const mono = JetBrains_Mono({
  subsets: ["latin", "latin-ext"],
  display: "swap",
  variable: "--font-jetbrains",
});

const TITLE = "Roadmap TI: Hardware, Sistemas Embarcados & IA";
const SEARCH_SUMMARY =
  "Roadmap interativo em português para estudar hardware, sistemas embarcados e IA na borda, do zero ao primeiro emprego. Organiza 11 fases e 8 trilhas com tópicos e subtópicos marcáveis, progresso salvo no próprio navegador, plano semanal, projetos de portfólio, perguntas de entrevista e glossário. Visual escuro com vidro em tons de roxo, azul e magenta.";

export const metadata: Metadata = {
  description:
    "Roadmap interativo de hardware, sistemas embarcados e IA: fases, trilhas, projetos, perguntas de entrevista, glossário e plano semanal, com progresso salvo no navegador.",
};

export const viewport: Viewport = {
  themeColor: "#07060b",
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`dark ${sans.variable} ${mono.variable}`}>
      <head>
        <title>{TITLE}</title>
        <meta name="claude:search" content={SEARCH_SUMMARY} />
      </head>
      <body>
        <noscript>
          <div style={{ padding: 24, maxWidth: 720, margin: "0 auto" }}>
            <h1>{TITLE}</h1>
            <p>
              Este roadmap é interativo e precisa de JavaScript para marcar progresso, filtrar e
              montar o plano. Ative o JavaScript para usar. Resumo das fases:
            </p>
            <ol>
              {PHASES.map((p) => (
                <li key={p.id}>
                  <strong>
                    {p.code} · {p.title}
                  </strong>
                  : {p.description}
                </li>
              ))}
            </ol>
          </div>
        </noscript>
        {children}
      </body>
    </html>
  );
}
