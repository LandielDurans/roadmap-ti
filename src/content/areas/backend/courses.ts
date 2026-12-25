import type { Course } from "@/domain/content";

/** Site de quem oferece o curso. Vale só para cursos: não libera o domínio nos tópicos. */
export const COURSE_DOMAINS: readonly string[] = [
  "mooc.fi", // Universidade de Helsinque: cursos abertos (MOOC) de programação.
  "cursoemvideo.com", // Curso em Vídeo: curso gratuito de Java em português.
  "devdojo.academy", // DevDojo Academy: site oficial dos cursos gratuitos de Java e Spring.
  "spring.academy", // Spring Academy (Broadcom): plataforma oficial de cursos do Spring.
  "developer.confluent.io", // Confluent Developer: cursos abertos de Apache Kafka e Flink.
  "crunchydata.com", // Crunchy Data: tutoriais abertos de PostgreSQL com terminal no navegador.
  "github.com", // Repositórios oficiais de cursos abertos (Microsoft) usados como material.
  "devsuperior.com.br", // Devsuperior: formação paga de Java e Spring em português.
];

/** Cursos, formações e certificações da área. Sem preço: a página oficial é a fonte. */
export const COURSES: Course[] = [
  {
    id: "be-curso-mooc-fi-java-programming",
    kind: "curso",
    title: "Java Programming (MOOC)",
    provider: "Universidade de Helsinque",
    url: "https://java-programming.mooc.fi/",
    lang: "en",
    cost: "gratuito",
    level: "base",
    focus:
      "Curso aberto em duas partes de sete módulos cada, com muitos exercícios corrigidos pelo serviço de testes automáticos do próprio curso: variáveis e controle de fluxo, listas e mapas, classes e objetos, herança e interfaces, tratamento de erros, arquivos, testes e introdução à concorrência.",
    bestFor:
      "Quem quer aprender Java do zero com volume de exercício e correção imediata, já numa IDE de verdade, em vez de editor no navegador. Não exige experiência anterior em programação.",
    caveat:
      "Só em inglês e marcado pela própria universidade como curso antigo: o conteúdo não recebe mais atualização e não dá mais créditos acadêmicos. A correção automática depende de uma extensão instalada na IDE. Como o material parou de ser atualizado, recursos recentes da linguagem ficam de fora.",
    topicIds: [
      "be-logica-e-pensamento-computacional",
      "be-java-sintaxe-e-tipos",
      "be-orientacao-a-objetos",
      "be-excecoes-e-erros",
      "be-colecoes-e-generics",
      "be-testes-unitarios",
    ],
  },
  {
    id: "be-curso-curso-em-video-java-basico",
    kind: "curso",
    title: "Java Básico",
    provider: "Curso em Vídeo",
    url: "https://www.cursoemvideo.com/curso/java-basico/",
    lang: "pt-BR",
    cost: "gratuito-certificado-pago",
    level: "base",
    focus:
      "Trinta e uma aulas em vídeo, cobrindo história da linguagem, instalação do JDK, compilação e execução, variáveis, operadores, condicionais, repetição, vetores, métodos e uma introdução a interfaces gráficas com Swing e JavaFX.",
    bestFor:
      "Quem nunca programou e quer um primeiro contato com Java em português, com explicação devagar e exercícios por aula.",
    caveat:
      "As aulas são gratuitas, mas o certificado é emitido pela plataforma de ensino e depende de créditos: confira as condições na página antes de contar com ele. O curso para no básico da linguagem, com peso em interface gráfica, que não é o caminho de quem vai para back-end: depois dele, faça o Java POO, gratuito na mesma plataforma, e só então vá para coleções, Streams e Spring.",
    topicIds: [
      "be-ambiente-java-e-jvm",
      "be-java-sintaxe-e-tipos",
      "be-logica-e-pensamento-computacional",
    ],
  },
  {
    id: "be-curso-devdojo-maratona-java",
    kind: "curso",
    title: "Maratona Java e trilha Spring",
    provider: "DevDojo Academy",
    url: "https://devdojo.academy/",
    lang: "pt-BR",
    cost: "gratuito-certificado-pago",
    level: "intermediario",
    focus:
      "Catálogo aberto em português com sequência clara: lógica de programação, Maratona Java (linguagem do zero ao avançado), Spring Boot Essentials, microsserviços com Spring Cloud, banco de dados, Project Reactor e Spring WebFlux.",
    bestFor:
      "Quem quer uma trilha longa e gratuita em português que vá da linguagem até API, microsserviços e programação reativa, com o mesmo instrutor do começo ao fim.",
    caveat:
      "As aulas ficam em vídeo em plataforma de terceiros e as séries mais antigas podem usar versões anteriores do Java e do Spring: confirme a API na documentação oficial antes de copiar o código. O certificado exige assinatura paga do canal e envio de prova por mensagem direta ao instrutor, então não é uma credencial formal.",
    topicIds: [
      "be-java-sintaxe-e-tipos",
      "be-orientacao-a-objetos",
      "be-colecoes-e-generics",
      "be-spring-core-e-boot",
      "be-apis-rest-com-spring",
      "be-programacao-reativa",
      "be-sql-e-modelagem",
    ],
  },
  {
    id: "be-curso-dev-java-tutoriais",
    kind: "curso",
    title: "Tutoriais do dev.java",
    provider: "Oracle",
    url: "https://dev.java/learn/",
    lang: "en",
    cost: "gratuito",
    level: "intermediario",
    focus:
      "Material oficial da linguagem organizado em trilhas: primeiros passos e JShell, fundamentos e orientação a objetos, generics, lambdas e correspondência de padrões, coleções e Streams, datas, reflexão, threads virtuais, módulos, ferramentas do JDK e segurança com as bibliotecas padrão.",
    bestFor:
      "Quem já escreve Java e quer a referência de quem mantém a linguagem, principalmente para entender o que mudou entre versões com suporte de longo prazo.",
    caveat:
      "Só em inglês e em formato de tutorial: não tem exercício corrigido, projeto guiado nem fórum. Ensina a linguagem e a biblioteca padrão, não Spring, banco de dados nem arquitetura. Vale como leitura de apoio ao lado de um curso com prática.",
    topicIds: [
      "be-java-sintaxe-e-tipos",
      "be-colecoes-e-generics",
      "be-lambdas-e-streams",
      "be-java-moderno",
      "be-concorrencia-e-virtual-threads",
      "be-jvm-memoria-e-gc",
    ],
  },
  {
    id: "be-curso-spring-academy",
    kind: "curso",
    title: "Spring Academy",
    provider: "Broadcom (equipe do Spring)",
    url: "https://spring.academy/courses",
    lang: "en",
    cost: "gratuito",
    level: "intermediario",
    focus:
      "Cursos oficiais com laboratório no navegador: construção de API REST com Spring Boot, fundamentos do Spring Framework, Spring Boot em profundidade (Spring Data JPA, testes, Actuator, segurança), proteção de API com OAuth 2.0, atualização entre versões do Boot e uma introdução ao Spring AI com RAG, ferramentas, agentes e MCP.",
    bestFor:
      "Quem já programa em Java e quer aprender Spring pela fonte, exercitando cada conceito em um laboratório pronto em vez de montar o projeto do zero.",
    caveat:
      "Só em inglês e com cadastro gratuito, que o anúncio oficial de 2024 condiciona a e-mail de trabalho ou de instituição de ensino. O curso de Spring AI supõe que você já conhece Spring Boot. O voucher do exame de certificação não está incluído, e a prova ainda cobra Spring Boot 2.7 e Spring Framework 5.3, bem atrás do que se usa hoje. O recorte é o ecossistema Spring: banco de dados, mensageria e infraestrutura aparecem só no que o framework toca.",
    topicIds: [
      "be-spring-core-e-boot",
      "be-apis-rest-com-spring",
      "be-spring-data",
      "be-spring-security-oauth2-e-jwt",
      "be-testes-de-integracao",
      "be-spring-ai-e-langchain4j",
    ],
  },
  {
    id: "be-curso-devsuperior-java-spring-professional",
    kind: "curso",
    title: "Java Spring Professional",
    provider: "Devsuperior",
    url: "https://devsuperior.com.br/curso-java-spring-professional",
    lang: "pt-BR",
    cost: "pago",
    level: "intermediario",
    focus:
      "Construção de uma API REST completa de comércio eletrônico: injeção de dependência, modelagem de domínio e mapeamento objeto-relacional com JPA e Hibernate, camadas e DTOs, tratamento de exceções, validação, consultas com JPQL e cuidado com carregamento preguiçoso, segurança com OAuth 2.0 e JWT, banco PostgreSQL com Docker e publicação na nuvem.",
    bestFor:
      "Quem já tem base de lógica, orientação a objetos, SQL e Git e quer um projeto do começo ao deploy, com desafios corrigidos por pessoas e material escrito além do vídeo.",
    caveat:
      "É pago e o acesso dura um ano, com renovação paga: planeje o ritmo antes de comprar. As aulas seguem uma versão específica do Java e do Spring Boot, então confirme a API na documentação oficial. O certificado é de conclusão da escola, não uma certificação com prova independente. Quem ainda não programa deve começar pelos fundamentos antes.",
    topicIds: [
      "be-spring-core-e-boot",
      "be-apis-rest-com-spring",
      "be-jpa-e-hibernate",
      "be-validacao-erros-e-openapi",
      "be-spring-security-oauth2-e-jwt",
      "be-postgresql-na-pratica",
    ],
  },
  {
    id: "be-cert-oracle-java-se-developer-professional",
    kind: "certificacao",
    title: "Java SE Developer Professional (Oracle)",
    provider: "Oracle",
    url: "https://dev.java/learn/validate/java-cert-overview/",
    lang: "en",
    cost: "pago",
    level: "avancado",
    focus:
      "Exame de linguagem com 50 questões em 120 minutos e nota mínima de 68 por cento, cobrindo tipos e datas, controle de fluxo, orientação a objetos, exceções, coleções, Streams e lambdas, empacotamento, concorrência, entrada e saída e internacionalização.",
    bestFor:
      "Quem já trabalha com Java e quer fechar lacunas de linguagem estudando por objetivos, ou precisa de um comprovante formal para processo interno de promoção ou transferência.",
    caveat:
      "A prova é só de linguagem: não cobre Spring, banco de dados nem arquitetura, e é de múltipla escolha, sem parte prática. Cada versão acompanha uma versão com suporte de longo prazo do Java, e o material de estudo demora a sair depois do lançamento do exame. Hoje as opções mais novas são 1Z0-831 (Java 25) e 1Z0-830 (Java 21): escolha a do seu material de estudo e confirme idioma e preço na página oficial antes de agendar.",
    topicIds: [
      "be-java-sintaxe-e-tipos",
      "be-colecoes-e-generics",
      "be-lambdas-e-streams",
      "be-java-moderno",
      "be-concorrencia-e-virtual-threads",
    ],
  },
  {
    id: "be-curso-crunchy-data-postgres",
    kind: "curso",
    title: "Tutoriais de PostgreSQL com terminal no navegador",
    provider: "Crunchy Data",
    url: "https://www.crunchydata.com/developers/tutorials",
    lang: "en",
    cost: "gratuito",
    level: "intermediario",
    focus:
      "Tutoriais guiados com banco de exemplo já carregado: comandos do psql, SQL do básico ao avançado, junções, criação de tabelas e restrições, índices B-tree, transações, particionamento, segurança em nível de linha, JSON, funções de janela, visões materializadas e análise de desempenho de consulta.",
    bestFor:
      "Quem programa em Java e trata o banco como caixa-preta: aqui dá para ver plano de execução, índice e transação funcionando antes de levar isso para a aplicação.",
    caveat:
      "Só em inglês, em formato de exercício curto, e o ambiente roda no navegador: não ensina a instalar, dimensionar nem operar um servidor. O material é mantido por uma empresa que vende PostgreSQL gerenciado, então alguns textos puxam para os produtos dela. A documentação oficial continua sendo a referência final.",
    topicIds: ["be-sql-e-modelagem", "be-postgresql-na-pratica", "be-jpa-e-hibernate"],
  },
  {
    id: "be-curso-confluent-developer-kafka",
    kind: "curso",
    title: "Cursos de Apache Kafka do Confluent Developer",
    provider: "Confluent",
    url: "https://developer.confluent.io/courses/",
    lang: "en",
    cost: "gratuito",
    level: "intermediario",
    focus:
      "Sequência de cursos curtos com exercícios: Kafka 101 (eventos, tópicos, partições, produtores e consumidores), Schema Registry, Kafka Connect, Kafka Streams, Flink e um curso específico de Spring para Apache Kafka com KafkaTemplate, KafkaListener e TopicBuilder.",
    bestFor:
      "Quem vai escrever o primeiro produtor e consumidor em Java e quer entender o modelo de eventos antes de escolher padrões de mensageria na arquitetura.",
    caveat:
      "Só em inglês. Os exercícios práticos pressupõem a nuvem gerenciada da empresa, que é um serviço pago com crédito inicial: dá para adaptar para um Kafka local em contêiner, mas isso fica por sua conta. Como é material do fornecedor, a comparação com outras opções de mensageria não aparece.",
    topicIds: [
      "be-mensageria-kafka-e-rabbitmq",
      "be-microsservicos-e-resiliencia",
      "be-consistencia-sagas-e-outbox",
    ],
  },
  {
    id: "be-curso-docker-primeiros-conteineres",
    kind: "curso",
    title: "Get started with Docker containers",
    provider: "Docker",
    url: "https://docs.docker.com/learn/paths/get-started-with-docker-containers/",
    lang: "en",
    cost: "gratuito",
    level: "base",
    focus:
      "Trilha oficial de quatro guias curtos: o que é um contêiner e como ele difere de uma máquina virtual, executar e configurar o primeiro contêiner, guardar dados com volumes e montagens, e subir uma aplicação com banco usando um arquivo do Compose.",
    bestFor:
      "Quem programa em Java e ainda sobe banco de dados na máquina à mão: é o caminho mais curto para ter PostgreSQL, Redis e a aplicação rodando juntos em um comando.",
    caveat:
      "Só em inglês e deliberadamente básico: imagem enxuta, construção em várias etapas, segurança e publicação ficam para a trilha seguinte. Não traz nada específico de Java, então a adaptação para JVM, camadas de dependência e tempo de inicialização é com você.",
    topicIds: ["be-docker-para-java", "be-ci-cd", "be-testes-de-integracao"],
  },
  {
    id: "be-curso-linux-foundation-introducao-a-kubernetes",
    kind: "curso",
    title: "Introduction to Kubernetes (LFS158)",
    provider: "Linux Foundation",
    url: "https://training.linuxfoundation.org/training/introduction-to-kubernetes/",
    lang: "en",
    cost: "gratuito",
    level: "intermediario",
    focus:
      "Curso autoinstrucional sobre origem e arquitetura do Kubernetes, componentes do plano de controle, cluster local com Minikube, objetos básicos, autenticação e autorização, serviços, implantação de aplicação, volumes, ConfigMaps, Secrets e Ingress.",
    bestFor:
      "Pessoa de back-end que já empacota a aplicação em contêiner e precisa entender o que acontece depois do deploy, em vez de depender de um manifesto copiado.",
    caveat:
      "Só em inglês (há versão em japonês) e exige cadastro no portal de ensino da fundação, com 90 dias de acesso ao conteúdo. É introdução ampla: não prepara para os exames práticos de administrador ou de desenvolvedor, que são pagos e têm currículo próprio. Noções de Linux e de contêiner ajudam bastante.",
    topicIds: ["be-kubernetes-essencial", "be-docker-para-java", "be-cloud-para-back-end"],
  },
  {
    id: "be-curso-claude-platform-101",
    kind: "curso",
    title: "Claude Platform 101",
    provider: "Anthropic",
    url: "https://academy.claude.com/courses/claude-platform-101",
    lang: "en",
    cost: "gratuito",
    level: "intermediario",
    focus:
      "Treze aulas curtas sobre o que vai dentro de uma requisição à API, escolha de modelo por tarefa com a conta de custo e latência, o laço do agente, uso de ferramentas, raciocínio estendido, ferramentas prontas do fornecedor, skills, MCP e gestão de contexto em tarefas longas.",
    bestFor:
      "Quem já escreve código e vai integrar um modelo a um sistema de verdade, e quer entender o laço do agente antes de adotar uma biblioteca que o esconde.",
    caveat:
      "Sem versão em português (há em espanhol) e com exemplos fora de Java: a tradução para LangChain4j ou Spring AI é sua. Produto e API mudam rápido, então confira a documentação oficial antes de copiar qualquer trecho. Usar a API é pago por consumo, mesmo com o curso gratuito.",
    topicIds: [
      "be-fundamentos-de-llms",
      "be-api-do-claude-em-java",
      "be-saidas-estruturadas-e-tools",
      "be-seguranca-e-custos-de-ia",
    ],
  },
  {
    id: "be-curso-claude-build-an-mcp-server",
    kind: "curso",
    title: "Build an MCP server",
    provider: "Anthropic",
    url: "https://academy.claude.com/courses/build-an-mcp-server",
    lang: "en",
    cost: "gratuito",
    level: "intermediario",
    focus:
      "Quando um servidor MCP compensa em vez de chamada direta à API ou de uma ferramenta de linha de comando, como desenhar ferramentas em torno das tarefas reais, testar com o inspetor, escrever descrições e mensagens de erro úteis, expor recursos e prompts, publicar com URL, escolher a forma de login e evitar tempo esgotado.",
    bestFor:
      "Quem vai expor um sistema interno para assistentes e agentes e quer tratar o servidor MCP como interface pública, com contrato, erro claro e autenticação.",
    caveat:
      "Só em inglês e com exemplos que não são em Java, embora exista biblioteca oficial para a linguagem. A especificação do MCP é revisada com frequência: confira a revisão vigente no site da especificação antes de implementar transporte e autorização.",
    topicIds: [
      "be-agentes-e-mcp-em-java",
      "be-saidas-estruturadas-e-tools",
      "be-seguranca-e-custos-de-ia",
    ],
  },
  {
    id: "be-curso-microsoft-langchain4j-para-iniciantes",
    kind: "curso",
    title: "LangChain4j for Beginners",
    provider: "Microsoft",
    url: "https://github.com/microsoft/LangChain4j-for-Beginners",
    lang: "en",
    cost: "gratuito",
    level: "intermediario",
    focus:
      "Repositório aberto com cinco módulos de código em Java: primeiros passos com LangChain4j, engenharia de prompt, geração aumentada por recuperação, uso de ferramentas e integração com o protocolo MCP, com ambiente pronto em contêiner de desenvolvimento.",
    bestFor:
      "Pessoa de back-end Java que já conhece Spring e quer ver RAG, ferramentas e agentes implementados na própria linguagem, sem passar por Python.",
    caveat:
      "O texto original é em inglês; as traduções, inclusive a de português do Brasil, são geradas automaticamente e podem trazer erro de termo técnico. Os exemplos assumem um provedor de modelos específico na nuvem da Microsoft, que é serviço pago: trocar de provedor exige ajuste. O conteúdo acompanha versões da biblioteca que mudam rápido.",
    topicIds: [
      "be-spring-ai-e-langchain4j",
      "be-rag-com-java",
      "be-embeddings-e-pgvector",
      "be-agentes-e-mcp-em-java",
    ],
  },
];
