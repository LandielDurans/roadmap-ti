import type { Phase } from "@/domain/content";

export const PHASES: Phase[] = [
  {
    id: "ed-fase-0",
    order: 0,
    code: "GALERIA 0",
    title: "Primeiros passos na engenharia de dados",
    short: "Primeiros passos",
    description:
      "O papel de quem entrega dados confiáveis, anatomia de um pipeline, inspeção no terminal, formatos de texto, fusos horários e projeto reproduzível.",
    outcomes: [
      "Você diferencia o trabalho de engenharia de dados do trabalho de banco transacional e de análise.",
      "Você inspeciona arquivos CSV e JSONL grandes no terminal antes de carregá-los em código.",
      "Você normaliza datas com fuso para UTC e gera chaves determinísticas sem perder registros.",
      "Você organiza um projeto Python versionado em Git com ambiente isolado e segredos fora do código.",
    ],
    milestoneProjectIds: ["ed-p01-limpeza-e-reconciliacao-fluvial"],
  },
  {
    id: "ed-fase-1",
    order: 1,
    code: "GALERIA 1",
    title: "Python e SQL para pipelines confiáveis",
    short: "Python e SQL",
    description:
      "Processamento em fluxo sem estourar memória, validação com fila de rejeitados, carga idempotente, SQL analítico com janelas, reconciliação e testes.",
    outcomes: [
      "Você processa arquivos linha a linha com geradores em Python e separa registros inválidos com motivo.",
      "Você roda a carga do mesmo dia duas vezes e prova que nenhum registro foi duplicado.",
      "Você deduplica eventos e calcula o estado mais recente em SQL usando CTEs e funções de janela.",
      "Você escreve consultas de reconciliação e testes em pytest que pegam regressão de esquema.",
    ],
    milestoneProjectIds: ["ed-p01-limpeza-e-reconciliacao-fluvial"],
  },
  {
    id: "ed-fase-2",
    order: 2,
    code: "GALERIA 2",
    title: "Formatos colunares e armazenamento analítico",
    short: "Formatos e storage",
    description:
      "Armazenamento orientado a colunas, Parquet, Arrow e Avro, buckets de objetos, particionamento, arquivos pequenos e camadas bronze, prata e ouro.",
    outcomes: [
      "Você explica por que consultas analíticas leem muito menos disco em Parquet do que em CSV.",
      "Você organiza dados em armazenamento de objetos com camadas imutáveis e política de ciclo de vida.",
      "Você diagnostica o problema de arquivos pequenos e escolhe chaves de partição sem criar milhares de pastas.",
    ],
    milestoneProjectIds: ["ed-p02-lago-colunar-em-minio"],
  },
  {
    id: "ed-fase-3",
    order: 3,
    code: "GALERIA 3",
    title: "Ingestão de dados em lote e captura de mudanças",
    short: "Ingestão e CDC",
    description:
      "Cargas completas e incrementais, consumo resiliente de APIs, extração segura de bancos transacionais, CDC com Debezium, dlt/Airbyte e evolução de esquema.",
    outcomes: [
      "Você escolhe entre carga completa, incremental por marca d'água e CDC conforme o comportamento da origem.",
      "Você consome APIs paginadas respeitando limite de taxa, retentativa e salvamento de estado.",
      "Você configura captura de mudanças (CDC) lendo o log do banco sem onerar a aplicação transacional.",
      "Você recebe arquivos de parceiros em zona de pouso com conferência de manifesto e tratamento de coluna nova.",
    ],
    milestoneProjectIds: ["ed-p03-ingestao-api-e-cdc"],
  },
  {
    id: "ed-fase-4",
    order: 4,
    code: "GALERIA 4",
    title: "Modelagem dimensional e analítica",
    short: "Modelagem analítica",
    description:
      "Passagem do modelo transacional para o analítico, declaração de grão, fatos e dimensões, histórico SCD, esquema estrela, tabelas largas e Data Vault.",
    outcomes: [
      "Você declara o grão de uma tabela fato antes de escrever qualquer consulta de transformação.",
      "Você modela dimensões conformadas com chaves substitutas e preserva histórico com SCD Tipo 2.",
      "Você decide entre esquema estrela, floco de neve e tabela larga desnormalizada medindo custo e simplicidade.",
    ],
    milestoneProjectIds: ["ed-p04-modelo-dimensional-fluvial"],
  },
  {
    id: "ed-fase-5",
    order: 5,
    code: "GALERIA 5",
    title: "Transformação modular e engenharia de analytics (dbt)",
    short: "Transformação (dbt)",
    description:
      "ETL versus ELT, estrutura de camadas no dbt, materializações e modelos incrementais, testes automatizados, macros e camada semântica.",
    outcomes: [
      "Você estrutura um projeto dbt em staging, intermediate e marts com dependências explícitas.",
      "Você transforma uma carga total em modelo incremental seguro com janela de reprocessamento.",
      "Você publica documentação viva e testes de integridade que rodam junto de cada mudança SQL.",
      "Você centraliza métricas de negócio em uma camada semântica para evitar números divergentes entre painéis.",
    ],
    milestoneProjectIds: ["ed-p04-modelo-dimensional-fluvial"],
  },
  {
    id: "ed-fase-6",
    order: 6,
    code: "GALERIA 6",
    title: "Orquestração de pipelines de dados",
    short: "Orquestração",
    description:
      "Grafos de dependência (DAGs), contêineres para jobs de dados, Apache Airflow, backfill seguro, orquestração orientada a ativos com Dagster e concorrência.",
    outcomes: [
      "Você empacota um job de dados em contêiner com dependências travadas e configuração por ambiente.",
      "Você escreve DAGs no Airflow usando intervalos lógicos para que cada execução seja determinística.",
      "Você executa backfills de histórico sem duplicar linhas nem derrubar bancos ou APIs de origem.",
      "Você compara orquestração baseada em tarefas com orquestração orientada a ativos no Dagster.",
    ],
    milestoneProjectIds: ["ed-p05-orquestracao-com-backfill"],
  },
  {
    id: "ed-fase-7",
    order: 7,
    code: "GALERIA 7",
    title: "Motores analíticos, Lakehouse e Data Warehouses",
    short: "Lakehouse e DW",
    description:
      "DuckDB e Polars em máquina única, Data Warehouses na nuvem, Trino e ClickHouse, Apache Iceberg e Delta Lake, manutenção de tabelas e otimização de consultas.",
    outcomes: [
      "Você processa gigabytes de Parquet em uma única máquina com DuckDB e Polars antes de subir um cluster.",
      "Você opera tabelas Apache Iceberg ou Delta Lake com transações ACID, viagem no tempo e compactação.",
      "Você lê planos de consulta analítica e reduz volume escaneado com particionamento e clusterização.",
      "Você defende a escolha entre Data Warehouse, Data Lake e Lakehouse com base em volume, equipe e custo.",
    ],
    milestoneProjectIds: ["ed-p06-lakehouse-iceberg-e-trino"],
  },
  {
    id: "ed-fase-8",
    order: 8,
    code: "GALERIA 8",
    title: "Processamento distribuído em larga escala (Apache Spark)",
    short: "Spark distribuído",
    description:
      "Princípios de computação distribuída, arquitetura do Spark, PySpark, diagnóstico de shuffle e skew, gestão de memória, AQE e integração com Lakehouse.",
    outcomes: [
      "Você lê a interface do Spark e liga um estágio lento ao plano físico e ao volume de shuffle.",
      "Você escreve transformações em PySpark com expressões nativas evitando gargalos de UDFs em Python.",
      "Você corrige inclinação de dados (skew) e aplica broadcast join para destravar jobs que falham por memória.",
      "Você grava e atualiza tabelas Iceberg ou Delta com MERGE distribuído e testes locais reproduzíveis.",
    ],
    milestoneProjectIds: ["ed-p07-processamento-distribuido-spark"],
  },
  {
    id: "ed-fase-9",
    order: 9,
    code: "GALERIA 9",
    title: "Streaming e processamento de eventos em tempo real",
    short: "Streaming",
    description:
      "Lote versus streaming, Apache Kafka, Schema Registry, tempo de evento, janelas e watermarks, Flink e Structured Streaming, arquiteturas Lambda e Kappa.",
    outcomes: [
      "Você decide quando o negócio precisa mesmo de streaming e quando micro-lote ou lote resolve melhor.",
      "Você projeta tópicos Kafka com partições, chaves de ordenação e contratos validados no Schema Registry.",
      "Você trata eventos atrasados e fora de ordem com janelas temporais e watermarks.",
      "Você entrega dados do fluxo para o Lakehouse com checkpoints, sinks idempotentes e fila de mortos (DLQ).",
    ],
    milestoneProjectIds: ["ed-p08-telemetria-em-tempo-real"],
  },
  {
    id: "ed-fase-10",
    order: 10,
    code: "GALERIA 10",
    title: "Qualidade, contratos, linhagem e observabilidade de dados",
    short: "Qualidade e linhagem",
    description:
      "Contratos de dados, portões automatizados de qualidade, observabilidade de frescor e volume, linhagem com OpenLineage, catálogos e resposta a incidentes.",
    outcomes: [
      "Você estabelece contratos de dados com esquema, frescor e dono antes que quebras cheguem aos painéis.",
      "Você implanta portões de qualidade que barram lotes corrompidos antes de sobrescrever a tabela publicada.",
      "Você rastreia linhagem ponta a ponta com OpenLineage e avalia impacto antes de alterar uma coluna.",
      "Você conduz incidentes de dados com triagem de atraso, aviso claro aos consumidores e pós-incidente.",
    ],
    milestoneProjectIds: ["ed-p09-plataforma-vigiada-e-lgpd"],
  },
  {
    id: "ed-fase-11",
    order: 11,
    code: "GALERIA 11",
    title: "Governança, segurança, privacidade e custo (FinOps)",
    short: "Segurança e FinOps",
    description:
      "Controle de acesso fino, LGPD e exclusão no Lakehouse, cifragem e segredos, FinOps em plataformas de dados, infraestrutura como código e CI/CD de dados.",
    outcomes: [
      "Você aplica controle de acesso por papel, linha e mascaramento dinâmico de colunas sensíveis.",
      "Você implementa retenção, pseudonimização e exclusão de titulares conforme a LGPD em tabelas analíticas.",
      "Você identifica consultas caras e tabelas ociosas, atribuindo custo por domínio com etiquetas.",
      "Você publica mudanças em SQL e DAGs via CI/CD com ambientes efêmeros e conferência de diferença nos dados.",
    ],
    milestoneProjectIds: [
      "ed-p09-plataforma-vigiada-e-lgpd",
      "ed-p10-plataforma-de-dados-completa",
    ],
  },
  {
    id: "ed-fase-12",
    order: 12,
    code: "GALERIA 12",
    title: "Dados para IA/ML, arquitetura e carreira",
    short: "IA, desenho e carreira",
    description:
      "Feature stores e junções sem vazamento temporal, pipelines de documentos para IA, desenho de arquitetura no quadro, certificações, portfólio e entrevista.",
    outcomes: [
      "Você constrói conjuntos de treino com junções point-in-time sem vazar informação do futuro.",
      "Você projeta pipelines de dados não estruturados com versionamento e linhagem para sistemas de IA.",
      "Você defende uma arquitetura de plataforma de dados no quadro com estimativa de volume e ADR.",
      "Você apresenta um portfólio reproduzível e conduz entrevistas de SQL, Python, modelagem e incidentes.",
    ],
    milestoneProjectIds: ["ed-p10-plataforma-de-dados-completa"],
  },
];
