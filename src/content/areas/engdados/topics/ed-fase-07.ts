import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const ED_FASE_07: Topic[] = [
  defineTopic("ed-processamento-em-maquina-unica", {
    summary:
      "Como DuckDB e Polars exploram execução vetorizada, múltiplos núcleos e interoperabilidade zero-copy via Apache Arrow para processar dezenas de gigabytes em uma única máquina antes de justificar um cluster distribuído.",
    why: "Quando a base histórica de telemetria da Rota Verde Fluvial atingiu 40 GB em Parquet, a primeira reação de quem só conhecia frameworks distribuídos foi propor um cluster de vários nós. Porém, o overhead de rede, inicialização e manutenção de um cluster costuma custar mais tempo e dinheiro do que rodar motores colunares modernos em uma única máquina bem dimensionada. Saber até onde uma máquina vai evita superengenharia precoce.",
    subtopics: [
      {
        id: "ed-processamento-em-maquina-unica--execucao-vetorizada",
        text: "Execução vetorizada e paralelismo multi-thread: processar blocos de milhares de valores de uma mesma coluna por vez aproveita cache da CPU e instruções vetoriais (SIMD), entregando ordens de grandeza mais velocidade do que laços linha a linha em Python puro",
      },
      {
        id: "ed-processamento-em-maquina-unica--duckdb-sobre-parquet-e-s3",
        text: "DuckDB como motor OLAP embarcado: roda dentro do próprio processo Python ou CLI sem servidor separado, lê arquivos Parquet, CSV e JSON diretamente do disco local ou de object storage (S3/MinIO) aplicando projeção de colunas e pushdown de filtros",
      },
      {
        id: "ed-processamento-em-maquina-unica--streaming-e-spill-em-duckdb",
        text: "Processamento maior que a memória RAM (out-of-core): quando o conjunto de dados ultrapassa a memória disponível, motores como DuckDB e o modo streaming do Polars descarregam intermediários temporários em disco SSD sem encerrar o processo por falta de memória",
      },
      {
        id: "ed-processamento-em-maquina-unica--polars-lazy-e-expressoes",
        text: "Polars em modo preguiçoso (`LazyFrame`) e API de expressões: em vez de executar cada filtro e agrupamento imediatamente, `scan_parquet()` monta um plano lógico que o otimizador reescreve antes de ler o disco, eliminando colunas e linhas desnecessárias",
      },
      {
        id: "ed-processamento-em-maquina-unica--interoperabilidade-arrow",
        text: "Troca zero-copy via Apache Arrow: alternar entre consultas SQL no DuckDB, expressões no Polars e tabelas PyArrow na mesma máquina sem serializar nem copiar buffers inteiros na memória",
      },
      {
        id: "ed-processamento-em-maquina-unica--evitar-python-udfs",
        text: "Evitar funções Python linha a linha dentro de motores vetorizados: usar `apply` ou `map_elements` em Python quebra o paralelismo nativo em C++/Rust; expressões nativas de string, data e janela mantêm o pipeline rápido",
      },
      {
        id: "ed-processamento-em-maquina-unica--escalonamento-vertical",
        text: "Escalonamento vertical antes de distribuir: instâncias modernas em nuvem oferecem dezenas de núcleos e centenas de gigabytes de RAM sem custo de rede entre nós (shuffle), atendendo a grande parte das cargas analíticas corporativas",
      },
      {
        id: "ed-processamento-em-maquina-unica--sinais-para-distribuir",
        text: "Critérios objetivos para sair de máquina única para um cluster: volume de entrada na casa de terabytes com janelas curtas de SLA, múltiplos jobs pesados concorrendo pelo mesmo catálogo ou necessidade de computação elástica separada para dezenas de equipes",
      },
      {
        id: "ed-processamento-em-maquina-unica--benchmark-reproduzivel",
        text: "Medir antes de escolher: comparar tempo de parede, pico de memória (RSS) e volume lido do disco sobre uma amostra representativa de Parquet da cooperativa antes de adotar infraestrutura distribuída",
      },
    ],
    tools: [
      "DuckDB (CLI e módulo Python)",
      "Polars (`LazyFrame` e `scan_parquet`)",
      "PyArrow (interoperabilidade em memória)",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "DuckDB: documentação oficial estável",
        url: "https://duckdb.org/docs/stable/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Polars: guia oficial da API Lazy e otimizador de consultas",
        url: "https://docs.pola.rs/user-guide/lazy/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Apache Arrow: integração zero-copy em Python",
        url: "https://arrow.apache.org/docs/python/integration.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Mostre ao assistente uma transformação escrita em pandas ou Python puro que ficou lenta ou estourou memória e peça a tradução idiomática para Polars Lazy e DuckDB SQL, conferindo depois o plano de execução real na sua máquina.",
      prompt:
        "Tenho este script em Python/pandas que processa arquivos Parquet diários de telemetria de câmaras frias da Rota Verde Fluvial e está levando minutos para rodar: [cole o script e o tamanho aproximado dos arquivos]. Reescreva a mesma lógica em duas versões equivalentes: (1) consulta SQL no DuckDB lendo direto de `read_parquet(...)`; (2) pipeline `LazyFrame` no Polars usando `scan_parquet(...)` e expressões nativas sem `map_elements`. Explique quais otimizações de projeção e pushdown cada motor aplicará.",
    },
    challenge:
      "Gere localmente 5 milhões de linhas sintéticas de telemetria de câmara fria da Rota Verde Fluvial particionadas em 12 arquivos Parquet. Escreva a mesma agregação (temperatura média, máxima e contagem de alertas acima de 4 graus por embarcação e mês) em DuckDB SQL e em Polars `LazyFrame`, inspecione o plano otimizado (`EXPLAIN` no DuckDB e `.explain()` no Polars) e meça tempo total e pico de memória de ambos.",
    mastery: [
      "Explica por que execução vetorizada e multi-thread em uma máquina supera frameworks distribuídos em volumes pequenos e médios",
      "Usa DuckDB e Polars em modo lazy (`scan_parquet`) aproveitando poda de colunas e pushdown de filtros",
      "Integra DuckDB, Polars e PyArrow sem cópias desnecessárias de dados em memória",
      "Define critérios técnicos objetivos (volume, SLA, concorrência) para decidir quando realmente migrar para um cluster",
    ],
    selfCheck: [
      {
        question:
          "Por que usar `pl.scan_parquet()` (Lazy) em vez de `pl.read_parquet()` (Eager) no Polars faz diferença prática em arquivos grandes?",
        answer:
          "`read_parquet()` carrega todas as colunas e linhas do arquivo na memória antes de aplicar qualquer filtro. `scan_parquet()` adia a leitura até `.collect()`, permitindo ao otimizador ler do Parquet apenas as colunas citadas e descartar row groups que não satisfazem os filtros.",
      },
      {
        question:
          "Se um job de 30 GB roda em 25 segundos no DuckDB em uma única máquina, o que normalmente acontece ao portá-lo para um cluster Spark pequeno?",
        answer:
          "O tempo total costuma piorar por causa do tempo de inicialização de executores, serialização e transferência de dados pela rede (shuffle), além de acrescentar complexidade operacional sem ganho real.",
      },
    ],
  }),

  defineTopic("ed-data-warehouses-na-nuvem", {
    summary:
      "Arquitetura de Data Warehouses gerenciados na nuvem (BigQuery, Snowflake e Amazon Redshift): separação entre armazenamento e computação, modelos de cobrança, isolamento de cargas e clonagem zero-copy.",
    why: "Em Data Warehouses antigos instalados em servidores físicos, adicionar espaço em disco obrigava a comprar mais CPU, e um relatório pesado da diretoria travava a carga noturna da Rota Verde Fluvial. Os Data Warehouses na nuvem desacoplaram armazenamento colunar durável de pools elásticos de computação — mas trocaram o limite de hardware por modelos de cobrança que podem surpreender quem não entende como cada motor fatura.",
    subtopics: [
      {
        id: "ed-data-warehouses-na-nuvem--separacao-storage-e-compute",
        text: "Separação entre armazenamento e computação: os dados ficam em armazenamento de objetos distribuído e durável, enquanto nós de computação sobem, escalam horizontalmente e desligam sob demanda sem mover ou copiar as tabelas",
      },
      {
        id: "ed-data-warehouses-na-nuvem--bigquery-serverless",
        text: "Modelo sem servidor (exemplo: Google BigQuery): armazenamento colunar gerenciado (Capacitor) combinado a slots de computação compartilhados ou reservados; não exige dimensionar clusters manualmente, e consultas mal filtradas cobram proporcionalmente aos bytes escaneados",
      },
      {
        id: "ed-data-warehouses-na-nuvem--snowflake-virtual-warehouses",
        text: "Modelo de warehouses virtuais elásticos (exemplo: Snowflake): múltiplos clusters independentes (`Virtual Warehouses`) leem a mesma camada de armazenamento; suspensão automática quando ociosos e cobrança por tempo de computação ativo em créditos",
      },
      {
        id: "ed-data-warehouses-na-nuvem--redshift-arquitetura-mpp",
        text: "Arquitetura MPP (Massively Parallel Processing) na nuvem (exemplo: Amazon Redshift): nó líder planeja e coordena nós de computação com armazenamento gerenciado (RA3) e opção serverless, usando chaves de distribuição e ordenação para minimizar tráfego entre nós",
      },
      {
        id: "ed-data-warehouses-na-nuvem--isolamento-de-cargas",
        text: "Isolamento de cargas de trabalho (workload isolation): dedicar computação separada para ingestão/dbt, painéis de BI de alta concorrência e consultas exploratórias de ciência de dados impede que um teste pesado trave o fechamento matinal",
      },
      {
        id: "ed-data-warehouses-na-nuvem--clonagem-zero-copy",
        text: "Clonagem instantânea sem cópia física (zero-copy cloning): criar uma cópia completa de um schema de produção para homologar uma mudança de dbt copiando apenas ponteiros de metadados, cobrando armazenamento extra somente pelos blocos modificados depois",
      },
      {
        id: "ed-data-warehouses-na-nuvem--tabelas-externas",
        text: "Tabelas externas sobre object storage: consultar arquivos Parquet ou Iceberg direto no bucket S3/GCS a partir do Data Warehouse sem ingeri-los para o formato proprietário, pesando a conveniência contra latência e estatísticas mais limitadas",
      },
      {
        id: "ed-data-warehouses-na-nuvem--armadilhas-de-custo-por-modelo",
        text: "Armadilhas típicas de cobrança: em cobrança por bytes escaneados, `SELECT *` sem filtro de partição infla a fatura rapidamente; em cobrança por tempo de warehouse ativo, esquecer `auto_suspend` ou rodar consultas pequenas espaçadas a cada minuto mantém o cluster ligado o dia todo",
      },
      {
        id: "ed-data-warehouses-na-nuvem--governanca-e-cache-de-resultados",
        text: "Cache de resultados e cotas de segurança: reaproveitar resultados de consultas idênticas quando a tabela base não mudou e impor limites máximos de bytes escaneados ou timeout por usuário protege a equipe contra consultas acidentais",
      },
    ],
    tools: ["Google BigQuery", "Snowflake", "Amazon Redshift"],
    resources: [
      {
        kind: "documentacao",
        title: "Google Cloud BigQuery: visão geral da arquitetura de armazenamento",
        url: "https://cloud.google.com/bigquery/docs/storage_overview",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Snowflake: conceitos centrais de arquitetura (storage, compute e cloud services)",
        url: "https://docs.snowflake.com/en/user-guide/intro-key-concepts",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Amazon Redshift: arquitetura de alto nível do sistema",
        url: "https://docs.aws.amazon.com/redshift/latest/dg/c_high_level_system_architecture.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Descreva o perfil de consultas e cargas da sua equipe ao assistente e peça que ele contraste o comportamento de custo e isolamento entre cobrança por bytes escaneados (BigQuery) e por tempo de warehouse ativo (Snowflake).",
      prompt:
        "Considere a operação da Rota Verde Fluvial com três perfis de uso simultâneos: [descreva frequência de carga dbt, número de usuários de BI por hora e volume estimado das tabelas]. Compare como esse perfil se comportaria em um modelo cobrado por bytes escaneados versus um modelo de warehouses virtuais com auto-suspend. Indique como configurar isolamento de cargas, limites de proteção contra consultas caras e em qual cenário tabelas externas sobre object storage fariam sentido.",
    },
    challenge:
      "Desenhe em um documento técnico curto a topologia de computação de um Data Warehouse na nuvem para a Rota Verde Fluvial separando três ambientes/cargas: `carga_dbt`, `bi_operacional` e `exploracao_ad_hoc`. Especifique para cada um a política de isolamento, regras de suspensão automática ou limite de bytes por consulta, e descreva passo a passo como usar clonagem zero-copy para testar uma alteração destrutiva em `fct_despachos` antes de aplicar em produção.",
    mastery: [
      "Explica como a separação entre armazenamento e computação permite escalar e isolar cargas independentemente",
      "Contrasta modelos de cobrança por bytes escaneados versus tempo de computação ativo e suas armadilhas",
      "Desenha isolamento de cargas e políticas de limite para proteger o ambiente de produção contra consultas exploratórias",
      "Avalia quando usar clonagem zero-copy e tabelas externas em fluxos de engenharia de dados",
    ],
    selfCheck: [
      {
        question:
          "Em um Data Warehouse cobrado por tempo de warehouse ativo com suspensão automática em 60 segundos, por que rodar um painel que atualiza uma consulta leve a cada 45 segundos sai caro?",
        answer:
          "Porque o intervalo de 45 segundos impede que o warehouse entre em suspensão automática, mantendo a computação ativa e faturando 24 horas por dia apenas para responder consultas minúsculas.",
      },
      {
        question:
          "Como a clonagem zero-copy reduz tempo e custo ao homologar uma refatoração de tabelas grandes?",
        answer:
          "Ela cria uma referência lógica instantânea apontando para os mesmos blocos imutáveis de produção sem duplicar terabytes em disco; apenas as partições efetivamente alteradas durante o teste passam a ocupar armazenamento adicional.",
      },
    ],
  }),

  defineTopic("ed-motores-olap-e-federacao", {
    summary:
      "Quando adotar motores de consulta federada como Trino sobre múltiplos catálogos e object storage, e quando escolher bancos OLAP de baixíssima latência como ClickHouse para painéis interativos em alto volume.",
    why: "À medida que a Rota Verde Fluvial amadurece, surgem duas necessidades opostas: a equipe de engenharia precisa cruzar tabelas Iceberg no object storage com tabelas cadastrais no PostgreSQL sem duplicar tudo em outro banco, enquanto a sala de controle de câmaras frias precisa de um painel interativo que responda em milissegundos sobre bilhões de leituras de sensores. Trino e ClickHouse atacam esses dois extremos com arquiteturas muito diferentes.",
    subtopics: [
      {
        id: "ed-motores-olap-e-federacao--trino-arquitetura-federada",
        text: "Arquitetura do Trino (motor SQL distribuído sem armazenamento próprio): um nó Coordenador analisa e planeja a consulta em SQL ANSI, enquanto nós Workers leem dados em paralelo de múltiplas fontes via conectores (Iceberg, Delta, PostgreSQL, Kafka)",
      },
      {
        id: "ed-motores-olap-e-federacao--consulta-federada-vantagens-e-limites",
        text: "Consulta federada na prática: permite cruzar uma tabela analítica no S3 com uma tabela de referência no PostgreSQL na mesma consulta SQL; porém, não substitui ingestão para cargas pesadas porque pode sobrecarregar o banco transacional se o filtro não for empurrado (pushdown)",
      },
      {
        id: "ed-motores-olap-e-federacao--trino-em-memoria-e-spilling",
        text: "Execução em memória em pipeline no Trino: os estágios transmitem dados diretamente pela rede entre workers sem gravar resultados intermediários em disco (diferente do MapReduce clássico), entregando baixa latência para consultas ad-hoc sobre Data Lakes",
      },
      {
        id: "ed-motores-olap-e-federacao--clickhouse-arquitetura-olap",
        text: "ClickHouse para OLAP de baixíssima latência e alta concorrência: banco colunar otimizado para agregações rápidas em tempo real sobre bilhões de linhas (telemetria, logs, métricas de produto) usando compressão agressiva e execução vetorizada",
      },
      {
        id: "ed-motores-olap-e-federacao--mergetree-e-ordering-key",
        text: "Família de motores `MergeTree` no ClickHouse: grava dados em partes imutáveis ordenadas pela `ORDER BY` (chave de ordenação) e mescla partes em segundo plano; escolher a ordem das colunas da chave (do filtro mais frequente e menor cardinalidade para o mais granular) define a velocidade da consulta",
      },
      {
        id: "ed-motores-olap-e-federacao--indice-esparso-e-materialized-views",
        text: "Índice primário esparso e visões materializadas incrementais no ClickHouse: o índice guarda uma entrada a cada bloco de linhas (grânulo), cabendo inteiro na RAM, enquanto visões materializadas pré-agregam somas e contagens no momento da inserção",
      },
      {
        id: "ed-motores-olap-e-federacao--limites-clickhouse-updates-joins",
        text: "Onde o ClickHouse não brilha: atualizações e exclusões pontuais frequentes (mutações são pesadas), transações ACID multi-tabela e junções complexas muitos-para-muitos entre tabelas gigantes — nesses casos, desnormalização prévia ou outro motor funciona melhor",
      },
      {
        id: "ed-motores-olap-e-federacao--escolher-trino-versus-clickhouse",
        text: "Critério claro de escolha: use Trino como camada SQL unificada sobre Lakehouse aberto e múltiplos catálogos; use ClickHouse como camada de serviço (serving) quando painéis voltados a muitos usuários exigem respostas em centenas de milissegundos",
      },
    ],
    tools: [
      "Trino (coordenador, workers e conectores)",
      "ClickHouse (`MergeTree`, `ORDER BY`, Materialized Views)",
      "Docker Compose para laboratório local",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Trino: conceitos fundamentais de arquitetura, catálogos e conectores",
        url: "https://trino.io/docs/current/overview/concepts.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "ClickHouse: por que o armazenamento colunar e índices esparsos são rápidos",
        url: "https://clickhouse.com/docs/concepts/why-clickhouse-is-so-fast",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "ClickHouse: família de motores de tabela MergeTree",
        url: "https://clickhouse.com/docs/engines/table-engines/mergetree-family/mergetree",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Apresente ao assistente um conjunto de consultas críticas de latência e um esquema de tabela de telemetria e peça que ele proponha a chave `ORDER BY` no ClickHouse e explique quais consultas ficariam lentas com essa escolha.",
      prompt:
        "Na Rota Verde Fluvial, temos uma tabela de telemetria com 200 milhões de leituras contendo `bacia`, `codigo_embarcacao`, `camara_id`, `event_ts` e `temperatura_c`. Os operadores filtram com mais frequência por `codigo_embarcacao` e intervalo de `event_ts`, mas relatórios gerenciais filtram por `bacia` e mês. Proponha a definição da tabela `MergeTree` no ClickHouse com `PARTITION BY` e `ORDER BY`, explique como o índice esparso atuará em cada um dos dois padrões de consulta e indique quando seria melhor consultar os dados via Trino direto no Lakehouse.",
    },
    challenge:
      "Suba o ClickHouse localmente em contêiner Docker, crie duas tabelas `MergeTree` com os mesmos 2 milhões de registros sintéticos de telemetria da Rota Verde Fluvial — uma com `ORDER BY (event_ts)` e outra com `ORDER BY (codigo_embarcacao, event_ts)` — e compare o número de grânulos lidos e o tempo de resposta ao filtrar uma única embarcação em um período de 7 dias. Em seguida, adicione uma Materialized View que mantém a temperatura máxima diária por embarcação.",
    mastery: [
      "Descreve a arquitetura do Trino (coordenador, workers, conectores) e os cuidados de consulta federada sobre fontes OLTP",
      "Projeta tabelas `MergeTree` no ClickHouse escolhendo chaves de ordenação (`ORDER BY`) alinhadas aos filtros principais",
      "Aplica visões materializadas incrementais no ClickHouse para responder painéis interativos em milissegundos",
      "Distingue claramente quando usar Trino (camada SQL federada sobre o lago) versus ClickHouse (serving OLAP de baixa latência)",
    ],
    selfCheck: [
      {
        question:
          "Por que conectar o Trino diretamente ao PostgreSQL de produção para rodar relatórios pesados de BI pode causar um incidente na aplicação?",
        answer:
          "Embora o Trino distribua o processamento nos seus workers, ele ainda precisa ler os dados do PostgreSQL; se uma consulta não conseguir empurrar filtros seletivos ou fizer varreduras grandes, sobrecarregará CPU, I/O e conexões do banco transacional.",
      },
      {
        question:
          "Por que a ordem das colunas no `ORDER BY` de uma tabela `MergeTree` do ClickHouse importa tanto para o desempenho?",
        answer:
          "Porque o índice primário esparso organiza os dados fisicamente nessa ordem; filtros pela primeira coluna descartam blocos inteiros rapidamente, enquanto filtrar apenas pela última coluna obriga a ler muito mais grânulos.",
      },
    ],
  }),

  defineTopic("ed-formatos-de-tabela-abertos", {
    summary:
      "Como Apache Iceberg e Delta Lake adicionam transações ACID, snapshots imutáveis, viagem no tempo, evolução segura de esquema e particionamento oculto sobre arquivos Parquet em armazenamento de objetos.",
    why: "Gravar arquivos Parquet puros em um bucket S3 da Rota Verde Fluvial não oferece isolamento nem atomicidade: se um pipeline falha no meio da escrita de vinte arquivos, leitores veem metade do dia duplicado ou incompleto; corrigir uma única linha exige reescrever partições inteiras sem coordenação. Formatos de tabela abertos (Apache Iceberg e Delta Lake) colocam uma camada transacional de metadados sobre o Parquet e transformam um Data Lake frágil em um Lakehouse confiável.",
    subtopics: [
      {
        id: "ed-formatos-de-tabela-abertos--por-que-parquet-puro-nao-basta",
        text: "Limites de diretórios Parquet puros no object storage: não existe commit atômico multi-arquivo, leituras concorrentes veem estados parciais, `UPDATE`/`DELETE` são manuais e listar milhares de objetos em subpastas Hive torna o planejamento lento",
      },
      {
        id: "ed-formatos-de-tabela-abertos--metadados-iceberg",
        text: "Árvore de metadados no Apache Iceberg: cada commit cria um novo arquivo de metadados apontando para um Snapshot -> Manifest List (resumo de partições) -> Manifest Files (lista de arquivos Parquet com estatísticas min/max por coluna), evitando operações caras de `LIST` no bucket",
      },
      {
        id: "ed-formatos-de-tabela-abertos--transaction-log-delta",
        text: "Log transacional no Delta Lake (`_delta_log/`): sequência ordenada de arquivos JSON (`000000.json`, `000001.json`) registrando adições e remoções lógicas de arquivos Parquet, consolidados periodicamente em checkpoints Parquet para acelerar a leitura do estado atual",
      },
      {
        id: "ed-formatos-de-tabela-abertos--transacoes-acid-e-concorrencia",
        text: "Transações ACID e controle de concorrência otimista: escritores gravam novos arquivos de dados isoladamente e só tornam o commit visível ao atualizar atomicamente o ponteiro de metadados (via catálogo no Iceberg ou renomeação/lock condicional no Delta); conflitos são detectados e reavaliados",
      },
      {
        id: "ed-formatos-de-tabela-abertos--time-travel-e-rollback",
        text: "Viagem no tempo (Time Travel) e reversão instantânea: como snapshots antigos permanecem referenciados até expirarem, é possível consultar a tabela exatamente como estava ontem (`AS OF VERSION` / `TIMESTAMP`) para auditar um relatório ou reverter uma carga ruim em segundos",
      },
      {
        id: "ed-formatos-de-tabela-abertos--evolucao-de-esquema-por-id",
        text: "Evolução segura de esquema: no Iceberg, cada coluna possui um identificador numérico único independente do nome, permitindo renomear, reordenar ou remover colunas sem reescrever arquivos antigos nem ressuscitar dados por acidente",
      },
      {
        id: "ed-formatos-de-tabela-abertos--hidden-partitioning",
        text: "Particionamento oculto (Hidden Partitioning) e evolução de partição no Iceberg: o motor deriva a partição (como `day(event_ts)`) automaticamente do filtro na coluna original, sem obrigar o usuário a lembrar colunas extras de partição, e permite mudar a granularidade sem reescrever dados antigos",
      },
      {
        id: "ed-formatos-de-tabela-abertos--cow-versus-mor",
        text: "Copy-on-Write (CoW) versus Merge-on-Read (MoR): em CoW, um `UPDATE`/`DELETE` reescreve o arquivo Parquet afetado (leitura mais rápida, escrita mais custosa); em MoR, grava arquivos leves de exclusão/delta mesclados na leitura (escrita rápida para CDC frequente, leitura exige compactação periódica)",
      },
      {
        id: "ed-formatos-de-tabela-abertos--interoperabilidade-entre-motores",
        text: "Interoperabilidade aberta: armazenar a tabela em Iceberg ou Delta permite que Spark escreva, dbt transforme, DuckDB teste localmente e Trino sirva consultas sobre a mesma fonte única de verdade sem copiar dados entre sistemas proprietários",
      },
    ],
    tools: [
      "Apache Iceberg (PyIceberg / DuckDB / Spark)",
      "Delta Lake (`deltalake` Python / DuckDB / Spark)",
      "MinIO (object storage local compatível com S3)",
    ],
    resources: [
      {
        kind: "especificacao",
        title: "Apache Iceberg: especificação oficial de formato de tabela",
        url: "https://iceberg.apache.org/spec/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Delta Lake: guia oficial de leituras e escritas ACID",
        url: "https://docs.delta.io/latest/delta-batch.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Apache Iceberg: evolução de esquema e particionamento oculto",
        url: "https://iceberg.apache.org/docs/latest/evolution/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça ao assistente para traçar passo a passo o que acontece nos arquivos de metadados quando dois pipelines escrevem simultaneamente na mesma tabela Iceberg ou Delta, conferindo os casos de conflito e isolamento.",
      prompt:
        "Explique com um exemplo concreto da Rota Verde Fluvial o ciclo de vida de dois commits concorrentes em uma tabela Apache Iceberg particionada por `day(embarque_at)`: o Job A está fazendo `APPEND` de novos despachos do dia 12 enquanto o Job B está executando `DELETE` de um lote cancelado do dia 10. Descreva quais arquivos Parquet e de metadados cada job cria, como o catálogo garante atomicidade sem corromper leitores simultâneos e em qual cenário o modo Merge-on-Read seria preferível ao Copy-on-Write.",
    },
    challenge:
      "Crie localmente uma tabela Delta Lake (com a biblioteca Python `deltalake`) ou Apache Iceberg (com `pyiceberg` + catálogo SQLite local) contendo 100 despachos sintéticos da Rota Verde Fluvial. Execute três versões: inserção inicial (v0), atualização de status de 10 despachos (v1) e adição de uma nova coluna opcional `classe_termica` (v2). Inspecione os arquivos criados em `_delta_log/` ou `metadata/`, consulte explicitamente a versão v0 via time travel e comprove que os registros antigos permanecem reproduzíveis.",
    mastery: [
      "Explica por que Parquet puro no S3 não garante transações ACID e como Iceberg e Delta resolvem isso via metadados",
      "Descreve a estrutura de snapshots/manifests no Iceberg e do `_delta_log` no Delta Lake",
      "Usa viagem no tempo (time travel), evolução segura de esquema e particionamento oculto em tabelas Lakehouse",
      "Distingue Copy-on-Write de Merge-on-Read ao projetar tabelas com atualizações frequentes",
    ],
    selfCheck: [
      {
        question:
          "Por que o particionamento oculto (Hidden Partitioning) do Apache Iceberg evita erros comuns de usuários em tabelas particionadas estilo Hive?",
        answer:
          "No particionamento Hive clássico, o usuário precisa saber que existe uma coluna física extra `dt_particao` e filtrá-la manualmente, senão o motor lê a tabela inteira. No Iceberg, basta filtrar pelo timestamp original (`embarque_at`) e o motor traduz automaticamente o filtro para a partição correspondente.",
      },
      {
        question:
          "O que acontece se um processo de escrita em uma tabela Delta Lake ou Iceberg cair depois de gravar 3 de 5 arquivos Parquet no bucket?",
        answer:
          "Os leitores não veem nenhum dos 3 arquivos parciais, porque o commit nos metadados (novo snapshot no Iceberg ou novo JSON no `_delta_log`) só ocorre depois que todos os arquivos de dados foram gravados com sucesso. Os arquivos incompletos ficam apenas como órfãos a limpar depois.",
      },
    ],
  }),

  defineTopic("ed-catalogos-e-manutencao-de-tabelas", {
    summary:
      "O papel dos catálogos de Lakehouse (Iceberg REST Catalog, Polaris, Nessie, Glue, Unity Catalog) e as rotinas periódicas obrigatórias de manutenção — compactação, expiração de snapshots e remoção de arquivos órfãos.",
    why: "Depois de seis meses rodando ingestão horária sobre tabelas Iceberg na Rota Verde Fluvial, a consulta de um único mês passou de 3 segundos para 45 segundos e a conta de armazenamento triplicou sem que o volume útil de dados tivesse crescido tanto. O motivo estava na ausência de manutenção: milhares de arquivos pequenos, centenas de snapshots antigos mantendo dados deletados vivos (inclusive dados que deveriam ter sido apagados por LGPD) e arquivos órfãos de falhas antigas.",
    subtopics: [
      {
        id: "ed-catalogos-e-manutencao-de-tabelas--papel-do-catalogo",
        text: "Papel do catálogo no Lakehouse: é a fonte de verdade que mapeia o nome lógico da tabela (`ouro.fct_despachos`) para o ponteiro do arquivo de metadados atual e coordena trocas atômicas (compare-and-swap) entre múltiplos motores concorrentes",
      },
      {
        id: "ed-catalogos-e-manutencao-de-tabelas--ecossistema-de-catalogos",
        text: "Ecossistema de catálogos abertos e gerenciados: especificação Iceberg REST Catalog (como Apache Polaris e Project Nessie com ramificações estilo Git), AWS Glue Data Catalog e Unity Catalog, todos buscando evitar acoplamento a um único motor de consulta",
      },
      {
        id: "ed-catalogos-e-manutencao-de-tabelas--compactacao-de-arquivos",
        text: "Compactação periódica (`rewrite_data_files` no Iceberg / `OPTIMIZE` no Delta): combinar centenas de arquivos Parquet pequenos gerados por cargas frequentes em arquivos maiores bem dimensionados (por exemplo, 128 MB a 512 MB) e aplicar ordenação ou Z-ordering/Liquid Clustering",
      },
      {
        id: "ed-catalogos-e-manutencao-de-tabelas--expirar-snapshots",
        text: "Expiração de snapshots (`expire_snapshots` no Iceberg / retenção + `VACUUM` no Delta): remover referências a versões antigas além da janela necessária de viagem no tempo (como 7 ou 30 dias), liberando arquivos substituídos para exclusão física",
      },
      {
        id: "ed-catalogos-e-manutencao-de-tabelas--remover-arquivos-orfaos",
        text: "Remoção de arquivos órfãos (`remove_orphan_files`): limpar arquivos Parquet gravados no bucket por jobs que falharam antes do commit e que não pertencem a nenhum snapshot válido, sempre respeitando uma margem de segurança (como 24 a 72 horas) para não apagar dados de um job ainda em execução",
      },
      {
        id: "ed-catalogos-e-manutencao-de-tabelas--compactacao-de-metadados",
        text: "Compactação de manifests e arquivos de exclusão: em tabelas com muitos commits ou modo Merge-on-Read, reescrever manifests (`rewrite_manifests`) e consolidar delete files mantém o tempo de planejamento da consulta baixo",
      },
      {
        id: "ed-catalogos-e-manutencao-de-tabelas--impacto-na-lgpd",
        text: "Impacto direto na conformidade com a LGPD: executar `DELETE` em uma tabela Iceberg ou Delta apenas cria um novo snapshot lógico sem apagar o registro dos arquivos antigos; a eliminação física exigida por lei só se conclui após expirar snapshots e rodar a limpeza física (`VACUUM` / remoção de arquivos)",
      },
      {
        id: "ed-catalogos-e-manutencao-de-tabelas--automatizar-como-dag",
        text: "Manutenção como parte da operação normal: agendar rotinas de compactação e expiração em DAGs dedicados no orquestrador, monitorando quantidade média de arquivos por partição e custo de armazenamento ao longo do tempo",
      },
    ],
    tools: [
      "Apache Iceberg (`expire_snapshots`, `rewrite_data_files`, `remove_orphan_files`)",
      "Delta Lake (`OPTIMIZE`, `VACUUM`)",
      "Catálogo Iceberg REST / Polaris / Nessie",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Apache Iceberg: guia oficial de manutenção de tabelas",
        url: "https://iceberg.apache.org/docs/latest/maintenance/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Delta Lake: otimização de layout de arquivos e compactação",
        url: "https://docs.delta.io/latest/optimizations-oss.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Delta Lake: utilitários de manutenção e VACUUM",
        url: "https://docs.delta.io/latest/delta-utility.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Apresente os sintomas de degradação de uma tabela Lakehouse (muitos arquivos pequenos, histórico longo, dados deletados ainda ocupando espaço) ao assistente e peça um plano seguro de manutenção verificando janelas de retenção e risco de corrida com escritores ativos.",
      prompt:
        "Na Rota Verde Fluvial, uma tabela Lakehouse de telemetria recebe inserções a cada 15 minutos e teve um pedido de exclusão de registros de teste há 10 dias, mas o espaço em disco não caiu e as consultas ficaram 6 vezes mais lentas. Desenhe uma rotina semanal de manutenção cobrindo compactação, expiração de snapshots e remoção de órfãos (mostre os parâmetros equivalentes para Apache Iceberg e Delta Lake). Destaque o risco crítico de rodar remoção de arquivos órfãos ou `VACUUM` com janela de retenção menor do que a duração de um job ativo.",
    },
    challenge:
      "Usando uma tabela Delta Lake local em Python (`deltalake`), simule 30 pequenas gravações sucessivas de 500 linhas cada da Rota Verde Fluvial (gerando 30 arquivos Parquet minúsculos) e depois uma exclusão lógica de 20% das linhas. Conte quantos arquivos `.parquet` existem no diretório antes da manutenção, execute a compactação (`optimize.compact()`) e a limpeza (`vacuum` com retenção configurada para o laboratório) e compare a quantidade de arquivos e o tempo de leitura no DuckDB antes e depois.",
    mastery: [
      "Explica a função do catálogo como coordenador de commits atômicos e ponte entre múltiplos motores no Lakehouse",
      "Aplica compactação de arquivos pequenos, expiração de snapshots e remoção de órfãos com janelas seguras",
      "Relaciona retenção de snapshots e `VACUUM` tanto ao controle de custo de storage quanto à exclusão física exigida pela LGPD",
      "Diagnostica o risco de remover arquivos órfãos ou rodar `VACUUM` sem margem para jobs em andamento",
    ],
    selfCheck: [
      {
        question:
          "Por que rodar `DELETE FROM tabela WHERE ...` em uma tabela Delta Lake ou Iceberg não libera espaço em disco imediatamente nem elimina fisicamente o dado apagado?",
        answer:
          "Porque formatos de tabela Lakehouse são baseados em snapshots imutáveis para suportar viagem no tempo e isolamento de leitores; os arquivos Parquet anteriores permanecem no bucket até que os snapshots antigos expirem e a rotina de limpeza (`VACUUM` ou remoção de arquivos) os apague fisicamente.",
      },
      {
        question:
          "Qual perigo existe ao executar `remove_orphan_files` com limite de tempo de 1 minuto enquanto um pipeline longo está gravando na mesma tabela?",
        answer:
          "Arquivos Parquet que o pipeline em andamento acabou de gravar no bucket mas ainda não referenciou no commit final parecem órfãos para a rotina de limpeza e podem ser apagados no meio da execução, corrompendo ou abortando a carga.",
      },
    ],
  }),

  defineTopic("ed-otimizacao-de-consultas-analiticas", {
    summary:
      "Como ler planos de execução analíticos (DuckDB, BigQuery e Trino) e reduzir drasticamente tempo e volume escaneado usando poda de partição, clusterização/ordenação, projeção mínima e pré-filtragem antes de junções.",
    why: "Duas consultas SQL que retornam exatamente o mesmo resultado sobre o histórico da Rota Verde Fluvial podem ter diferenças de dezenas de vezes no tempo de resposta e no volume de bytes lidos. Otimização analítica não é adivinhar truques de sintaxe: é ler o plano de execução para descobrir onde o motor está varrendo partições inteiras, lendo colunas inúteis ou movendo gigabytes em junções desnecessárias.",
    subtopics: [
      {
        id: "ed-otimizacao-de-consultas-analiticas--ler-planos-olap",
        text: "Leitura de planos de execução OLAP (`EXPLAIN ANALYZE` no DuckDB e Trino, Execution Details no BigQuery): identificar os operadores mais custosos (varredura de tabela, hash join, agregação, exchange/shuffle) comparando linhas estimadas com linhas reais",
      },
      {
        id: "ed-otimizacao-de-consultas-analiticas--poda-de-particao",
        text: "Poda de partição (Partition Pruning) e armadilhas que a quebram: aplicar funções sobre a coluna de partição no `WHERE` (como `DATE_TRUNC('month', embarque_at) = ...` ou `EXTRACT(YEAR FROM ...)`) pode impedir o motor de podar partições; usar intervalos diretos (`embarque_at >= ... AND embarque_at < ...`) garante a poda",
      },
      {
        id: "ed-otimizacao-de-consultas-analiticas--clusterizacao-e-ordenacao",
        text: "Clusterização, ordenação e Z-ordering: dentro de cada partição temporal, agrupar fisicamente linhas por colunas muito filtradas (como `porto_origem` e `codigo_embarcacao`) estreita os intervalos min/max dos row groups e permite descartar blocos inteiros sem descompactá-los",
      },
      {
        id: "ed-otimizacao-de-consultas-analiticas--evitar-select-asterisco",
        text: "Projeção seletiva (evitar `SELECT *`): em armazenamento colunar, selecionar apenas as 4 colunas necessárias em uma tabela de 60 colunas corta diretamente o I/O e o custo cobrado por bytes escaneados",
      },
      {
        id: "ed-otimizacao-de-consultas-analiticas--pre-filtragem-e-ordem-de-join",
        text: "Reduzir cardinalidade antes de `JOIN` e agregações: filtrar linhas irrelevantes cedo, evitar junções em colunas calculadas ou tipos incompatíveis (cast implícito) e colocar a tabela menor no lado de construção (build side) quando o otimizador não tiver estatísticas atualizadas",
      },
      {
        id: "ed-otimizacao-de-consultas-analiticas--estatisticas-do-otimizador",
        text: "Papel das estatísticas de tabela (cardinalidade, nulos, min/max) no otimizador baseado em custo (CBO, Cost-Based Optimizer): estatísticas ausentes ou desatualizadas fazem o Trino ou BigQuery escolher ordem errada de junção ou estratégia de broadcast inadequada",
      },
      {
        id: "ed-otimizacao-de-consultas-analiticas--evitar-distinct-e-order-by-desnecessarios",
        text: "Custo oculto de `SELECT DISTINCT`, `ORDER BY` global e subconsultas correlacionadas: ordenar milhões de linhas antes de agregar ou usar `DISTINCT` como remédio para uma junção com fan-out desperdiça memória e mascara erro de modelagem",
      },
      {
        id: "ed-otimizacao-de-consultas-analiticas--tabelas-materializadas-e-agregacoes",
        text: "Uso criterioso de visões materializadas e tabelas pré-agregadas: quando dezenas de painéis repetem diariamente a mesma agregação pesada sobre bilhões de eventos, pré-calcular o resumo diário paga o custo uma vez só",
      },
    ],
    tools: [
      "DuckDB (`EXPLAIN ANALYZE`)",
      "BigQuery (Dry Run / Execution Details)",
      "Trino (`EXPLAIN ANALYZE` e estatísticas de catálogo)",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Google Cloud BigQuery: visão geral de boas práticas de desempenho",
        url: "https://cloud.google.com/bigquery/docs/best-practices-performance-overview",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "DuckDB: guia oficial de ajuste de desempenho de cargas analíticas",
        url: "https://duckdb.org/docs/stable/guides/performance/how_to_tune_workloads",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Trino: estatísticas de tabela e otimizador baseado em custo",
        url: "https://trino.io/docs/current/optimizer/statistics.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Cole o SQL e a saída real de `EXPLAIN ANALYZE` no assistente e peça que ele aponte exatamente qual operador concentrou tempo ou linhas escaneadas, evitando otimizações cegas sem evidência do plano.",
      prompt:
        "Rodei `EXPLAIN ANALYZE` nesta consulta analítica sobre os despachos e telemetria da Rota Verde Fluvial: [cole o SQL e a saída do plano de execução]. Analise o plano de baixo para cima: (1) identifique se houve poda de partição ou se algum filtro impediu o pushdown; (2) aponte o operador que consumiu mais tempo ou memória; (3) proponha duas reescritas concretas da consulta ou do layout físico (ordenação/clusterização) e diga qual indicador no novo `EXPLAIN ANALYZE` provará que a melhoria funcionou.",
    },
    challenge:
      "No DuckDB, salve 3 milhões de despachos sintéticos da Rota Verde Fluvial em Parquet particionado por `ano` e `mes`, primeiro sem ordenação interna e depois ordenado por `(porto_origem, embarque_at)`. Execute uma consulta filtrando um porto e um mês usando `EXPLAIN ANALYZE` em três variantes: (1) `SELECT *` com `EXTRACT(MONTH FROM embarque_at) = 4`, (2) selecionando só 3 colunas com intervalo explícito de data no arquivo desordenado e (3) a mesma consulta no arquivo ordenado. Registre a redução de tempo e blocos lidos.",
    mastery: [
      "Interpreta planos de execução OLAP (`EXPLAIN ANALYZE`) identificando gargalos de varredura, junção e agregação",
      "Escreve predicados amigáveis à poda de partição evitando funções que bloqueiam o pushdown sobre colunas particionadas",
      "Aplica projeção mínima, ordenação/clusterização física e pré-filtragem para reduzir bytes escaneados",
      "Reconhece quando pré-agregar em uma tabela materializada é mais eficiente do que otimizar repetidamente a mesma consulta pesada",
    ],
    selfCheck: [
      {
        question:
          "Por que trocar `WHERE EXTRACT(YEAR FROM embarque_at) = 2026` por `WHERE embarque_at >= '2026-01-01' AND embarque_at < '2027-01-01'` acelera a consulta em tabelas particionadas?",
        answer:
          "Envolver a coluna em uma função impede muitos otimizadores de comparar diretamente com os metadados de partição e estatísticas min/max dos row groups, forçando varredura completa; o intervalo explícito permite poda imediata.",
      },
      {
        question:
          "Por que usar `SELECT DISTINCT` para corrigir linhas duplicadas após um `JOIN` é ruim tanto para desempenho quanto para confiabilidade?",
        answer:
          "Além de exigir uma operação cara de hash ou ordenação sobre todo o resultado, o `DISTINCT` esconde um erro de grão ou condição de junção em vez de corrigi-lo na origem.",
      },
    ],
  }),

  defineTopic("ed-arquitetura-dw-versus-lakehouse", {
    summary:
      "Critérios objetivos para escolher entre Data Warehouse gerenciado, Data Lake, Lakehouse aberto ou arquitetura híbrida considerando volume, maturidade da equipe, lock-in de formato e orçamento.",
    why: "Escolher a arquitetura de plataforma por modismo cobra caro nos dois extremos: montar um Lakehouse com cinco componentes abertos para uma equipe de duas pessoas que só precisa de relatórios SQL atrasa a entrega de valor em meses; por outro lado, trancar petabytes de telemetria e dados de IA em um formato proprietário sem saída trava a evolução futura da Rota Verde Fluvial. Decisões arquiteturais sólidas nascem de restrições reais, não de rótulos.",
    subtopics: [
      {
        id: "ed-arquitetura-dw-versus-lakehouse--espectro-arquitetural",
        text: "Espectro real de arquiteturas: Data Warehouse gerenciado (simplicidade operacional máxima, governança integrada e SQL pronto), Data Lake puro (armazenamento flexível sem camada transacional ACID) e Lakehouse (tabelas abertas ACID como Iceberg/Delta sobre object storage servindo BI e ML)",
      },
      {
        id: "ed-arquitetura-dw-versus-lakehouse--lock-in-formato-versus-motor",
        text: "Distinção entre lock-in de formato e lock-in de motor: depender de um motor gerenciado é reversível se os dados residem em formato aberto (Parquet + Iceberg/Delta) no seu próprio bucket; depender de armazenamento proprietário fechado torna qualquer migração lenta e cara",
      },
      {
        id: "ed-arquitetura-dw-versus-lakehouse--maturidade-e-tamanho-da-equipe",
        text: "Peso do tamanho e maturidade da equipe: um Lakehouse autogerenciado exige cuidar de catálogo, compactação, permissões em bucket, atualizações de motores e observabilidade; equipes pequenas frequentemente entregam muito mais começando com DW gerenciado ou DuckDB + Parquet",
      },
      {
        id: "ed-arquitetura-dw-versus-lakehouse--perfis-de-consumo-bi-e-ml",
        text: "Alinhamento com casos de uso: quando o consumo é centrado em SQL e painéis de BI estruturados, um Data Warehouse moderno resolve com mínimo atrito; se há forte demanda por arquivos não estruturados, processamento em Spark/Python para ML e múltiplos motores lendo os mesmos dados, o Lakehouse ganha vantagem clara",
      },
      {
        id: "ed-arquitetura-dw-versus-lakehouse--convergencia-hibrida",
        text: "Convergência atual para arquiteturas híbridas: grandes Data Warehouses na nuvem passaram a ler e escrever tabelas Apache Iceberg nativamente, permitindo guardar a camada bronze/prata em formato aberto no bucket e usar a ergonomia do DW na camada de consumo",
      },
      {
        id: "ed-arquitetura-dw-versus-lakehouse--custo-total-de-propriedade",
        text: "Custo total de propriedade (TCO, Total Cost of Ownership): comparar não apenas a fatura de nuvem (computação + storage), mas também horas de engenharia gastas mantendo infraestrutura, integrando permissões e resolvendo incidentes",
      },
      {
        id: "ed-arquitetura-dw-versus-lakehouse--evolucao-gradual",
        text: "Evolução gradual sem superengenharia: começar simples (camada bronze imutável em object storage + motor adequado ao volume atual) e manter contratos limpos em SQL/dbt permite evoluir a plataforma em etapas sem jogar fora o trabalho anterior",
      },
    ],
    tools: [
      "Matriz de decisão arquitetural",
      "Apache Iceberg / Delta Lake (camada aberta)",
      "Data Warehouses gerenciados (BigQuery, Snowflake, Redshift)",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Apache Iceberg: visão geral da arquitetura Lakehouse aberta",
        url: "https://iceberg.apache.org/docs/latest/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "AWS Well-Architected: Analytics Lens para desenho de plataformas de dados",
        url: "https://docs.aws.amazon.com/wellarchitected/latest/analytics-lens/welcome.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Google Cloud: guia arquitetural de plataformas de dados distribuídas (Data Mesh)",
        url: "https://cloud.google.com/architecture/data-mesh",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use o assistente para estressar sua matriz de decisão simulando dois cenários extremos (crescimento 10x em volume de sensores e corte de metade do time de engenharia) e verificar qual arquitetura resiste melhor.",
      prompt:
        "Preciso recomendar uma arquitetura de dados para a cooperativa Rota Verde Fluvial nos próximos dois anos com estas restrições: [informe tamanho da equipe, volume atual e projetado, principais consumidores de BI/ML e política de nuvem]. Monte uma matriz comparativa objetiva entre (A) Data Warehouse gerenciado, (B) Lakehouse aberto com Iceberg + Trino/Spark e (C) arquitetura híbrida (bronze/prata em Iceberg no bucket + DW para marts). Avalie custo operacional, risco de lock-in de formato e ponto exato de gatilho para migrar de fase.",
    },
    challenge:
      "Escreva uma matriz de decisão de uma página comparando três cenários distintos para a Rota Verde Fluvial: (1) fase inicial com 2 pessoas e 50 GB de dados, (2) fase intermediária com 5 pessoas, 3 TB e primeiros modelos de previsão de calado de rio em Python, e (3) fase madura com 15 pessoas, telemetria contínua e múltiplos motores. Para cada fase, justifique a escolha entre máquina única, DW gerenciado, Lakehouse ou híbrido e cite explicitamente o que você optou por NÃO adotar ainda.",
    mastery: [
      "Distingue claramente Data Warehouse, Data Lake, Lakehouse e arquiteturas híbridas sem cair em chavões comerciais",
      "Separa lock-in de formato de armazenamento de lock-in de motor de consulta",
      "Avalia custo total de propriedade incluindo esforço de manutenção da equipe, não apenas fatura de nuvem",
      "Propõe evolução arquitetural incremental alinhada ao volume, aos consumidores e à maturidade do time",
    ],
    selfCheck: [
      {
        question:
          "Por que manter os dados brutos e tratados em formato aberto (Parquet/Iceberg) no próprio bucket reduz o risco de lock-in mesmo quando a equipe usa um Data Warehouse comercial para consultas?",
        answer:
          "Porque a propriedade física e o formato dos dados permanecem abertos e legíveis por outros motores (como DuckDB, Trino ou Spark); trocar ou complementar o motor de consulta depois não exige exportar e converter terabytes de um formato fechado.",
      },
      {
        question:
          "Qual o principal risco de adotar um Lakehouse autogerenciado com múltiplos componentes abertos logo no primeiro mês de uma equipe de duas pessoas?",
        answer:
          "A equipe gasta a maior parte do tempo configurando catálogos, permissões, compactação e integração entre ferramentas em vez de modelar dados confiáveis e entregar respostas ao negócio.",
      },
    ],
  }),
];
