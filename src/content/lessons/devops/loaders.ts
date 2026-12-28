// Gerado por `npm run lessons:index`. Não edite.
import type { LessonLoaders } from "@/domain/lesson";

/** Aulas de cada fase, baixadas juntas. */
export const LOADERS: LessonLoaders = {
  "dv-fase-0": () => import("./dv-fase-0"),
  "dv-fase-1": () => import("./dv-fase-1"),
  "dv-fase-2": () => import("./dv-fase-2"),
};
/** Tópicos que já têm aula. */
export const TOPICS: readonly string[] = [
  "dv-caminho-da-mudanca",
  "dv-historico-da-mudanca",
  "dv-programa-no-ar",
  "dv-publicar-a-mao",
  "dv-script-de-publicacao",
  "dv-terminal-para-operar",
  "dv-conversar-com-api",
  "dv-ferramenta-da-equipe",
  "dv-python-para-operar",
  "dv-registro-vira-numero",
  "dv-rodar-duas-vezes",
  "dv-yaml-e-json",
  "dv-medir-a-entrega",
  "dv-versao-e-notas",
];
