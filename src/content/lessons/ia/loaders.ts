// Gerado por `npm run lessons:index`. Não edite.
import type { LessonLoaders } from "@/domain/lesson";

/** Aulas de cada fase, baixadas juntas. */
export const LOADERS: LessonLoaders = {
  "ia-fase-1": () => import("./ia-fase-1"),
  "ia-fase-5": () => import("./ia-fase-5"),
};
/** Tópicos que já têm aula. */
export const TOPICS: readonly string[] = [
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
];
