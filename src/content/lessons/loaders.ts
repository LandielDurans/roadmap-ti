// Gerado por `npm run lessons:index`. Não edite.
import type { Lesson } from "@/domain/lesson";

type Loader = () => Promise<{ LESSONS: readonly Lesson[] }>;
/** Aulas de cada fase, baixadas juntas. */
export const LESSON_LOADERS: Readonly<Record<string, Loader>> = {
  "be-fase-3": () => import("./backend/be-fase-3"),
  "fe-fase-01": () => import("./frontend/fe-fase-01"),
  "ia-fase-5": () => import("./ia/ia-fase-5"),
};
/** Tópicos que já têm aula. */
export const LESSON_TOPICS: ReadonlySet<string> = new Set([
  "be-sql-e-modelagem",
  "fe-layout-flex-e-grid",
  "ia-embeddings",
]);
