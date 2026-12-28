import type { Course } from "@/domain/content";

/** Sites de quem oferece os cursos: valem só para cursos (ADR 0010). Os demais já estão na lista geral. */
export const COURSE_DOMAINS: readonly string[] = [
  "coursera.org", // Onde o Google publica o certificado de análise de dados.
  "ev.org.br", // Escola Virtual da Fundação Bradesco: cursos gratuitos em português.
  "tableau.com", // Página oficial das certificações do Tableau.
  "wesmckinney.com", // Livro aberto de Python para análise, na página do autor do pandas.
  "freecodecamp.org", // freeCodeCamp: currículo aberto com certificado gratuito.
];

// Páginas abertas em 28/12/2026. Custo, prazo, língua e prova mudam: confira na matrícula.
export const COURSES: Course[] = [
  {
    id: "an-curso-enap-leitura-critica",
    kind: "curso",
    title: "Análise de dados: uma leitura crítica das informações",
    provider: "Enap",
    url: "https://repositorio.enap.gov.br/handle/1/7657",
    lang: "pt-BR",
    cost: "gratuito",
    level: "base",
    focus:
      "Três módulos em PDF sobre fundamentos para ler dados: apresentação e ferramentas, representação, ajuste e correlação, e visão de conjunto.",
    bestFor: "Quem começa do zero e quer um texto curto em português antes dos exercícios.",
    caveat:
      "É o material de 2022 guardado no repositório, sem turma nem correção; a licença permite uso educacional com crédito e proíbe uso comercial.",
    topicIds: ["an-o-que-faz-quem-analisa", "an-valor-tipico", "an-duas-medidas-juntas"],
  },
  {
    id: "an-curso-bradesco-excel",
    kind: "curso",
    title: "Excel na Prática",
    provider: "Fundação Bradesco",
    url: "https://www.ev.org.br/cursos/excel-na-pratica",
    lang: "pt-BR",
    cost: "gratuito",
    level: "base",
    focus:
      "Montar e formatar uma planilha, usar funções como soma, média, mínimo e condições e criar gráficos, em cima de um orçamento doméstico.",
    bestFor: "Quem nunca abriu uma planilha e quer prática guiada em português.",
    caveat:
      "A matrícula pede cadastro com CPF e outros dados pessoais, há prazo para terminar e o programa usado é o Excel.",
    topicIds: ["an-planilha-que-calcula", "an-conta-com-condicao"],
  },
  {
    id: "an-curso-dc-planilhas",
    kind: "curso",
    title: "Data Organization in Spreadsheets for Ecologists",
    provider: "Data Carpentry",
    url: "https://datacarpentry.github.io/spreadsheet-ecology-lesson/",
    lang: "en",
    cost: "gratuito",
    level: "base",
    focus:
      "Oficina curta sobre organizar dado em planilha: formato, datas, erros comuns, controle de entrada e exportação, com um arquivo propositalmente bagunçado.",
    bestFor: "Quem já mexe em planilha e quer parar de criar tabelas difíceis de contar.",
    caveat:
      "O exemplo é de ecologia e não há correção; aceita Excel ou LibreOffice, com diferenças entre eles.",
    topicIds: ["an-ler-uma-tabela", "an-abrir-arquivo-de-fora"],
  },
  {
    id: "an-curso-dc-openrefine",
    kind: "curso",
    title: "Data Cleaning with OpenRefine for Ecologists",
    provider: "Data Carpentry",
    url: "https://datacarpentry.github.io/OpenRefine-ecology-lesson/",
    lang: "en",
    cost: "gratuito",
    level: "base",
    focus:
      "Limpar um arquivo no OpenRefine: agrupar grafias parecidas, filtrar, transformar e guardar o histórico dos passos.",
    bestFor: "Quem tem uma lista suja e grande demais para consertar célula a célula.",
    caveat:
      "Pede instalar o programa antes; a sugestão de grupos precisa de gente para aceitar, e o exemplo é de ecologia.",
    topicIds: ["an-nome-de-cinco-jeitos", "an-diario-de-limpeza"],
  },
  {
    id: "an-curso-dc-sql",
    kind: "curso",
    title: "Data Management with SQL for Ecologists",
    provider: "Data Carpentry",
    url: "https://datacarpentry.github.io/sql-ecology-lesson/",
    lang: "en",
    cost: "gratuito",
    level: "base",
    focus:
      "Consultar com SQL a partir do zero: selecionar, filtrar, ordenar, agrupar e juntar, no DB Browser for SQLite.",
    bestFor: "Quem vem da planilha e quer um roteiro curto antes das consultas desta área.",
    caveat: "Não trata de taxa nem de conferência, que são o centro daqui.",
    topicIds: ["an-da-dinamica-ao-sql", "an-quem-ficou-de-fora"],
  },
  {
    id: "an-curso-cs50-sql",
    kind: "curso",
    title: "CS50's Introduction to Databases with SQL",
    provider: "Harvard",
    url: "https://cs50.harvard.edu/sql/",
    lang: "en",
    cost: "gratuito-certificado-pago",
    level: "intermediario",
    focus:
      "Aulas em vídeo e problemas sobre consultar, relacionar e desenhar bancos, além de visões e desempenho.",
    bestFor: "Quem quer ir além da leitura de tabelas e entender de onde elas vêm.",
    caveat:
      "Boa parte é desenho e desempenho de banco, assunto que esta área deixa para Banco de dados; o certificado verificado é à parte.",
    topicIds: ["an-regra-num-lugar-so", "an-participacao-e-acumulado"],
  },
  {
    id: "an-curso-tutorial-python",
    kind: "curso",
    title: "O tutorial do Python",
    provider: "Python",
    url: "https://docs.python.org/pt-br/3/tutorial/index.html",
    lang: "pt-BR",
    cost: "gratuito",
    level: "base",
    focus:
      "A introdução oficial à linguagem: valores, listas, dicionários, laços, funções, arquivos, erros e ambientes virtuais.",
    bestFor: "Quem já fez contas em planilha e quer a referência da linguagem em português.",
    caveat:
      "Supõe alguma familiaridade com programação, não ensina pandas e descreve a versão mais nova, que pode diferir da sua.",
    topicIds: ["an-python-para-quem-vem-da-planilha", "an-caderno-que-roda-de-novo"],
  },
  {
    id: "an-curso-cs50-python",
    kind: "curso",
    title: "CS50's Introduction to Programming with Python",
    provider: "Harvard",
    url: "https://cs50.harvard.edu/python/",
    lang: "en",
    cost: "gratuito-certificado-pago",
    level: "base",
    focus: "Programação do começo, com aulas abertas, conjuntos de problemas e um projeto final.",
    bestFor: "Quem nunca programou e aprende melhor resolvendo do que lendo.",
    caveat:
      "Não é um curso de análise de dados; entregar os problemas pede conta no edX e o certificado verificado é à parte.",
    topicIds: ["an-python-para-quem-vem-da-planilha"],
  },
  {
    id: "an-curso-freecodecamp-python",
    kind: "curso",
    title: "Data Analysis with Python",
    provider: "freeCodeCamp",
    url: "https://www.freecodecamp.org/learn/data-analysis-with-python/",
    lang: "en",
    cost: "gratuito",
    level: "intermediario",
    focus:
      "Exercícios e projetos no navegador com numpy, pandas e gráficos, com certificado ao fim.",
    bestFor: "Quem já escreve funções em Python e quer praticar em projetos pequenos.",
    caveat:
      "O material pode ter sido escrito para versão antiga do pandas: confira o comportamento na sua.",
    topicIds: ["an-tabela-em-pandas", "an-agrupar-e-juntar-em-pandas"],
  },
  {
    id: "an-curso-dc-python",
    kind: "curso",
    title: "Data Analysis and Visualization in Python for Ecologists",
    provider: "Data Carpentry",
    url: "https://datacarpentry.github.io/python-ecology-lesson/",
    lang: "en",
    cost: "gratuito",
    level: "base",
    focus: "Abrir um CSV, selecionar, agrupar, juntar e desenhar em Python, com Jupyter.",
    bestFor: "Quem quer o caminho mais curto da planilha até uma tabela em pandas.",
    caveat:
      "Desenha com a biblioteca plotnine, e não com o matplotlib usado aqui; o exemplo é de ecologia.",
    topicIds: ["an-tabela-em-pandas", "an-grafico-por-codigo"],
  },
  {
    id: "an-curso-livro-mckinney",
    kind: "curso",
    title: "Python for Data Analysis, 3ª edição (livro aberto)",
    provider: "Wes McKinney",
    url: "https://wesmckinney.com/book/",
    lang: "en",
    cost: "gratuito",
    level: "intermediario",
    focus:
      "pandas, NumPy, limpeza, junção, séries de datas e gráficos, escritos pelo criador do pandas.",
    bestFor: "Quem já sabe o básico de Python e quer a referência para consultar.",
    caveat:
      "Foi atualizado para o pandas 2.0: o que mudou no pandas 3, como o tipo de texto e a escrita em recorte, não está lá.",
    topicIds: ["an-tabela-em-pandas", "an-datas-e-periodos-em-pandas"],
  },
  {
    id: "an-curso-wilke",
    kind: "curso",
    title: "Fundamentals of Data Visualization (livro aberto)",
    provider: "Claus Wilke",
    url: "https://clauswilke.com/dataviz/",
    lang: "en",
    cost: "gratuito",
    level: "intermediario",
    focus:
      "Que forma serve a cada dado, como usar cor, eixos e proporção e que figuras enganam, com muitos exemplos comparados.",
    bestFor: "Quem já faz gráficos e quer critérios para escolher e criticar.",
    caveat:
      "O site traz o manuscrito anterior à edição final e não tem exercícios; não ensina a ferramenta.",
    topicIds: ["an-forma-que-responde", "an-eixo-e-escala", "an-cor-e-acesso"],
  },
  {
    id: "an-curso-openintro",
    kind: "curso",
    title: "OpenIntro Statistics (livro aberto)",
    provider: "OpenIntro",
    url: "https://www.openintro.org/book/os/",
    lang: "en",
    cost: "gratuito",
    level: "intermediario",
    focus:
      "Descrição de dados, probabilidade, intervalo, testes e regressão, com exercícios; há PDF próprio para leitor de tela.",
    bestFor: "Quem quer a estatística das fases de descrição e incerteza com mais profundidade.",
    caveat:
      "O PDF pode ser baixado sem contribuição, escolhendo isso na página; é texto longo e vai além do que a área pede.",
    topicIds: ["an-espalhamento", "an-intervalo", "an-diferenca-ou-sorte"],
  },
  {
    id: "an-curso-onlinestatbook",
    kind: "curso",
    title: "Online Statistics Education",
    provider: "Universidade Rice e parceiras",
    url: "https://onlinestatbook.com/2/index.html",
    lang: "en",
    cost: "gratuito",
    level: "base",
    focus:
      "Livro de estatística em domínio público, com demonstrações interativas sobre amostragem, distribuição e testes.",
    bestFor: "Quem quer mexer numa demonstração para entender por que a amostra balança.",
    caveat: "A aparência é antiga e algumas demonstrações podem não funcionar no celular.",
    topicIds: ["an-acaso-simulado", "an-intervalo"],
  },
  {
    id: "an-curso-ocw-probabilidade",
    kind: "curso",
    title: "Introduction to Probability and Statistics (18.05)",
    provider: "MIT OpenCourseWare",
    url: "https://ocw.mit.edu/courses/18-05-introduction-to-probability-and-statistics-spring-2022/",
    lang: "en",
    cost: "gratuito",
    level: "avancado",
    focus:
      "Notas de aula, listas com solução e provas sobre probabilidade, inferência, intervalos e reamostragem.",
    bestFor: "Quem tem matemática de ensino médio bem firme e quer a conta por trás do intervalo.",
    caveat: "É material de 2022, de graduação, sem acompanhamento nem certificado.",
    topicIds: ["an-intervalo", "an-diferenca-ou-sorte"],
  },
  {
    id: "an-curso-ocw-ciencias-sociais",
    kind: "curso",
    title: "Data Analysis for Social Scientists (14.310x)",
    provider: "MIT OpenCourseWare",
    url: "https://ocw.mit.edu/courses/14-310x-data-analysis-for-social-scientists-spring-2023/",
    lang: "en",
    cost: "gratuito",
    level: "avancado",
    focus:
      "Aulas em vídeo sobre probabilidade, causa, experimentos sorteados e análise com a linguagem R.",
    bestFor: "Quem quer entender desenho de estudo e causa com rigor.",
    caveat:
      "Usa R, que esta área não ensina, e pede bastante matemática; o exame com certificado fica no MITx, à parte.",
    topicIds: ["an-causa-sem-pressa", "an-hipotese-e-desenho", "an-quando-nao-da-para-sortear"],
  },
  {
    id: "an-curso-turing-way",
    kind: "curso",
    title: "Guide for Reproducible Research",
    provider: "The Turing Way",
    url: "https://book.the-turing-way.org/reproducible-research/reproducible-research",
    lang: "en",
    cost: "gratuito",
    level: "intermediario",
    focus:
      "Guia aberto sobre análise que se refaz: pastas, versões, ambientes, dados que se podem compartilhar e revisão.",
    bestFor: "Quem já entrega análises e quer que outra pessoa as refaça.",
    caveat: "É guia de consulta voltado a pesquisa acadêmica, extenso e sem exercícios.",
    topicIds: ["an-analise-que-outro-refaz"],
  },
  {
    id: "an-curso-metabase-learn",
    kind: "curso",
    title: "Learn Metabase",
    provider: "Metabase",
    url: "https://www.metabase.com/learn/",
    lang: "en",
    cost: "gratuito",
    level: "base",
    focus: "Tutoriais sobre perguntas, painéis e SQL, escritos por quem faz a ferramenta.",
    bestFor: "Quem vai montar o projeto do painel com o Metabase.",
    caveat: "É material do próprio fornecedor e parte dos recursos mostrados é de plano pago.",
    topicIds: ["an-painel-de-uma-reuniao", "an-painel-no-ar"],
  },
  {
    id: "an-curso-ms-analise",
    kind: "formacao",
    title: "Introdução à análise de dados da Microsoft",
    provider: "Microsoft Learn",
    url: "https://learn.microsoft.com/pt-br/training/paths/data-analytics-microsoft/",
    lang: "pt-BR",
    cost: "gratuito",
    level: "intermediario",
    focus:
      "Roteiro aberto sobre o papel de quem analisa e sobre como relatórios e painéis são montados nas ferramentas da Microsoft.",
    bestFor: "Quem vai encontrar Power BI no trabalho e quer conhecer o vocabulário.",
    caveat:
      "Centrado em produtos da Microsoft; a prática com Power BI pede o programa, que só roda no Windows.",
    topicIds: ["an-o-que-faz-quem-analisa", "an-modelo-do-painel"],
  },
  {
    id: "an-curso-google-data-analytics",
    kind: "formacao",
    title: "Google Data Analytics Professional Certificate",
    provider: "Google, no Coursera",
    url: "https://www.coursera.org/professional-certificates/google-data-analytics",
    lang: "en",
    cost: "pago",
    level: "base",
    focus:
      "Sequência de cursos sobre pergunta, limpeza, análise e apresentação com planilha, SQL, Tableau e programação.",
    bestFor: "Quem quer um percurso guiado com prazo e certificado, em inglês.",
    caveat:
      "O certificado vem por assinatura, e a página cita Python num trecho e R em outro: confira o programa antes de pagar.",
    topicIds: ["an-pergunta-que-se-responde", "an-portfolio-de-analise"],
  },
  {
    id: "an-cert-pl-300",
    kind: "certificacao",
    title: "Analista de Dados Associado em Power BI (PL-300)",
    provider: "Microsoft",
    url: "https://learn.microsoft.com/pt-br/credentials/certifications/data-analyst-associate/",
    lang: "pt-BR",
    cost: "pago",
    level: "avancado",
    focus:
      "Prova supervisionada de 100 minutos sobre preparar, modelar, visualizar e administrar dados no Power BI, oferecida também em português do Brasil.",
    bestFor: "Quem já monta modelos e painéis no Power BI e procura vagas que o peçam.",
    caveat:
      "Vale 12 meses e se renova; na consulta de 28/12/2026 as habilidades medidas eram as de 20/04/2026. Nenhuma prova substitui projeto.",
    topicIds: ["an-modelo-do-painel", "an-painel-no-ar"],
  },
  {
    id: "an-cert-tableau",
    kind: "certificacao",
    title: "Certificações do Tableau",
    provider: "Salesforce",
    url: "https://www.tableau.com/learn/certification",
    lang: "en",
    cost: "pago",
    level: "avancado",
    focus:
      "Página oficial das provas de Tableau, da fundamental de Desktop à de analista de dados.",
    bestFor: "Quem já usa Tableau com frequência e vê o nome nas vagas que quer.",
    caveat:
      "Nomes, níveis e validade mudaram com a passagem para o programa da Salesforce: leia a página da prova antes de se preparar.",
    topicIds: ["an-forma-que-responde", "an-painel-de-uma-reuniao"],
  },
];
