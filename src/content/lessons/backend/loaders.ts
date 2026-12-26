// Gerado por `npm run lessons:index`. Não edite.
import type { LessonLoaders } from "@/domain/lesson";

/** Aulas de cada fase, baixadas juntas. */
export const LOADERS: LessonLoaders = {
  "be-fase-1": () => import("./be-fase-1"),
  "be-fase-3": () => import("./be-fase-3"),
};
/** Tópicos que já têm aula. */
export const TOPICS: readonly string[] = ["be-colecoes-e-generics", "be-sql-e-modelagem"];
