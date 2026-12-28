// Gerado por `npm run lessons:index`. Não edite.
import type { LessonLoaders } from "@/domain/lesson";

/** Aulas de cada fase, baixadas juntas. */
export const LOADERS: LessonLoaders = {
  "pc-fase-0": () => import("./pc-fase-0"),
  "pc-fase-1": () => import("./pc-fase-1"),
};
/** Tópicos que já têm aula. */
export const TOPICS: readonly string[] = [
  "pc-corrigir-o-rumo",
  "pc-limpar-antes-de-colar",
  "pc-o-que-o-modelo-recebe",
  "pc-pedido-completo",
  "pc-separar-o-que-veio-de-onde",
  "pc-texto-conta-busca-ou-regra",
  "pc-criterio-que-da-para-conferir",
  "pc-leitor-e-uso",
  "pc-limites-e-excecoes",
  "pc-papel-sem-magia",
  "pc-perguntar-antes-de-fazer",
  "pc-regra-com-motivo",
  "pc-regras-que-brigam",
];
