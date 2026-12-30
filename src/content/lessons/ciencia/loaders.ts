// Gerado por `npm run lessons:index`. Não edite.
import type { LessonLoaders } from "@/domain/lesson";

/** Aulas de cada fase, baixadas juntas. */
export const LOADERS: LessonLoaders = {
  "dt-fase-0": () => import("./dt-fase-0"),
  "dt-fase-1": () => import("./dt-fase-1"),
};
/** Tópicos que já têm aula. */
export const TOPICS: readonly string[] = [
  "dt-ambiente-cadernos-e-reprodutibilidade",
  "dt-arquivos-e-tabelas-em-python",
  "dt-formular-problema-de-ml",
  "dt-papel-da-ciencia-de-dados",
  "dt-primeira-linha-de-base",
  "dt-python-cientifico-do-zero",
  "dt-matrizes-e-transformacoes",
  "dt-metricas-de-erro-do-zero",
  "dt-probabilidade-e-condicionamento",
  "dt-separacao-treino-validacao-teste",
  "dt-sql-para-tabelas-de-treino",
  "dt-variaveis-aleatorias-e-esperanca",
  "dt-vetores-e-distancias",
];
