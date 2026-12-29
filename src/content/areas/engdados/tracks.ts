import type { Track } from "@/domain/content";

export const TRACKS: Track[] = [
  {
    id: "ed-fund",
    label: "Fundamentos & Ambiente",
    description:
      "O papel da área, anatomia de pipelines, terminal, formatos de texto, fusos, Git e contêineres.",
    color: "#6ee7b7",
    icon: "terminalBox",
  },
  {
    id: "ed-py",
    label: "Python para Dados",
    description:
      "Iteradores em memória, validação de esquema, carga idempotente, testes com pytest e PySpark.",
    color: "#fde047",
    icon: "braces",
  },
  {
    id: "ed-sql",
    label: "SQL & Transformação",
    description:
      "SQL analítico, janelas, reconciliação, dbt, modelos incrementais, camada semântica e desempenho.",
    color: "#7dd3fc",
    icon: "table",
  },
  {
    id: "ed-mod",
    label: "Modelagem Analítica",
    description:
      "Camadas bronze, prata e ouro, grão, tabelas fato, dimensões SCD, esquema estrela e Data Vault.",
    color: "#c4b5fd",
    icon: "layers",
  },
  {
    id: "ed-ing",
    label: "Ingestão & Integração",
    description:
      "Carga incremental, APIs HTTP, extração de bancos, CDC com Debezium, dlt, Airbyte e webhooks.",
    color: "#fdba74",
    icon: "plug",
  },
  {
    id: "ed-arm",
    label: "Armazenamento & Lakehouse",
    description:
      "Parquet, Arrow, Avro, armazenamento de objetos, particionamento, Iceberg, Delta, Trino e DWs.",
    color: "#5eead4",
    icon: "disk",
  },
  {
    id: "ed-orq",
    label: "Orquestração & Escala",
    description:
      "Airflow, Dagster, backfills, DuckDB e Polars, Apache Spark distribuído e infraestrutura como código.",
    color: "#a5b4fc",
    icon: "pipeline",
  },
  {
    id: "ed-str",
    label: "Streaming & Eventos",
    description:
      "Kafka, Schema Registry, tempo de evento, watermarks, Flink, Structured Streaming e DLQ.",
    color: "#fda4af",
    icon: "activity",
  },
  {
    id: "ed-qual",
    label: "Qualidade, Governança & Custo",
    description:
      "Contratos de dados, observabilidade, OpenLineage, catálogos, acesso fino, LGPD e FinOps.",
    color: "#86efac",
    icon: "shield",
  },
  {
    id: "ed-car",
    label: "IA, Arquitetura & Carreira",
    description:
      "CI/CD de dados, feature stores, dados para IA, desenho no quadro, certificações e entrevista.",
    color: "#cbd5e1",
    icon: "briefcase",
  },
];
