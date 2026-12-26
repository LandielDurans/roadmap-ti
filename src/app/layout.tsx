import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Manrope } from "next/font/google";
import { themeCss } from "@/components/areas/themes";
import { AREAS } from "@/content";
import { APP_NAME, APP_SUBTITLE } from "@/content/meta";
import "./globals.css";
import "./styles/areas.css";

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

const TITLE = `${APP_NAME}: ${APP_SUBTITLE}`;
const SEARCH_SUMMARY =
  "Roadmaps interativos em português, do zero ao avançado: hardware e sistemas embarcados; back-end com Java e IA; front-end com IA; IA na prática com Claude, skills, RAG, GraphRAG, agentes e modelos do zero; cibersegurança; e administração de servidores Linux. Cada um tem fases, trilhas, tópicos com subtópicos marcáveis, projetos de portfólio, perguntas de entrevista, glossário, cursos recomendados e plano semanal, com o progresso salvo no próprio navegador. Visual escuro, com cores e abas próprias em cada roadmap.";

export const metadata: Metadata = {
  description:
    "Roadmaps interativos em português: hardware e embarcados, back-end com Java e IA, front-end com IA, IA na prática com Claude, RAG e GraphRAG, cibersegurança e Linux. Progresso salvo no navegador.",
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
        <style>{themeCss()}</style>
        <meta name="claude:search" content={SEARCH_SUMMARY} />
      </head>
      <body>
        <noscript>
          <div style={{ padding: 24, maxWidth: 720, margin: "0 auto" }}>
            <h1>{TITLE}</h1>
            <p>
              Os roadmaps são interativos e precisam de JavaScript para marcar progresso, filtrar e
              montar o plano. Ative o JavaScript para usar. Resumo do conteúdo:
            </p>
            {AREAS.map(({ area, phases }) => (
              <section key={area.id}>
                <h2>{area.label}</h2>
                <p>{area.summary}</p>
                <ol>
                  {phases.map((p) => (
                    <li key={p.id}>
                      <strong>
                        {p.code} · {p.title}
                      </strong>
                      : {p.description}
                    </li>
                  ))}
                </ol>
              </section>
            ))}
          </div>
        </noscript>
        {children}
      </body>
    </html>
  );
}
