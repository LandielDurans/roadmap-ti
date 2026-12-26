// Gerado por `npm run lessons:index`. Não edite.
import type { LessonLoaders } from "@/domain/lesson";

/** Aulas de cada fase, baixadas juntas. */
export const LOADERS: LessonLoaders = {
  "cs-fase-1": () => import("./cs-fase-1"),
};
/** Tópicos que já têm aula. */
export const TOPICS: readonly string[] = [
  "cs-c-memoria-e-arquitetura",
  "cs-como-a-web-funciona",
  "cs-linux-para-seguranca",
  "cs-python-e-bash",
  "cs-redes-tcp-ip",
  "cs-windows-para-seguranca",
];
