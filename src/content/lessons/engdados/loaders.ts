// Gerado por `npm run lessons:index`. Não edite.
import type { LessonLoaders } from "@/domain/lesson";

/** Aulas de cada fase, baixadas juntas. */
export const LOADERS: LessonLoaders = {
  "ed-fase-0": () => import("./ed-fase-0"),
  "ed-fase-1": () => import("./ed-fase-1"),
};
/** Tópicos que já têm aula. */
export const TOPICS: readonly string[] = [
  "ed-ambiente-reprodutivel-e-git",
  "ed-anatomia-de-um-pipeline",
  "ed-datas-fusos-e-identificadores",
  "ed-formatos-de-texto-e-codificacao",
  "ed-papel-da-engenharia-de-dados",
  "ed-terminal-e-arquivos-de-dados",
  "ed-python-fluxo-em-memoria",
  "ed-python-idempotencia-e-erros",
  "ed-python-validacao-e-esquema",
  "ed-sql-analitico-agregacoes",
  "ed-sql-ctes-e-janelas",
  "ed-sql-qualidade-e-reconciliacao",
  "ed-testes-de-pipeline-em-python",
];
