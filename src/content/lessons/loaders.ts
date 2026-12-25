// Gerado por `npm run lessons:index`. Não edite.
import type { Lesson } from "@/domain/lesson";

type Loader = () => Promise<{ LESSONS: readonly Lesson[] }>;
/** Aulas de cada fase, baixadas juntas. */
export const LESSON_LOADERS: Readonly<Record<string, Loader>> = {
  "fase-4": () => import("./hardware/fase-4"),
};
/** Tópicos que já têm aula. */
export const LESSON_TOPICS: ReadonlySet<string> = new Set(["protocolos-de-comunicacao-embarcada"]);
