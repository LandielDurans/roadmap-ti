import type { Course } from "@/domain/content";

/** Sites exclusivos de cursos recomendados na área (não libera o domínio nos tópicos). */
export const COURSE_DOMAINS: readonly string[] = [
  "courses.dagster.io", // Cursos oficiais gratuitos da Dagster University.
  "github.com", // Repositório oficial do curso aberto Data Engineering Zoomcamp (DataTalksClub).
  "learn.getdbt.com", // Plataforma oficial de cursos gratuitos da dbt Labs.
  "pgexercises.com", // Exercícios práticos abertos de SQL no PostgreSQL.
];

/**
 * Cursos, trilhas e certificações oficiais da área, conferidos em 2026-12-29.
 * Sem preço: consulte sempre a página oficial de quem oferece.
 */
export const COURSES: Course[] = [
  {
    id: "ed-curso-data-engineering-zoomcamp",
    kind: "curso",
    title: "Data Engineering Zoomcamp",
    provider: "DataTalksClub",
    url: "https://github.com/DataTalksClub/data-engineering-zoomcamp",
    lang: "en",
    cost: "gratuito",
    level: "intermediario",
    focus:
      "Curso prático aberto que constrói pipelines completos com Docker, SQL, ingestão em lote, dbt, orquestração, Apache Spark e streaming com Kafka.",
    bestFor:
      "Quem já terminou as fases iniciais de Python e SQL e quer percorrer um ciclo ponta a ponta com exercícios semanais em repositório aberto.",
    caveat:
      "O ritmo das turmas ao vivo é intenso e parte das demonstrações usa serviços de nuvem específicos; o material gravado e os arquivos ficam abertos para seguir no próprio tempo.",
    topicIds: [
      "ed-empacotamento-de-jobs-em-conteiner",
      "ed-dbt-estrutura-e-camadas",
      "ed-pyspark-dataframes-e-sql",
      "ed-kafka-para-engenharia-de-dados",
    ],
  },
  {
    id: "ed-curso-dbt-fundamentals",
    kind: "curso",
    title: "dbt Learn: dbt Fundamentals e trilhas de Analytics Engineering",
    provider: "dbt Labs",
    url: "https://learn.getdbt.com/",
    lang: "en",
    cost: "gratuito",
    level: "base",
    focus:
      "Trilhas oficiais sobre modelos modulares em staging e marts, testes genéricos e singulares, fontes, documentação viva, modelos incrementais e Jinja.",
    bestFor:
      "Quem já escreve SQL analítico com CTEs e quer dominar o fluxo de transformação modular da Fase 5 com exercícios guiados.",
    caveat:
      "Exige cadastro gratuito e usa a interface na nuvem nos exemplos; os mesmos comandos funcionam localmente com dbt Core sobre PostgreSQL ou DuckDB.",
    topicIds: [
      "ed-dbt-estrutura-e-camadas",
      "ed-materializacoes-e-incrementais",
      "ed-testes-e-documentacao-no-dbt",
      "ed-macros-jinja-e-padroes-sql",
    ],
  },
  {
    id: "ed-curso-dagster-university",
    kind: "curso",
    title: "Dagster University: Essentials e integração com dbt",
    provider: "Dagster",
    url: "https://courses.dagster.io/",
    lang: "en",
    cost: "gratuito",
    level: "intermediario",
    focus:
      "Lições práticas sobre ativos definidos por software, partições declarativas, backfills, recursos configuráveis e orquestração integrada ao dbt.",
    bestFor:
      "Quem já entende DAGs de tarefas e quer praticar orquestração orientada a ativos com testes locais sem subir infraestrutura pesada.",
    caveat:
      "Foca exclusivamente no ecossistema Dagster; vale combinar com o estudo de Apache Airflow para dominar os dois modelos mais presentes no mercado.",
    topicIds: [
      "ed-por-que-orquestrar",
      "ed-dagster-e-ativos-de-dados",
      "ed-pipelines-idempotentes-e-backfill",
    ],
  },
  {
    id: "ed-curso-confluent-kafka-flink",
    kind: "curso",
    title: "Confluent Developer: trilhas oficiais de Apache Kafka e Apache Flink",
    provider: "Confluent",
    url: "https://developer.confluent.io/courses/",
    lang: "en",
    cost: "gratuito",
    level: "intermediario",
    focus:
      "Cursos curtos em vídeo e laboratório sobre arquitetura do Kafka, particionamento, Schema Registry, Kafka Connect, processamento stateful e SQL no Flink.",
    bestFor:
      "Quem chega à Fase 9 e quer consolidar fundamentos de eventos, compatibilidade de esquemas e janelas temporais com exercícios guiados.",
    caveat:
      "Alguns laboratórios mostram a nuvem gerenciada do fornecedor; os conceitos de tópicos, offsets, Avro e watermarks valem igualmente em ambiente local.",
    topicIds: [
      "ed-kafka-para-engenharia-de-dados",
      "ed-contratos-de-evento-e-schema-registry",
      "ed-tempo-de-evento-janelas-e-watermarks",
      "ed-processamento-de-fluxo-com-flink",
    ],
  },
  {
    id: "ed-curso-missing-semester",
    kind: "curso",
    title: "The Missing Semester of Your CS Education",
    provider: "MIT CSAIL",
    url: "https://missing.csail.mit.edu/",
    lang: "en",
    cost: "gratuito",
    level: "base",
    focus:
      "Aulas abertas sobre shell, manipulação de texto e arquivos grandes na linha de comando, Git, depuração e automação de ambiente.",
    bestFor:
      "Quem está na Fase 0 e quer ganhar velocidade no terminal para diagnosticar arquivos CSV/JSONL e manter repositórios limpos.",
    caveat:
      "Trata ferramentas gerais de computação sem foco específico em pipelines de dados; priorize os módulos de shell, data wrangling e Git.",
    topicIds: ["ed-terminal-e-arquivos-de-dados", "ed-ambiente-reprodutivel-e-git"],
  },
  {
    id: "ed-curso-pgexercises",
    kind: "curso",
    title: "PostgreSQL Exercises",
    provider: "pgexercises.com",
    url: "https://pgexercises.com/",
    lang: "en",
    cost: "gratuito",
    level: "base",
    focus:
      "Coleção interativa de exercícios no navegador cobrindo junções, agregações condicionais, subconsultas, datas, CTEs recursivas e funções de janela.",
    bestFor:
      "Quem quer treinar SQL analítico com correção imediata antes de enfrentar testes técnicos ao vivo ou modelagem em dbt.",
    caveat:
      "Usa um conjunto pequeno de tabelas de exemplo; para praticar volume e reconciliação entre camadas, combine com os projetos deste roadmap.",
    topicIds: [
      "ed-sql-analitico-agregacoes",
      "ed-sql-ctes-e-janelas",
      "ed-sql-qualidade-e-reconciliacao",
    ],
  },
  {
    id: "ed-curso-python-tutorial",
    kind: "curso",
    title: "Tutorial oficial de Python (com foco em iteradores, módulos e biblioteca padrão)",
    provider: "Python Software Foundation",
    url: "https://docs.python.org/3/tutorial/index.html",
    lang: "en",
    cost: "gratuito",
    level: "base",
    focus:
      "Referência oficial introdutória da linguagem cobrindo estruturas de dados, leitura de arquivos, geradores, exceções, ambientes virtuais e biblioteca padrão.",
    bestFor:
      "Quem precisa firmar a base de Python sem depender de frameworks pesados antes de escrever ingestores idempotentes.",
    caveat:
      "É leitura técnica direta sem exercícios corrigidos; pratique cada capítulo escrevendo scripts pequenos com `pytest`.",
    topicIds: [
      "ed-ambiente-reprodutivel-e-git",
      "ed-python-fluxo-em-memoria",
      "ed-python-validacao-e-esquema",
    ],
  },
  {
    id: "ed-curso-airflow-tutorial",
    kind: "curso",
    title: "Apache Airflow: Tutorial oficial e TaskFlow API",
    provider: "Apache Software Foundation",
    url: "https://airflow.apache.org/docs/apache-airflow/stable/tutorial/index.html",
    lang: "en",
    cost: "gratuito",
    level: "intermediario",
    focus:
      "Guia passo a passo oficial para construir DAGs, usar a TaskFlow API, configurar retentativas, intervalos lógicos e rodar o primeiro pipeline local.",
    bestFor:
      "Quem chegou à Fase 6 e quer aprender a sintaxe atual do Airflow direto da documentação oficial, sem vícios de versões antigas.",
    caveat:
      "Não substitui o estudo de arquitetura de produção (pools, sensores deferrable e backfill controlado), que fica nas seções avançadas da própria documentação.",
    topicIds: [
      "ed-por-que-orquestrar",
      "ed-airflow-fundamentos",
      "ed-orquestracao-dinamica-e-sensores",
    ],
  },
  {
    id: "ed-curso-pyspark-getting-started",
    kind: "curso",
    title: "PySpark Getting Started e guia de SQL distribuído",
    provider: "Apache Software Foundation",
    url: "https://spark.apache.org/docs/latest/api/python/getting_started/index.html",
    lang: "en",
    cost: "gratuito",
    level: "intermediario",
    focus:
      "Guia oficial prático de DataFrames em PySpark, expressões nativas, funções de janela, leitura de Parquet, Pandas/Arrow UDFs e Spark SQL.",
    bestFor:
      "Quem já domina Python e SQL e quer entrar no processamento distribuído da Fase 8 usando as APIs modernas de DataFrame.",
    caveat:
      "Os exemplos rodam em sessão local com poucos registros; para sentir shuffle e skew de verdade, gere dados desbalanceados e inspecione a Spark UI.",
    topicIds: [
      "ed-spark-arquitetura-e-planos",
      "ed-pyspark-dataframes-e-sql",
      "ed-spark-shuffle-e-skew",
    ],
  },
  {
    id: "ed-curso-flink-hands-on",
    kind: "curso",
    title: "Apache Flink: guia prático de processamento stateful e janelas",
    provider: "Apache Software Foundation",
    url: "https://nightlies.apache.org/flink/flink-docs-stable/",
    lang: "en",
    cost: "gratuito",
    level: "avancado",
    focus:
      "Instalação local e tutoriais oficiais do Apache Flink cobrindo DataStream, tempo de evento, watermarks, estado gerenciado e checkpoints.",
    bestFor:
      "Quem já entende Kafka e quer praticar streaming contínuo real na própria máquina sem depender de cluster pago.",
    caveat:
      "Exige mais atenção à configuração de Java/Python e memória local do que motores em lote; comece pelos exemplos pequenos antes de ligar ao Lakehouse.",
    topicIds: [
      "ed-tempo-de-evento-janelas-e-watermarks",
      "ed-processamento-de-fluxo-com-flink",
      "ed-arquiteturas-kappa-lambda-e-sink",
    ],
  },
  {
    id: "ed-curso-dlt-tutorial",
    kind: "curso",
    title: "dlt (data load tool): tutorial oficial de ingestão incremental",
    provider: "dltHub",
    url: "https://dlthub.com/docs/tutorial/load-data-from-an-api",
    lang: "en",
    cost: "gratuito",
    level: "base",
    focus:
      "Tutorial prático em Python para extrair APIs REST paginadas, normalizar JSON aninhado, manter estado incremental e aplicar contratos de esquema.",
    bestFor:
      "Quem quer padronizar cargas em Python na Fase 3 sem escrever do zero todo o controle de paginação e evolução de colunas.",
    caveat:
      "Abstrai parte da mecânica de HTTP e estado; estude antes a ingestão manual de APIs para saber depurar limites de taxa e falhas de rede.",
    topicIds: [
      "ed-ingestao-de-apis-rest",
      "ed-ferramentas-de-ingestao-abertas",
      "ed-evolucao-de-esquema-na-entrada",
    ],
  },
  {
    id: "ed-curso-duckdb-docs",
    kind: "curso",
    title: "DuckDB: guia oficial de consultas analíticas sobre Parquet e SQL local",
    provider: "DuckDB Foundation",
    url: "https://duckdb.org/docs/stable/",
    lang: "en",
    cost: "gratuito",
    level: "base",
    focus:
      "Documentação e guias práticos sobre leitura direta de Parquet e S3, particionamento Hive, junções `ASOF` e desempenho analítico em uma única máquina.",
    bestFor:
      "Quem quer processar gigabytes localmente na Fase 2 e na Fase 7 antes de assumir o custo operacional de um cluster distribuído.",
    caveat:
      "É motor analítico embarcado para uma máquina; não substitui um Data Warehouse multiusuário concorrente nem um cluster Spark para dezenas de terabytes.",
    topicIds: [
      "ed-apache-parquet-na-pratica",
      "ed-processamento-em-maquina-unica",
      "ed-pipelines-para-ml-e-feature-stores",
    ],
  },
  {
    id: "ed-cert-aws-dea-c01",
    kind: "certificacao",
    title: "AWS Certified Data Engineer - Associate (DEA-C01)",
    provider: "Amazon Web Services",
    url: "https://aws.amazon.com/certification/certified-data-engineer-associate/",
    lang: "en",
    cost: "pago",
    level: "intermediario",
    focus:
      "Certificação oficial que avalia ingestão e transformação, gestão de armazenamento (S3, Glue, Redshift, Lake Formation), operação de pipelines e segurança/governança na AWS.",
    bestFor:
      "Quem já domina os fundamentos do roadmap e mira equipes que operam plataformas analíticas sobre AWS.",
    caveat:
      "Prova paga e específica dos serviços da AWS; o guia oficial é gratuito e ótimo para revisar lacunas, mas a prova exige prática nos serviços do provedor.",
    topicIds: [
      "ed-armazenamento-de-objetos",
      "ed-data-warehouses-na-nuvem",
      "ed-cifragem-segredos-e-auditoria",
      "ed-certificacoes-e-estudo-continuo",
    ],
  },
  {
    id: "ed-cert-gcp-pde",
    kind: "certificacao",
    title: "Google Cloud Professional Data Engineer",
    provider: "Google Cloud",
    url: "https://cloud.google.com/learn/certification/data-engineer",
    lang: "en",
    cost: "pago",
    level: "avancado",
    focus:
      "Certificação oficial focada em desenho de sistemas de dados, processamento em lote e fluxo (BigQuery, Dataflow, Pub/Sub), confiabilidade, segurança e custo no Google Cloud.",
    bestFor:
      "Engenheiros de dados plenos que trabalham ou pretendem trabalhar com BigQuery e o ecossistema analítico do Google Cloud.",
    caveat:
      "Exame pago voltado à arquitetura no GCP; estude os padrões gerais do roadmap primeiro para não ficar preso a nomes de produtos.",
    topicIds: [
      "ed-data-warehouses-na-nuvem",
      "ed-otimizacao-de-consultas-analiticas",
      "ed-arquitetura-de-plataforma-no-quadro",
      "ed-certificacoes-e-estudo-continuo",
    ],
  },
  {
    id: "ed-cert-databricks-de-associate",
    kind: "certificacao",
    title: "Databricks Certified Data Engineer Associate",
    provider: "Databricks",
    url: "https://www.databricks.com/learn/certification/data-engineer-associate",
    lang: "en",
    cost: "pago",
    level: "intermediario",
    focus:
      "Certificação oficial sobre arquitetura Lakehouse, Apache Spark, Delta Lake, pipelines incrementais, governança de catálogo e produção de jobs na plataforma Databricks.",
    bestFor:
      "Quem trabalha com Spark e Delta Lake e quer validar conhecimento prático de Lakehouse em uma prova reconhecida pelo mercado.",
    caveat:
      "Prova paga com parte significativa voltada a recursos próprios da plataforma; combine o guia oficial com prática aberta em Spark e Delta/Iceberg.",
    topicIds: [
      "ed-formatos-de-tabela-abertos",
      "ed-spark-com-iceberg-e-delta",
      "ed-catalogos-e-manutencao-de-tabelas",
      "ed-certificacoes-e-estudo-continuo",
    ],
  },
];
