import type { GlossaryTerm } from "@/domain/content";

export const GLOSSARY: GlossaryTerm[] = [
  {
    id: "be-acid",
    term: "ACID",
    expansion: "Atomicity, Consistency, Isolation, Durability",
    definition:
      "Garantias de uma transação de banco: tudo ou nada, regras do schema respeitadas, transações simultâneas isoladas conforme o nível escolhido e dado confirmado que sobrevive a queda.",
    topicIds: ["be-sql-e-modelagem", "be-postgresql-na-pratica"],
    seeAlso: ["be-nivel-de-isolamento", "be-mvcc"],
  },
  {
    id: "be-actuator",
    term: "Actuator",
    definition:
      "Módulo do Spring Boot que expõe saúde, métricas e informações da aplicação por endpoints. Alguns revelam detalhes internos, por isso ficam restritos à rede de operação.",
    topicIds: ["be-observabilidade", "be-seguranca-de-aplicacoes"],
    seeAlso: ["be-micrometer", "be-sonda-de-saude"],
  },
  {
    id: "be-adr",
    term: "ADR",
    expansion: "Architecture Decision Record",
    definition:
      "Registro curto de uma decisão de arquitetura: contexto, opções, escolha e consequências. Não se apaga; quando a decisão muda, um novo registro substitui o anterior.",
    topicIds: ["be-portfolio-e-documentacao"],
    seeAlso: [],
  },
  {
    id: "be-advisor",
    term: "Advisor",
    definition:
      "Interceptador do Spring AI que atua antes e depois da chamada ao modelo, por exemplo para acrescentar trechos de busca, memória ou registro. A ordem entre eles muda o resultado.",
    topicIds: ["be-spring-ai-e-langchain4j"],
    seeAlso: ["be-rag", "be-tool-use"],
  },
  {
    id: "be-agente-de-ia",
    term: "Agente de IA",
    definition:
      "Sistema em que o modelo escolhe os próprios passos, chamando ferramentas em laço até concluir ou atingir um limite. Difere do fluxo, em que a sequência é definida pelo código.",
    topicIds: ["be-agentes-e-mcp-em-java"],
    seeAlso: ["be-tool-use", "be-mcp", "be-injecao-de-prompt"],
  },
  {
    id: "be-agregado",
    term: "Agregado",
    definition:
      "No DDD, grupo de objetos alterado como unidade por meio de uma raiz, que protege as regras. Uma transação costuma mudar um agregado por vez; os demais acompanham por eventos.",
    topicIds: ["be-arquitetura-hexagonal-e-ddd"],
    seeAlso: ["be-ddd", "be-contexto-delimitado"],
  },
  {
    id: "be-alucinacao",
    term: "Alucinação",
    definition:
      "Resposta fluente e falsa de um modelo de linguagem, como uma citação que não existe. Diminui com fonte no contexto e permissão para dizer que não sabe, e exige verificação fora do modelo.",
    topicIds: ["be-fundamentos-de-llms"],
    seeAlso: ["be-llm", "be-rag"],
  },
  {
    id: "be-arquitetura-hexagonal",
    term: "Arquitetura hexagonal",
    definition:
      "Organização em que a regra de negócio define portas (interfaces) e o mundo externo, como web, banco e fila, se conecta por adaptadores. Permite testar a regra sem infraestrutura.",
    topicIds: ["be-arquitetura-hexagonal-e-ddd"],
    seeAlso: ["be-ddd", "be-injecao-de-dependencia"],
  },
  {
    id: "be-autenticacao",
    term: "Autenticação",
    definition:
      "Confirmar quem está fazendo a requisição, por senha, passkey ou token. Vem antes da autorização e não a substitui.",
    topicIds: ["be-spring-security-oauth2-e-jwt"],
    seeAlso: ["be-autorizacao", "be-oauth2"],
  },
  {
    id: "be-autorizacao",
    term: "Autorização",
    definition:
      "Decidir se quem já foi identificado pode fazer aquilo com aquele recurso. A verificação por papel não basta: é preciso conferir também o dono do objeto.",
    topicIds: ["be-spring-security-oauth2-e-jwt", "be-seguranca-de-aplicacoes"],
    seeAlso: ["be-autenticacao", "be-idor"],
  },
  {
    id: "be-b-tree",
    term: "B-tree",
    definition:
      "Índice padrão do PostgreSQL, em árvore equilibrada e ordenada. Atende igualdade, faixa e ordenação; em índice composto, a ordem das colunas define quais filtros ele ajuda.",
    topicIds: ["be-postgresql-na-pratica"],
    seeAlso: ["be-indice", "be-plano-de-execucao"],
  },
  {
    id: "be-backpressure",
    term: "Backpressure",
    definition:
      "Mecanismo pelo qual quem consome informa quanto consegue receber, para que quem produz não o afogue. É a ideia central dos fluxos reativos e também aparece em filas com limite.",
    topicIds: ["be-programacao-reativa", "be-mensageria-kafka-e-rabbitmq"],
    seeAlso: ["be-virtual-thread"],
  },
  {
    id: "be-bean",
    term: "Bean",
    definition:
      "Objeto criado e gerenciado pelo contêiner do Spring. Por padrão há uma única instância por contexto, então não pode guardar dado de uma requisição.",
    topicIds: ["be-spring-core-e-boot"],
    seeAlso: ["be-injecao-de-dependencia"],
  },
  {
    id: "be-bean-validation",
    term: "Bean Validation",
    expansion: "Jakarta Validation",
    definition:
      "Especificação de validação por anotações, como `@NotNull` e `@Size`. No Spring, `@Valid` a aciona na entrada; regra que depende de banco ou de vários objetos fica no serviço.",
    topicIds: ["be-validacao-erros-e-openapi"],
    seeAlso: ["be-dto", "be-problem-details"],
  },
  {
    id: "be-cache-de-prompt",
    term: "Cache de prompt",
    definition:
      "Reaproveitamento do processamento de um prefixo idêntico entre chamadas a um modelo, o que reduz custo e espera. Qualquer mudança no começo do prompt invalida o que vem depois.",
    topicIds: ["be-api-do-claude-em-java", "be-seguranca-e-custos-de-ia"],
    seeAlso: ["be-token-de-llm", "be-janela-de-contexto"],
  },
  {
    id: "be-cache-aside",
    term: "Cache-aside",
    definition:
      "Estratégia em que a aplicação procura no cache, busca no banco se não achar e grava o resultado com validade. O ponto delicado é invalidar quando o dado muda.",
    topicIds: ["be-nosql-e-cache-com-redis"],
    seeAlso: ["be-redis"],
  },
  {
    id: "be-canario",
    term: "Canário",
    expansion: "Canary release",
    definition:
      "Implantação em que a versão nova recebe primeiro uma pequena parte do tráfego, comparada por métricas com a atual antes de avançar ou voltar.",
    topicIds: ["be-ci-cd"],
    seeAlso: ["be-feature-flag"],
  },
  {
    id: "be-cap",
    term: "CAP",
    expansion: "Consistency, Availability, Partition tolerance",
    definition:
      "Teorema segundo o qual, durante uma partição de rede, um sistema distribuído precisa abrir mão de consistência ou de disponibilidade. Não descreve o comportamento sem falha de rede.",
    topicIds: ["be-consistencia-sagas-e-outbox", "be-system-design"],
    seeAlso: ["be-consistencia-eventual"],
  },
  {
    id: "be-chunking",
    term: "Chunking",
    definition:
      "Divisão de documentos em trechos antes de indexar para busca. Trecho pequeno é mais preciso na busca, porém carrega menos contexto; cortar por título e parágrafo costuma superar o corte cego por tamanho.",
    topicIds: ["be-rag-com-java"],
    seeAlso: ["be-rag", "be-embedding"],
  },
  {
    id: "be-ci-cd",
    term: "CI/CD",
    expansion: "Continuous Integration e Continuous Delivery",
    definition:
      "Integração contínua compila e testa cada mudança; entrega contínua mantém o software sempre pronto para publicar, com processo automatizado e repetível.",
    topicIds: ["be-ci-cd"],
    seeAlso: ["be-canario"],
  },
  {
    id: "be-circuit-breaker",
    term: "Circuit breaker",
    definition:
      "Proteção que para de chamar uma dependência depois de muitas falhas, responde na hora por um período e libera chamadas de teste antes de voltar ao normal.",
    topicIds: ["be-microsservicos-e-resiliencia"],
    seeAlso: ["be-jitter"],
  },
  {
    id: "be-coletor-de-lixo",
    term: "Coletor de lixo",
    expansion: "Garbage collector",
    definition:
      "Parte da JVM que libera objetos inalcançáveis. Os coletores trocam pausa, vazão e memória de formas diferentes; nenhum impede vazamento de objeto que continua referenciado.",
    topicIds: ["be-jvm-memoria-e-gc"],
    seeAlso: ["be-heap", "be-jvm"],
  },
  {
    id: "be-condicao-de-corrida",
    term: "Condição de corrida",
    expansion: "Race condition",
    definition:
      "Defeito em que o resultado depende da ordem de execução de threads ou processos, como verificar o estoque e baixar em passos separados.",
    topicIds: ["be-concorrencia-e-virtual-threads"],
    seeAlso: ["be-deadlock", "be-trava-otimista"],
  },
  {
    id: "be-connection-pool",
    term: "Connection pool",
    expansion: "Pool de conexões",
    definition:
      "Conjunto de conexões reaproveitadas com o banco, já que abrir uma nova é caro. Pool grande demais pode reduzir a vazão, porque as consultas passam a disputar o banco.",
    topicIds: ["be-jdbc-e-pool-de-conexoes"],
    seeAlso: ["be-jdbc"],
  },
  {
    id: "be-consistencia-eventual",
    term: "Consistência eventual",
    definition:
      "Modelo em que as cópias de um dado podem divergir por um tempo e convergem se não houver novas escritas. A interface e as regras precisam prever esse intervalo.",
    topicIds: ["be-consistencia-sagas-e-outbox"],
    seeAlso: ["be-cap", "be-saga"],
  },
  {
    id: "be-consumer-group",
    term: "Consumer group",
    definition:
      "No Kafka, grupo de consumidores que divide as partições de um tópico: cada partição é lida por um único membro do grupo. Por isso o número de partições limita o paralelismo.",
    topicIds: ["be-mensageria-kafka-e-rabbitmq"],
    seeAlso: ["be-particao", "be-offset"],
  },
  {
    id: "be-conteiner",
    term: "Contêiner",
    definition:
      "Processo isolado que roda a partir de uma imagem com tudo de que precisa, compartilhando o kernel da máquina. Não é uma máquina virtual, e o que ele grava fora de volume some quando é removido.",
    topicIds: ["be-docker-para-java"],
    seeAlso: ["be-kubernetes"],
  },
  {
    id: "be-contexto-delimitado",
    term: "Contexto delimitado",
    expansion: "Bounded context",
    definition:
      "No DDD, fronteira dentro da qual um termo tem um único significado. 'Cliente' em vendas e em cobrança podem ser modelos diferentes, com tradução entre eles.",
    topicIds: ["be-arquitetura-hexagonal-e-ddd", "be-microsservicos-e-resiliencia"],
    seeAlso: ["be-ddd", "be-agregado"],
  },
  {
    id: "be-cors",
    term: "CORS",
    expansion: "Cross-Origin Resource Sharing",
    definition:
      "Cabeçalhos com que o servidor autoriza páginas de outra origem a ler suas respostas no navegador. Não protege a API de chamadas feitas fora dele.",
    topicIds: ["be-redes-e-http", "be-spring-security-oauth2-e-jwt"],
    seeAlso: ["be-csrf"],
  },
  {
    id: "be-csrf",
    term: "CSRF",
    expansion: "Cross-Site Request Forgery",
    definition:
      "Ataque em que outro site faz o navegador enviar uma requisição com o cookie da vítima. Defende-se com token próprio e cookie `SameSite` quando a sessão usa cookie.",
    topicIds: ["be-spring-security-oauth2-e-jwt", "be-seguranca-de-aplicacoes"],
    seeAlso: ["be-cors"],
  },
  {
    id: "be-ddd",
    term: "DDD",
    expansion: "Domain-Driven Design",
    definition:
      "Forma de projetar software a partir da linguagem e das regras do negócio, com fronteiras explícitas entre modelos. Compensa em domínio complexo; num cadastro simples, pesa mais do que ajuda.",
    topicIds: ["be-arquitetura-hexagonal-e-ddd"],
    seeAlso: ["be-agregado", "be-contexto-delimitado"],
  },
  {
    id: "be-dead-letter-queue",
    term: "Dead letter queue",
    definition:
      "Fila separada para mensagens que falharam repetidas vezes, para não travar as demais. Só serve se alguém a acompanha e existe um jeito de reprocessar.",
    topicIds: ["be-mensageria-kafka-e-rabbitmq"],
    seeAlso: ["be-idempotencia"],
  },
  {
    id: "be-deadlock",
    term: "Deadlock",
    definition:
      "Espera circular em que cada lado segura a trava de que o outro precisa. Evita-se adquirindo travas sempre na mesma ordem; o banco costuma detectar e cancelar uma das transações.",
    topicIds: ["be-concorrencia-e-virtual-threads", "be-postgresql-na-pratica"],
    seeAlso: ["be-condicao-de-corrida"],
  },
  {
    id: "be-dto",
    term: "DTO",
    expansion: "Data Transfer Object",
    definition:
      "Objeto que define exatamente o que entra ou sai da API. Separado da entidade, evita expor coluna interna e aceitar campo que o usuário não deveria enviar.",
    topicIds: ["be-apis-rest-com-spring", "be-seguranca-de-aplicacoes"],
    seeAlso: ["be-bean-validation"],
  },
  {
    id: "be-embedding",
    term: "Embedding",
    definition:
      "Vetor numérico que representa o sentido de um texto ou imagem, de modo que conteúdos parecidos fiquem próximos. Só se comparam vetores produzidos pelo mesmo modelo.",
    topicIds: ["be-embeddings-e-pgvector"],
    seeAlso: ["be-pgvector", "be-hnsw", "be-rag"],
  },
  {
    id: "be-feature-flag",
    term: "Feature flag",
    definition:
      "Chave que liga ou desliga uma função em produção sem novo deploy, separando publicar o código de liberar o recurso. Precisa de prazo para ser removida.",
    topicIds: ["be-ci-cd"],
    seeAlso: ["be-canario"],
  },
  {
    id: "be-graphql",
    term: "GraphQL",
    definition:
      "Linguagem de consulta para APIs em que o cliente escolhe os campos. Reduz idas e voltas, mas exige limite de profundidade e carregamento em lote para não gerar N+1.",
    topicIds: ["be-graphql-grpc-e-websockets"],
    seeAlso: ["be-n-mais-um"],
  },
  {
    id: "be-heap",
    term: "Heap",
    definition:
      "Área da JVM em que vivem os objetos, administrada pelo coletor de lixo. Não é toda a memória do processo: pilhas, metaspace e buffers diretos ficam fora dela.",
    topicIds: ["be-jvm-memoria-e-gc", "be-docker-para-java"],
    seeAlso: ["be-coletor-de-lixo"],
  },
  {
    id: "be-hibernate",
    term: "Hibernate",
    definition:
      "Implementação de JPA mais usada, padrão no Spring Data JPA. Traduz objetos em SQL e detecta mudanças sozinha; ler o SQL gerado continua sendo tarefa sua.",
    topicIds: ["be-jpa-e-hibernate"],
    seeAlso: ["be-jpa", "be-n-mais-um"],
  },
  {
    id: "be-hnsw",
    term: "HNSW",
    expansion: "Hierarchical Navigable Small World",
    definition:
      "Índice de busca aproximada em forma de grafo de vizinhos em camadas. Oferece boa relação entre velocidade e recall, com construção mais lenta e mais memória que o IVFFlat.",
    topicIds: ["be-embeddings-e-pgvector"],
    seeAlso: ["be-ivfflat", "be-pgvector", "be-recall-na-busca"],
  },
  {
    id: "be-idempotencia",
    term: "Idempotência",
    definition:
      "Propriedade de uma operação que pode ser repetida com o mesmo efeito de uma única execução. Em pagamentos e consumidores, costuma ser obtida com uma chave única gravada junto com o efeito.",
    topicIds: [
      "be-apis-rest-com-spring",
      "be-mensageria-kafka-e-rabbitmq",
      "be-consistencia-sagas-e-outbox",
    ],
    seeAlso: ["be-outbox", "be-dead-letter-queue"],
  },
  {
    id: "be-idor",
    term: "IDOR",
    expansion: "Insecure Direct Object Reference",
    definition:
      "Falha em que trocar o identificador na requisição dá acesso ao recurso de outra pessoa, por falta de autorização por objeto. Em APIs também é chamada de BOLA.",
    topicIds: ["be-seguranca-de-aplicacoes"],
    seeAlso: ["be-autorizacao", "be-owasp"],
  },
  {
    id: "be-indice",
    term: "Índice",
    definition:
      "Estrutura extra que acelera a busca em troca de espaço e escrita mais lenta. O banco decide usá-lo pelo custo estimado, então criar um não garante o uso.",
    topicIds: ["be-sql-e-modelagem", "be-postgresql-na-pratica"],
    seeAlso: ["be-b-tree", "be-plano-de-execucao"],
  },
  {
    id: "be-injecao-de-dependencia",
    term: "Injeção de dependência",
    definition:
      "Técnica em que o objeto recebe pronto aquilo de que precisa, de preferência pelo construtor. Facilita trocar implementações e testar sem o framework.",
    topicIds: ["be-spring-core-e-boot", "be-codigo-limpo-solid-e-padroes"],
    seeAlso: ["be-bean", "be-arquitetura-hexagonal"],
  },
  {
    id: "be-injecao-de-prompt",
    term: "Injeção de prompt",
    expansion: "Prompt injection",
    definition:
      "Ataque em que um texto tratado como dado passa a comandar o modelo, muitas vezes escondido em documento ou página. Não tem correção definitiva: limita-se o que o modelo consegue causar.",
    topicIds: ["be-seguranca-e-custos-de-ia"],
    seeAlso: ["be-agente-de-ia", "be-owasp"],
  },
  {
    id: "be-injecao-de-sql",
    term: "Injeção de SQL",
    expansion: "SQL injection",
    definition:
      "Falha em que a entrada do usuário altera a consulta porque foi concatenada ao texto. Corrige-se com parâmetro ligado; nome de coluna vem de lista permitida.",
    topicIds: ["be-seguranca-de-aplicacoes", "be-jdbc-e-pool-de-conexoes"],
    seeAlso: ["be-owasp", "be-jdbc"],
  },
  {
    id: "be-ivfflat",
    term: "IVFFlat",
    expansion: "Inverted File Flat",
    definition:
      "Índice do pgvector que agrupa vetores em listas e consulta só as mais próximas. Constrói mais rápido que o HNSW, mas deve ser criado depois de haver dados na tabela.",
    topicIds: ["be-embeddings-e-pgvector"],
    seeAlso: ["be-hnsw", "be-pgvector"],
  },
  {
    id: "be-janela-de-contexto",
    term: "Janela de contexto",
    definition:
      "Quantidade máxima de tokens que o modelo considera numa chamada, somando instruções, histórico, documentos e resposta. Encher a janela aumenta custo e nem sempre melhora o resultado.",
    topicIds: ["be-fundamentos-de-llms"],
    seeAlso: ["be-token-de-llm", "be-llm"],
  },
  {
    id: "be-jdbc",
    term: "JDBC",
    expansion: "Java Database Connectivity",
    definition:
      "API padrão do Java para acessar bancos relacionais, base do JPA e do `JdbcClient`. `PreparedStatement` separa a consulta dos valores.",
    topicIds: ["be-jdbc-e-pool-de-conexoes"],
    seeAlso: ["be-connection-pool", "be-jpa"],
  },
  {
    id: "be-jit",
    term: "JIT",
    expansion: "Just-In-Time compiler",
    definition:
      "Compilador da JVM que transforma em código nativo os métodos mais executados. Explica por que a aplicação fica mais rápida depois de aquecer e por que medir sem aquecimento engana.",
    topicIds: ["be-jvm-memoria-e-gc", "be-performance-e-testes-de-carga"],
    seeAlso: ["be-jvm"],
  },
  {
    id: "be-jitter",
    term: "Jitter",
    definition:
      "Variação aleatória no intervalo entre novas tentativas. Evita que muitos clientes, derrubados ao mesmo tempo, voltem todos no mesmo instante.",
    topicIds: ["be-microsservicos-e-resiliencia"],
    seeAlso: ["be-circuit-breaker"],
  },
  {
    id: "be-jpa",
    term: "JPA",
    expansion: "Jakarta Persistence, antes Java Persistence API",
    definition:
      "Especificação que mapeia objetos Java para tabelas e define o contexto de persistência. É o contrato; o Hibernate é uma das implementações.",
    topicIds: ["be-jpa-e-hibernate"],
    seeAlso: ["be-hibernate"],
  },
  {
    id: "be-jvm",
    term: "JVM",
    expansion: "Java Virtual Machine",
    definition:
      "Programa que executa bytecode, administra memória e threads e otimiza o código em execução. O mesmo arquivo `.jar` roda em qualquer sistema com uma JVM compatível.",
    topicIds: ["be-ambiente-java-e-jvm", "be-jvm-memoria-e-gc"],
    seeAlso: ["be-jit"],
  },
  {
    id: "be-jwt",
    term: "JWT",
    expansion: "JSON Web Token",
    definition:
      "Token assinado com informações sobre o usuário, verificável sem consultar o emissor. O conteúdo é legível por qualquer um, e revogá-lo antes de expirar exige mecanismo extra.",
    topicIds: ["be-spring-security-oauth2-e-jwt"],
    seeAlso: ["be-oauth2", "be-autenticacao"],
  },
  {
    id: "be-kafka",
    term: "Kafka",
    definition:
      "Plataforma de eventos baseada em registro ordenado e durável, dividido em partições. Ler não apaga a mensagem: cada grupo guarda a própria posição e pode reprocessar.",
    topicIds: ["be-mensageria-kafka-e-rabbitmq"],
    seeAlso: ["be-particao", "be-consumer-group", "be-rabbitmq"],
  },
  {
    id: "be-kubernetes",
    term: "Kubernetes",
    definition:
      "Orquestrador de contêineres que mantém o estado declarado: quantas réplicas, com que recursos, atrás de qual serviço. Traz custo de operação que projetos pequenos podem dispensar.",
    topicIds: ["be-kubernetes-essencial"],
    seeAlso: ["be-pod", "be-sonda-de-saude"],
  },
  {
    id: "be-llm",
    term: "LLM",
    expansion: "Large Language Model",
    definition:
      "Modelo treinado com grande volume de texto para prever o próximo token. Gera texto plausível, não consulta fatos, e não guarda memória entre chamadas de API.",
    topicIds: ["be-fundamentos-de-llms"],
    seeAlso: ["be-token-de-llm", "be-alucinacao", "be-janela-de-contexto"],
  },
  {
    id: "be-mcp",
    term: "MCP",
    expansion: "Model Context Protocol",
    definition:
      "Protocolo aberto que padroniza como aplicações com IA acessam ferramentas e dados externos. O servidor MCP continua responsável por autenticar e limitar cada operação.",
    topicIds: ["be-agentes-e-mcp-em-java"],
    seeAlso: ["be-tool-use", "be-agente-de-ia"],
  },
  {
    id: "be-micrometer",
    term: "Micrometer",
    definition:
      "Biblioteca de métricas do ecossistema Spring que serve de fachada para sistemas como o Prometheus. Mede com contadores, medidores e temporizadores.",
    topicIds: ["be-observabilidade"],
    seeAlso: ["be-actuator", "be-prometheus"],
  },
  {
    id: "be-migracao",
    term: "Migração de banco",
    definition:
      "Mudança de schema versionada e aplicada por ferramenta, junto com o código. Para não parar o sistema, divide-se em expandir, migrar os dados e contrair.",
    topicIds: ["be-migracoes-de-banco", "be-ci-cd"],
    seeAlso: [],
  },
  {
    id: "be-mock",
    term: "Mock",
    definition:
      "Objeto de teste programado para responder e registrar chamadas, no lugar de uma dependência. Em excesso, amarra o teste à implementação e deixa de achar defeito.",
    topicIds: ["be-testes-unitarios"],
    seeAlso: ["be-testcontainers"],
  },
  {
    id: "be-mvcc",
    term: "MVCC",
    expansion: "Multiversion Concurrency Control",
    definition:
      "Técnica do PostgreSQL que mantém versões das linhas para que leitura e escrita não se bloqueiem. As versões mortas são limpas pelo `VACUUM`, que transações longas atrasam.",
    topicIds: ["be-postgresql-na-pratica"],
    seeAlso: ["be-nivel-de-isolamento", "be-acid"],
  },
  {
    id: "be-n-mais-um",
    term: "N+1",
    definition:
      "Problema em que uma consulta traz a lista e outra é disparada para cada item. Invisível com poucos dados, domina o tempo em produção; resolve-se buscando tudo de forma planejada.",
    topicIds: ["be-jpa-e-hibernate", "be-spring-data"],
    seeAlso: ["be-hibernate"],
  },
  {
    id: "be-nivel-de-isolamento",
    term: "Nível de isolamento",
    definition:
      "Define quais efeitos de transações simultâneas uma transação pode enxergar. Níveis mais altos evitam mais anomalias, e a aplicação precisa saber refazer a transação cancelada.",
    topicIds: ["be-postgresql-na-pratica", "be-sql-e-modelagem"],
    seeAlso: ["be-acid", "be-mvcc"],
  },
  {
    id: "be-oauth2",
    term: "OAuth 2.0",
    definition:
      "Padrão de autorização em que um aplicativo recebe acesso limitado sem conhecer a senha do usuário. O login, com a identidade, vem do OpenID Connect, construído sobre ele.",
    topicIds: ["be-spring-security-oauth2-e-jwt"],
    seeAlso: ["be-jwt", "be-autorizacao"],
  },
  {
    id: "be-offset",
    term: "Offset",
    definition:
      "Posição de uma mensagem dentro de uma partição do Kafka. O grupo grava até onde processou; gravar antes de processar pode perder, gravar depois pode repetir.",
    topicIds: ["be-mensageria-kafka-e-rabbitmq"],
    seeAlso: ["be-consumer-group", "be-idempotencia"],
  },
  {
    id: "be-onnx",
    term: "ONNX",
    expansion: "Open Neural Network Exchange",
    definition:
      "Formato aberto para representar modelos de machine learning, que permite treinar em Python e executar em Java. O pré-processamento que ficar de fora do arquivo precisa ser reproduzido igual.",
    topicIds: ["be-ml-em-producao-com-java"],
    seeAlso: [],
  },
  {
    id: "be-opentelemetry",
    term: "OpenTelemetry",
    definition:
      "Conjunto aberto de APIs, bibliotecas e protocolo para coletar traces, métricas e logs, sem prender o código a um fornecedor de observabilidade.",
    topicIds: ["be-observabilidade"],
    seeAlso: ["be-trace-distribuido", "be-micrometer"],
  },
  {
    id: "be-outbox",
    term: "Outbox",
    expansion: "Transactional outbox",
    definition:
      "Padrão que grava o evento numa tabela na mesma transação do dado e o publica depois. Elimina a perda entre banco e fila, com possível repetição que o consumidor precisa tratar.",
    topicIds: ["be-consistencia-sagas-e-outbox"],
    seeAlso: ["be-idempotencia", "be-saga"],
  },
  {
    id: "be-owasp",
    term: "OWASP",
    expansion: "Open Worldwide Application Security Project",
    definition:
      "Fundação que publica guias abertos de segurança, como o Top 10 de aplicações web, o ASVS e o Top 10 para aplicações com LLM.",
    topicIds: ["be-seguranca-de-aplicacoes", "be-seguranca-e-custos-de-ia"],
    seeAlso: ["be-idor", "be-injecao-de-sql", "be-injecao-de-prompt"],
  },
  {
    id: "be-particao",
    term: "Partição",
    definition:
      "No Kafka, subdivisão de um tópico em que a ordem é garantida. A chave da mensagem define a partição, então eventos do mesmo pedido devem usar a mesma chave.",
    topicIds: ["be-mensageria-kafka-e-rabbitmq"],
    seeAlso: ["be-kafka", "be-consumer-group"],
  },
  {
    id: "be-percentil",
    term: "Percentil",
    definition:
      "Valor abaixo do qual fica uma parte das medições: p99 de 2 segundos quer dizer que uma em cada cem requisições demora mais que isso. Não se tira média de percentis de instâncias diferentes.",
    topicIds: ["be-observabilidade", "be-performance-e-testes-de-carga"],
    seeAlso: ["be-slo"],
  },
  {
    id: "be-pgvector",
    term: "pgvector",
    definition:
      "Extensão do PostgreSQL com tipo de coluna, operadores de distância e índices para busca vetorial. Permite combinar similaridade com filtros, junções e transações.",
    topicIds: ["be-embeddings-e-pgvector"],
    seeAlso: ["be-hnsw", "be-ivfflat", "be-embedding"],
  },
  {
    id: "be-plano-de-execucao",
    term: "Plano de execução",
    definition:
      "Passos escolhidos pelo banco para responder a uma consulta, vistos com `EXPLAIN`. Comparar linhas estimadas e reais mostra quando as estatísticas estão enganando o planejador.",
    topicIds: ["be-postgresql-na-pratica", "be-performance-e-testes-de-carga"],
    seeAlso: ["be-indice", "be-b-tree"],
  },
  {
    id: "be-pod",
    term: "Pod",
    definition:
      "Menor unidade do Kubernetes: um ou mais contêineres que compartilham rede e ciclo de vida. É descartável; quem garante a quantidade é o Deployment.",
    topicIds: ["be-kubernetes-essencial"],
    seeAlso: ["be-kubernetes", "be-conteiner"],
  },
  {
    id: "be-problem-details",
    term: "Problem Details",
    expansion: "RFC 9457",
    definition:
      "Formato JSON padrão para erros de API, com tipo, título, status e detalhe. No Spring, a classe é `ProblemDetail`.",
    topicIds: ["be-validacao-erros-e-openapi"],
    seeAlso: ["be-rest", "be-bean-validation"],
  },
  {
    id: "be-prometheus",
    term: "Prometheus",
    definition:
      "Sistema de métricas que coleta séries temporais dos serviços em intervalos e as consulta com PromQL. Cada combinação de rótulos é uma série, por isso identificadores únicos não viram rótulo.",
    topicIds: ["be-observabilidade"],
    seeAlso: ["be-micrometer", "be-percentil"],
  },
  {
    id: "be-proxy-do-spring",
    term: "Proxy do Spring",
    definition:
      "Objeto que envolve um bean para acrescentar comportamento, como transação e segurança. Chamada interna à própria classe não passa por ele, e a anotação fica sem efeito.",
    topicIds: ["be-spring-core-e-boot", "be-spring-data"],
    seeAlso: ["be-bean"],
  },
  {
    id: "be-rabbitmq",
    term: "RabbitMQ",
    definition:
      "Broker de mensagens que distribui trabalho por filas e regras de roteamento, removendo a mensagem após a confirmação. Bom para tarefas; para reler histórico, o Kafka se ajusta melhor.",
    topicIds: ["be-mensageria-kafka-e-rabbitmq"],
    seeAlso: ["be-kafka", "be-dead-letter-queue"],
  },
  {
    id: "be-rag",
    term: "RAG",
    expansion: "Retrieval-Augmented Generation",
    definition:
      "Técnica que busca trechos relevantes numa base e os entrega ao modelo junto com a pergunta. Permite citar fonte e usar dado atual; a permissão é aplicada na busca, não no prompt.",
    topicIds: ["be-rag-com-java"],
    seeAlso: ["be-chunking", "be-embedding", "be-recall-na-busca"],
  },
  {
    id: "be-recall-na-busca",
    term: "Recall",
    definition:
      "Proporção dos itens relevantes que a busca conseguiu trazer. Em índice vetorial aproximado, compara-se com a busca exata para saber quanto se perde em troca de velocidade.",
    topicIds: ["be-avaliacao-e-observabilidade-de-ia", "be-embeddings-e-pgvector"],
    seeAlso: ["be-rag", "be-hnsw"],
  },
  {
    id: "be-record",
    term: "Record",
    definition:
      "Classe Java imutável e concisa, com construtor, acessores, `equals` e `hashCode` gerados. Boa para DTO e valor; não serve como entidade JPA.",
    topicIds: ["be-java-moderno"],
    seeAlso: ["be-dto"],
  },
  {
    id: "be-redis",
    term: "Redis",
    definition:
      "Armazenamento em memória com estruturas como texto, hash e conjunto ordenado, usado em cache, limites e sessões. A persistência é configurável e precisa ser decidida, não presumida.",
    topicIds: ["be-nosql-e-cache-com-redis"],
    seeAlso: ["be-cache-aside"],
  },
  {
    id: "be-rest",
    term: "REST",
    expansion: "Representational State Transfer",
    definition:
      "Estilo de API que trata recursos por endereços e usa os métodos e códigos do HTTP com o significado que eles têm. Devolver 200 com erro no corpo quebra esse contrato.",
    topicIds: ["be-apis-rest-com-spring", "be-redes-e-http"],
    seeAlso: ["be-problem-details"],
  },
  {
    id: "be-saga",
    term: "Saga",
    definition:
      "Sequência de transações locais em vários serviços, com ação de compensação para cada passo já feito quando um deles falha. Compensar é um novo ato de negócio, não um desfazer invisível.",
    topicIds: ["be-consistencia-sagas-e-outbox"],
    seeAlso: ["be-outbox", "be-consistencia-eventual"],
  },
  {
    id: "be-slo",
    term: "SLO",
    expansion: "Service Level Objective",
    definition:
      "Meta de qualidade medida do ponto de vista do usuário, como a parcela de requisições rápidas e corretas num período. O que sobra até a meta é o orçamento de erro.",
    topicIds: ["be-observabilidade"],
    seeAlso: ["be-percentil"],
  },
  {
    id: "be-sonda-de-saude",
    term: "Sonda de saúde",
    expansion: "Probe",
    definition:
      "Verificação periódica do Kubernetes: `startup` espera a partida, `readiness` libera o tráfego e `liveness` reinicia. Incluir o banco na liveness derruba todas as réplicas juntas.",
    topicIds: ["be-kubernetes-essencial"],
    seeAlso: ["be-kubernetes", "be-actuator"],
  },
  {
    id: "be-ssrf",
    term: "SSRF",
    expansion: "Server-Side Request Forgery",
    definition:
      "Falha em que o atacante faz o seu servidor acessar um endereço escolhido por ele, como um serviço interno. Defende-se com destinos permitidos e restrição de saída na rede.",
    topicIds: ["be-seguranca-de-aplicacoes"],
    seeAlso: ["be-owasp"],
  },
  {
    id: "be-testcontainers",
    term: "Testcontainers",
    definition:
      "Biblioteca que sobe serviços reais em contêineres durante o teste, como o mesmo PostgreSQL da produção, e os descarta no fim.",
    topicIds: ["be-testes-de-integracao"],
    seeAlso: ["be-mock", "be-conteiner"],
  },
  {
    id: "be-token-de-llm",
    term: "Token (LLM)",
    definition:
      "Unidade de texto que o modelo lê e gera, em geral um pedaço de palavra. É a base de cobrança, de limite e de velocidade; não confundir com token de acesso.",
    topicIds: ["be-fundamentos-de-llms", "be-seguranca-e-custos-de-ia"],
    seeAlso: ["be-janela-de-contexto", "be-llm"],
  },
  {
    id: "be-tool-use",
    term: "Tool use",
    expansion: "Uso de ferramentas",
    definition:
      "Recurso em que o modelo pede a execução de uma função descrita por você, com argumentos. Quem executa, autoriza e valida é sempre o seu código.",
    topicIds: ["be-saidas-estruturadas-e-tools"],
    seeAlso: ["be-mcp", "be-agente-de-ia"],
  },
  {
    id: "be-trace-distribuido",
    term: "Trace distribuído",
    definition:
      "Registro do caminho de uma requisição por vários serviços, dividido em trechos (spans) com duração. Depende de propagar o contexto em cada chamada e em cada mensagem.",
    topicIds: ["be-observabilidade"],
    seeAlso: ["be-opentelemetry"],
  },
  {
    id: "be-trava-otimista",
    term: "Trava otimista",
    expansion: "Optimistic locking",
    definition:
      "Estratégia que não bloqueia: ao gravar, confere se a versão da linha ainda é a que foi lida e recusa se mudou. Na JPA usa `@Version`; boa quando conflitos são raros.",
    topicIds: ["be-jpa-e-hibernate", "be-sql-e-modelagem"],
    seeAlso: ["be-condicao-de-corrida"],
  },
  {
    id: "be-virtual-thread",
    term: "Virtual thread",
    definition:
      "Thread leve gerenciada pela JVM, estável desde o Java 21, que libera a thread do sistema enquanto espera. Favorece carga de entrada e saída; não acelera cálculo.",
    topicIds: ["be-concorrencia-e-virtual-threads"],
    seeAlso: ["be-backpressure", "be-jvm"],
  },
  {
    id: "be-webflux",
    term: "WebFlux",
    definition:
      "Módulo web reativo do Spring, baseado em `Mono` e `Flux`. Atende streaming e muitas conexões, desde que nada na cadeia bloqueie a thread do laço de eventos.",
    topicIds: ["be-programacao-reativa"],
    seeAlso: ["be-backpressure", "be-virtual-thread"],
  },
];
