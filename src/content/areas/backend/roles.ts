import type { Role } from "@/domain/content";

// Sem remuneração nem promessa: o que o cargo faz e como se preparar.
export const ROLES: Role[] = [
  {
    id: "be-estagio-back-end",
    name: "Estágio em Back-end",
    tag: "Java / Git / SQL",
    description:
      "Aprende dentro de um time: corrige defeitos pequenos, escreve testes, ajusta endpoints existentes e participa de revisões de código. Espera-se base de lógica, orientação a objetos, SQL simples e Git, além de curiosidade e capacidade de dizer onde travou.",
    coreTopicIds: [
      "be-logica-e-pensamento-computacional",
      "be-git-e-fluxo-de-trabalho",
      "be-redes-e-http",
      "be-java-sintaxe-e-tipos",
      "be-orientacao-a-objetos",
      "be-colecoes-e-generics",
      "be-sql-e-modelagem",
    ],
    portfolioProjectIds: ["be-p01-cli-de-financas", "be-p02-api-de-biblioteca"],
    entryTips: [
      "Tenha um projeto pequeno que funciona, com testes e README, em vez de cinco cursos copiados.",
      "Treine explicar o próprio código em voz alta, inclusive o que você faria diferente.",
      "Na entrevista, descreva o que tentou antes de pedir ajuda: isso mostra como você vai trabalhar no dia a dia.",
    ],
  },
  {
    id: "be-dev-java-junior",
    name: "Dev Java Júnior",
    tag: "Spring / PostgreSQL",
    description:
      "Implementa funcionalidades completas em serviços Spring Boot: endpoint, regra, persistência, migração e testes, com revisão de alguém mais experiente. Também investiga erros em log e mantém código que não escreveu.",
    coreTopicIds: [
      "be-java-moderno",
      "be-testes-unitarios",
      "be-jpa-e-hibernate",
      "be-spring-core-e-boot",
      "be-apis-rest-com-spring",
      "be-spring-data",
      "be-validacao-erros-e-openapi",
      "be-docker-para-java",
    ],
    portfolioProjectIds: ["be-p02-api-de-biblioteca", "be-p03-autenticacao-e-permissoes"],
    entryTips: [
      "Saiba explicar injeção de dependências, `@Transactional`, N+1 e a diferença entre 401 e 403 usando o seu próprio projeto.",
      "Mostre um teste de integração com banco real: ele prova mais que uma lista de anotações conhecidas.",
      "Pratique ler código alheio: escolha um projeto aberto pequeno e corrija ou documente algo.",
    ],
  },
  {
    id: "be-dev-java-pleno",
    name: "Dev Back-end Java Pleno",
    tag: "Eventos / Resiliência",
    description:
      "Conduz funcionalidades de ponta a ponta com autonomia: desenha o contrato, avalia impacto em dados e em outros serviços, trata falhas e concorrência, acompanha em produção e revisa o trabalho dos colegas.",
    coreTopicIds: [
      "be-concorrencia-e-virtual-threads",
      "be-postgresql-na-pratica",
      "be-spring-security-oauth2-e-jwt",
      "be-testes-de-integracao",
      "be-arquitetura-hexagonal-e-ddd",
      "be-mensageria-kafka-e-rabbitmq",
      "be-consistencia-sagas-e-outbox",
      "be-observabilidade",
    ],
    portfolioProjectIds: [
      "be-p03-autenticacao-e-permissoes",
      "be-p04-pedidos-com-kafka",
      "be-p05-entrega-continua-observavel",
    ],
    entryTips: [
      "Leve duas histórias de problema real ou provocado por você: sintoma, investigação, causa, correção e como evitou que voltasse.",
      "Explique uma decisão citando a alternativa descartada e o preço da escolhida.",
      "Tenha números medidos, como latência antes e depois, e saiba dizer como mediu.",
    ],
  },
  {
    id: "be-dev-back-end-com-ia",
    name: "Dev Back-end com IA",
    tag: "LLM / RAG / MCP",
    description:
      "Leva modelos de linguagem para dentro de sistemas Java: integra APIs como a do Claude, constrói busca com fonte, expõe ferramentas para agentes e cuida de avaliação, segurança, latência e custo. É um cargo de engenharia de software antes de ser de IA.",
    coreTopicIds: [
      "be-fundamentos-de-llms",
      "be-api-do-claude-em-java",
      "be-saidas-estruturadas-e-tools",
      "be-spring-ai-e-langchain4j",
      "be-rag-com-java",
      "be-agentes-e-mcp-em-java",
      "be-avaliacao-e-observabilidade-de-ia",
      "be-seguranca-e-custos-de-ia",
    ],
    portfolioProjectIds: [
      "be-p06-triagem-com-claude",
      "be-p07-rag-sobre-documentos",
      "be-p08-plataforma-completa",
    ],
    entryTips: [
      "Mostre o conjunto de avaliação e a comparação entre versões: demonstração bonita sem medição convence pouco.",
      "Saiba dizer quando não usar um modelo de linguagem e qual solução simples resolveria.",
      "Explique o que acontece quando o modelo erra, demora ou recebe uma instrução maliciosa dentro de um documento.",
    ],
  },
  {
    id: "be-engenharia-de-plataforma",
    name: "Engenharia de Plataforma / DevOps",
    tag: "CI/CD / Kubernetes",
    description:
      "Constrói o caminho que leva código à produção: pipelines, imagens, ambientes, observabilidade e ferramentas internas que os times usam sozinhos. Quem vem do back-end traz a vantagem de entender o que a aplicação precisa para rodar bem.",
    coreTopicIds: [
      "be-terminal-e-linux",
      "be-docker-para-java",
      "be-ci-cd",
      "be-observabilidade",
      "be-cloud-para-back-end",
      "be-kubernetes-essencial",
      "be-seguranca-de-aplicacoes",
    ],
    portfolioProjectIds: ["be-p05-entrega-continua-observavel", "be-p08-plataforma-completa"],
    entryTips: [
      "Documente uma volta de versão ensaiada, com tempo de detecção e de recuperação.",
      "Tenha infraestrutura e painéis como código no repositório, não capturas de tela.",
      "Saiba investigar um contêiner que reinicia sem parar: log, limite de memória, verificação de saúde e configuração.",
    ],
  },
  {
    id: "be-engenharia-de-dados-java",
    name: "Back-end com foco em Dados",
    tag: "SQL / Kafka",
    description:
      "Cuida de serviços em que volume e correção dos dados são o centro: integrações, processamento de eventos, cargas em lote, consultas pesadas e modelos que atendem relatório e operação ao mesmo tempo.",
    coreTopicIds: [
      "be-sql-e-modelagem",
      "be-postgresql-na-pratica",
      "be-jdbc-e-pool-de-conexoes",
      "be-migracoes-de-banco",
      "be-nosql-e-cache-com-redis",
      "be-mensageria-kafka-e-rabbitmq",
      "be-performance-e-testes-de-carga",
    ],
    portfolioProjectIds: ["be-p02-api-de-biblioteca", "be-p04-pedidos-com-kafka"],
    entryTips: [
      "Mostre um plano de execução antes e depois, com volume realista e explicação do ganho.",
      "Pratique funções de janela e conciliação de totais: são o dia a dia desse trabalho.",
      "Tenha um caso de reprocessamento seguro, em que rodar duas vezes não duplica nada.",
    ],
  },
  {
    id: "be-dev-java-senior",
    name: "Engenharia de Software Sênior (Back-end)",
    tag: "Arquitetura / Liderança técnica",
    description:
      "Responde por decisões que afetam vários times: limites entre sistemas, evolução sem parada, riscos, custo de manter e padrão técnico. Parte grande do trabalho é escrever, alinhar, revisar e desenvolver outras pessoas, sem se afastar do código.",
    coreTopicIds: [
      "be-system-design",
      "be-microsservicos-e-resiliencia",
      "be-consistencia-sagas-e-outbox",
      "be-jvm-memoria-e-gc",
      "be-performance-e-testes-de-carga",
      "be-seguranca-de-aplicacoes",
      "be-carreira-de-junior-a-senior",
    ],
    portfolioProjectIds: ["be-p04-pedidos-com-kafka", "be-p08-plataforma-completa"],
    entryTips: [
      "Esse nível se comprova com decisões vividas: registre contexto, opções, resultado e o que você faria diferente.",
      "Treine desenho de sistemas partindo de requisitos e números, não de uma lista de tecnologias.",
      "Mostre impacto por meio de outras pessoas: um padrão adotado, alguém que cresceu com a sua revisão, um incidente que deixou de acontecer.",
    ],
  },
];
