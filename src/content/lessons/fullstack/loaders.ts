// Gerado por `npm run lessons:index`. Não edite.
import type { LessonLoaders } from "@/domain/lesson";

/** Aulas de cada fase, baixadas juntas. */
export const LOADERS: LessonLoaders = {
  "fs-fase-0": () => import("./fs-fase-0"),
  "fs-fase-1": () => import("./fs-fase-1"),
};
/** Tópicos que já têm aula. */
export const TOPICS: readonly string[] = [
  "fs-caminho-de-um-clique",
  "fs-guardar-em-tabela",
  "fs-oficina-pronta",
  "fs-pagina-que-recolhe-dados",
  "fs-primeira-fatia",
  "fs-regra-em-javascript",
  "fs-servidor-que-responde",
  "fs-contrato-escrito",
  "fs-dado-que-viaja",
  "fs-erro-que-a-tela-entende",
  "fs-esquema-na-porta",
  "fs-mudar-o-contrato",
  "fs-pedido-bem-desenhado",
  "fs-tipos-nos-dois-lados",
];
