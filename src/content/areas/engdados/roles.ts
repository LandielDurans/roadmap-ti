import type { Role } from "@/domain/content";

// Sete cargos de Engenharia de dados. Sem remuneração: foco no que o cargo faz e como comprovar.
export const ROLES: Role[] = [
  {
    id: "ed-engenheiro-dados-junior",
    name: "Engenheiro(a) de Dados Júnior",
    tag: "Porta de entrada",
    description:
      "Constrói e mantém rotinas de ingestão, limpeza em Python, transformações em SQL ou dbt e DAGs já estruturados. Investiga falhas de carga diária, corrige registros rejeitados e garante que as tabelas publicadas cheguem no prazo.",
    coreTopicIds: [
      "ed-formatos-de-texto-e-codificacao",
      "ed-python-idempotencia-e-erros",
      "ed-sql-ctes-e-janelas",
      "ed-sql-qualidade-e-reconciliacao",
      "ed-dbt-estrutura-e-camadas",
      "ed-airflow-fundamentos",
    ],
    portfolioProjectIds: [
      "ed-p01-limpeza-e-reconciliacao-fluvial",
      "ed-p02-lago-colunar-em-minio",
      "ed-p04-modelo-dimensional-fluvial",
    ],
    entryTips: [
      "Mostre um pipeline local que rode duas vezes sobre o mesmo dia e prove por consulta SQL que nenhum registro foi duplicado.",
      "Treine explicar em voz alta como evita fan-out em junções e como deduplica eventos usando `ROW_NUMBER()`.",
      "Leve um exemplo real de erro de codificação, fuso horário ou campo nulo que você tratou com fila de quarentena.",
    ],
  },
  {
    id: "ed-analytics-engineer",
    name: "Analytics Engineer",
    tag: "Modelagem / dbt",
    description:
      "Faz a ponte entre engenharia de dados e análise de negócio. Modela tabelas fato e dimensões conformadas, organiza projetos dbt em camadas, escreve testes de qualidade e centraliza métricas na camada semântica para que todos os painéis batam.",
    coreTopicIds: [
      "ed-tabelas-fato-e-grao",
      "ed-dimensoes-e-chaves-substitutas",
      "ed-historico-em-dimensoes-scd",
      "ed-dbt-estrutura-e-camadas",
      "ed-materializacoes-e-incrementais",
      "ed-testes-e-documentacao-no-dbt",
      "ed-camada-semantica-e-metricas",
    ],
    portfolioProjectIds: ["ed-p04-modelo-dimensional-fluvial", "ed-p09-plataforma-vigiada-e-lgpd"],
    entryTips: [
      "Apresente um projeto dbt com documentação gerada, testes de unicidade e integridade referencial e pelo menos um modelo incremental com janela de reprocessamento.",
      "Saiba declarar o grão de uma tabela fato antes de falar de ferramenta e justificar quando usar SCD Tipo 2 versus Tipo 1.",
      "Conte uma situação em que dois relatórios davam números diferentes e como você reconciliou a fórmula até a origem.",
    ],
  },
  {
    id: "ed-engenheiro-dados-pleno",
    name: "Engenheiro(a) de Dados Pleno",
    tag: "Pipelines / Lakehouse",
    description:
      "Projeta e opera pipelines completos de ponta a ponta: extração incremental e CDC, camadas em Lakehouse (Iceberg ou Delta), orquestração com backfills seguros, processamento distribuído em Spark e observabilidade com SLAs claros.",
    coreTopicIds: [
      "ed-cdc-captura-de-mudancas",
      "ed-pipelines-idempotentes-e-backfill",
      "ed-formatos-de-tabela-abertos",
      "ed-catalogos-e-manutencao-de-tabelas",
      "ed-spark-shuffle-e-skew",
      "ed-observabilidade-de-dados",
    ],
    portfolioProjectIds: [
      "ed-p03-ingestao-api-e-cdc",
      "ed-p05-orquestracao-com-backfill",
      "ed-p06-lakehouse-iceberg-e-trino",
      "ed-p07-processamento-distribuido-spark",
    ],
    entryTips: [
      "Demonstre diagnóstico real de desempenho: leitura de plano físico, cura de skew no Spark ou redução de bytes escaneados por poda de partição.",
      "Explique como executa um backfill de 30 dias sem derrubar o banco transacional de origem nem misturar partições.",
      "Leve um relato de incidente de dado atrasado ou corrompido com triagem, comunicação aos consumidores e ação preventiva implementada.",
    ],
  },
  {
    id: "ed-engenheiro-streaming",
    name: "Engenheiro(a) de Dados em Tempo Real / Streaming",
    tag: "Eventos / Kafka / Flink",
    description:
      "Constrói pipelines de baixa latência para telemetria, monitoramento operacional e detecção quase instantânea. Desenha tópicos Kafka, contratos no Schema Registry, janelas em tempo de evento com watermarks e entrega idempotente para o Lakehouse.",
    coreTopicIds: [
      "ed-lote-versus-streaming",
      "ed-kafka-para-engenharia-de-dados",
      "ed-contratos-de-evento-e-schema-registry",
      "ed-tempo-de-evento-janelas-e-watermarks",
      "ed-processamento-de-fluxo-com-flink",
      "ed-arquiteturas-kappa-lambda-e-sink",
    ],
    portfolioProjectIds: ["ed-p03-ingestao-api-e-cdc", "ed-p08-telemetria-em-tempo-real"],
    entryTips: [
      "Mostre um pipeline de streaming que trate eventos fora de ordem e atrasados sem travar o consumidor, roteando mensagens inválidas para uma DLQ.",
      "Saiba defender quando o problema não precisa de streaming contínuo e quando micro-lote reduz o custo operacional.",
      "Domine a diferença entre garantia at-least-once com sink idempotente e processamento end-to-end exactly-once com checkpoints.",
    ],
  },
  {
    id: "ed-engenheiro-plataforma-dados",
    name: "Engenheiro(a) de Plataforma de Dados",
    tag: "Infraestrutura / Governança",
    description:
      "Constrói a base compartilhada que outras equipes usam para ingerir, transformar e consultar dados com segurança. Cuida de infraestrutura como código, CI/CD de dados, controle de acesso fino, OpenLineage, catálogos, LGPD e controle de custos (FinOps).",
    coreTopicIds: [
      "ed-linhagem-de-dados-openlineage",
      "ed-catalogos-e-descoberta",
      "ed-controle-de-acesso-em-plataformas",
      "ed-privacidade-lgpd-e-anonimizacao",
      "ed-finops-em-engenharia-de-dados",
      "ed-infraestrutura-de-dados-como-codigo",
      "ed-ci-cd-para-pipelines-de-dados",
    ],
    portfolioProjectIds: [
      "ed-p06-lakehouse-iceberg-e-trino",
      "ed-p09-plataforma-vigiada-e-lgpd",
      "ed-p10-plataforma-de-dados-completa",
    ],
    entryTips: [
      "Mostre provisionamento declarativo de buckets, permissões e banco analítico com proteção contra destruição acidental de dados.",
      "Demonstre um fluxo de CI que execute testes e comparação de saída (`data diff`) em ambiente efêmero antes de aprovar uma mudança SQL.",
      "Saiba explicar como executar uma exclusão exigida pela LGPD em tabelas Iceberg ou Delta sem deixar resíduos em snapshots antigos.",
    ],
  },
  {
    id: "ed-engenheiro-dados-ia",
    name: "Engenheiro(a) de Dados para IA e ML",
    tag: "ML / Feature Stores / IA",
    description:
      "Prepara dados estruturados e não estruturados para treino, avaliação e inferência de modelos. Garante consistência entre features offline e online, elimina vazamento temporal com junções point-in-time e versiona pipelines de documentos com linhagem.",
    coreTopicIds: [
      "ed-historico-em-dimensoes-scd",
      "ed-arquiteturas-kappa-lambda-e-sink",
      "ed-linhagem-de-dados-openlineage",
      "ed-privacidade-lgpd-e-anonimizacao",
      "ed-pipelines-para-ml-e-feature-stores",
      "ed-dados-nao-estruturados-para-ia",
    ],
    portfolioProjectIds: [
      "ed-p08-telemetria-em-tempo-real",
      "ed-p09-plataforma-vigiada-e-lgpd",
      "ed-p10-plataforma-de-dados-completa",
    ],
    entryTips: [
      "Explique com um exemplo concreto de data como uma junção simples gera vazamento temporal no treino e como a junção `ASOF` resolve o problema.",
      "Mostre um pipeline incremental de documentos que registre versão, hash de origem e remova trechos derivados quando um arquivo é revogado.",
      "Combine domínio de contratos de dados com noção clara de como ciência e engenharia de IA consomem os artefatos produzidos.",
    ],
  },
  {
    id: "ed-arquiteto-dados",
    name: "Arquiteto(a) de Dados",
    tag: "Desenho / Estratégia",
    description:
      "Define a arquitetura da plataforma de dados em médio e longo prazo: escolhe entre Data Warehouse, Lakehouse ou modelo híbrido, estabelece contratos entre domínios, projeta segurança, privacidade e orçamento e documenta decisões em ADRs.",
    coreTopicIds: [
      "ed-arquitetura-dw-versus-lakehouse",
      "ed-contratos-de-dados",
      "ed-controle-de-acesso-em-plataformas",
      "ed-privacidade-lgpd-e-anonimizacao",
      "ed-finops-em-engenharia-de-dados",
      "ed-arquitetura-de-plataforma-no-quadro",
    ],
    portfolioProjectIds: [
      "ed-p06-lakehouse-iceberg-e-trino",
      "ed-p09-plataforma-vigiada-e-lgpd",
      "ed-p10-plataforma-de-dados-completa",
    ],
    entryTips: [
      "Leve pelo menos dois ADRs escritos por você comparando alternativas concretas (ex.: DuckDB vs Spark ou DW gerenciado vs Iceberg) com critérios de volume, equipe e custo.",
      "Treine conduzir um desenho de plataforma no quadro começando por requisitos de latência, volume diário, retenção e LGPD antes de nomear ferramentas.",
      "Mostre como evita superengenharia: justificar por que não subir Kafka ou Spark num cenário pequeno pesa tanto quanto saber escalar.",
    ],
  },
];
