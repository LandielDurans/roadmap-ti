import type { Phase } from "@/domain/content";

export const PHASES: Phase[] = [
  {
    id: "ia-fase-0",
    order: 0,
    code: "FASE 0",
    title: "Entender antes de usar",
    short: "Entender antes de usar",
    description:
      "O que é IA, como um LLM gera texto, por que alucina, o que não colar numa conversa e qual ferramenta serve para quê.",
    outcomes: [
      "Você explica tokens, janela de contexto e amostragem para um leigo.",
      "Você reconhece uma resposta suspeita e sabe como conferir.",
      "Você decide o que pode ou não ser enviado a um serviço de IA.",
      "Você escolhe a ferramenta pela tarefa, não pela moda.",
    ],
    milestoneProjectIds: [],
  },
  {
    id: "ia-fase-1",
    order: 1,
    code: "FASE 1",
    title: "Prompt e contexto com precisão",
    short: "Prompt e contexto",
    description:
      "Objetivo, contexto, restrições, exemplos, formato, decomposição, teste e engenharia de contexto.",
    outcomes: [
      "Você escreve um pedido que outra pessoa conseguiria executar sem perguntar nada.",
      "Você usa exemplos e tags para obter sempre o mesmo formato.",
      "Você compara duas versões de um prompt com casos de teste, não com impressão.",
      "Você decide o que entra no contexto e o que só atrapalha.",
    ],
    milestoneProjectIds: ["ia-p01-biblioteca-de-prompts"],
  },
  {
    id: "ia-fase-2",
    order: 2,
    code: "FASE 2",
    title: "Claude no dia a dia",
    short: "Claude no dia a dia",
    description:
      "Escolha de modelo, Projetos, artefatos, documentos e dados, pesquisa, conectores, memória e skills.",
    outcomes: [
      "Você escolhe modelo e nível de raciocínio conforme a tarefa.",
      "Você mantém um Projeto com instruções e materiais que evitam repetição.",
      "Você analisa documentos longos pedindo citações e conferindo.",
      "Você empacota um processo seu como skill reutilizável.",
    ],
    milestoneProjectIds: ["ia-p02-projeto-e-skill-no-claude"],
  },
  {
    id: "ia-fase-3",
    order: 3,
    code: "FASE 3",
    title: "Claude Code e desenvolvimento com agentes",
    short: "Claude Code",
    description:
      "Ciclo explorar, planejar, codar e verificar; CLAUDE.md, permissões, subagentes, skills, hooks e MCP.",
    outcomes: [
      "Você conduz o Claude Code do plano ao teste verde com permissões mínimas.",
      "Você escreve um `CLAUDE.md` curto que muda o comportamento.",
      "Você cria subagentes e hooks que resolvem um problema seu.",
      "Você revisa código de agente como revisaria o de um colega.",
    ],
    milestoneProjectIds: ["ia-p03-app-com-claude-code", "ia-p09-skill-cirurgica-medida"],
  },
  {
    id: "ia-fase-4",
    order: 4,
    code: "FASE 4",
    title: "Construir com a API do Claude",
    short: "API do Claude",
    description:
      "Python, mensagens, streaming, saídas estruturadas, tool use, thinking, cache, lotes e custo.",
    outcomes: [
      "Você integra o Claude a um programa com tratamento de erro e novas tentativas.",
      "Você recebe JSON válido e confere contra um schema.",
      "Você dá ferramentas ao modelo e controla o laço de execução.",
      "Você estima e reduz custo com cache, lotes e escolha de modelo.",
    ],
    milestoneProjectIds: ["ia-p04-extrator-estruturado"],
  },
  {
    id: "ia-fase-5",
    order: 5,
    code: "FASE 5",
    title: "Embeddings e busca",
    short: "Embeddings e busca",
    description:
      "Vetores e similaridade, bancos vetoriais, BM25, busca híbrida e ingestão de documentos reais.",
    outcomes: [
      "Você explica por que dois textos diferentes ficam próximos no espaço vetorial.",
      "Você escolhe um índice e entende a troca entre velocidade e recall.",
      "Você combina busca lexical e vetorial e mostra o ganho com números seus.",
      "Você transforma PDFs bagunçados em texto confiável com metadados.",
    ],
    milestoneProjectIds: ["ia-p05-rag-com-avaliacao"],
  },
  {
    id: "ia-fase-6",
    order: 6,
    code: "FASE 6",
    title: "RAG de verdade",
    short: "RAG de verdade",
    description:
      "Do RAG ingênuo ao avançado: chunking, reranking, contexto por trecho, citações, avaliação e RAG agêntico.",
    outcomes: [
      "Você constrói um RAG sem framework e explica cada etapa.",
      "Você separa falha de recuperação de falha de geração.",
      "Você entrega respostas com citação e recusa quando falta evidência.",
      "Você mede recall, precisão e fidelidade num conjunto próprio.",
    ],
    milestoneProjectIds: ["ia-p05-rag-com-avaliacao"],
  },
  {
    id: "ia-fase-7",
    order: 7,
    code: "FASE 7",
    title: "Grafos e GraphRAG",
    short: "Grafos e GraphRAG",
    description:
      "Modelagem de conhecimento, Neo4j e Cypher, extração com LLM, comunidades, busca local e global e RAG híbrido.",
    outcomes: [
      "Você modela um domínio como grafo e consulta com Cypher.",
      "Você extrai entidades e relações com schema e resolve duplicatas.",
      "Você explica quando usar busca local, global ou só vetores.",
      "Você compara GraphRAG e RAG vetorial em qualidade e custo.",
    ],
    milestoneProjectIds: ["ia-p06-graphrag-de-dominio"],
  },
  {
    id: "ia-fase-8",
    order: 8,
    code: "FASE 8",
    title: "Agentes e MCP",
    short: "Agentes e MCP",
    description:
      "Padrões de agente, servidores MCP, Agent SDK, múltiplos agentes, memória e automação com aprovação humana.",
    outcomes: [
      "Você escolhe entre fluxo fixo e agente e justifica.",
      "Você publica um servidor MCP com ferramentas bem descritas.",
      "Você limita o alcance de um agente e exige aprovação no que é irreversível.",
      "Você mantém uma tarefa longa sem perder o fio.",
    ],
    milestoneProjectIds: ["ia-p07-agente-com-mcp"],
  },
  {
    id: "ia-fase-9",
    order: 9,
    code: "FASE 9",
    title: "Qualidade, segurança e produção",
    short: "Qualidade e produção",
    description:
      "Evals, prompt injection, observabilidade, modelos abertos, fine-tuning e arquitetura de sistemas com IA.",
    outcomes: [
      "Você tem uma suíte de evals que barra regressão antes do deploy.",
      "Você testa o próprio sistema contra injeção de prompt.",
      "Você decide com critério entre API, modelo local e fine-tuning.",
      "Você desenha um sistema com IA que falha de forma segura.",
    ],
    milestoneProjectIds: ["ia-p07-agente-com-mcp", "ia-p08-assistente-em-producao"],
  },
  {
    id: "ia-fase-10",
    order: 10,
    code: "FASE 10",
    title: "Carreira em IA",
    short: "Carreira em IA",
    description:
      "Portfólio com medida, entrevistas, cargos possíveis e um método para se manter atualizado.",
    outcomes: [
      "Você mostra projetos com métrica, limite conhecido e custo.",
      "Você explica RAG, agentes e evals numa entrevista sem jargão vazio.",
      "Você acompanha novidades por fonte primária, com tempo limitado.",
    ],
    milestoneProjectIds: ["ia-p08-assistente-em-producao"],
  },
  {
    id: "ia-fase-11",
    order: 11,
    code: "FASE 11",
    title: "Modelos por dentro: a base",
    short: "A base do modelo",
    description:
      "Especialização, depois de já saber construir com modelos prontos: matemática, machine learning clássico, PyTorch e redes neurais.",
    outcomes: [
      "Você calcula um gradiente à mão e confere com o autograd.",
      "Você separa treino, validação e teste sem vazar dado.",
      "Você lê uma curva de perda e diz o que mudar.",
    ],
    milestoneProjectIds: ["ia-p10-llm-pequeno-do-zero"],
  },
  {
    id: "ia-fase-12",
    order: 12,
    code: "FASE 12",
    title: "Um LLM do zero",
    short: "Um LLM do zero",
    description:
      "Tokenizador, Transformer, dados, pré-treinamento, leis de escala e pós-treinamento, em tamanho que cabe em uma GPU modesta.",
    outcomes: [
      "Você escreve um tokenizador e um Transformer e prova que estão corretos.",
      "Você treina um modelo pequeno e explica cada decisão de dados.",
      "Você estima custo e tamanho antes de treinar.",
      "Você compara instrução, preferência e recompensa verificável.",
    ],
    milestoneProjectIds: ["ia-p10-llm-pequeno-do-zero"],
  },
  {
    id: "ia-fase-13",
    order: 13,
    code: "FASE 13",
    title: "Sistemas de modelos em larga escala",
    short: "Larga escala",
    description:
      "O que faz um modelo treinar e responder rápido: GPU, kernels, treino distribuído, quantização e inferência.",
    outcomes: [
      "Você acha o gargalo com medição, não com palpite.",
      "Você quantiza um modelo e mostra o que perdeu e o que ganhou.",
      "Você explica por que um servidor de inferência agrupa pedidos.",
    ],
    milestoneProjectIds: ["ia-p11-servir-e-otimizar"],
  },
];
