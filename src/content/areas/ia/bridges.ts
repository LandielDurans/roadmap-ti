import type { AreaBridge } from "@/domain/content";

export const BRIDGES: AreaBridge[] = [
  {
    from: "ia-api-de-mensagens",
    to: "be-api-do-claude-em-java",
    kind: "aprofunda",
    why: "A mesma API dentro de um serviço Java, com o que a produção cobra: sobrecarga, cache de prompt e teste sem gastar.",
  },
  {
    from: "ia-bancos-vetoriais",
    to: "be-embeddings-e-pgvector",
    kind: "aprofunda",
    why: "Quando os dados já moram no PostgreSQL, a busca por significado cabe nele. Lá você monta os índices e os filtros.",
  },
  {
    from: "ia-modelos-abertos-e-locais",
    to: "edge-ai-e-tinyml",
    kind: "aprofunda",
    why: "Leve a quantização ao extremo: um modelo que cabe num microcontrolador e responde sem rede.",
  },
  {
    from: "ia-seguranca-de-llms",
    to: "cs-red-team-de-ia",
    kind: "aprofunda",
    why: "Defesa montada, é hora de testá-la como adversário, com escopo, prova inofensiva e reteste.",
  },
];
