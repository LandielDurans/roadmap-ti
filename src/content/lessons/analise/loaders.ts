// Gerado por `npm run lessons:index`. Não edite.
import type { LessonLoaders } from "@/domain/lesson";

/** Aulas de cada fase, baixadas juntas. */
export const LOADERS: LessonLoaders = {
  "an-fase-0": () => import("./an-fase-0"),
  "an-fase-1": () => import("./an-fase-1"),
  "an-fase-2": () => import("./an-fase-2"),
};
/** Tópicos que já têm aula. */
export const TOPICS: readonly string[] = [
  "an-conta-com-condicao",
  "an-ler-uma-tabela",
  "an-o-que-faz-quem-analisa",
  "an-pergunta-que-se-responde",
  "an-planilha-que-calcula",
  "an-porcentagem-sem-tropeco",
  "an-primeira-resposta-escrita",
  "an-abrir-arquivo-de-fora",
  "an-achar-o-erro-na-planilha",
  "an-buscar-em-outra-aba",
  "an-planilha-que-outro-abre",
  "an-tabela-dinamica",
  "an-da-dinamica-ao-sql",
  "an-fracao-em-sql",
];
