// Gerado por `npm run lessons:index`. Não edite.
import type { LessonLoaders } from "@/domain/lesson";

/** Aulas de cada fase, baixadas juntas. */
export const LOADERS: LessonLoaders = {
  "fe-fase-0": () => import("./fe-fase-0"),
  "fe-fase-1": () => import("./fe-fase-1"),
  "fe-fase-2": () => import("./fe-fase-2"),
  "fe-fase-3": () => import("./fe-fase-3"),
  "fe-fase-4": () => import("./fe-fase-4"),
};
/** Tópicos que já têm aula. */
export const TOPICS: readonly string[] = [
  "fe-como-o-navegador-monta-a-tela",
  "fe-como-usar-este-roadmap",
  "fe-pensamento-critico",
  "fe-processo-criativo",
  "fe-repertorio-e-referencias",
  "fe-css-fundamentos",
  "fe-css-moderno",
  "fe-formularios",
  "fe-html-semantico",
  "fe-layout-flex-e-grid",
  "fe-responsivo-e-container-queries",
  "fe-cor-e-contraste",
  "fe-hierarquia-e-composicao",
  "fe-texto-de-interface",
  "fe-tipografia",
  "fe-tokens-e-sistema-de-design",
  "fe-ux-e-fluxos",
  "fe-assincrono-e-rede",
  "fe-dom-e-eventos",
  "fe-ferramentas-e-build",
  "fe-javascript-essencial",
  "fe-typescript",
  "fe-componentes-e-estilo",
  "fe-dados-e-mutacoes",
  "fe-estado-e-efeitos",
  "fe-nextjs",
  "fe-react-fundamentos",
];
