import type { GlossaryTerm } from "@/domain/content";

// Ordem alfabética estrita por `term` (sem acento, minúsculas). Definições originais pelo ângulo de Engenharia de dados.
export const GLOSSARY: GlossaryTerm[] = [
  {
    id: "ed-abac",
    term: "ABAC",
    expansion: "Attribute-Based Access Control",
    definition:
      "Modelo de autorização em plataformas de dados que libera ou mascara colunas e linhas com base em etiquetas (como `pii` ou `regiao`), reduzindo a explosão de papéis manuais.",
    topicIds: ["ed-controle-de-acesso-em-plataformas"],
    seeAlso: ["ed-rbac", "ed-rls", "ed-mascaramento-dinamico"],
  },
  {
    id: "ed-acid-lakehouse",
    term: "ACID no Lakehouse",
    expansion: "Atomicity, Consistency, Isolation, Durability",
    definition:
      "Garantia trazida por formatos como Iceberg e Delta sobre armazenamento de objetos para que leitores nunca vejam escritas parciais nem arquivos corrompidos durante cargas concorrentes.",
    topicIds: ["ed-formatos-de-tabela-abertos"],
    seeAlso: ["ed-apache-iceberg", "ed-delta-lake", "ed-snapshot-tabela"],
  },
  {
    id: "ed-adr",
    term: "ADR",
    expansion: "Architecture Decision Record",
    definition:
      "Documento curto e versionado no repositório que registra o contexto, as alternativas avaliadas e os trade-offs de uma decisão de plataforma de dados (como escolher DW ou Lakehouse).",
    topicIds: ["ed-arquitetura-de-plataforma-no-quadro"],
    seeAlso: ["ed-lakehouse", "ed-data-warehouse"],
  },
  {
    id: "ed-airbyte",
    term: "Airbyte",
    definition:
      "Plataforma aberta de conectores para sincronizar bancos, APIs e arquivos em destinos analíticos com modos incrementais padronizados e controle de estado.",
    topicIds: ["ed-ferramentas-de-ingestao-abertas"],
    seeAlso: ["ed-dlt", "ed-carga-incremental"],
  },
  {
    id: "ed-allowed-lateness",
    term: "Allowed lateness",
    definition:
      "Janela extra de tolerância após a passagem da watermark em que o motor de streaming ainda aceita eventos atrasados e recalcula a agregação da janela correspondente.",
    topicIds: ["ed-tempo-de-evento-janelas-e-watermarks"],
    seeAlso: ["ed-watermark-streaming", "ed-event-time"],
  },
  {
    id: "ed-analytics-engineering",
    term: "Analytics Engineering",
    definition:
      "Disciplina que aplica versionamento, testes automatizados, modularidade e documentação de software à camada de transformação SQL e modelagem analítica.",
    topicIds: ["ed-elt-versus-etl", "ed-dbt-estrutura-e-camadas"],
    seeAlso: ["ed-dbt", "ed-camada-semantica"],
  },
  {
    id: "ed-anti-join",
    term: "Anti-join",
    definition:
      "Consulta SQL (`LEFT JOIN ... WHERE IS NULL` ou `NOT EXISTS`) usada em reconciliação de pipelines para localizar chaves órfãs, registros perdidos ou dias faltantes entre camadas.",
    topicIds: ["ed-sql-qualidade-e-reconciliacao"],
    seeAlso: ["ed-reconciliacao-de-dados", "ed-chave-orfa"],
  },
  {
    id: "ed-apache-airflow",
    term: "Apache Airflow",
    definition:
      "Orquestrador aberto em Python que agenda, monitora e reexecuta pipelines de dados descritos como grafos acíclicos dirigidos (DAGs) parametrizados por intervalos lógicos.",
    topicIds: ["ed-airflow-fundamentos", "ed-por-que-orquestrar"],
    seeAlso: ["ed-dag", "ed-backfill", "ed-dagster"],
  },
  {
    id: "ed-apache-arrow",
    term: "Apache Arrow",
    definition:
      "Especificação aberta de formato colunar em memória que permite trocar tabelas entre Python, DuckDB, Polars e Spark sem cópia nem serialização custosa (zero-copy).",
    topicIds: ["ed-apache-arrow-e-avro", "ed-processamento-em-maquina-unica"],
    seeAlso: ["ed-apache-parquet", "ed-polars", "ed-duckdb"],
  },
  {
    id: "ed-apache-avro",
    term: "Apache Avro",
    definition:
      "Formato binário compacto orientado a linhas com esquema definido em JSON, amplamente adotado em eventos de streaming e Kafka pela facilidade de evolução de esquema.",
    topicIds: ["ed-apache-arrow-e-avro", "ed-contratos-de-evento-e-schema-registry"],
    seeAlso: ["ed-schema-registry", "ed-apache-parquet"],
  },
  {
    id: "ed-apache-flink",
    term: "Apache Flink",
    definition:
      "Motor distribuído de processamento contínuo stateful que trata lote como caso especial de fluxo, oferecendo janelas em tempo de evento, watermarks e checkpoints com baixa latência.",
    topicIds: ["ed-processamento-de-fluxo-com-flink"],
    seeAlso: ["ed-checkpoint-streaming", "ed-watermark-streaming", "ed-apache-kafka"],
  },
  {
    id: "ed-apache-iceberg",
    term: "Apache Iceberg",
    definition:
      "Formato aberto de tabela para Lakehouse que adiciona metadados de snapshot, transações ACID, hidden partitioning, evolução de esquema e viagem no tempo sobre arquivos Parquet.",
    topicIds: ["ed-formatos-de-tabela-abertos", "ed-catalogos-e-manutencao-de-tabelas"],
    seeAlso: ["ed-delta-lake", "ed-hidden-partitioning", "ed-time-travel"],
  },
  {
    id: "ed-apache-kafka",
    term: "Apache Kafka",
    definition:
      "Plataforma distribuída de log imutável particionado que desacopla produtores e consumidores de eventos em pipelines de streaming e CDC com retenção configurável.",
    topicIds: ["ed-kafka-para-engenharia-de-dados"],
    seeAlso: ["ed-offset-kafka", "ed-consumer-group", "ed-schema-registry"],
  },
  {
    id: "ed-apache-parquet",
    term: "Apache Parquet",
    definition:
      "Formato aberto de arquivo colunar binário organizado em row groups e páginas com estatísticas min/max no footer, otimizado para projeção de colunas e compressão analítica.",
    topicIds: ["ed-apache-parquet-na-pratica", "ed-linha-versus-coluna"],
    seeAlso: ["ed-row-group", "ed-predicate-pushdown", "ed-armazenamento-colunar"],
  },
  {
    id: "ed-apache-spark",
    term: "Apache Spark",
    definition:
      "Motor de processamento distribuído em memória composto por Driver e Executors, usado em engenharia de dados para transformar terabytes e executar `MERGE` em Lakehouses.",
    topicIds: ["ed-spark-arquitetura-e-planos", "ed-pyspark-dataframes-e-sql"],
    seeAlso: ["ed-catalyst", "ed-shuffle", "ed-aqe"],
  },
  {
    id: "ed-aqe",
    term: "AQE",
    expansion: "Adaptive Query Execution",
    definition:
      "Recurso do Apache Spark que reotimiza o plano físico em tempo de execução usando estatísticas reais pós-shuffle para unir partições pequenas, trocar para broadcast join e mitigar skew.",
    topicIds: ["ed-spark-memoria-e-aqe"],
    seeAlso: ["ed-data-skew", "ed-broadcast-join", "ed-shuffle"],
  },
  {
    id: "ed-armazenamento-colunar",
    term: "Armazenamento colunar",
    definition:
      "Organização física em que valores da mesma coluna ficam contíguos no disco, permitindo ler apenas as colunas consultadas e atingir alta compressão em cargas OLAP.",
    topicIds: ["ed-linha-versus-coluna"],
    seeAlso: ["ed-apache-parquet", "ed-olap", "ed-predicate-pushdown"],
  },
  {
    id: "ed-armazenamento-de-objetos",
    term: "Armazenamento de objetos",
    expansion: "Object Storage",
    definition:
      "Serviço imutável endereçado por bucket e prefixo (como S3, GCS e MinIO) que serve de base econômica e escalável para Data Lakes e Lakehouses, sem suporte a append in-place.",
    topicIds: ["ed-armazenamento-de-objetos"],
    seeAlso: ["ed-minio", "ed-pequenos-arquivos", "ed-lakehouse"],
  },
  {
    id: "ed-arquitetura-kappa",
    term: "Arquitetura Kappa",
    definition:
      "Desenho em que todo processamento passa por um único fluxo de streaming, substituindo a camada de lote separada pelo reprocessamento (replay) do log imutável de eventos.",
    topicIds: ["ed-arquiteturas-kappa-lambda-e-sink"],
    seeAlso: ["ed-arquitetura-lambda", "ed-apache-kafka"],
  },
  {
    id: "ed-arquitetura-lambda",
    term: "Arquitetura Lambda",
    definition:
      "Padrão que mantém duas trilhas paralelas — uma de lote para histórico completo e outra de streaming para baixa latência — exigindo reconciliar e manter a mesma regra em dois códigos.",
    topicIds: ["ed-arquiteturas-kappa-lambda-e-sink"],
    seeAlso: ["ed-arquitetura-kappa", "ed-lote-vs-streaming"],
  },
  {
    id: "ed-asof-join",
    term: "ASOF Join",
    definition:
      "Junção temporal que associa cada evento ao registro mais recente de outra tabela com timestamp anterior ou igual, essencial para montar conjuntos de treino de ML sem vazamento temporal.",
    topicIds: ["ed-pipelines-para-ml-e-feature-stores"],
    seeAlso: ["ed-vazamento-temporal", "ed-feature-store"],
  },
  {
    id: "ed-at-least-once",
    term: "At-least-once",
    definition:
      "Garantia de entrega em que nenhum evento se perde após falha, mas mensagens podem ser entregues mais de uma vez — exigindo sinks idempotentes ou deduplicação no destino.",
    topicIds: ["ed-processamento-de-fluxo-com-flink", "ed-arquiteturas-kappa-lambda-e-sink"],
    seeAlso: ["ed-exactly-once", "ed-idempotencia"],
  },
  {
    id: "ed-backfill",
    term: "Backfill",
    definition:
      "Reexecução controlada de um pipeline sobre partições ou datas passadas para corrigir lógica ou carregar histórico novo, respeitando a data lógica e limites de carga na origem.",
    topicIds: ["ed-pipelines-idempotentes-e-backfill"],
    seeAlso: ["ed-data-interval", "ed-idempotencia", "ed-apache-airflow"],
  },
  {
    id: "ed-backoff-com-jitter",
    term: "Backoff exponencial com jitter",
    definition:
      "Política de retentativa em ingestão de APIs que dobra o tempo de espera a cada erro 429/5xx somando variação aleatória para impedir que vários extratores sobrecarreguem a origem juntos.",
    topicIds: ["ed-ingestao-de-apis-rest"],
    seeAlso: ["ed-paginacao-por-cursor"],
  },
  {
    id: "ed-backpressure",
    term: "Backpressure",
    definition:
      "Sinal de resistência em pipelines de streaming quando um operador ou sink não acompanha a taxa de chegada de eventos, desacelerando etapas anteriores em vez de estourar a memória.",
    topicIds: ["ed-processamento-de-fluxo-com-flink"],
    seeAlso: ["ed-apache-flink", "ed-consumer-group"],
  },
  {
    id: "ed-broadcast-join",
    term: "Broadcast hash join",
    definition:
      "Estratégia do Spark que envia uma cópia da tabela pequena para todos os executores, evitando shuffle da tabela grande e eliminando gargalos de rede em junções com dimensões.",
    topicIds: ["ed-spark-shuffle-e-skew"],
    seeAlso: ["ed-shuffle", "ed-data-skew", "ed-aqe"],
  },
  {
    id: "ed-camada-bronze",
    term: "Camada bronze",
    definition:
      "Camada inicial do lago de dados que armazena os registros brutos de forma imutável e auditável com metadados de ingestão, permitindo reconstruir camadas superiores sem voltar à origem.",
    topicIds: ["ed-arquitetura-de-camadas"],
    seeAlso: ["ed-camada-prata", "ed-camada-ouro"],
  },
  {
    id: "ed-camada-ouro",
    term: "Camada ouro",
    definition:
      "Camada de consumo modelada para negócio (fatos, dimensões, tabelas agregadas ou OBT) com testes de qualidade rigorosos e SLA definido para painéis e modelos.",
    topicIds: ["ed-arquitetura-de-camadas", "ed-dbt-estrutura-e-camadas"],
    seeAlso: ["ed-camada-bronze", "ed-camada-prata", "ed-esquema-estrela"],
  },
  {
    id: "ed-camada-prata",
    term: "Camada prata",
    definition:
      "Camada intermediária em que os dados brutos são limpos, tipados, normalizados em UTC, deduplicados e conformados em formato colunar para múltiplos usos analíticos.",
    topicIds: ["ed-arquitetura-de-camadas"],
    seeAlso: ["ed-camada-bronze", "ed-camada-ouro"],
  },
  {
    id: "ed-camada-semantica",
    term: "Camada semântica",
    definition:
      "Camada declarativa acima dos marts que centraliza fórmulas oficiais de métricas, dimensões e entidades em código versionado para que todos os painéis exibam o mesmo número.",
    topicIds: ["ed-camada-semantica-e-metricas"],
    seeAlso: ["ed-dbt", "ed-analytics-engineering"],
  },
  {
    id: "ed-carga-completa",
    term: "Carga completa",
    expansion: "Full Load",
    definition:
      "Estratégia de ingestão que extrai e substitui toda a tabela a cada execução; simples e imune a perdas por exclusão, recomendada quando o volume cabe confortavelmente na janela.",
    topicIds: ["ed-estrategias-de-carga"],
    seeAlso: ["ed-carga-incremental", "ed-cdc"],
  },
  {
    id: "ed-carga-incremental",
    term: "Carga incremental",
    definition:
      "Estratégia que extrai apenas registros novos ou modificados desde a última marca d'água, reduzindo I/O e tempo de janela em tabelas que crescem continuamente.",
    topicIds: ["ed-estrategias-de-carga", "ed-materializacoes-e-incrementais"],
    seeAlso: ["ed-carga-completa", "ed-watermark-lote", "ed-lookback"],
  },
  {
    id: "ed-catalogo-de-dados",
    term: "Catálogo de dados",
    definition:
      "Portal de governança e descoberta (como OpenMetadata ou DataHub) que reúne metadados, donos, glossário de negócio, classificação PII e linhagem dos ativos da plataforma.",
    topicIds: ["ed-catalogos-e-descoberta"],
    seeAlso: ["ed-catalogo-lakehouse", "ed-openlineage"],
  },
  {
    id: "ed-catalogo-lakehouse",
    term: "Catálogo de Lakehouse",
    definition:
      "Serviço técnico (como Iceberg REST Catalog, Nessie, Polaris, Glue ou Unity) que mantém o ponteiro atômico para o snapshot atual de cada tabela e coordena commits concorrentes.",
    topicIds: ["ed-catalogos-e-manutencao-de-tabelas", "ed-formatos-de-tabela-abertos"],
    seeAlso: ["ed-apache-iceberg", "ed-catalogo-de-dados"],
  },
  {
    id: "ed-catalyst",
    term: "Catalyst",
    definition:
      "Otimizador de consultas do Apache Spark que transforma o plano lógico em plano físico otimizado aplicando predicate pushdown, poda de colunas e seleção de estratégia de junção.",
    topicIds: ["ed-spark-arquitetura-e-planos"],
    seeAlso: ["ed-apache-spark", "ed-lazy-evaluation"],
  },
  {
    id: "ed-cdc",
    term: "CDC",
    expansion: "Change Data Capture",
    definition:
      "Técnica de ingestão que lê diretamente o log transacional do banco (WAL ou binlog) para capturar inserções, atualizações e exclusões em baixa latência sem consultar tabelas de produção.",
    topicIds: ["ed-cdc-captura-de-mudancas"],
    seeAlso: ["ed-debezium", "ed-replication-slot", "ed-tombstone"],
  },
  {
    id: "ed-chave-orfa",
    term: "Chave órfã",
    definition:
      "Identificador em uma tabela fato ou staging que não encontra correspondência na dimensão de referência, sinalizando falha de integridade ou atraso na carga da dimensão.",
    topicIds: ["ed-sql-qualidade-e-reconciliacao"],
    seeAlso: ["ed-anti-join", "ed-reconciliacao-de-dados"],
  },
  {
    id: "ed-chave-substituta",
    term: "Chave substituta",
    expansion: "Surrogate Key",
    definition:
      "Identificador artificial (sequencial ou hash determinístico) usado em dimensões para desacoplar o modelo analítico das chaves de origem e suportar múltiplas versões no SCD Tipo 2.",
    topicIds: ["ed-dimensoes-e-chaves-substitutas"],
    seeAlso: ["ed-scd-tipo-2", "ed-dimensao-conformada"],
  },
  {
    id: "ed-checkpoint-streaming",
    term: "Checkpoint",
    definition:
      "Foto periódica e consistente do estado dos operadores e dos offsets consumidos em um job de streaming (Flink ou Spark), permitindo retomar após falha sem perder o estado acumulado.",
    topicIds: ["ed-processamento-de-fluxo-com-flink"],
    seeAlso: ["ed-apache-flink", "ed-exactly-once"],
  },
  {
    id: "ed-clickhouse",
    term: "ClickHouse",
    definition:
      "Banco colunar OLAP aberto da família MergeTree projetado para agregações analíticas interativas de altíssima taxa e baixa latência sobre grandes volumes de eventos.",
    topicIds: ["ed-motores-olap-e-federacao"],
    seeAlso: ["ed-olap", "ed-trino"],
  },
  {
    id: "ed-clusterizacao",
    term: "Clusterização",
    expansion: "Clustering / Z-ordering",
    definition:
      "Ordenação física dos dados dentro das partições por colunas frequentemente filtradas, estreitando os intervalos min/max dos arquivos para que o motor salte mais blocos.",
    topicIds: ["ed-otimizacao-de-consultas-analiticas"],
    seeAlso: ["ed-poda-de-particao", "ed-predicate-pushdown"],
  },
  {
    id: "ed-compactacao",
    term: "Compactação",
    expansion: "Compaction",
    definition:
      "Rotina de manutenção em Data Lakes e Lakehouses que reescreve muitos arquivos pequenos em poucos arquivos maiores e bem ordenados para restaurar a velocidade de leitura.",
    topicIds: ["ed-particionamento-e-pequenos-arquivos", "ed-catalogos-e-manutencao-de-tabelas"],
    seeAlso: ["ed-pequenos-arquivos", "ed-expire-snapshots"],
  },
  {
    id: "ed-consumer-group",
    term: "Consumer group",
    definition:
      "Conjunto de instâncias consumidoras no Kafka que dividem entre si a leitura das partições de um tópico, permitindo escalar processamento paralelo até o limite do número de partições.",
    topicIds: ["ed-kafka-para-engenharia-de-dados"],
    seeAlso: ["ed-apache-kafka", "ed-offset-kafka"],
  },
  {
    id: "ed-contrato-de-dados",
    term: "Contrato de dados",
    expansion: "Data Contract",
    definition:
      "Acordo versionado entre produtor e consumidor que formaliza esquema, tipos, regras semânticas, dono e SLA de frescor, validado automaticamente antes de publicar mudanças.",
    topicIds: ["ed-contratos-de-dados"],
    seeAlso: ["ed-schema-drift", "ed-wap"],
  },
  {
    id: "ed-copy-on-write",
    term: "Copy-on-Write (CoW)",
    definition:
      "Modo de escrita em Lakehouse onde qualquer `UPDATE` ou `DELETE` reescreve imediatamente os arquivos Parquet afetados, privilegiando leitura mais rápida ao custo de escrita mais pesada.",
    topicIds: ["ed-spark-com-iceberg-e-delta"],
    seeAlso: ["ed-merge-on-read", "ed-apache-iceberg"],
  },
  {
    id: "ed-crypto-shredding",
    term: "Crypto-shredding",
    definition:
      "Técnica para atender pedidos de exclusão da LGPD em dados imutáveis destruindo a chave criptográfica ou de mapeamento do titular, tornando seus registros históricos indecifráveis.",
    topicIds: ["ed-privacidade-lgpd-e-anonimizacao"],
    seeAlso: ["ed-pseudonimizacao", "ed-expire-snapshots"],
  },
  {
    id: "ed-cte",
    term: "CTE",
    expansion: "Common Table Expression",
    definition:
      "Bloco nomeado com `WITH` que divide transformações SQL complexas em etapas legíveis, facilitando deduplicação, mudança de grão e conferência de intermediários em pipelines.",
    topicIds: ["ed-sql-ctes-e-janelas"],
    seeAlso: ["ed-funcao-de-janela", "ed-fan-out"],
  },
  {
    id: "ed-dag",
    term: "DAG",
    expansion: "Directed Acyclic Graph",
    definition:
      "Grafo de tarefas ou ativos sem ciclos que define a ordem de execução, paralelismo e dependências de um pipeline de dados em orquestradores como Airflow e Dagster.",
    topicIds: ["ed-por-que-orquestrar", "ed-airflow-fundamentos"],
    seeAlso: ["ed-apache-airflow", "ed-dagster"],
  },
  {
    id: "ed-dagster",
    term: "Dagster",
    definition:
      "Orquestrador aberto orientado a ativos de dados (Software-Defined Assets) com partições declarativas, linhagem nativa e facilidade para testar pipelines localmente.",
    topicIds: ["ed-dagster-e-ativos-de-dados"],
    seeAlso: ["ed-apache-airflow", "ed-dag"],
  },
  {
    id: "ed-data-diff",
    term: "Data diff",
    definition:
      "Comparação automatizada entre linhas, chaves e agregados de uma tabela gerada em ambiente efêmero de CI e sua equivalente em produção antes de aprovar um pull request.",
    topicIds: ["ed-ci-cd-para-pipelines-de-dados"],
    seeAlso: ["ed-slim-ci", "ed-reconciliacao-de-dados"],
  },
  {
    id: "ed-data-interval",
    term: "Data interval",
    definition:
      "Janela temporal lógica (`data_interval_start` a `data_interval_end`) atribuída pelo Airflow a cada execução de DAG, usada no lugar do relógio atual para garantir reprocessamento determinístico.",
    topicIds: ["ed-airflow-fundamentos", "ed-pipelines-idempotentes-e-backfill"],
    seeAlso: ["ed-backfill", "ed-apache-airflow"],
  },
  {
    id: "ed-data-skew",
    term: "Data skew",
    definition:
      "Distribuição desigual de registros entre partições durante um shuffle distribuído, fazendo uma única tarefa do Spark demorar muito mais que as outras ou falhar por falta de memória.",
    topicIds: ["ed-spark-shuffle-e-skew"],
    seeAlso: ["ed-salting", "ed-broadcast-join", "ed-aqe"],
  },
  {
    id: "ed-data-vault",
    term: "Data Vault",
    definition:
      "Metodologia de modelagem em Hubs (chaves de negócio), Links (relacionamentos) e Satélites (atributos históricos) voltada à auditabilidade e carga paralela de múltiplas origens.",
    topicIds: ["ed-data-vault-e-modelagem-em-escala"],
    seeAlso: ["ed-esquema-estrela", "ed-obt"],
  },
  {
    id: "ed-data-warehouse",
    term: "Data Warehouse",
    definition:
      "Repositório analítico centralizado (como BigQuery, Snowflake ou Redshift) que separa armazenamento e computação elástica para atender consultas SQL concorrentes em grande escala.",
    topicIds: ["ed-data-warehouses-na-nuvem", "ed-arquitetura-dw-versus-lakehouse"],
    seeAlso: ["ed-lakehouse", "ed-olap"],
  },
  {
    id: "ed-dbt",
    term: "dbt",
    expansion: "data build tool",
    definition:
      "Ferramenta aberta de transformação que compila modelos SQL/Jinja, resolve o grafo de dependências via `ref()`, executa testes de dados e gera documentação e linhagem.",
    topicIds: ["ed-dbt-estrutura-e-camadas", "ed-testes-e-documentacao-no-dbt"],
    seeAlso: ["ed-analytics-engineering", "ed-slim-ci", "ed-camada-semantica"],
  },
  {
    id: "ed-debezium",
    term: "Debezium",
    definition:
      "Conjunto aberto de conectores CDC que lê logs de bancos como PostgreSQL e MySQL e publica cada alteração como evento estruturado contendo estado anterior, atual e operação.",
    topicIds: ["ed-cdc-captura-de-mudancas"],
    seeAlso: ["ed-cdc", "ed-replication-slot", "ed-tombstone"],
  },
  {
    id: "ed-delta-lake",
    term: "Delta Lake",
    definition:
      "Formato aberto de tabela para Lakehouse que registra transações ACID em um log JSON/Parquet (`_delta_log`), habilitando `MERGE`, evolução de esquema e viagem no tempo.",
    topicIds: ["ed-formatos-de-tabela-abertos", "ed-spark-com-iceberg-e-delta"],
    seeAlso: ["ed-apache-iceberg", "ed-acid-lakehouse", "ed-time-travel"],
  },
  {
    id: "ed-dimensao-conformada",
    term: "Dimensão conformada",
    definition:
      "Tabela dimensão (como calendário, porto ou embarcação) compartilhada com mesma chave e significado entre múltiplas tabelas fato, evitando números conflitantes entre áreas.",
    topicIds: ["ed-dimensoes-e-chaves-substitutas"],
    seeAlso: ["ed-chave-substituta", "ed-esquema-estrela"],
  },
  {
    id: "ed-dlq",
    term: "DLQ",
    expansion: "Dead-Letter Queue",
    definition:
      "Fila ou tabela de quarentena que isola mensagens corrompidas ou fora do contrato junto com o motivo da rejeição, impedindo que um registro inválido trave todo o pipeline.",
    topicIds: ["ed-python-validacao-e-esquema", "ed-arquiteturas-kappa-lambda-e-sink"],
    seeAlso: ["ed-schema-registry", "ed-contrato-de-dados"],
  },
  {
    id: "ed-dlt",
    term: "dlt",
    expansion: "data load tool",
    definition:
      "Biblioteca aberta em Python para construir pipelines de ingestão com normalização automática de JSON aninhado, controle de estado incremental e contratos de esquema.",
    topicIds: ["ed-ferramentas-de-ingestao-abertas"],
    seeAlso: ["ed-airbyte", "ed-schema-drift"],
  },
  {
    id: "ed-duckdb",
    term: "DuckDB",
    definition:
      "Motor SQL analítico colunar embarcado e vetorizado que consulta diretamente arquivos Parquet, CSV e buckets S3 em alta velocidade numa única máquina sem servidor separado.",
    topicIds: ["ed-processamento-em-maquina-unica", "ed-apache-parquet-na-pratica"],
    seeAlso: ["ed-polars", "ed-apache-arrow", "ed-apache-parquet"],
  },
  {
    id: "ed-elt",
    term: "ELT",
    expansion: "Extract, Load, Transform",
    definition:
      "Padrão em que os dados chegam brutos ao repositório analítico e são transformados dentro do próprio motor SQL/Lakehouse, facilitando auditoria e reprocessamento modular.",
    topicIds: ["ed-elt-versus-etl", "ed-anatomia-de-um-pipeline"],
    seeAlso: ["ed-etl", "ed-dbt", "ed-camada-bronze"],
  },
  {
    id: "ed-esquema-estrela",
    term: "Esquema estrela",
    expansion: "Star Schema",
    definition:
      "Modelagem dimensional com uma tabela fato central conectada diretamente a dimensões desnormalizadas, equilibrando clareza de consulta, governança e desempenho analítico.",
    topicIds: ["ed-estrela-floco-e-tabelas-largas"],
    seeAlso: ["ed-tabela-fato", "ed-dimensao-conformada", "ed-obt"],
  },
  {
    id: "ed-etl",
    term: "ETL",
    expansion: "Extract, Transform, Load",
    definition:
      "Padrão em que a limpeza, filtragem ou mascaramento de privacidade ocorre em um motor intermediário antes de gravar os dados no repositório analítico de destino.",
    topicIds: ["ed-elt-versus-etl", "ed-anatomia-de-um-pipeline"],
    seeAlso: ["ed-elt", "ed-pseudonimizacao"],
  },
  {
    id: "ed-event-time",
    term: "Event time",
    definition:
      "Timestamp de quando o evento realmente ocorreu na origem (como a leitura do sensor na embarcação), usado em janelas de streaming para não distorcer métricas por atraso de rede.",
    topicIds: ["ed-tempo-de-evento-janelas-e-watermarks"],
    seeAlso: ["ed-processing-time", "ed-watermark-streaming", "ed-allowed-lateness"],
  },
  {
    id: "ed-exactly-once",
    term: "Exactly-once",
    definition:
      "Semântica de processamento em que o efeito observável no destino corresponde a cada evento ter sido processado exatamente uma vez, combinando checkpoints e commits transacionais ou idempotentes.",
    topicIds: ["ed-processamento-de-fluxo-com-flink"],
    seeAlso: ["ed-at-least-once", "ed-checkpoint-streaming", "ed-idempotencia"],
  },
  {
    id: "ed-expire-snapshots",
    term: "Expire snapshots",
    definition:
      "Operação de manutenção no Apache Iceberg que remove referências a versões antigas fora da janela de retenção, liberando arquivos físicos e efetivando exclusões da LGPD.",
    topicIds: ["ed-catalogos-e-manutencao-de-tabelas", "ed-privacidade-lgpd-e-anonimizacao"],
    seeAlso: ["ed-compactacao", "ed-snapshot-tabela", "ed-time-travel"],
  },
  {
    id: "ed-fan-out",
    term: "Fan-out",
    definition:
      "Multiplicação silenciosa de linhas gerada por um `JOIN` em que a chave se repete em um ou ambos os lados, inflamando somas e contagens em consultas analíticas.",
    topicIds: ["ed-sql-analitico-agregacoes"],
    seeAlso: ["ed-grao", "ed-reconciliacao-de-dados"],
  },
  {
    id: "ed-feature-store",
    term: "Feature store",
    definition:
      "Camada de dados para ML (como Feast) que centraliza o cálculo e o armazenamento de atributos em loja offline (treino) e online (inferência) evitando divergência entre ambientes.",
    topicIds: ["ed-pipelines-para-ml-e-feature-stores"],
    seeAlso: ["ed-asof-join", "ed-vazamento-temporal"],
  },
  {
    id: "ed-finops-dados",
    term: "FinOps de dados",
    definition:
      "Prática de medir, atribuir por domínio e otimizar o gasto de armazenamento, computação e consultas em plataformas de dados sem bloquear a entrega analítica.",
    topicIds: ["ed-finops-em-engenharia-de-dados"],
    seeAlso: ["ed-focus", "ed-poda-de-particao"],
  },
  {
    id: "ed-focus",
    term: "FOCUS",
    expansion: "FinOps Open Cost and Usage Specification",
    definition:
      "Especificação aberta da FinOps Foundation que padroniza colunas e semântica de faturas de nuvem para consolidar custos de plataformas de dados entre múltiplos provedores.",
    topicIds: ["ed-finops-em-engenharia-de-dados"],
    seeAlso: ["ed-finops-dados"],
  },
  {
    id: "ed-frescor",
    term: "Frescor",
    expansion: "Freshness",
    definition:
      "Pilar da observabilidade que mede há quanto tempo uma tabela ou fonte foi atualizada pela última vez em comparação ao SLA combinado com quem consome.",
    topicIds: ["ed-observabilidade-de-dados", "ed-incidentes-de-dados-e-sla"],
    seeAlso: ["ed-observabilidade-de-dados", "ed-sla-de-dados"],
  },
  {
    id: "ed-funcao-de-janela",
    term: "Função de janela",
    expansion: "Window Function",
    definition:
      "Operação SQL com cláusula `OVER (PARTITION BY ... ORDER BY ...)` que calcula ranking, deduplicação (`ROW_NUMBER`), valores vizinhos (`LAG`/`LEAD`) e acumulados sem colapsar linhas.",
    topicIds: ["ed-sql-ctes-e-janelas"],
    seeAlso: ["ed-cte"],
  },
  {
    id: "ed-gerador-python",
    term: "Gerador em Python",
    definition:
      "Função com `yield` que produz registros um a um sob demanda, permitindo ler e transformar arquivos de dados maiores que a RAM disponível sem materializar listas completas.",
    topicIds: ["ed-python-fluxo-em-memoria"],
    seeAlso: ["ed-jsonl"],
  },
  {
    id: "ed-grao",
    term: "Grão",
    expansion: "Grain",
    definition:
      "Declaração explícita do que representa exatamente uma única linha de uma tabela fato, definindo quais dimensões podem ser cruzadas e quais agregações são matematicamente válidas.",
    topicIds: ["ed-tabelas-fato-e-grao"],
    seeAlso: ["ed-tabela-fato", "ed-fan-out"],
  },
  {
    id: "ed-hidden-partitioning",
    term: "Hidden partitioning",
    definition:
      "Recurso do Apache Iceberg que deriva partições a partir de transformações na coluna natural (ex.: `month(ts)`), evitando colunas artificiais extras e garantindo poda automática nos filtros.",
    topicIds: ["ed-formatos-de-tabela-abertos", "ed-particionamento-e-pequenos-arquivos"],
    seeAlso: ["ed-apache-iceberg", "ed-particionamento-hive", "ed-poda-de-particao"],
  },
  {
    id: "ed-idempotencia",
    term: "Idempotência",
    definition:
      "Propriedade de um pipeline em que reexecutar a mesma janela ou lote várias vezes produz exatamente o mesmo estado final no destino, sem duplicar nem corromper registros.",
    topicIds: ["ed-python-idempotencia-e-erros", "ed-pipelines-idempotentes-e-backfill"],
    seeAlso: ["ed-backfill", "ed-upsert", "ed-at-least-once"],
  },
  {
    id: "ed-lookback",
    term: "Janela de lookback",
    definition:
      "Intervalo retroativo somado à marca d'água em cargas e modelos incrementais para capturar eventos atrasados ou transações longas sem exigir reprocessamento total.",
    topicIds: ["ed-estrategias-de-carga", "ed-materializacoes-e-incrementais"],
    seeAlso: ["ed-carga-incremental", "ed-watermark-lote"],
  },
  {
    id: "ed-janela-tumbling",
    term: "Janela tumbling",
    definition:
      "Janela de tempo fixa e sem sobreposição usada em streaming (como blocos consecutivos de 5 minutos) para agregar eventos de forma determinística.",
    topicIds: ["ed-tempo-de-evento-janelas-e-watermarks"],
    seeAlso: ["ed-event-time", "ed-watermark-streaming"],
  },
  {
    id: "ed-jsonl",
    term: "JSONL",
    expansion: "JSON Lines / NDJSON",
    definition:
      "Formato de texto em que cada linha é um objeto JSON independente, permitindo leitura em fluxo linha a linha e divisão paralela sem carregar um array gigantesco em memória.",
    topicIds: ["ed-formatos-de-texto-e-codificacao"],
    seeAlso: ["ed-gerador-python"],
  },
  {
    id: "ed-lakehouse",
    term: "Lakehouse",
    definition:
      "Arquitetura que une o baixo custo de armazenamento de objetos e formatos abertos (Parquet + Iceberg/Delta) às garantias ACID, governança e desempenho SQL de um Data Warehouse.",
    topicIds: ["ed-formatos-de-tabela-abertos", "ed-arquitetura-dw-versus-lakehouse"],
    seeAlso: ["ed-apache-iceberg", "ed-delta-lake", "ed-data-warehouse"],
  },
  {
    id: "ed-lazy-evaluation",
    term: "Lazy evaluation",
    definition:
      "Modelo de execução do Spark e do Polars que acumula transformações num plano lógico antes de ler dados, permitindo eliminar colunas inúteis e empurrar filtros para o disco.",
    topicIds: ["ed-spark-arquitetura-e-planos", "ed-processamento-em-maquina-unica"],
    seeAlso: ["ed-catalyst", "ed-polars"],
  },
  {
    id: "ed-linhagem-de-dados",
    term: "Linhagem de dados",
    expansion: "Data Lineage",
    definition:
      "Mapa de origem e destino que rastreia por quais jobs, tabelas e colunas um dado passou, permitindo avaliar impacto antes de alterações e diagnosticar falhas na raiz.",
    topicIds: ["ed-linhagem-de-dados-openlineage"],
    seeAlso: ["ed-openlineage", "ed-catalogo-de-dados"],
  },
  {
    id: "ed-mascaramento-dinamico",
    term: "Mascaramento dinâmico",
    expansion: "Dynamic Data Masking",
    definition:
      "Política que oculta ou ofusca colunas sensíveis em tempo de consulta conforme o papel de quem acessa, sem precisar duplicar a tabela física para cada perfil.",
    topicIds: ["ed-controle-de-acesso-em-plataformas"],
    seeAlso: ["ed-rls", "ed-abac", "ed-pseudonimizacao"],
  },
  {
    id: "ed-merge-on-read",
    term: "Merge-on-Read (MoR)",
    definition:
      "Modo de escrita em Lakehouse que registra alterações em arquivos delta pequenos para acelerar ingestões frequentes, combinando as mudanças na hora da leitura até a compactação.",
    topicIds: ["ed-spark-com-iceberg-e-delta"],
    seeAlso: ["ed-copy-on-write", "ed-compactacao"],
  },
  {
    id: "ed-lote-vs-streaming",
    term: "Micro-lote",
    expansion: "Micro-batch",
    definition:
      "Modelo intermediário entre lote tradicional e streaming contínuo que processa eventos acumulados em intervalos curtos (segundos ou minutos), reduzindo complexidade operacional.",
    topicIds: ["ed-lote-versus-streaming", "ed-processamento-de-fluxo-com-flink"],
    seeAlso: ["ed-arquitetura-lambda", "ed-apache-flink"],
  },
  {
    id: "ed-minio",
    term: "MinIO",
    definition:
      "Armazenamento de objetos aberto compatível com a API S3, amplamente usado em laboratórios locais e ambientes privados para operar Data Lakes e Lakehouses sem nuvem paga.",
    topicIds: ["ed-armazenamento-de-objetos"],
    seeAlso: ["ed-armazenamento-de-objetos", "ed-lakehouse"],
  },
  {
    id: "ed-observabilidade-de-dados",
    term: "Observabilidade de dados",
    definition:
      "Monitoramento contínuo da saúde dos ativos analíticos pelos pilares de frescor, volume, distribuição, esquema e linhagem, alertando antes que consumidores percebam desvios.",
    topicIds: ["ed-observabilidade-de-dados"],
    seeAlso: ["ed-frescor", "ed-linhagem-de-dados", "ed-sla-de-dados"],
  },
  {
    id: "ed-obt",
    term: "OBT",
    expansion: "One Big Table",
    definition:
      "Tabela analítica larga e desnormalizada que pré-junta fato e dimensões para eliminar `JOIN`s em leitura colunar, trocando facilidade de consulta por maior custo de reescrita.",
    topicIds: ["ed-estrela-floco-e-tabelas-largas"],
    seeAlso: ["ed-esquema-estrela", "ed-data-vault"],
  },
  {
    id: "ed-offset-kafka",
    term: "Offset",
    definition:
      "Número sequencial imutável que identifica a posição de cada mensagem dentro de uma partição do Kafka; o commit de offsets controla de onde o consumidor retoma após reinício.",
    topicIds: ["ed-kafka-para-engenharia-de-dados"],
    seeAlso: ["ed-apache-kafka", "ed-consumer-group"],
  },
  {
    id: "ed-olap",
    term: "OLAP",
    expansion: "Online Analytical Processing",
    definition:
      "Perfil de carga voltado a varreduras históricas, agregações e junções sobre grandes volumes de linhas em poucas colunas, atendido por armazenamento colunar e DWs.",
    topicIds: ["ed-oltp-versus-olap", "ed-motores-olap-e-federacao"],
    seeAlso: ["ed-oltp", "ed-armazenamento-colunar", "ed-data-warehouse"],
  },
  {
    id: "ed-oltp",
    term: "OLTP",
    expansion: "Online Transaction Processing",
    definition:
      "Perfil de banco operacional otimizado para muitas leituras e escritas pontuais concorrentes em tabelas normalizadas; origem primária que não deve sofrer consultas analíticas pesadas.",
    topicIds: ["ed-oltp-versus-olap", "ed-ingestao-de-bancos-relacionais"],
    seeAlso: ["ed-olap", "ed-cdc"],
  },
  {
    id: "ed-openlineage",
    term: "OpenLineage",
    definition:
      "Padrão aberto da Linux Foundation que define eventos padronizados de job, run e dataset para coletar linhagem automaticamente de Airflow, dbt, Spark e Flink.",
    topicIds: ["ed-linhagem-de-dados-openlineage"],
    seeAlso: ["ed-linhagem-de-dados", "ed-catalogo-de-dados"],
  },
  {
    id: "ed-paginacao-por-cursor",
    term: "Paginação por cursor",
    definition:
      "Método de leitura paginada em APIs que usa um marcador estável (ID ou token) em vez de `offset`, evitando pular ou duplicar registros quando a origem muda durante a extração.",
    topicIds: ["ed-ingestao-de-apis-rest"],
    seeAlso: ["ed-backoff-com-jitter"],
  },
  {
    id: "ed-particionamento-hive",
    term: "Particionamento Hive",
    definition:
      "Convenção de organizar arquivos em diretórios `chave=valor/` (como `ano=2026/mes=03/`) para que motores analíticos pulem pastas inteiras fora do filtro da consulta.",
    topicIds: ["ed-particionamento-e-pequenos-arquivos"],
    seeAlso: ["ed-poda-de-particao", "ed-hidden-partitioning", "ed-pequenos-arquivos"],
  },
  {
    id: "ed-poda-de-particao",
    term: "Poda de partição",
    expansion: "Partition Pruning",
    definition:
      "Otimização em que o motor descarta partições inteiras que não satisfazem a cláusula `WHERE`, reduzindo drasticamente tempo de execução e custo por bytes escaneados.",
    topicIds: ["ed-particionamento-e-pequenos-arquivos", "ed-otimizacao-de-consultas-analiticas"],
    seeAlso: ["ed-particionamento-hive", "ed-clusterizacao", "ed-finops-dados"],
  },
  {
    id: "ed-polars",
    term: "Polars",
    definition:
      "Biblioteca de DataFrames multi-thread escrita em Rust sobre Apache Arrow, com API preguiçosa (lazy) capaz de transformar gigabytes rapidamente em uma única máquina.",
    topicIds: ["ed-processamento-em-maquina-unica"],
    seeAlso: ["ed-duckdb", "ed-apache-arrow", "ed-lazy-evaluation"],
  },
  {
    id: "ed-predicate-pushdown",
    term: "Predicate pushdown",
    definition:
      "Técnica pela qual filtros da consulta são empurrados até a camada de leitura do arquivo Parquet ou fonte externa, saltando row groups inteiros pelas estatísticas min/max.",
    topicIds: ["ed-apache-parquet-na-pratica", "ed-otimizacao-de-consultas-analiticas"],
    seeAlso: ["ed-apache-parquet", "ed-row-group", "ed-clusterizacao"],
  },
  {
    id: "ed-pequenos-arquivos",
    term: "Problema dos arquivos pequenos",
    expansion: "Small Files Problem",
    definition:
      "Degradação severa de leitura em Data Lakes quando milhares de arquivos minúsculos inflacionam listagens no object storage e o tempo gasto lendo metadados em vez de dados.",
    topicIds: ["ed-particionamento-e-pequenos-arquivos"],
    seeAlso: ["ed-compactacao", "ed-particionamento-hive", "ed-armazenamento-de-objetos"],
  },
  {
    id: "ed-processing-time",
    term: "Processing time",
    definition:
      "Relógio da máquina que está processando o evento em streaming; simples e de baixa latência, mas produz resultados não determinísticos em reprocessamentos ou atrasos de rede.",
    topicIds: ["ed-tempo-de-evento-janelas-e-watermarks"],
    seeAlso: ["ed-event-time", "ed-watermark-streaming"],
  },
  {
    id: "ed-pseudonimizacao",
    term: "Pseudonimização",
    definition:
      "Substituição de identificadores diretos por códigos ou hashes com tabela de chaves isolada sob acesso restrito, reduzindo exposição de dados pessoais na camada analítica.",
    topicIds: ["ed-privacidade-lgpd-e-anonimizacao"],
    seeAlso: ["ed-crypto-shredding", "ed-mascaramento-dinamico"],
  },
  {
    id: "ed-rbac",
    term: "RBAC",
    expansion: "Role-Based Access Control",
    definition:
      "Controle de acesso que associa permissões de leitura e escrita em bancos, schemas e buckets a papéis funcionais (como `analista_frete` ou `pipeline_dbt`) em vez de usuários individuais.",
    topicIds: ["ed-controle-de-acesso-em-plataformas"],
    seeAlso: ["ed-abac", "ed-rls"],
  },
  {
    id: "ed-reconciliacao-de-dados",
    term: "Reconciliação de dados",
    definition:
      "Verificação automatizada que compara contagens, somas de controle, intervalos de data e chaves entre origem e destino após cada carga para detectar perdas ou duplicações silenciosas.",
    topicIds: ["ed-sql-qualidade-e-reconciliacao"],
    seeAlso: ["ed-anti-join", "ed-chave-orfa", "ed-fan-out"],
  },
  {
    id: "ed-replication-slot",
    term: "Replication slot",
    definition:
      "Marcador persistente no PostgreSQL que retém segmentos do WAL até que o consumidor de replicação lógica (como Debezium) confirme a leitura; sem monitoramento, pode lotar o disco.",
    topicIds: ["ed-cdc-captura-de-mudancas"],
    seeAlso: ["ed-cdc", "ed-debezium"],
  },
  {
    id: "ed-rls",
    term: "RLS",
    expansion: "Row-Level Security",
    definition:
      "Política de segurança aplicada pelo motor analítico que restringe quais linhas de uma mesma tabela cada perfil pode enxergar (por exemplo, filtrar automaticamente por porto ou região).",
    topicIds: ["ed-controle-de-acesso-em-plataformas"],
    seeAlso: ["ed-mascaramento-dinamico", "ed-rbac", "ed-abac"],
  },
  {
    id: "ed-row-group",
    term: "Row group",
    definition:
      "Bloco horizontal de linhas dentro de um arquivo Apache Parquet dividido em column chunks; suas estatísticas min/max permitem que o motor pule blocos irrelevantes na leitura.",
    topicIds: ["ed-apache-parquet-na-pratica"],
    seeAlso: ["ed-apache-parquet", "ed-predicate-pushdown"],
  },
  {
    id: "ed-salting",
    term: "Salting de chave",
    definition:
      "Técnica no Spark que anexa um sufixo aleatório controlado a chaves muito frequentes para distribuir um grupo inclinado (skew) por várias partições durante um shuffle.",
    topicIds: ["ed-spark-shuffle-e-skew"],
    seeAlso: ["ed-data-skew", "ed-shuffle"],
  },
  {
    id: "ed-scd-tipo-2",
    term: "SCD Tipo 2",
    expansion: "Slowly Changing Dimension Type 2",
    definition:
      "Técnica de modelagem dimensional que preserva o histórico completo de mudanças de um atributo criando novas linhas com `valid_from`, `valid_to` e `is_current`.",
    topicIds: ["ed-historico-em-dimensoes-scd"],
    seeAlso: ["ed-chave-substituta", "ed-dimensao-conformada"],
  },
  {
    id: "ed-schema-drift",
    term: "Schema drift",
    definition:
      "Alteração não coordenada na estrutura da origem (coluna adicionada, renomeada, removida ou troca de tipo) que pode quebrar ou corromper silenciosamente pipelines downstream.",
    topicIds: ["ed-evolucao-de-esquema-na-entrada"],
    seeAlso: ["ed-contrato-de-dados", "ed-schema-registry"],
  },
  {
    id: "ed-schema-registry",
    term: "Schema Registry",
    definition:
      "Serviço que versiona esquemas Avro ou Protobuf em pipelines de eventos e valida regras de compatibilidade (`BACKWARD`, `FORWARD`, `FULL`) antes que produtores publiquem mudanças.",
    topicIds: ["ed-contratos-de-evento-e-schema-registry"],
    seeAlso: ["ed-apache-avro", "ed-apache-kafka", "ed-schema-drift"],
  },
  {
    id: "ed-shuffle",
    term: "Shuffle",
    definition:
      "Redistribuição de dados pela rede e disco entre executores do Spark exigida por operações wide (`join`, `groupBy`), frequentemente o principal gargalo de desempenho e custo.",
    topicIds: ["ed-fundamentos-de-processamento-distribuido", "ed-spark-shuffle-e-skew"],
    seeAlso: ["ed-data-skew", "ed-broadcast-join", "ed-spill"],
  },
  {
    id: "ed-sla-de-dados",
    term: "SLA de dados",
    expansion: "Service Level Agreement",
    definition:
      "Compromisso acordado com os consumidores definindo prazo máximo de entrega, frescor e nível de qualidade esperados para uma tabela ou fluxo em produção.",
    topicIds: ["ed-papel-da-engenharia-de-dados", "ed-incidentes-de-dados-e-sla"],
    seeAlso: ["ed-frescor", "ed-observabilidade-de-dados"],
  },
  {
    id: "ed-slim-ci",
    term: "Slim CI",
    definition:
      "Estratégia no dbt que compara o pull request contra o manifesto de produção (`state:modified+`) para construir e testar apenas os modelos alterados e seus dependentes.",
    topicIds: ["ed-ci-cd-para-pipelines-de-dados"],
    seeAlso: ["ed-dbt", "ed-data-diff"],
  },
  {
    id: "ed-snapshot-tabela",
    term: "Snapshot de tabela",
    definition:
      "Estado imutável e versionado de uma tabela Iceberg ou Delta criado atomicamente a cada commit, servindo de base para isolamento de leitura e viagem no tempo.",
    topicIds: ["ed-formatos-de-tabela-abertos"],
    seeAlso: ["ed-acid-lakehouse", "ed-time-travel", "ed-expire-snapshots"],
  },
  {
    id: "ed-spill",
    term: "Spill para disco",
    definition:
      "Situação no Spark em que a memória de execução de um executor não comporta o volume de um shuffle ou ordenação, forçando gravação temporária em disco e derrubando a velocidade.",
    topicIds: ["ed-spark-memoria-e-aqe"],
    seeAlso: ["ed-shuffle", "ed-data-skew"],
  },
  {
    id: "ed-tabela-fato",
    term: "Tabela fato",
    definition:
      "Tabela central do modelo dimensional que armazena eventos ou medições numéricas (como peso, frete ou ocupação) acompanhadas de chaves estrangeiras para as dimensões de contexto.",
    topicIds: ["ed-tabelas-fato-e-grao"],
    seeAlso: ["ed-grao", "ed-esquema-estrela", "ed-dimensao-conformada"],
  },
  {
    id: "ed-time-travel",
    term: "Time travel",
    definition:
      "Capacidade de consultar uma tabela Lakehouse exatamente como ela estava em uma versão ou instante passado para auditoria, reprodução de experimento ou reversão de carga.",
    topicIds: ["ed-formatos-de-tabela-abertos"],
    seeAlso: ["ed-snapshot-tabela", "ed-apache-iceberg", "ed-expire-snapshots"],
  },
  {
    id: "ed-tombstone",
    term: "Tombstone",
    definition:
      "Evento de valor nulo publicado com a chave do registro removido em pipelines CDC/Kafka para sinalizar exclusão aos consumidores e à compactação de log.",
    topicIds: ["ed-cdc-captura-de-mudancas"],
    seeAlso: ["ed-cdc", "ed-debezium"],
  },
  {
    id: "ed-trino",
    term: "Trino",
    definition:
      "Motor SQL distribuído de consulta interativa e federada que lê diretamente tabelas Iceberg, Delta, Parquet e bancos relacionais sem precisar mover os dados antes.",
    topicIds: ["ed-motores-olap-e-federacao"],
    seeAlso: ["ed-clickhouse", "ed-apache-iceberg", "ed-olap"],
  },
  {
    id: "ed-upsert",
    term: "Upsert",
    definition:
      "Operação combinada (`INSERT ... ON CONFLICT` ou `MERGE INTO`) que atualiza registros cuja chave já existe e insere os novos, muito usada para tornar cargas incrementais idempotentes.",
    topicIds: ["ed-python-idempotencia-e-erros", "ed-spark-com-iceberg-e-delta"],
    seeAlso: ["ed-idempotencia", "ed-carga-incremental"],
  },
  {
    id: "ed-vazamento-temporal",
    term: "Vazamento temporal",
    expansion: "Temporal Data Leakage",
    definition:
      "Erro de pipeline de ML em que atributos calculados com informação posterior ao momento da previsão entram no conjunto de treino, inflando métricas offline e falhando em produção.",
    topicIds: ["ed-pipelines-para-ml-e-feature-stores"],
    seeAlso: ["ed-asof-join", "ed-feature-store"],
  },
  {
    id: "ed-wap",
    term: "WAP",
    expansion: "Write-Audit-Publish",
    definition:
      "Padrão de qualidade em Lakehouse que grava o novo lote em ramo ou estágio isolado, roda validações automatizadas e só publica na tabela principal se todos os portões passarem.",
    topicIds: ["ed-validacao-automatizada-de-qualidade"],
    seeAlso: ["ed-contrato-de-dados", "ed-apache-iceberg"],
  },
  {
    id: "ed-watermark-lote",
    term: "Watermark de carga",
    definition:
      "Marca d'água persistida (como último `updated_at` ou ID) que indica até onde uma ingestão incremental já extraiu dados com sucesso.",
    topicIds: ["ed-estrategias-de-carga"],
    seeAlso: ["ed-carga-incremental", "ed-lookback"],
  },
  {
    id: "ed-watermark-streaming",
    term: "Watermark de streaming",
    definition:
      "Relógio lógico que avança com os timestamps dos eventos no Flink ou Spark Structured Streaming para indicar quando fechar janelas em tempo de evento tolerando atrasos limitados.",
    topicIds: ["ed-tempo-de-evento-janelas-e-watermarks"],
    seeAlso: ["ed-event-time", "ed-allowed-lateness", "ed-janela-tumbling"],
  },
];
