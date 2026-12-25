import type { Role } from "@/domain/content";

export const ROLES: Role[] = [
  {
    id: "ia-engenharia-de-ia-jr",
    name: "Dev de Aplicações com IA (Júnior)",
    tag: "API / RAG / Python",
    description:
      "Constrói funções de produto em cima de modelos prontos: extração de dados, busca com fonte, assistentes internos. O dia a dia é mais engenharia de software que ciência: integrar APIs, validar saídas, tratar falhas, escrever testes e medir se a resposta melhorou.",
    coreTopicIds: [
      "ia-python-para-ia",
      "ia-api-de-mensagens",
      "ia-saidas-estruturadas",
      "ia-tool-use",
      "ia-rag-fundamentos",
      "ia-iteracao-e-teste-de-prompts",
      "ia-limites-e-verificacao",
    ],
    portfolioProjectIds: [
      "ia-p01-biblioteca-de-prompts",
      "ia-p04-extrator-estruturado",
      "ia-p05-rag-com-avaliacao",
    ],
    entryTips: [
      "Mostre um projeto com validação, testes e tabela de erros; isso pesa mais que uma interface bonita.",
      "Tenha base de programação e SQL: boa parte das entrevistas para esse cargo começa por aí, não por modelos.",
      "Saiba explicar em dois minutos o ciclo de tool use e o que o seu código valida antes de executar.",
    ],
  },
  {
    id: "ia-engenharia-de-ia-pleno",
    name: "Engenharia de IA (Pleno)",
    tag: "Sistemas com LLM",
    description:
      "Projeta e mantém sistemas com LLM em uso real: escolhe entre fluxo e agente, define avaliação, controla custo e latência, protege dados e decide o que fica no código e o que fica no modelo. Responde pelo comportamento do sistema quando algo falha.",
    coreTopicIds: [
      "ia-arquitetura-de-sistemas-com-ia",
      "ia-padroes-de-agentes",
      "ia-evals",
      "ia-seguranca-de-llms",
      "ia-observabilidade-e-llmops",
      "ia-recuperacao-avancada",
      "ia-custo-latencia-e-limites",
      "ia-engenharia-de-contexto",
    ],
    portfolioProjectIds: [
      "ia-p05-rag-com-avaliacao",
      "ia-p07-agente-com-mcp",
      "ia-p08-assistente-em-producao",
    ],
    entryTips: [
      "Leve registros de decisão: por que escolheu uma técnica, o que mediu e o que descartou.",
      "Prepare um desenho de sistema completo, com requisitos, falhas, custo por tarefa e isolamento entre clientes.",
      "Conte um incidente ou uma regressão que você encontrou por medição e como impediu que voltasse.",
    ],
  },
  {
    id: "ia-especialista-rag-e-busca",
    name: "Engenharia de Busca e RAG",
    tag: "Recuperação / dados",
    description:
      "Faz o sistema encontrar a informação certa: ingestão de documentos, corte, embeddings, busca híbrida, reranking, permissões e avaliação. Trabalha entre engenharia de dados e IA e passa bastante tempo lendo documentos ruins e consultas reais de usuários.",
    coreTopicIds: [
      "ia-ingestao-de-documentos",
      "ia-embeddings",
      "ia-bancos-vetoriais",
      "ia-busca-lexical-e-hibrida",
      "ia-chunking",
      "ia-recuperacao-avancada",
      "ia-respostas-com-fonte",
      "ia-avaliacao-de-rag",
    ],
    portfolioProjectIds: ["ia-p05-rag-com-avaliacao", "ia-p06-graphrag-de-dominio"],
    entryTips: [
      "Publique uma ablação com recall, latência e custo de cada etapa, separada por tipo de pergunta.",
      "Use documentos difíceis no portfólio (tabelas, escaneados, versões repetidas) e mostre como tratou cada um.",
      "Saiba calcular recall@k e precisão@k à mão e explicar o que a média esconde.",
    ],
  },
  {
    id: "ia-engenharia-de-conhecimento",
    name: "Engenharia de Conhecimento e Grafos",
    tag: "Grafo / GraphRAG",
    description:
      "Modela domínios em grafos, define esquemas e identidades, extrai entidades e relações de textos e combina grafo com busca vetorial. Aparece em setores com muitas conexões e exigência de rastreio, e pede conversa constante com especialistas do negócio.",
    coreTopicIds: [
      "ia-grafos-de-conhecimento",
      "ia-neo4j-e-cypher",
      "ia-extracao-de-entidades-e-relacoes",
      "ia-graphrag-na-pratica",
      "ia-rag-hibrido-vetor-e-grafo",
      "ia-avaliacao-de-rag",
    ],
    portfolioProjectIds: ["ia-p06-graphrag-de-dominio", "ia-p04-extrator-estruturado"],
    entryTips: [
      "Apresente as perguntas que o grafo responde antes de mostrar o desenho dele.",
      "Traga a precisão e o recall da extração por tipo de relação, com exemplos de fusão errada corrigida.",
      "Tenha um caso em que você concluiu que o grafo não compensava; mostra critério.",
    ],
  },
  {
    id: "ia-automacao-com-ia",
    name: "Analista de Automação com IA",
    tag: "Processos / integrações",
    description:
      "Entende como um setor trabalha, encontra tarefas repetitivas e monta automações que combinam regras, integrações, modelos e aprovação humana. É uma porta de entrada para quem vem de áreas de negócio, administração, atendimento ou suporte.",
    coreTopicIds: [
      "ia-automacao-de-processos",
      "ia-mapa-de-ferramentas",
      "ia-anatomia-de-um-prompt",
      "ia-claude-skills",
      "ia-claude-pesquisa-conectores-e-memoria",
      "ia-privacidade-etica-e-lgpd",
      "ia-produtividade-com-ia",
    ],
    portfolioProjectIds: [
      "ia-p02-projeto-e-skill-no-claude",
      "ia-p01-biblioteca-de-prompts",
      "ia-p04-extrator-estruturado",
    ],
    entryTips: [
      "Mostre um processo antes e depois, com tempo de revisão incluído e a tabela de exceções tratadas.",
      "Use a sua experiência anterior como vantagem: conhecer o processo por dentro vale tanto quanto a ferramenta.",
      "Aprenda o básico de APIs, JSON e SQL para não depender só de blocos visuais.",
    ],
  },
  {
    id: "ia-agentes-e-integracoes",
    name: "Engenharia de Agentes e Integrações",
    tag: "MCP / Agent SDK",
    description:
      "Cria agentes e as ferramentas que eles usam: servidores MCP, permissões, ganchos, memória e tarefas longas. Exige boa engenharia de APIs e cabeça de segurança, porque um agente com ferramenta demais é um risco com boa interface.",
    coreTopicIds: [
      "ia-padroes-de-agentes",
      "ia-mcp",
      "ia-agent-sdk-e-multiagentes",
      "ia-memoria-e-tarefas-longas",
      "ia-tool-use",
      "ia-seguranca-de-llms",
      "ia-claude-code-extensoes",
    ],
    portfolioProjectIds: [
      "ia-p07-agente-com-mcp",
      "ia-p03-app-com-claude-code",
      "ia-p08-assistente-em-producao",
    ],
    entryTips: [
      "Publique um servidor MCP pequeno, testado sem modelo, com a lista de ameaças que você considerou.",
      "Mostre um bloqueio que funciona por configuração ou código, e não por pedido no prompt.",
      "Compare o seu agente com um fluxo fixo no mesmo conjunto e explique qual você manteria.",
    ],
  },
  {
    id: "ia-llmops-e-plataforma",
    name: "LLMOps e Plataforma de IA",
    tag: "Operação / qualidade",
    description:
      "Mantém a base em que os times constroem: acesso a modelos, limites de gasto, registros, avaliação contínua, publicação gradual e modelos servidos internamente. É um caminho natural para quem já trabalha com DevOps, infraestrutura ou confiabilidade.",
    coreTopicIds: [
      "ia-observabilidade-e-llmops",
      "ia-evals",
      "ia-modelos-abertos-e-locais",
      "ia-custo-latencia-e-limites",
      "ia-thinking-cache-e-lotes",
      "ia-seguranca-de-llms",
      "ia-arquitetura-de-sistemas-com-ia",
    ],
    portfolioProjectIds: ["ia-p08-assistente-em-producao", "ia-p05-rag-com-avaliacao"],
    entryTips: [
      "Mostre um pipeline que roda a suíte de avaliação e bloqueia a publicação quando ela piora.",
      "Explique como mede custo por tarefa concluída e como descobre uma queda de qualidade sem erro no painel.",
      "Se vem de infraestrutura, destaque o que já faz (monitoramento, filas, segredos, incidentes) e some a parte de avaliação.",
    ],
  },
  {
    id: "ia-qualidade-e-seguranca-de-ia",
    name: "Avaliação e Segurança de IA",
    tag: "Evals / risco",
    description:
      "Descobre como o sistema falha antes do usuário: escreve casos, calibra juízes, testa injeção de prompt com autorização, revisa permissões e uso de dados pessoais. Reúne perfis de testes de software, segurança da informação e governança.",
    coreTopicIds: [
      "ia-evals",
      "ia-seguranca-de-llms",
      "ia-avaliacao-de-rag",
      "ia-limites-e-verificacao",
      "ia-privacidade-etica-e-lgpd",
      "ia-observabilidade-e-llmops",
    ],
    portfolioProjectIds: ["ia-p08-assistente-em-producao", "ia-p05-rag-com-avaliacao"],
    entryTips: [
      "Publique uma suíte com casos em que o sistema deve recusar e mostre os defeitos que achou no próprio teste.",
      "Documente um teste de ataque feito só em ambiente seu, com dados falsos, critério objetivo e correção.",
      "Conheça as listas da OWASP para LLM e para agentes e ligue cada risco a um controle fora do modelo.",
    ],
  },
];
