import type { QuestionCategory } from "@/domain/content";

export const QUESTION_CATEGORIES: { id: QuestionCategory; label: string }[] = [
  { id: "ed-fundamentos", label: "Fundamentos, formatos e Python de dados" },
  { id: "ed-sql-modelagem", label: "SQL analítico e modelagem dimensional" },
  { id: "ed-ingestao", label: "Ingestão, APIs e captura de mudanças (CDC)" },
  { id: "ed-armazenamento", label: "Parquet, Lakehouse e Data Warehouses" },
  { id: "ed-transformacao", label: "Transformação modular e dbt" },
  { id: "ed-orquestracao", label: "Orquestração, Airflow, Dagster e backfill" },
  { id: "ed-escala-streaming", label: "Spark distribuído, Kafka e streaming" },
  { id: "ed-qualidade-governanca", label: "Qualidade, linhagem, LGPD e FinOps" },
  { id: "ed-arquitetura-carreira", label: "Arquitetura de dados e comportamental" },
];
