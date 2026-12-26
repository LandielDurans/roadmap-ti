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
  "ia-fase-5": () => import("./ia/ia-fase-5"),
};
/** Tópicos que já têm aula. */
export const LESSON_TOPICS: ReadonlySet<string> = new Set([
  "be-colecoes-e-generics",
  "be-sql-e-modelagem",
  "fe-como-usar-este-roadmap",
  "fe-layout-flex-e-grid",
  "c-para-embarcados",
  "protocolos-de-comunicacao-embarcada",
  "ia-bancos-vetoriais",
  "ia-busca-lexical-e-hibrida",
  "ia-embeddings",
  "ia-ingestao-de-documentos",
]);
