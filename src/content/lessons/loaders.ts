// Gerado por `npm run lessons:index`. Não edite.
import type { Lesson } from "@/domain/lesson";

type Loader = () => Promise<{ LESSONS: readonly Lesson[] }>;
/** Aulas de cada fase, baixadas juntas. */
export const LESSON_LOADERS: Readonly<Record<string, Loader>> = {
  "be-fase-1": () => import("./backend/be-fase-1"),
  "be-fase-3": () => import("./backend/be-fase-3"),
  "fe-fase-0": () => import("./frontend/fe-fase-0"),
  "fe-fase-1": () => import("./frontend/fe-fase-1"),
  "fase-3": () => import("./hardware/fase-3"),
  "fase-4": () => import("./hardware/fase-4"),
  "ia-fase-1": () => import("./ia/ia-fase-1"),
  "ia-fase-5": () => import("./ia/ia-fase-5"),
};
/** Tópicos que já têm aula. */
export const LESSON_TOPICS: ReadonlySet<string> = new Set([
  "be-colecoes-e-generics",
  "be-sql-e-modelagem",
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
  "arm-cortex-m-em-profundidade",
  "arquitetura-de-computadores-e-mcus",
  "c-para-embarcados",
  "cpp-embarcado-e-rust",
  "risc-v-e-outras-arquiteturas",
  "toolchain-build-e-linker",
  "protocolos-de-comunicacao-embarcada",
  "ia-anatomia-de-um-prompt",
  "ia-engenharia-de-contexto",
  "ia-exemplos-papeis-e-formato",
  "ia-iteracao-e-teste-de-prompts",
  "ia-pensamento-criativo-com-ia",
  "ia-pensamento-critico-com-ia",
  "ia-raciocinio-e-decomposicao",
  "ia-bancos-vetoriais",
  "ia-busca-lexical-e-hibrida",
  "ia-embeddings",
  "ia-ingestao-de-documentos",
]);
