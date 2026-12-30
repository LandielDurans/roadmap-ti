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
  {
    from: "ia-iteracao-e-teste-de-prompts",
    to: "pc-amostra-pequena",
    kind: "aprofunda",
    why: "Você já compara versões com os mesmos casos. Lá está a conta que diz se a diferença pode ser sorte.",
  },
  {
    from: "ia-exemplos-papeis-e-formato",
    to: "pc-escolher-exemplos",
    kind: "aprofunda",
    why: "Da quantidade de exemplos à escolha deles: o que o modelo copia sem você querer, e como descobrir.",
  },
  {
    from: "ia-engenharia-de-contexto",
    to: "pc-achar-o-que-esta-no-meio",
    kind: "aprofunda",
    why: "Você sabe que o meio do texto se perde. Lá há um teste para ver quanto, no seu documento e no seu modelo.",
  },
  {
    from: "ia-raciocinio-e-decomposicao",
    to: "pc-dividir-a-tarefa",
    kind: "aprofunda",
    why: "Do corte por tipo de trabalho ao corte por ponto de conferência, com a conta do erro que se acumula.",
  },
  {
    from: "ia-claude-documentos-dados-e-imagens",
    to: "pc-extrair-sem-pular-linha",
    kind: "aprofunda",
    why: "Da tabela pedida à tabela provada: contar antes, extrair por parte e procurar o que faltou.",
  },
  {
    from: "ia-skill-gatilho-e-descricao",
    to: "pc-descricao-de-ferramenta",
    kind: "aprofunda",
    why: "O gatilho de uma skill e a descrição de uma ferramenta têm o mesmo trabalho: ser escolhidos na hora certa.",
  },
  {
    from: "ia-claude-skills",
    to: "pc-instrucao-fixa",
    kind: "aprofunda",
    why: "Antes de empacotar um comportamento, vale separar bem o que é fixo do que muda a cada pedido.",
  },
  {
    from: "ia-claude-code-fundamentos",
    to: "dv-agente-na-operacao",
    kind: "aprofunda",
    why: "O agente já mexe no seu código. Aqui ele chega perto da produção, com chave só de leitura.",
  },
  {
    from: "ia-neo4j-e-cypher",
    to: "bd-perguntas-de-caminho",
    kind: "aprofunda",
    why: "O grafo responde. Aqui se pergunta se uma recursão em SQL bastava.",
  },
  {
    from: "ia-bancos-vetoriais",
    to: "bd-quando-a-arvore-nao-serve",
    kind: "aprofunda",
    why: "O índice aproximado tem parentes. Aqui estão os que servem a texto, intervalo e tabela enorme.",
  },
  {
    from: "ia-claude-documentos-dados-e-imagens",
    to: "an-conferir-a-ia",
    kind: "aprofunda",
    why: "O assistente calculou. Lá você monta a conta que o desmentiria.",
  },
  {
    from: "ia-python-para-ia",
    to: "an-tabela-em-pandas",
    kind: "aprofunda",
    why: "O Python é o mesmo. Lá ele trabalha com tabelas inteiras.",
  },
  {
    from: "ia-ml-classico",
    to: "an-amostra-e-ausentes",
    kind: "aprofunda",
    why: "Antes do modelo, perguntar quem nunca entrou no dado.",
  },
  {
    from: "ia-privacidade-etica-e-lgpd",
    to: "an-grupo-pequeno",
    kind: "aprofunda",
    why: "Tirar o nome não basta. Lá você tenta achar alguém num resumo que parecia seguro.",
  },
  {
    from: "ia-embeddings",
    to: "dt-vetores-e-distancias",
    kind: "prepara",
    why: "Constrói do zero a matemática de normas, produto interno e semelhança de cosseno que sustenta busca vetorial e modelos geométricos.",
  },
  {
    from: "ia-evals",
    to: "dt-analise-de-erros-e-fatias",
    kind: "aprofunda",
    why: "Traz a análise sistemática por subgrupos, matriz de custos e calibração de modelos preditivos para complementar avaliações de IA.",
  },
];
