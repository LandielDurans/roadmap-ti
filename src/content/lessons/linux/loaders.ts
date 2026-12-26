// Gerado por `npm run lessons:index`. Não edite.
import type { LessonLoaders } from "@/domain/lesson";

/** Aulas de cada fase, baixadas juntas. */
export const LOADERS: LessonLoaders = {
  "lx-fase-1": () => import("./lx-fase-1"),
};
/** Tópicos que já têm aula. */
export const TOPICS: readonly string[] = ["lx-permissoes"];
