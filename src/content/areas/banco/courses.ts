import type { Course } from "@/domain/content";

/** Sites de quem oferece os cursos: valem só para cursos (ADR 0010). Os demais já estão na lista geral. */
export const COURSE_DOMAINS: readonly string[] = [
  "postgrespro.com", // Postgres Professional: livro PostgreSQL 14 Internals em PDF, na página da editora.
];

// Páginas abertas em 28/12/2026. Custo, prazo e prova mudam: confira na matrícula.
export const COURSES: Course[] = [
  {
    id: "bd-curso-cs50-sql",
    kind: "curso",
    title: "CS50's Introduction to Databases with SQL",
    provider: "Harvard",
    url: "https://cs50.harvard.edu/sql/",
    lang: "en",
    cost: "gratuito-certificado-pago",
    level: "base",
    focus:
      "Sete semanas sobre consultar, relacionar, desenhar, gravar, criar visões, otimizar e crescer, com exercícios e um projeto final.",
    bestFor: "Quem começa do zero e quer aula em vídeo com problemas para entregar.",
    caveat:
      "Começa em SQLite e só apresenta PostgreSQL e MySQL; o certificado verificado é à parte.",
    topicIds: ["bd-primeira-tabela", "bd-juntar-tabelas", "bd-da-conversa-ao-modelo"],
  },
  {
    id: "bd-curso-tutorial-postgresql",
    kind: "curso",
    title: "Tutorial do PostgreSQL",
    provider: "PostgreSQL",
    url: "https://www.postgresql.org/docs/current/tutorial.html",
    lang: "en",
    cost: "gratuito",
    level: "base",
    focus:
      "A introdução da documentação oficial: instalar, criar tabelas, consultar, juntar, somar, visões, transações e janelas.",
    bestFor: "Quem quer um primeiro passeio curto pelo banco usado nesta área.",
    caveat:
      "É leitura, sem exercício corrigido, e o endereço acompanha a versão atual (a 19 na data).",
    topicIds: ["bd-perguntar-a-uma-tabela", "bd-juntar-tabelas", "bd-resumir-em-grupos"],
  },
  {
    id: "bd-curso-pgexercises",
    kind: "curso",
    title: "PostgreSQL Exercises",
    provider: "Alisdair Owens",
    url: "https://pgexercises.com/",
    lang: "en",
    cost: "gratuito",
    level: "base",
    focus:
      "Perguntas de SQL sobre um conjunto de dados só, por assunto: junção, agregação, data, texto, gravação e recursão.",
    bestFor: "Quem já leu a teoria e precisa de repetição com resposta explicada.",
    caveat: "Não ensina desenho de tabelas nem administração, e o material é em inglês.",
    topicIds: ["bd-juntar-tabelas", "bd-resumir-em-grupos", "bd-arvore-e-rede"],
  },
  {
    id: "bd-curso-transact-sql",
    kind: "curso",
    title: "Consultar e modificar dados com Transact-SQL",
    provider: "Microsoft Learn",
    url: "https://learn.microsoft.com/pt-br/training/paths/get-started-querying-with-transact-sql/",
    lang: "pt-BR",
    cost: "gratuito",
    level: "base",
    focus:
      "Seis módulos sobre consultar, filtrar, juntar, usar subconsultas, agrupar e modificar dados.",
    bestFor: "Quem quer praticar em português ou vai trabalhar com SQL Server.",
    caveat:
      "O dialeto é o do SQL Server: limitar linhas, funções e outros detalhes diferem do PostgreSQL.",
    topicIds: ["bd-juntar-tabelas", "bd-perguntar-em-etapas", "bd-outro-relacional"],
  },
  {
    id: "bd-curso-use-the-index-luke",
    kind: "curso",
    title: "Use The Index, Luke",
    provider: "Markus Winand",
    url: "https://use-the-index-luke.com/",
    lang: "en",
    cost: "gratuito",
    level: "intermediario",
    focus:
      "Livro aberto na web sobre índice: a árvore, o filtro, a junção, a ordenação, a paginação e o custo de gravar, em vários bancos.",
    bestFor: "Quem já escreve consultas e quer entender por que uma é lenta.",
    caveat:
      "Não há versão em português, e a página cita o PostgreSQL até a versão 17: confira o que veio depois.",
    topicIds: ["bd-indice-por-dentro", "bd-indice-para-a-pergunta", "bd-indice-demais"],
  },
  {
    id: "bd-curso-internals-suzuki",
    kind: "curso",
    title: "The Internals of PostgreSQL",
    provider: "Hironobu Suzuki",
    url: "https://www.interdb.jp/pg/",
    lang: "en",
    cost: "gratuito",
    level: "avancado",
    focus:
      "Livro aberto sobre processos, memória, concorrência, faxina, registro de escrita, recuperação e replicação, com figuras.",
    bestFor: "Quem passou da fase 4 e quer ver o mecanismo por baixo.",
    caveat:
      "A página diz cobrir até a 19, com uma exceção anunciada, e tem regra própria de reuso: cite, não copie.",
    topicIds: ["bd-versoes-da-linha", "bd-registro-de-escrita", "bd-replica-por-fluxo"],
  },
  {
    id: "bd-curso-internals-postgrespro",
    kind: "curso",
    title: "PostgreSQL 14 Internals",
    provider: "Postgres Professional",
    url: "https://postgrespro.com/community/books/internals",
    lang: "en",
    cost: "gratuito",
    level: "avancado",
    focus:
      "Livro em PDF sobre isolamento e versões, memória e registro, travas, execução de consultas e tipos de índice.",
    bestFor: "Quem quer profundidade sobre planos, travas e índices, com experimentos.",
    caveat: "Foi escrito para a versão 14: confira na documentação o que mudou desde então.",
    topicIds: ["bd-isolamento-na-pratica", "bd-travas-e-espera", "bd-ler-um-plano"],
  },
  {
    id: "bd-curso-postgresql-azure",
    kind: "curso",
    title: "Configurar e migrar para o Banco de Dados do Azure para PostgreSQL",
    provider: "Microsoft Learn",
    url: "https://learn.microsoft.com/pt-br/training/paths/microsoft-learn-azure-database-for-postgresql/",
    lang: "pt-BR",
    cost: "gratuito",
    level: "intermediario",
    focus:
      "Dez módulos sobre arquitetura, conexão, consulta, segurança, registro de escrita, concorrência, ajuste e migração no serviço da Microsoft.",
    bestFor: "Quem já sabe SQL e quer ver, em português, o PostgreSQL como serviço gerenciado.",
    caveat:
      "Trata do produto de um provedor, e praticar nele pede uma assinatura da nuvem; parte do conteúdo só vale lá.",
    topicIds: ["bd-banco-gerenciado", "bd-servidor-e-parametros", "bd-mudar-de-banco"],
  },
  {
    id: "bd-curso-oficina-postgis",
    kind: "curso",
    title: "Introduction to PostGIS",
    provider: "PostGIS",
    url: "https://postgis.net/workshops/postgis-intro/",
    lang: "en",
    cost: "gratuito",
    level: "intermediario",
    focus:
      "Oficina oficial com dados para baixar: geometria, geografia, índice espacial, junção por posição e sistemas de coordenadas.",
    bestFor: "Quem precisa responder o que está perto ou dentro de quê.",
    caveat:
      "A página não diz a versão do PostGIS e os dados de exemplo são de 2020: telas e detalhes podem diferir.",
    topicIds: ["bd-serie-mapa-e-vetor"],
  },
  {
    id: "bd-curso-mongodb-university",
    kind: "curso",
    title: "MongoDB University",
    provider: "MongoDB",
    url: "https://learn.mongodb.com/",
    lang: "en",
    cost: "gratuito",
    level: "intermediario",
    focus:
      "Cursos curtos do fabricante sobre o modelo de documentos, consultas, agregação, índices e modelagem.",
    bestFor: "Quem vai usar MongoDB e quer praticar o modelo antes de decidir.",
    caveat:
      "É o fabricante falando do próprio produto, e certificação é outra coisa: confira o que cada curso entrega.",
    topicIds: ["bd-modelar-documento", "bd-quando-sair-do-relacional"],
  },
  {
    id: "bd-curso-graphacademy",
    kind: "curso",
    title: "Neo4j GraphAcademy",
    provider: "Neo4j",
    url: "https://graphacademy.neo4j.com/",
    lang: "en",
    cost: "gratuito",
    level: "intermediario",
    focus: "Cursos no próprio ritmo sobre Cypher, modelagem de grafo e uso em aplicações.",
    bestFor: "Quem chegou à pergunta de caminho e quer experimentar um banco de grafo.",
    caveat:
      "Só trata do Neo4j, e parte do catálogo é sobre análise de grafos e IA, fora desta área.",
    topicIds: ["bd-perguntas-de-caminho"],
  },
  {
    id: "bd-curso-dp-300",
    kind: "certificacao",
    title: "Microsoft Certified: Azure Database Administrator Associate (DP-300)",
    provider: "Microsoft",
    url: "https://learn.microsoft.com/en-us/credentials/certifications/azure-database-administrator-associate/",
    lang: "pt-BR",
    cost: "pago",
    level: "intermediario",
    focus:
      "Prova sobre administrar SQL Server e Azure SQL: segurança, desempenho, automação, alta disponibilidade e recuperação.",
    bestFor: "Quem trabalha com os produtos da Microsoft e tem vaga que pede o selo.",
    caveat:
      "Ativa em 28/12/2026, com prova em português do Brasil; a página é em inglês e o selo pede renovação a cada 12 meses.",
    topicIds: ["bd-banco-gerenciado", "bd-entrevista-de-banco"],
  },
  {
    id: "bd-curso-certificacao-edb",
    kind: "certificacao",
    title: "Certificações EDB de PostgreSQL",
    provider: "EDB",
    url: "https://www.enterprisedb.com/training/certification-exams",
    lang: "en",
    cost: "pago",
    level: "intermediario",
    focus:
      "Provas de uma empresa do ecossistema, em níveis de base e avançado, sobre PostgreSQL e os produtos dela.",
    bestFor: "Quem quer um selo ligado a PostgreSQL e encontrou quem o peça.",
    caveat:
      "Não é certificação do projeto PostgreSQL. Em 28/12/2026 o catálogo listava versões até a 18.",
    topicIds: ["bd-entrevista-de-banco"],
  },
  {
    id: "bd-curso-certificacao-mysql",
    kind: "certificacao",
    title: "Certificações de MySQL",
    provider: "Oracle",
    url: "https://www.mysql.com/certification/",
    lang: "en",
    cost: "pago",
    level: "avancado",
    focus: "Trilhas de administração e de desenvolvimento em MySQL, pela Oracle University.",
    bestFor: "Quem trabalha com MySQL e precisa comprovar o produto.",
    caveat:
      "A página não lista códigos nem datas de exame: antes de estudar, confira na Oracle University se a prova da sua versão continua à venda (consulta em 28/12/2026).",
    topicIds: ["bd-outro-relacional", "bd-entrevista-de-banco"],
  },
];
