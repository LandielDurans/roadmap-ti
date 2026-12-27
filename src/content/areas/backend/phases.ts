import type { Phase } from "@/domain/content";

export const PHASES: Phase[] = [
  {
    id: "be-fase-0",
    order: 0,
    code: "FASE 0",
    title: "Antes do primeiro servidor",
    short: "Antes do servidor",
    description:
      "O que um back-end faz, lógica de programação, terminal, Git e o caminho de uma requisição HTTP.",
    outcomes: [
      "Você resolve problemas pequenos em passos claros antes de abrir o editor.",
      "Você usa terminal e Git no dia a dia sem copiar comando que não entende.",
      "Você explica o que acontece entre digitar um endereço e receber a resposta.",
    ],
    milestoneProjectIds: [],
  },
  {
    id: "be-fase-1",
    order: 1,
    code: "FASE 1",
    title: "Java do zero",
    short: "Java do zero",
    description:
      "JDK e JVM, sintaxe, orientação a objetos, exceções, coleções, streams e os recursos modernos da linguagem.",
    outcomes: [
      "Você modela um domínio pequeno com classes, interfaces e records.",
      "Você escolhe a coleção certa e justifica pelo custo das operações.",
      "Você lê um stack trace e chega à linha que causou o erro.",
      "Você transforma dados com Streams sem perder a legibilidade.",
    ],
    milestoneProjectIds: ["be-p01-cli-de-financas"],
  },
  {
    id: "be-fase-2",
    order: 2,
    code: "FASE 2",
    title: "Java profissional",
    short: "Java profissional",
    description:
      "Algoritmos, build, testes, código limpo, JSON e datas, concorrência com virtual threads e a JVM por dentro.",
    outcomes: [
      "Você entrega um projeto com build reproduzível e testes que falham pelo motivo certo.",
      "Você estima a complexidade de uma solução e melhora a que não escala.",
      "Você escreve código concorrente sem condição de corrida e sabe provar.",
      "Você interpreta um log de GC e um perfil de CPU.",
    ],
    milestoneProjectIds: ["be-p01-cli-de-financas"],
  },
  {
    id: "be-fase-3",
    order: 3,
    code: "FASE 3",
    title: "Dados e persistência",
    short: "Dados e persistência",
    description:
      "SQL e modelagem, PostgreSQL com índices e transações, JDBC, JPA/Hibernate, migrações, NoSQL e cache.",
    outcomes: [
      "Você modela um banco normalizado e sabe quando desnormalizar.",
      "Você lê um `EXPLAIN` e cria o índice que resolve a consulta lenta.",
      "Você identifica e corrige o problema N+1 no Hibernate.",
      "Você evolui o schema com migrações versionadas e compatíveis com a versão anterior da aplicação.",
    ],
    milestoneProjectIds: ["be-p02-api-de-biblioteca"],
  },
  {
    id: "be-fase-4",
    order: 4,
    code: "FASE 4",
    title: "Spring e APIs",
    short: "Spring e APIs",
    description:
      "Spring Boot, REST, validação e erros padronizados, Spring Data, segurança com OAuth 2.0 e testes com banco real.",
    outcomes: [
      "Você explica o que o Spring Boot configurou por você e como mudar.",
      "Você publica uma API com contrato OpenAPI e erros previsíveis.",
      "Você protege rotas com autenticação e autorização no servidor.",
      "Você testa a aplicação contra um PostgreSQL real em contêiner.",
    ],
    milestoneProjectIds: ["be-p02-api-de-biblioteca", "be-p03-autenticacao-e-permissoes"],
  },
  {
    id: "be-fase-5",
    order: 5,
    code: "FASE 5",
    title: "Arquitetura e sistemas distribuídos",
    short: "Sistemas distribuídos",
    description:
      "Limites de módulo, eventos com Kafka e RabbitMQ, microsserviços, consistência entre serviços e system design.",
    outcomes: [
      "Você separa regra de negócio de framework e testa a regra sozinha.",
      "Você projeta consumidores idempotentes que sobrevivem a reentrega.",
      "Você argumenta quando um monólito modular é melhor que microsserviços.",
      "Você desenha um sistema de alta leitura e defende cada trade-off.",
    ],
    milestoneProjectIds: ["be-p04-pedidos-com-kafka"],
  },
  {
    id: "be-fase-6",
    order: 6,
    code: "FASE 6",
    title: "No ar: nuvem, entrega e segurança",
    short: "Nuvem e entrega",
    description:
      "Docker, CI/CD, observabilidade, nuvem, Kubernetes, carga e as falhas do OWASP no contexto Java.",
    outcomes: [
      "Você empacota uma aplicação Java numa imagem pequena e sem root.",
      "Você tem um pipeline que testa, analisa, publica e permite voltar atrás.",
      "Você encontra a causa de uma lentidão com logs, métricas e traces.",
      "Você corrige as falhas mais comuns de uma aplicação web e prova com teste.",
    ],
    milestoneProjectIds: ["be-p05-entrega-continua-observavel"],
  },
  {
    id: "be-fase-7",
    order: 7,
    code: "FASE 7",
    title: "IA para quem é back-end",
    short: "IA no back-end",
    description:
      "Assistentes no fluxo de desenvolvimento, fundamentos de LLMs, API do Claude em Java, saídas estruturadas, Spring AI e LangChain4j.",
    outcomes: [
      "Você usa IA para acelerar e deixa testes decidirem o que entra.",
      "Você explica tokens, janela de contexto e por que um LLM alucina.",
      "Você integra o Claude a um serviço Java com streaming, limites e novas tentativas.",
      "Você obtém resposta tipada do modelo e valida antes de usar.",
    ],
    milestoneProjectIds: ["be-p06-triagem-com-claude"],
  },
  {
    id: "be-fase-8",
    order: 8,
    code: "FASE 8",
    title: "IA em produção com Java",
    short: "IA em produção",
    description:
      "Busca vetorial com pgvector, RAG, agentes e MCP, avaliação, segurança, custo e modelos de ML servidos na JVM.",
    outcomes: [
      "Você constrói um RAG que cita a fonte e admite quando não sabe.",
      "Você mede a qualidade da resposta com um conjunto de avaliação próprio.",
      "Você limita o que um agente pode fazer e registra cada ação.",
      "Você controla custo e latência por funcionalidade.",
    ],
    milestoneProjectIds: ["be-p06-triagem-com-claude", "be-p07-rag-sobre-documentos"],
  },
  {
    id: "be-fase-9",
    order: 9,
    code: "FASE 9",
    title: "Carreira e conquista da vaga",
    short: "Carreira",
    description:
      "Portfólio, inglês e comunicação, entrevistas técnicas e o que muda de júnior a sênior.",
    outcomes: [
      "Você tem repositórios que alguém sobe com um comando.",
      "Você resolve um exercício de código explicando o raciocínio em voz alta.",
      "Você conta uma decisão técnica difícil com contexto, opções e resultado.",
    ],
    milestoneProjectIds: ["be-p08-plataforma-completa"],
  },
];
