// Gerado por `npm run lessons:index`. Não edite.
import type { LessonLoaders } from "@/domain/lesson";

/** Aulas de cada fase, baixadas juntas. */
export const LOADERS: LessonLoaders = {
  "ia-fase-0": () => import("./ia-fase-0"),
  "ia-fase-1": () => import("./ia-fase-1"),
  "ia-fase-2": () => import("./ia-fase-2"),
  "ia-fase-3": () => import("./ia-fase-3"),
  "ia-fase-5": () => import("./ia-fase-5"),
};
/** Tópicos que já têm aula. */
export const TOPICS: readonly string[] = [
  "ia-como-llms-funcionam",
  "ia-como-usar-este-roadmap",
  "ia-limites-e-verificacao",
  "ia-mapa-de-ferramentas",
  "ia-panorama-da-ia",
  "ia-privacidade-etica-e-lgpd",
  "ia-anatomia-de-um-prompt",
  "ia-engenharia-de-contexto",
  "ia-exemplos-papeis-e-formato",
  "ia-iteracao-e-teste-de-prompts",
  "ia-pensamento-criativo-com-ia",
  "ia-pensamento-critico-com-ia",
  "ia-raciocinio-e-decomposicao",
  "ia-claude-app-projetos-e-artefatos",
  "ia-claude-documentos-dados-e-imagens",
  "ia-claude-modelos-e-escolha",
  "ia-claude-pesquisa-conectores-e-memoria",
  "ia-claude-skills",
  "ia-criacao-de-conteudo-com-ia",
  "ia-produtividade-com-ia",
  "ia-claude-code-contexto-do-projeto",
  "ia-claude-code-extensoes",
  "ia-claude-code-fundamentos",
  "ia-desenvolvimento-com-agentes",
  "ia-economia-de-tokens",
  "ia-skill-anatomia-cirurgica",
  "ia-skill-biblioteca-e-seguranca",
  "ia-skill-gatilho-e-descricao",
  "ia-skill-scripts-e-referencias",
  "ia-skill-testes-e-medida",
  "ia-bancos-vetoriais",
  "ia-busca-lexical-e-hibrida",
  "ia-embeddings",
  "ia-ingestao-de-documentos",
];
