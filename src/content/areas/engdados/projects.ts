import type { Project } from "@/domain/content";
import { defineProject } from "./blueprint";

export const PROJECTS: Project[] = [
  defineProject("ed-p01-limpeza-e-reconciliacao-fluvial", {
    summary:
      "O primeiro pipeline confiável da Rota Verde Fluvial: lê arquivos CSV e JSONL de manifestos de carga enviados por portos parceiros com codificação, delimitadores e fusos variados, valida cada linha em fluxo, separa registros inválidos em quarentena e grava em SQLite com idempotência e reconciliação de totais.",
    extraTopicIds: [
      "ed-datas-fusos-e-identificadores",
      "ed-python-fluxo-em-memoria",
      "ed-sql-ctes-e-janelas",
      "ed-testes-de-pipeline-em-python",
    ],
    components: [
      "Python com ambiente virtual isolado (`venv`), `pyproject.toml` e `pytest`",
      "Lote sintético de manifestos da Rota Verde Fluvial (CSV com `;`, vírgula decimal, Latin-1/UTF-8 e JSONL com fusos `-04:00` e `-03:00`)",
      "Banco local SQLite com tabelas de carga bruta, despachos limpos e tabela de quarentena",
      "Repositório Git com `.gitignore` bloqueando dados brutos e `.env.example` sem segredos",
    ],
    withoutHardware:
      "Qualquer computador com Python 3 e terminal roda tudo localmente em segundos, usando o módulo nativo `sqlite3` sem instalar servidor de banco.",
    architecture: [
      "A leitura percorre os arquivos linha a linha com geradores (`yield`) e `Decimal` para pesos e fretes, mantendo o uso de memória constante.",
      "Cada registro é convertido para UTC (ISO 8601), recebe uma chave determinística via `hashlib.sha256` e passa por validação em `dataclass`; linhas inválidas vão para a tabela ou arquivo de quarentena com código de motivo.",
      "A carga diária usa transação única com deletar-e-inserir pela data de referência em UTC (ou `ON CONFLICT`), garantindo que reexecutar o mesmo dia produza exatamente a mesma soma e contagem.",
      "Consultas SQL de reconciliação usam CTEs, `ROW_NUMBER()` e anti-joins para detectar portos órfãos, dias faltantes e divergência de peso entre origem e destino.",
    ],
    deliverables: [
      {
        id: "ingestor-em-fluxo",
        text: "Script Python modular que processa CSV e JSONL da Rota Verde Fluvial em lotes e emite log estruturado em JSON com total lido, gravado e rejeitado.",
      },
      {
        id: "quarentena-auditavel",
        text: "Saída de registros rejeitados preservando a linha original e o motivo da falha (porto ausente, peso negativo, data inválida ou codificação quebrada).",
      },
      {
        id: "prova-idempotencia",
        text: "Execução documentada da mesma data duas vezes seguidas provando contagem e soma de toneladas idênticas antes e depois da segunda rodada.",
      },
      {
        id: "reconciliacao-e-pytest",
        text: "Consultas SQL de reconciliação e suíte `pytest` cobrindo arquivo vazio, fuso horário, duplicata, empate de timestamp e regressão de esquema.",
      },
    ],
    proves:
      "Que você constrói um pipeline local previsível, testado e idempotente que transforma arquivos bagunçados em tabela confiável sem perder nem duplicar um único registro.",
    stretchGoals: [
      "Gerar um arquivo sintético de 500 mil linhas e medir o pico de memória com `tracemalloc` comparando leitura em lista contra gerador.",
      "Adicionar um comando de inspeção prévia no terminal (shell) que alerta se o cabeçalho ou a codificação mudaram antes de rodar o Python.",
    ],
  }),

  defineProject("ed-p02-lago-colunar-em-minio", {
    summary:
      "Organização do lago de dados da Rota Verde Fluvial em armazenamento de objetos local (MinIO), convertendo os manifestos brutos em arquivos Apache Parquet nas camadas bronze, prata e ouro, com medição real de tamanho em disco, poda de partição e impacto de arquivos pequenos.",
    extraTopicIds: ["ed-linha-versus-coluna", "ed-apache-arrow-e-avro"],
    components: [
      "Instância local do MinIO (compatível com a API S3) com buckets e prefixos para `bronze/`, `prata/` e `ouro/`",
      "Scripts Python com PyArrow e DuckDB para conversão, inspeção de metadados Parquet e medição de leitura",
      "Gerador sintético de 12 meses de despachos fluviais e leituras de câmara fria da Rota Verde Fluvial",
      "Política de ciclo de vida configurada no bucket de teste para expirar arquivos temporários antigos",
    ],
    withoutHardware:
      "Roda localmente em máquina comum com 8 GB de RAM usando o binário do MinIO (ou contêiner) e DuckDB local, sem conta em nuvem.",
    architecture: [
      "A camada `bronze/` guarda os arquivos brutos imutáveis em prefixos por data de chegada, permitindo reconstruir as camadas seguintes a qualquer momento.",
      "A camada `prata/` converte e limpa os dados para Parquet com compressão Zstd e particionamento estilo Hive (`ano=.../mes=...`), respeitando o tamanho alvo por arquivo.",
      "A camada `ouro/` publica agregados mensais por porto e tipo de carga prontos para leitura analítica direta.",
      "Um experimento controlado compara consultas no DuckDB sobre CSV, sobre 1.000 arquivos Parquet minúsculos e sobre arquivos Parquet compactados e particionados.",
    ],
    deliverables: [
      {
        id: "buckets-e-camadas",
        text: "Estrutura configurada no MinIO separando `bronze/`, `prata/` e `ouro/` com regra de ciclo de vida documentada.",
      },
      {
        id: "inspecao-parquet",
        text: "Relatório gerado via PyArrow/DuckDB mostrando row groups, codecs, estatísticas min/max e redução de espaço de CSV para Parquet.",
      },
      {
        id: "medicao-poda-particao",
        text: "Comparativo medido de tempo e volume lido entre consulta filtrando uma partição (`ano=2026/mes=03`) e leitura completa.",
      },
      {
        id: "experimento-arquivos-pequenos",
        text: "Teste comparando listagem e leitura de centenas de arquivos minúsculos contra o mesmo dado compactado em poucos arquivos Parquet.",
      },
    ],
    proves:
      "Que você projeta armazenamento analítico colunar medindo na prática compressão, poda de partição e o custo de arquivos pequenos.",
    stretchGoals: [
      "Incluir uma carga de eventos em Apache Avro na camada bronze e comparar o tamanho e a leitura contra JSONL e Parquet.",
      "Testar troca zero-copy entre PyArrow e DuckDB medindo tempo e memória ao agregar 2 milhões de linhas.",
    ],
  }),

  defineProject("ed-p03-ingestao-api-e-cdc", {
    summary:
      "Ingestão contínua das duas fontes principais da Rota Verde Fluvial: uma API HTTP paginada de boletim hidrológico e cotação de combustível (com limite de taxa simulado) e o banco PostgreSQL operacional de despachos via captura de mudanças (CDC) com Debezium, tratando evolução de esquema sem quebrar consumidores.",
    extraTopicIds: [
      "ed-estrategias-de-carga",
      "ed-ingestao-de-bancos-relacionais",
      "ed-ferramentas-de-ingestao-abertas",
      "ed-ingestao-de-arquivos-e-webhooks",
    ],
    components: [
      "Servidor HTTP local simples simulando API paginada por cursor com respostas `429 Too Many Requests` e `Retry-After`",
      "Extrator resiliente em Python (`requests` ou `dlt`) salvando cursor de progresso e resposta bruta antes de parsear",
      "PostgreSQL local com `wal_level=logical` e Debezium capturando inserções, atualizações e exclusões da tabela `despachos`",
      "Política automatizada de evolução de esquema com fila de quarentena para colunas incompatíveis",
    ],
    withoutHardware:
      "Tudo roda localmente numa máquina de 8 GB de RAM com PostgreSQL, Debezium e o servidor HTTP de teste em rede local (`127.0.0.1`), sem API paga nem credencial externa.",
    architecture: [
      "O extrator da API implementa backoff exponencial com jitter, respeita `Retry-After`, persiste o cursor após cada página confirmada e grava o JSON bruto antes da normalização.",
      "No PostgreSQL operacional, um slot de replicação lógica alimenta o Debezium, emitindo envelopes `before`/`after`/`op` e preservando exclusões via tombstones.",
      "A camada de entrada compara o esquema recebido contra o contrato esperado: coluna opcional nova evolui com alerta, enquanto troca destrutiva de tipo desvia o lote para quarentena.",
      "Um script de verificação monitora o atraso do slot de replicação para evitar acúmulo ilimitado de WAL em disco.",
    ],
    deliverables: [
      {
        id: "extrator-api-resiliente",
        text: "Extrator HTTP que sobrevive a falhas 429/503 simuladas e retoma exatamente do último cursor salvo sem duplicar páginas.",
      },
      {
        id: "pipeline-cdc-debezium",
        text: "Configuração do PostgreSQL e do conector Debezium capturando `INSERT`, `UPDATE` e `DELETE` reais na tabela de despachos da Rota Verde Fluvial.",
      },
      {
        id: "teste-evolucao-esquema",
        text: "Simulação de duas mudanças na origem (adição de coluna opcional e troca de tipo incompatível) comprovando evolução segura e desvio para quarentena.",
      },
      {
        id: "monitor-slot-wal",
        text: "Consulta SQL e procedimento escrito para verificar o estado do replication slot e evitar crescimento descontrolado do WAL.",
      },
    ],
    proves:
      "Que você extrai dados de APIs instáveis e bancos transacionais em produção sem sobrecarregar a origem e sem perder exclusões ou mudanças de esquema.",
    stretchGoals: [
      "Reescrever o extrator da API usando `dlt` com contrato de esquema e comparar a quantidade de código mantido.",
      "Adicionar verificação de assinatura HMAC e checksum SHA-256 para uma zona de pouso de arquivos enviados por portos parceiros.",
    ],
  }),

  defineProject("ed-p04-modelo-dimensional-fluvial", {
    summary:
      "Construção do data mart analítico da Rota Verde Fluvial usando modelagem dimensional e dbt Core sobre PostgreSQL: declaração explícita de grão, tabelas fato de despachos e ocupação, dimensões conformadas com chaves substitutas, histórico SCD Tipo 2 de tarifas e embarcações, modelo incremental e documentação viva.",
    extraTopicIds: [
      "ed-oltp-versus-olap",
      "ed-dimensoes-e-chaves-substitutas",
      "ed-estrela-floco-e-tabelas-largas",
      "ed-materializacoes-e-incrementais",
      "ed-macros-jinja-e-padroes-sql",
    ],
    components: [
      "Banco PostgreSQL local alimentado pelas tabelas brutas de despachos, portos, embarcações e tarifas da Rota Verde Fluvial",
      "Projeto dbt Core organizado em `staging`, `intermediate` e `marts` com `sqlfluff` para padronização de SQL",
      "Snapshots dbt implementando SCD Tipo 2 (`valid_from`, `valid_to`, `is_current`) para mudanças de tarifa e capacidade de embarcação",
      "Suíte de testes genéricos, singulares e unit tests de modelos SQL",
    ],
    withoutHardware:
      "Roda inteiramente local com PostgreSQL e dbt Core instalados em ambiente virtual Python, sem precisar de Data Warehouse pago.",
    architecture: [
      "A camada `staging` padroniza nomes, tipos e fusos horários em views leves; a camada `intermediate` resolve deduplicação e regras de negócio reutilizáveis.",
      "A camada `marts` expõe um esquema estrela com `fct_despachos` (grão: um despacho por manifesto), `dim_porto`, `dim_embarcacao` e `dim_calendario` ligadas por chaves substitutas determinísticas.",
      "O fato principal usa materialização incremental com estratégia `merge` (ou `delete+insert`) e janela de lookback de 3 dias para absorver manifestos atrasados.",
      "A junção temporal entre `fct_despachos` e o snapshot SCD Tipo 2 de tarifas garante que despachos antigos preservem a tarifa vigente na data da viagem.",
    ],
    deliverables: [
      {
        id: "modelo-estrela-grao",
        text: "Projeto dbt com `staging`, `intermediate` e `marts` documentando explicitamente o grão de cada tabela fato e o significado de cada medida.",
      },
      {
        id: "historico-scd2",
        text: "Snapshot SCD Tipo 2 comprovado com teste prático: alterar a tarifa de um porto hoje não muda a receita histórica dos despachos do mês passado.",
      },
      {
        id: "incremental-com-lookback",
        text: "Modelo incremental validado inserindo um registro atrasado de 2 dias e comprovando que ele aparece sem precisar de `--full-refresh`.",
      },
      {
        id: "testes-e-docs-vivos",
        text: "Saída verde de `dbt test` (unicidade, não-nulo, integridade referencial e regra de negócio) e catálogo gerado por `dbt docs generate`.",
      },
    ],
    proves:
      "Que você transforma dados transacionais em um modelo dimensional confiável, versionado, testado e pronto para qualquer ferramenta de BI consultar sem números divergentes.",
    stretchGoals: [
      "Comparar o tempo de consulta do esquema estrela contra uma tabela larga desnormalizada (OBT) para os mesmos cinco relatórios da cooperativa.",
      "Definir as três métricas oficiais (toneladas movimentadas, receita de frete e taxa de atraso) em especificações da camada semântica.",
    ],
  }),

  defineProject("ed-p05-orquestracao-com-backfill", {
    summary:
      "Empacotamento dos pipelines de ingestão e dbt da Rota Verde Fluvial em contêineres e orquestração com Apache Airflow: dependências declaradas em DAG, sensores sem travar slots, pools de concorrência, alertas de falha e backfill determinístico provado para 30 dias de histórico.",
    extraTopicIds: [
      "ed-por-que-orquestrar",
      "ed-dagster-e-ativos-de-dados",
      "ed-orquestracao-dinamica-e-sensores",
    ],
    components: [
      "Dockerfiles enxutos e Docker Compose subindo Airflow, PostgreSQL de metadados e o banco analítico da cooperativa",
      "DAGs escritas com TaskFlow API parametrizadas exclusivamente por `data_interval_start` e `data_interval_end`",
      "Sensor em modo `reschedule` aguardando chegada de manifesto e pools limitando concorrência contra a origem",
      "Callback de falha registrando alerta estruturado com link de execução e passo de diagnóstico",
    ],
    withoutHardware:
      "Roda localmente com Docker Compose em uma máquina com 8 a 16 GB de RAM usando executor local do Airflow, sem precisar de cluster Kubernetes.",
    architecture: [
      "Cada tarefa recebe a data lógica do intervalo pelo contexto do Airflow e nunca usa `datetime.now()`, tornando qualquer reexecução determinística.",
      "A DAG encadeia espera pelo arquivo de entrada (sensor em `reschedule`), ingestão idempotente, execução do dbt (`run` + `test`) e conferência final de reconciliação.",
      "Um pool dedicado limita tarefas paralelas de extração durante backfills para não saturar conexões do banco de origem.",
      "Um teste de regressão dispara um backfill de 30 dias e depois reexecuta 5 dias no meio da janela para provar ausência de duplicatas.",
    ],
    deliverables: [
      {
        id: "ambiente-conteiner-unico",
        text: "Docker Compose reproduzível subindo Airflow e dependências com credenciais fora do código via `.env.example`.",
      },
      {
        id: "dag-parametrizada",
        text: "DAG em TaskFlow API com sensor em modo `reschedule`, retentativas com backoff e pool de concorrência configurado.",
      },
      {
        id: "prova-backfill-30-dias",
        text: "Registro do backfill completo de 30 dias seguido de reexecução parcial de 5 dias com consulta SQL provando contagem exata e zero duplicata.",
      },
      {
        id: "alerta-e-teste-falha",
        text: "Simulação de falha controlada numa tarefa intermediária demonstrando bloqueio da etapa seguinte, emissão de alerta e retomada limpa após correção.",
      },
    ],
    proves:
      "Que você substitui agendamentos frágeis por orquestração observável, empacotada e capaz de reprocessar histórico com segurança.",
    stretchGoals: [
      "Reimplementar o mesmo grafo como ativos particionados no Dagster e documentar em uma página as diferenças práticas frente ao Airflow.",
      "Usar dynamic task mapping para processar em paralelo uma lista variável de portos recebidos no dia.",
    ],
  }),

  defineProject("ed-p06-lakehouse-iceberg-e-trino", {
    summary:
      "Evolução do armazenamento da Rota Verde Fluvial para um Lakehouse aberto com Apache Iceberg sobre MinIO, catálogo REST (ou Nessie) e motor de consulta distribuída Trino, provando transações ACID, viagem no tempo, rotina de manutenção de tabelas e otimização de plano de consulta.",
    extraTopicIds: [
      "ed-processamento-em-maquina-unica",
      "ed-data-warehouses-na-nuvem",
      "ed-arquitetura-dw-versus-lakehouse",
    ],
    components: [
      "Docker Compose local com MinIO, catálogo Iceberg (REST Catalog ou Nessie) e Trino (coordenador + worker local)",
      "Tabelas Iceberg particionadas com hidden partitioning por mês de despacho e ordenação por código de porto",
      "Scripts SQL de manutenção executando compactação de arquivos pequenos, `expire_snapshots` e remoção de órfãos",
      "Consultas analíticas de referência com captura de `EXPLAIN ANALYZE` no Trino antes e depois da otimização",
    ],
    withoutHardware:
      "Roda localmente em contêineres Docker com 16 GB de RAM (ou 8 GB ajustando memória do Trino), usando MinIO em disco local no lugar de S3 pago.",
    architecture: [
      "Em vez de Parquet solto, todas as tabelas da camada prata e ouro passam a registrar snapshots atômicos no catálogo Iceberg, eliminando leituras parciais durante escritas.",
      "O particionamento oculto (`month(despachado_em)`) permite que analistas filtrem pela coluna de timestamp natural sem precisar conhecer colunas artificiais de partição.",
      "Consultas de auditoria leem snapshots anteriores via time travel para comparar o estado antes e depois de uma correção de carga.",
      "Uma rotina periódica compacta arquivos pequenos gerados por cargas incrementais e expira snapshots antigos respeitando a janela de retenção.",
    ],
    deliverables: [
      {
        id: "lakehouse-iceberg-trino",
        text: "Stack local funcionando com tabelas Iceberg no MinIO consultadas pelo Trino e por DuckDB sobre o mesmo catálogo.",
      },
      {
        id: "prova-acid-e-time-travel",
        text: "Demonstração de `MERGE`/`UPDATE` atômico seguida de consulta por `VERSION AS OF` (ou `TIMESTAMP AS OF`) recuperando o estado anterior exato.",
      },
      {
        id: "manutencao-medida",
        text: "Evidência da redução no número de arquivos de dados após compactação e limpeza de metadados com `expire_snapshots` e `remove_orphan_files`.",
      },
      {
        id: "plano-antes-e-depois",
        text: "Comparativo de `EXPLAIN ANALYZE` no Trino mostrando queda de dados escaneados após aplicar poda de partição, ordenação e eliminação de `SELECT *`.",
      },
    ],
    proves:
      "Que você opera um Lakehouse aberto com garantias ACID, manutenção disciplinada e leitura crítica de planos de execução OLAP.",
    stretchGoals: [
      "Federar no Trino uma consulta que cruze a tabela histórica no Iceberg com a tabela viva de portos no PostgreSQL.",
      "Escrever um comparativo curto defendendo quando a Rota Verde Fluvial deveria ficar em DuckDB + Parquet, quando migrar para Iceberg e quando pagar por um DW gerenciado.",
    ],
  }),

  defineProject("ed-p07-processamento-distribuido-spark", {
    summary:
      "Construção e ajuste de desempenho de um job PySpark que processa milhões de registros sintéticos de movimentação e sensores da Rota Verde Fluvial, com diagnóstico real de inclinação de dados (skew) na Spark UI, cura com broadcast join e salting, uso de AQE e escrita `MERGE INTO` em tabela Iceberg ou Delta.",
    extraTopicIds: [
      "ed-fundamentos-de-processamento-distribuido",
      "ed-spark-arquitetura-e-planos",
      "ed-spark-memoria-e-aqe",
    ],
    components: [
      "Apache Spark local (PySpark) integrado ao Apache Iceberg ou Delta Lake com Spark UI habilitada",
      "Gerador de dados sintéticos desbalanceados (um porto concentrando grande parcela dos despachos e chaves nulas) para provocar skew real",
      "Transformações em PySpark usando expressões nativas (`pyspark.sql.functions`) sem UDFs em Python puro",
      "Suíte `pytest` com sessão Spark local testando lógica de transformação e idempotência do `MERGE`",
    ],
    withoutHardware:
      "Roda localmente em modo `local[*]` numa máquina com 8 a 16 GB de RAM; o skew é reproduzido de forma determinística reduzindo a memória do executor e concentrando chaves no gerador.",
    architecture: [
      "A versão inicial do job executa um `JOIN` padrão sobre dados desbalanceados para registrar na Spark UI o desequilíbrio entre tarefas e o spill para disco.",
      "A versão otimizada aplica filtragem prévia, troca a junção com a tabela pequena de portos para broadcast hash join e aplica salting (ou AQE skew join) nas agregações pesadas.",
      'O plano físico (`explain(mode="formatted")`) comprova a eliminação de shuffles desnecessários e o ajuste coerente de `spark.sql.shuffle.partitions`.',
      "A saída grava por `MERGE INTO` em tabela Iceberg/Delta controlando o tamanho dos arquivos gerados para evitar arquivos pequenos.",
    ],
    deliverables: [
      {
        id: "diagnostico-spark-ui",
        text: "Evidência da versão lenta na Spark UI e do plano físico mostrando volume de shuffle, duração desigual entre tasks e spill para disco.",
      },
      {
        id: "cura-skew-e-broadcast",
        text: "Versão corrigida com broadcast join, expressões nativas (sem UDF Python) e mitigação de skew, com tabela comparativa de tempo e shuffle.",
      },
      {
        id: "merge-lakehouse-spark",
        text: "Escrita incremental `MERGE INTO` em tabela Iceberg ou Delta atualizando despachos alterados e inserindo novos sem duplicar chaves.",
      },
      {
        id: "testes-pyspark-pytest",
        text: "Testes automatizados em `pytest` validando transformações PySpark com casos de borda (nulos, chaves repetidas e partições vazias).",
      },
    ],
    proves:
      "Que você não só escreve PySpark, mas sabe ler planos físicos e a Spark UI para destravar gargalos reais de shuffle, skew e memória.",
    stretchGoals: [
      "Substituir uma transformação complexa por Pandas/Arrow UDF e medir a diferença de tempo contra UDF Python comum e expressão nativa.",
      "Medir o mesmo pipeline em Polars/DuckDB para 5 milhões de linhas e documentar a partir de qual volume o Spark passa a compensar.",
    ],
  }),

  defineProject("ed-p08-telemetria-em-tempo-real", {
    summary:
      "Pipeline de streaming da Rota Verde Fluvial monitorando temperatura de câmaras frias e posição de embarcações em tempo real: eventos em Avro validados no Schema Registry via Apache Kafka, agregação em janelas de tempo de evento com watermarks (Flink ou Spark Structured Streaming), detecção de alerta térmico, sink idempotente no Lakehouse e fila de mensagens mortas (DLQ).",
    extraTopicIds: ["ed-lote-versus-streaming", "ed-processamento-de-fluxo-com-flink"],
    components: [
      "Docker Compose local com Apache Kafka, Schema Registry e Apache Flink (ou Spark Structured Streaming)",
      "Produtor sintético de telemetria das embarcações gerando eventos em ordem, eventos atrasados (fora de ordem) e mensagens corrompidas",
      "Esquema Avro versionado com política de compatibilidade `BACKWARD` no Schema Registry",
      "Tópico de alertas térmicos, tópico DLQ para eventos inválidos e tabela Iceberg/Delta como sink de histórico",
    ],
    withoutHardware:
      "Roda em máquina local com 16 GB de RAM usando Kafka em modo KRaft (sem ZooKeeper), Schema Registry e Flink/Spark em contêineres.",
    architecture: [
      "Eventos são particionados pela chave `embarcacao_id`, garantindo ordem de leitura por embarcação dentro de cada partição.",
      "O consumidor valida contratos no Schema Registry e encaminha payloads malformados para um tópico DLQ com cabeçalho de erro, sem travar o fluxo.",
      "O job stateful calcula média e máxima de temperatura em janelas tumbling de 5 minutos baseadas em tempo de evento (`event_time`) com watermark tolerando atraso configurado.",
      "Checkpoints periódicos garantem retomada sem perda após reiniciar o job, enquanto o sink grava em micro-lotes controlados no Lakehouse para não explodir o número de arquivos.",
    ],
    deliverables: [
      {
        id: "kafka-e-schema-registry",
        text: "Tópicos particionados e contrato Avro registrado com teste provando que um produtor com mudança incompatível é bloqueado.",
      },
      {
        id: "janelas-e-late-data",
        text: "Teste reproduzível injetando eventos atrasados dentro e fora da watermark, comprovando cálculo correto na janela de tempo de evento e encaminhamento do atrasado tardio.",
      },
      {
        id: "dlq-e-checkpoint",
        text: "Demonstração de envio de mensagem corrompida indo para a DLQ e reinício forçado do processador retomando do último checkpoint sem perder alertas.",
      },
      {
        id: "sink-lakehouse-limpo",
        text: "Agregados de telemetria gravados de forma idempotente no Lakehouse com evidência de controle de tamanho de arquivo.",
      },
    ],
    proves:
      "Que você projeta streaming resiliente lidando com eventos fora de ordem, evolução de contrato, falhas de processo e entrega segura para análise histórica.",
    stretchGoals: [
      "Simular um replay completo reprocessando 24 horas de eventos do Kafka a partir do offset inicial sem duplicar registros no sink.",
      "Medir o atraso do grupo de consumidores (consumer lag) sob pico de carga e documentar quantas partições sustentam a taxa.",
    ],
  }),

  defineProject("ed-p09-plataforma-vigiada-e-lgpd", {
    summary:
      "Camada de confiança, governança e controle de custo sobre o Lakehouse da Rota Verde Fluvial: contratos de dados versionados, portões de qualidade no padrão Write-Audit-Publish (WAP), linhagem ponta a ponta com OpenLineage, mascaramento e exclusão real de titular conforme a LGPD e auditoria FinOps de consultas e armazenamento.",
    extraTopicIds: [
      "ed-validacao-automatizada-de-qualidade",
      "ed-observabilidade-de-dados",
      "ed-catalogos-e-descoberta",
      "ed-incidentes-de-dados-e-sla",
      "ed-controle-de-acesso-em-plataformas",
      "ed-cifragem-segredos-e-auditoria",
    ],
    components: [
      "Especificação de contrato de dados em YAML (padrão ODCS) e contratos de modelo no dbt com dono, SLA de frescor e regras de quebra",
      "Portão automatizado de qualidade (Soda Core ou dbt tests) integrado ao padrão Write-Audit-Publish em branch Iceberg",
      "Coleta de eventos OpenLineage em servidor Marquez (ou OpenMetadata) rastreando da ingestão até os marts",
      "Tabela sintética de representantes fictícios marcada como exemplo de dados pessoais para provar pseudonimização, mascaramento e exclusão LGPD",
    ],
    withoutHardware:
      "Roda localmente em Docker Compose com Marquez (ou OpenMetadata enxuto), Iceberg/MinIO e PostgreSQL, usando apenas registros fictícios sem nenhum dado real de pessoa.",
    architecture: [
      "Novos lotes são gravados primeiro em um branch de auditoria do Iceberg (Write-Audit-Publish); se algum portão de qualidade falhar, o dado ruim não é publicado na tabela principal.",
      "Execuções do Airflow e do dbt emitem eventos OpenLineage para o Marquez, permitindo listar exatamente quais tabelas e painéis quebrariam antes de renomear uma coluna.",
      "Dados pessoais fictícios usam tabela de chaves separada para pseudonimização; um pedido de exclusão LGPD remove o titular, reescreve os arquivos afetados e expira snapshots antigos.",
      "Um relatório FinOps agrega bytes escaneados, número de arquivos e custo estimado por domínio usando etiquetas padronizadas.",
    ],
    deliverables: [
      {
        id: "contrato-e-portao-wap",
        text: "Contrato de dados versionado e teste negativo injetando um lote corrompido que é barrado pelo portão WAP antes de afetar a tabela publicada.",
      },
      {
        id: "grafo-openlineage",
        text: "Grafo de linhagem capturado no Marquez/OpenMetadata ligando origem, staging e marts, acompanhado de análise de impacto de mudança de coluna.",
      },
      {
        id: "fluxo-exclusao-lgpd",
        text: "Execução ponta a ponta de exclusão de um titular fictício provando que o registro some tanto da consulta atual quanto de snapshots antigos após manutenção.",
      },
      {
        id: "auditoria-finops",
        text: "Relatório identificando as três consultas mais custosas e as tabelas ociosas, com recomendação medida de poda de partição ou camada fria.",
      },
    ],
    proves:
      "Que você opera dados como produto confiável, com barreira contra dado corrompido, rastreabilidade de impacto, conformidade prática com a LGPD e disciplina de custo.",
    stretchGoals: [
      "Aplicar segurança por linha (RLS) e mascaramento dinâmico permitindo que um perfil analítico veja apenas portos da sua região e identificadores mascarados.",
      "Escrever um runbook de incidente de atraso de SLA e um modelo de pós-incidente sem culpa para a cooperativa.",
    ],
  }),

  defineProject("ed-p10-plataforma-de-dados-completa", {
    summary:
      "Projeto de portfólio de contratação da Rota Verde Fluvial: uma plataforma de dados ponta a ponta reproduzível com um único comando, provisionada como código (OpenTofu/Terraform), com CI/CD de dados (lint, testes, dbt slim CI e data diff), observabilidade, pipeline pronto para ML/IA e documentação arquitetural com ADRs.",
    extraTopicIds: [
      "ed-pipelines-para-ml-e-feature-stores",
      "ed-dados-nao-estruturados-para-ia",
      "ed-certificacoes-e-estudo-continuo",
    ],
    components: [
      "Infraestrutura declarativa em OpenTofu/Terraform (local contra MinIO/Docker ou módulos prontos para nuvem) com `prevent_destroy` nos buckets de dados",
      "Pipeline completo da Rota Verde Fluvial integrando ingestão, Lakehouse/PostgreSQL, dbt, orquestração e coleta de linhagem em um único `docker compose up`",
      "Esteira de CI/CD em GitHub Actions rodando `ruff`, `sqlfluff`, `pytest`, validação de DAGs e comparação de saída (`data diff`) em schema efêmero",
      "Conjunto de treino sem vazamento temporal (`ASOF` join) ou pipeline versionado de documentos operacionais fictícios, mais ADRs em `docs/adr/`",
    ],
    withoutHardware:
      "Todo o núcleo sobe localmente via `docker compose up` com dados sintéticos versionados no repositório e CI rodando gratuitamente no GitHub Actions em repositório público.",
    architecture: [
      "Um comando único inicializa armazenamento, banco, orquestrador e carga sintética, encerrando com um script de verificação que valida saúde, contagens e testes.",
      "Pull requests disparam um ambiente efêmero no CI que executa apenas modelos modificados e dependentes (`state:modified+`) e compara linha a linha o resultado contra produção.",
      "As escolhas estruturais (formato de tabela, orquestrador, estratégia de particionamento e custo) ficam registradas em ADRs objetivos explicando alternativas descartadas.",
      "O README segue estrutura clara de engenharia: diagrama C4 simples, como rodar, como testar, limites conhecidos e métricas medidas no laboratório.",
    ],
    deliverables: [
      {
        id: "sobe-com-um-comando",
        text: "Repositório público reproduzível onde outra pessoa clona, executa um comando e chega ao teste verde final sem passos manuais ocultos.",
      },
      {
        id: "iac-e-cicd-dados",
        text: "Arquivos OpenTofu/Terraform validados e workflow de CI/CD executando lint, `pytest`, testes dbt e verificação de diferença de dados em pull request.",
      },
      {
        id: "adrs-e-estimativa",
        text: "Pelo menos três ADRs em `docs/adr/` e uma estimativa documentada de volume (GB/dia, crescimento anual e custo estimado) para defender a arquitetura em entrevista.",
      },
      {
        id: "roteiro-apresentacao",
        text: "Roteiro de demonstração de 5 minutos (e relatório de um incidente simulado resolvido) pronto para apresentar em entrevistas técnicas.",
      },
    ],
    proves:
      "Que você projeta, automatiza, testa, documenta e defende uma plataforma de dados inteira no nível esperado para contratação em Engenharia de Dados.",
    stretchGoals: [
      "Adicionar uma feature store local com Feast servindo features de atraso histórico por embarcação sem vazamento temporal.",
      "Publicar o catálogo `dbt docs` e o diagrama de linhagem como página estática automática a cada merge na branch principal.",
    ],
  }),
];
