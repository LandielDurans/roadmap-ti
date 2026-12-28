// Gerado por `npm run lessons:index`. Não edite.
import type { LessonLoaders } from "@/domain/lesson";

/** Aulas de cada fase, baixadas juntas. */
export const LOADERS: LessonLoaders = {
  "ae-fase-0": () => import("./ae-fase-0"),
  "ae-fase-1": () => import("./ae-fase-1"),
};
/** Tópicos que já têm aula. */
export const TOPICS: readonly string[] = [
  "ae-caminho-de-um-pedido",
  "ae-modelo-como-dependencia",
  "ae-o-trabalho-de-engenharia-de-ia",
  "ae-oficina-com-modelo-simulado",
  "ae-python-arquivos-e-formatos",
  "ae-python-espera-simultanea",
  "ae-python-primeiros-registros",
  "ae-python-tipos-e-modulos",
  "ae-sql-para-investigar-chamadas",
  "ae-testes-do-que-e-seu",
];
