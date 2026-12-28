// Gerado por `npm run lessons:index`. Não edite.
import type { LessonLoaders } from "@/domain/lesson";

/** Aulas de cada fase, baixadas juntas. */
export const LOADERS: LessonLoaders = {
  "bd-fase-0": () => import("./bd-fase-0"),
  "bd-fase-1": () => import("./bd-fase-1"),
  "bd-fase-2": () => import("./bd-fase-2"),
};
/** Tópicos que já têm aula. */
export const TOPICS: readonly string[] = [
  "bd-laboratorio-postgres",
  "bd-mudar-com-cuidado",
  "bd-perguntar-a-uma-tabela",
  "bd-por-que-um-banco",
  "bd-primeira-tabela",
  "bd-comparacoes-que-enganam",
  "bd-conferir-a-consulta",
  "bd-juntar-tabelas",
  "bd-perguntar-em-etapas",
  "bd-resumir-em-grupos",
  "bd-chave-e-identidade",
  "bd-da-conversa-ao-modelo",
  "bd-dependencia-e-forma-normal",
  "bd-tipo-certo",
];
