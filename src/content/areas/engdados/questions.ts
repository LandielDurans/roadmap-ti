import type { InterviewQuestion } from "@/domain/content";

export const QUESTIONS: InterviewQuestion[] = [
  // ------------------------------------------------------------ ed-fundamentos
  {
    id: "ed-csv-quebra-carga",
    category: "ed-fundamentos",
    level: "junior",
    question:
      "Um arquivo CSV de parceiro que funcionava ontem passou a quebrar a carga hoje com erro de colunas extras. Como você investiga antes de alterar o código?",
    answer: [
      "Primeiro inspeciono o arquivo bruto no terminal sem carregar tudo na memória: `head`, `tail`, `file` e contagem de delimitadores nas primeiras linhas para checar se mudou o separador (`;` vs `,`), a codificação (UTF-8 com BOM ou Latin-1) ou se apareceu uma vírgula/quebra de linha dentro de um campo sem aspas válidas.",
      'A armadilha é fazer `linha.split(",")` no Python ou trocar o parser às pressas. Usar o módulo `csv` seguindo a RFC 4180, conferir a codificação na abertura e rotear linhas malformadas para uma fila de quarentena preserva o lote válido e dá prova exata do erro ao parceiro.',
    ],
    followUps: [
      "Como você diferencia um campo com vírgula decimal brasileira de uma coluna extra no mesmo CSV?",
      "Quando vale exigir JSON Lines (JSONL) ou Parquet em vez de continuar recebendo CSV?",
    ],
    topicIds: ["ed-terminal-e-arquivos-de-dados", "ed-formatos-de-texto-e-codificacao"],
  },
  {
    id: "ed-fuso-horario-fechamento",
    category: "ed-fundamentos",
    level: "junior",
    question:
      "Por que gravar timestamps em hora local de Brasília gera divergência no fechamento diário de pipelines, e qual padrão evita o problema?",
    answer: [
      "Datas sem fuso explícito (naive) ficam ambíguas em trocas de horário de verão, em portos ou filiais de fusos diferentes (como Manaus em `-04:00` e São Paulo em `-03:00`) e quando o servidor muda de configuração. Um registro das 23h30 em Manaus já é 00h30 do dia seguinte em Brasília e 03h30 em UTC.",
      "O padrão seguro é normalizar e armazenar todo timestamp em UTC no formato ISO 8601/RFC 3339 na ingestão, mantendo o fuso de origem em coluna separada se o negócio precisar. A conversão para o fuso do fechamento comercial acontece apenas na camada de consumo ou no critério explícito de partição.",
    ],
    followUps: [
      "Se o negócio fecha o dia financeiro à meia-noite de `America/Sao_Paulo`, como você particiona a tabela sem perder a referência em UTC?",
      "O que acontece se o pipeline usar `datetime.now()` em vez da data lógica do lote?",
    ],
    topicIds: ["ed-datas-fusos-e-identificadores"],
  },
  {
    id: "ed-geradores-vs-memoria",
    category: "ed-fundamentos",
    level: "junior",
    question:
      "Seu script Python consome um arquivo JSONL de 15 GB numa máquina com 4 GB de RAM e é encerrado por falta de memória. Como você redesenha a leitura?",
    answer: [
      "Troco qualquer leitura total (`readlines()`, `json.load()` ou listas acumuladas) por um fluxo com geradores (`yield`) que lê linha a linha, transforma cada registro sob demanda e agrupa em lotes fixos (ex.: `itertools.batched`) antes de gravar no destino.",
      "Também substituo `float` por `Decimal` em campos monetários ou de peso para evitar erro de arredondamento silencioso e verifico se nenhuma etapa intermediária materializa a lista inteira sem necessidade. A armadilha é achar que basta aumentar a RAM da máquina quando o código cresce linearmente com o arquivo.",
    ],
    followUps: [
      "Como você escolhe o tamanho ideal do lote ao gravar no banco ou em arquivos Parquet?",
      "Qual a diferença de comportamento entre um gerador e uma lista se você precisar percorrer os dados duas vezes?",
    ],
    topicIds: ["ed-python-fluxo-em-memoria"],
  },
  {
    id: "ed-idempotencia-carga-diaria",
    category: "ed-fundamentos",
    level: "junior",
    question:
      "Um pipeline diário falhou na metade e precisa ser reexecutado. Como garantir que rodar o mesmo dia duas vezes não duplique linhas?",
    answer: [
      "Existem duas estratégias principais: deletar-e-inserir a partição inteira da data de referência dentro de uma transação atômica, ou fazer upsert (`ON CONFLICT` / `MERGE`) usando uma chave primária ou chave determinística (hash) estável.",
      "A armadilha é usar `INSERT` simples confiando que o job só roda uma vez, ou usar chaves geradas por `UUID` aleatório a cada execução — isso impede qualquer deduplicação na reexecução. Sempre testo a idempotência rodando o mesmo dia duas vezes e comparando contagem e soma de métricas.",
    ],
    followUps: [
      "Quando deletar-e-inserir por partição é melhor do que `ON CONFLICT` / `MERGE`?",
      "O que fazer se o lote reexecutado tiver menos linhas do que a carga anterior porque um registro foi removido na origem?",
    ],
    topicIds: ["ed-python-idempotencia-e-erros", "ed-pipelines-idempotentes-e-backfill"],
  },
  {
    id: "ed-quarentena-vs-falha-total",
    category: "ed-fundamentos",
    level: "pleno",
    question:
      "Num lote diário de 200 mil registros, 12 linhas chegam com formato inválido. Você derruba o pipeline inteiro ou desvia para quarentena?",
    answer: [
      "Depende da criticidade do domínio e da proporção de erro. Em dados financeiros ou contábeis onde o fechamento exige total exato, falhar o lote inteiro antes de publicar impede decisão com número incompleto. Em telemetria ou arquivos de parceiros heterogêneos, desviar linhas isoladas para uma fila de quarentena (dead-letter) com o motivo registrado mantém o SLA do restante.",
      "O padrão maduro combina os dois: roteia registros inválidos para quarentena, mas aplica um limite máximo de rejeição (ex.: falhar o job se mais de 1% das linhas forem rejeitadas). A armadilha é silenciar erros com `try/except: pass` e descobrir semanas depois que metade dos dados sumiu.",
    ],
    followUps: [
      "Quais metadados mínimos você grava junto de cada registro enviado para a quarentena?",
      "Como você reprocessa os registros da quarentena depois que a regra ou a origem é corrigida?",
    ],
    topicIds: ["ed-python-validacao-e-esquema", "ed-validacao-automatizada-de-qualidade"],
  },

  // ---------------------------------------------------------- ed-sql-modelagem
  {
    id: "ed-fanout-join-sql",
    category: "ed-sql-modelagem",
    level: "junior",
    question:
      "Depois de adicionar um `LEFT JOIN` com a tabela de ocorrências numa consulta de frete, a receita total dobrou sem dar nenhum erro. O que aconteceu e como corrigir?",
    answer: [
      "Houve explosão de linhas (fan-out): um mesmo despacho tinha mais de uma ocorrência associada, então o `JOIN` repetiu a linha do despacho para cada ocorrência e o `SUM(valor_frete)` somou o mesmo frete várias vezes.",
      "A correção é alinhar o grão antes de juntar — agregando `ocorrencias` por `despacho_id` numa CTE (ex.: contando ocorrências ou pegando a última) antes do `JOIN`. Como hábito de reconciliação, sempre comparo `COUNT(*)` e `SUM(metrica)` da tabela base antes e depois de qualquer junção.",
    ],
    followUps: [
      "Por que `SELECT DISTINCT` raramente é a solução correta para um fan-out?",
      "Como um teste automatizado de dados pegaria esse problema antes de chegar ao painel?",
    ],
    topicIds: ["ed-sql-analitico-agregacoes", "ed-sql-qualidade-e-reconciliacao"],
  },
  {
    id: "ed-deduplicacao-window-function",
    category: "ed-sql-modelagem",
    level: "junior",
    question:
      "Você recebeu múltiplas atualizações do mesmo pedido na camada bronze e precisa manter apenas o estado mais recente. Como escrever isso em SQL sem perder empates?",
    answer: [
      "Uso uma CTE com `ROW_NUMBER() OVER (PARTITION BY pedido_id ORDER BY atualizado_em DESC, _ingested_at DESC, id_evento DESC)` e filtro `WHERE rn = 1` na consulta externa.",
      "A armadilha clássica é ordenar apenas por `atualizado_em`: quando duas atualizações chegam no mesmo segundo, `ROW_NUMBER()` escolhe arbitrariamente e execuções repetidas podem produzir resultados diferentes. Incluir critérios determinísticos de desempate torna a deduplicação reprodutível.",
    ],
    followUps: [
      "Qual a diferença prática entre usar `ROW_NUMBER()`, `RANK()` e `DENSE_RANK()` nessa deduplicação?",
      "Quando uma exclusão (evento `DELETE`) chega no histórico, como garantir que ela não seja sobrescrita por uma versão antiga?",
    ],
    topicIds: ["ed-sql-ctes-e-janelas"],
  },
  {
    id: "ed-declaracao-de-grao-fato",
    category: "ed-sql-modelagem",
    level: "junior",
    question:
      "Por que declarar o grão de uma tabela fato é a primeira decisão da modelagem dimensional, e o que quebra quando se misturam dois grãos na mesma tabela?",
    answer: [
      "O grão define exatamente o que cada linha representa (por exemplo, um item de carga dentro de um despacho, ou o despacho inteiro). Ele determina quais dimensões podem ser ligadas à tabela e se as medidas podem ser somadas com segurança.",
      "Misturar dois grãos na mesma fato — como colocar o frete total do despacho repetido em cada linha de item — faz qualquer soma simples em ferramentas de BI superestimar o frete. Se o negócio precisa dos dois níveis, crie fatos separados ou rateie a medida com regra documentada.",
    ],
    followUps: [
      "Qual a diferença entre uma medida aditiva, uma semi-aditiva (como saldo de estoque) e uma não-aditiva (como preço unitário)?",
      "Quando escolher uma fato de foto periódica (periodic snapshot) em vez de transacional?",
    ],
    topicIds: ["ed-tabelas-fato-e-grao", "ed-oltp-versus-olap"],
  },
  {
    id: "ed-scd-tipo-1-vs-tipo-2",
    category: "ed-sql-modelagem",
    level: "pleno",
    question:
      "A tarifa ou a região comercial de um cliente mudou hoje. Quando usar SCD Tipo 1 e quando exigir SCD Tipo 2, e qual o cuidado ao juntar a fato com SCD Tipo 2?",
    answer: [
      "SCD Tipo 1 sobrescreve o valor antigo e serve para correções de digitação ou atributos onde só o estado atual interessa. SCD Tipo 2 cria uma nova versão da linha com `valid_from`, `valid_to` e `is_current`, preservando a história para que relatórios passados reflitam a regra que valia naquela data.",
      "Na junção com a tabela fato, a armadilha é usar a chave natural do cliente (o que multiplica linhas por todas as versões históricas). A fato deve guardar a chave substituta da versão vigente no momento do evento, ou juntar usando intervalo temporal explícito (`data_evento >= valid_from AND data_evento < valid_to`).",
    ],
    followUps: [
      "O que muda se um evento chegar atrasado três dias depois de uma troca de versão na dimensão?",
      "Quando faz sentido manter os dois atributos (atual e histórico) usando SCD Tipo 3 ou Tipo 6?",
    ],
    topicIds: ["ed-historico-em-dimensoes-scd", "ed-dimensoes-e-chaves-substitutas"],
  },
  {
    id: "ed-estrela-vs-obt-vs-datavault",
    category: "ed-sql-modelagem",
    level: "pleno",
    question:
      "Em motores colunares modernos, vale usar Esquema Estrela, Tabela Larga (OBT) ou Data Vault? Como decidir?",
    answer: [
      "O Esquema Estrela continua excelente para governança de dimensões conformadas entre múltiplos fatos e manutenção limpa sem repetir atualizações de atributos. A One Big Table (OBT) desnormalizada reduz `JOIN`s em painéis específicos e pode acelerar leituras colunares, mas exige reescrever grandes volumes quando um atributo de dimensão muda.",
      "Já o Data Vault (Hubs, Links e Satélites) faz sentido quando há muitas origens heterogêneas, exigência forte de auditabilidade e cargas paralelas independentes — em equipes pequenas, adiciona camadas e `JOIN`s desnecessários. Muitas plataformas combinam estrela na prata/ouro e OBT apenas no mart final de um painel crítico.",
    ],
    followUps: [
      "Como o armazenamento colunar reduz a penalidade de ter muitas colunas numa OBT?",
      "O que você perde se construir OBT direto da bronze sem passar por dimensões conformadas?",
    ],
    topicIds: ["ed-estrela-floco-e-tabelas-largas", "ed-data-vault-e-modelagem-em-escala"],
  },

  // --------------------------------------------------------------- ed-ingestao
  {
    id: "ed-watermark-e-lookback",
    category: "ed-ingestao",
    level: "junior",
    question:
      "Você faz carga incremental filtrando `updated_at > ultima_execucao`, mas registros ainda estão sumindo ocasionalmente. Por que isso acontece e como resolver?",
    answer: [
      "Duas causas comuns: transações longas no banco de origem geram `updated_at` no início da transação e só fazem `COMMIT` minutos depois (ficando fora da janela que já passou), ou o relógio entre servidores de aplicação tem pequeno desvio. Além disso, `DELETE` físico não atualiza `updated_at` e passa invisível.",
      "Para cargas incrementais por polling, aplico uma janela de sobreposição (lookback, por exemplo voltar 15 minutos ou 1 dia) combinada com escrita idempotente (`MERGE`/deduplicação) no destino. Se exclusões físicas precisarem ser capturadas sem atraso, migro a extração para CDC baseado em log.",
    ],
    followUps: [
      "Qual o risco de usar `>=` sem deduplicação na marca d'água?",
      "Quando uma carga completa (full load) diária é mais segura do que uma incremental?",
    ],
    topicIds: ["ed-estrategias-de-carga", "ed-ingestao-de-bancos-relacionais"],
  },
  {
    id: "ed-paginacao-offset-vs-cursor",
    category: "ed-ingestao",
    level: "junior",
    question:
      "Por que paginação por `offset` falha ao ingerir APIs REST movimentadas, e como projetar um extrator resiliente a limites de taxa?",
    answer: [
      "Quando novos registros são inseridos ou removidos enquanto você percorre `offset=100`, `offset=200`, os itens deslocam de posição: o extrator acaba pulando registros ou lendo duplicatas. Paginação por cursor (keyset) ancora a próxima página num identificador estável e evita o deslocamento.",
      "Para resiliência, o extrator trata `429` e `5xx` respeitando `Retry-After` com backoff exponencial e jitter, salva o cursor em armazenamento persistente a cada página confirmada e grava o JSON bruto antes de transformar — assim um erro de parser não obriga a consumir a cota da API de novo.",
    ],
    followUps: [
      "Por que adicionar jitter (variação aleatória) ao backoff exponencial evita agravar a sobrecarga da API?",
      "Se a API só oferecer `offset`, qual mitigação você aplica para reduzir perda de dados?",
    ],
    topicIds: ["ed-ingestao-de-apis-rest"],
  },
  {
    id: "ed-extrair-oltp-sem-derrubar",
    category: "ed-ingestao",
    level: "pleno",
    question:
      "O time de produto reclamou que o pipeline noturno de extração travou o banco PostgreSQL de produção. Quais mudanças você faz imediatamente?",
    answer: [
      "Primeiro tiro a carga pesada do banco primário apontando a extração para uma réplica de leitura dedicada. Segundo, elimino consultas sem índice sobre tabelas inteiras, quebrando a leitura em fatias pequenas por chave primária ou faixa de tempo com limite de conexões e pausa entre lotes.",
      "Para volumes maiores, troco `SELECT` linha a linha por `COPY` em fluxo ou por CDC lendo o WAL via replicação lógica. A armadilha é esquecer que na réplica de leitura uma consulta muito longa ainda pode conflitar com a aplicação de WAL e causar cancelamento ou atraso de replicação.",
    ],
    followUps: [
      "Qual a diferença de impacto na produção entre `SELECT` paginado por `updated_at` sem índice e leitura do WAL com Debezium?",
      "Por que limitar o pool de conexões do extrator é indispensável mesmo numa réplica de leitura?",
    ],
    topicIds: ["ed-ingestao-de-bancos-relacionais", "ed-cdc-captura-de-mudancas"],
  },
  {
    id: "ed-cdc-replication-slot-disco",
    category: "ed-ingestao",
    level: "pleno",
    question:
      "Depois de ativar CDC com Debezium no PostgreSQL, o conector ficou parado no fim de semana e o disco do banco primário lotou. O que aconteceu?",
    answer: [
      "O PostgreSQL usa um replication slot lógico para garantir que nenhum segmento do WAL necessário ao consumidor seja reciclado antes de ser lido. Como o Debezium parou, o slot continuou retendo todo o WAL gerado desde a última posição confirmada até encher o disco do servidor primário.",
      "A prevenção combina monitoramento ativo do atraso (`pg_replication_slots` e tamanho retido), configuração de `max_slot_wal_keep_size` para proteger o banco (assumindo que será preciso refazer snapshot se o limite estourar) e alertas antes de o disco chegar em zona crítica.",
    ],
    followUps: [
      "Como o Debezium representa uma exclusão (`DELETE`) e o que é um evento tombstone?",
      "Se o slot for descartado para salvar o banco, como você resincroniza o destino sem perder o histórico?",
    ],
    topicIds: ["ed-cdc-captura-de-mudancas"],
  },
  {
    id: "ed-schema-drift-na-ingestao",
    category: "ed-ingestao",
    level: "pleno",
    question:
      "A equipe de origem renomeou uma coluna e trocou um campo de inteiro para texto sem avisar. Como seu pipeline de ingestão deve reagir?",
    answer: [
      "Trato mudanças compatíveis de forma diferente de mudanças destrutivas. Adicionar uma coluna opcional nova pode evoluir automaticamente (`evolve`) gerando um aviso de drift para revisão, desde que a camada bronze preserve o dado bruto. Já renomeação ou estreitamento/troca incompatível de tipo deve acionar `fail fast` ou desviar para quarentena antes de corromper tabelas prata e ouro.",
      "Para evitar descobertas tardias, gravo metadados de ingestão (`_ingested_at`, `_source_file`, `_schema_version`) e estabeleço contratos de dados validados no CI do produtor sempre que possível.",
    ],
    followUps: [
      "Por que converter tudo para `STRING` na entrada para 'nunca quebrar' costuma apenas empurrar o incidente para a camada de negócio?",
      "Como ferramentas como `dlt` ou Apache Iceberg lidam com evolução de esquema de forma segura?",
    ],
    topicIds: ["ed-evolucao-de-esquema-na-entrada", "ed-ferramentas-de-ingestao-abertas"],
  },

  // ----------------------------------------------------------- ed-armazenamento
  {
    id: "ed-parquet-por-que-rapido",
    category: "ed-armazenamento",
    level: "junior",
    question:
      "Uma consulta que soma o frete de um mês levou 40 segundos em CSV e menos de 1 segundo em Apache Parquet. Quais mecanismos internos do Parquet explicam essa diferença?",
    answer: [
      "Primeiro, a projeção de colunas: como o Parquet armazena cada coluna contígua, o motor lê apenas as duas colunas usadas na consulta (`data` e `frete`) e ignora todas as outras. Segundo, a compressão por tipo homogêneo (dicionário, RLE, delta encoding + Snappy/Zstd) reduz drasticamente os bytes lidos do disco.",
      "Terceiro, o footer do arquivo guarda estatísticas `min`/`max` por row group: com predicate pushdown, o motor descarta blocos inteiros cujo intervalo de datas não cruza o filtro da consulta sem sequer descompactá-los.",
    ],
    followUps: [
      "Por que ordenar os dados antes de gravar o Parquet aumenta a eficiência das estatísticas min/max?",
      "Quando um formato orientado a linhas como Avro é melhor escolha do que Parquet?",
    ],
    topicIds: ["ed-linha-versus-coluna", "ed-apache-parquet-na-pratica", "ed-apache-arrow-e-avro"],
  },
  {
    id: "ed-pequenos-arquivos-particao",
    category: "ed-armazenamento",
    level: "junior",
    question:
      "Um colega particionou a tabela de eventos por `embarcacao_id` e `hora`, gerando 800 mil arquivos Parquet de 50 KB no S3. O que piora e como corrigir?",
    answer: [
      "Superparticionar por coluna de alta cardinalidade cria o problema dos arquivos pequenos: o motor gasta mais tempo listando prefixos, abrindo conexões HTTP e lendo footers de metadados do que processando dados, além de perder compressão e estatísticas úteis nos row groups.",
      "A correção é particionar por coluna de baixa cardinalidade usada na maioria dos filtros (como `ano/mes` ou `dia`, conforme o volume) mirando arquivos entre dezenas e centenas de megabytes, ordenar internamente por `embarcacao_id` para acelerar filtros e agendar compactação periódica.",
    ],
    followUps: [
      "Por que o armazenamento de objetos (S3/GCS/MinIO) não permite fazer append direto no final de um arquivo Parquet existente?",
      "Como o hidden partitioning do Apache Iceberg evita erros de usuários ao filtrar tabelas particionadas?",
    ],
    topicIds: ["ed-particionamento-e-pequenos-arquivos", "ed-armazenamento-de-objetos"],
  },
  {
    id: "ed-parquet-puro-vs-iceberg",
    category: "ed-armazenamento",
    level: "pleno",
    question:
      "Se já gravamos arquivos Parquet particionados no S3, o que Apache Iceberg ou Delta Lake entregam que Parquet puro não resolve?",
    answer: [
      "Parquet puro no S3 não tem transações ACID: se um job falha no meio de uma sobrescrita ou dois jobs escrevem na mesma partição ao mesmo tempo, quem consulta pode ler metade dos dados novos e metade dos antigos, ou arquivos corrompidos.",
      "Iceberg e Delta adicionam uma camada de metadados transacional (snapshots/manifests ou transaction log) com controle de concorrência otimista. Isso entrega leituras consistentes, `UPDATE`/`DELETE`/`MERGE` seguros, evolução de esquema sem reescrever arquivos antigos e viagem no tempo (time travel).",
    ],
    followUps: [
      "Por que tabelas Iceberg ou Delta degradam ou acumulam custo se ninguém rodar `expire_snapshots` e `remove_orphan_files`?",
      "Qual é o papel do catálogo (REST, Nessie, Glue ou Unity) na atomicidade de um commit Iceberg?",
    ],
    topicIds: ["ed-formatos-de-tabela-abertos", "ed-catalogos-e-manutencao-de-tabelas"],
  },
  {
    id: "ed-duckdb-antes-do-cluster",
    category: "ed-armazenamento",
    level: "junior",
    question:
      "Você tem 80 GB de arquivos Parquet para transformar uma vez por dia. Você sobe um cluster Spark, paga um Data Warehouse ou usa DuckDB/Polars?",
    answer: [
      "Começo medindo em máquina única com DuckDB ou Polars: motores vetorizados em memória com leitura direta de Parquet e troca zero-copy via Arrow processam dezenas de gigabytes em minutos numa única máquina, sem custo fixo de cluster nem latência de rede de shuffle.",
      "Só justifico um Data Warehouse gerenciado quando há muitos analistas concorrentes precisando de governança e acesso SQL compartilhado, ou um cluster distribuído (Spark/Trino) quando o volume, o estado de junções ou o SLA superam consistentemente o que uma máquina vertical entrega.",
    ],
    followUps: [
      "Qual sinal objetivo indica que uma máquina única deixou de ser suficiente?",
      "Como o Apache Arrow permite combinar Polars, PyArrow e DuckDB sem copiar dados em memória?",
    ],
    topicIds: [
      "ed-processamento-em-maquina-unica",
      "ed-apache-arrow-e-avro",
      "ed-arquitetura-dw-versus-lakehouse",
    ],
  },
  {
    id: "ed-otimizar-consulta-dw-custo",
    category: "ed-armazenamento",
    level: "pleno",
    question:
      "A fatura de um Data Warehouse cobrado por bytes escaneados dobrou este mês sem aumento proporcional de dados. Onde você procura a causa primeiro?",
    answer: [
      "Audito o histórico de consultas (`INFORMATION_SCHEMA` ou query history) ordenado por bytes escaneados. Os vilões mais frequentes são `SELECT *` em tabelas largas, filtros aplicados sobre expressões na coluna de partição (ex.: `DATE(ts) = ...` em vez de faixa direta, o que anula a poda de partição) e painéis de BI reexecutando consultas pesadas sem tabela agregada ou materializada.",
      "Depois aplico particionamento e clusterização nas colunas mais filtradas, crio camadas ouro agregadas para os painéis mais acessados e configuro limites de bytes por consulta ou alertas de orçamento por equipe.",
    ],
    followUps: [
      "Qual a diferença de modelo de cobrança entre um DW cobrado por bytes escaneados (como BigQuery sob demanda) e um cobrado por tempo de computação (como Snowflake)?",
      "Por que `LIMIT 10` junto com `SELECT *` não reduz o custo de varredura em muitos warehouses colunares?",
    ],
    topicIds: [
      "ed-data-warehouses-na-nuvem",
      "ed-otimizacao-de-consultas-analiticas",
      "ed-finops-em-engenharia-de-dados",
    ],
  },

  // ----------------------------------------------------------- ed-transformacao
  {
    id: "ed-etl-vs-elt-decisao",
    category: "ed-transformacao",
    level: "junior",
    question:
      "Quando ainda faz sentido transformar dados antes da carga (ETL) em vez de carregar bruto e transformar dentro do motor analítico (ELT)?",
    answer: [
      "ELT é muito produtivo para regras de negócio em SQL versionado porque preserva o dado bruto imutável na bronze e permite reprocessar transformações sem voltar à origem. Porém, ETL continua necessário quando há restrição legal ou de segurança — como mascarar ou remover dados pessoais sensíveis antes que entrem no lake compartilhado.",
      "Também vale pré-transformar antes da carga quando o arquivo bruto é enorme em formato ineficiente (como XML ou logs verbosos) e filtrá-lo ou convertê-lo para Parquet na entrada economiza banda e armazenamento.",
    ],
    followUps: [
      "Se você remove uma coluna pessoal antes da bronze por causa da LGPD, como audita erros de ingestão?",
      "Como o ELT facilita a colaboração entre engenheiros de dados e analytics engineers?",
    ],
    topicIds: ["ed-elt-versus-etl", "ed-arquitetura-de-camadas"],
  },
  {
    id: "ed-dbt-staging-int-marts",
    category: "ed-transformacao",
    level: "junior",
    question:
      "Por que separar modelos dbt em `staging`, `intermediate` e `marts` em vez de escrever uma consulta SQL grande direto da tabela bruta?",
    answer: [
      "A camada `staging` tem relação 1-para-1 com cada fonte e faz apenas limpeza básica (renomear colunas, tipar, converter fusos para UTC). Se o nome de uma coluna muda na origem, você corrige em um único arquivo de staging e todos os modelos dependentes continuam funcionando.",
      "`intermediate` encapsula junções e deduplicações complexas reutilizáveis, enquanto `marts` expõe tabelas dimensionais prontas para consumo. O uso de `source()` e `ref()` constrói automaticamente o DAG de dependências e a linhagem.",
    ],
    followUps: [
      "Por que modelos de `staging` costumam ser materializados como `view` e não como `table`?",
      "O que quebra quando alguém referencia o nome físico da tabela no banco em vez de usar `ref()`?",
    ],
    topicIds: ["ed-dbt-estrutura-e-camadas"],
  },
  {
    id: "ed-dbt-incremental-armadilhas",
    category: "ed-transformacao",
    level: "pleno",
    question:
      "Você transformou um modelo dbt lento em `incremental`, mas após uma semana o total divergiu da tabela construída com `--full-refresh`. Quais são as causas mais comuns?",
    answer: [
      "A primeira causa é evento atrasado: se o filtro `is_incremental()` usa apenas `WHERE atualizado_em > (SELECT MAX(atualizado_em) FROM {{ this }})`, registros que chegam com data anterior ao máximo já gravado nunca entram. A solução é incluir uma janela de lookback (ex.: últimos 3 dias) combinada com `unique_key` e estratégia `merge` ou `delete+insert`.",
      "A segunda causa é lógica dependente da tabela inteira (como agregação acumulada ou função de janela sem partição alinhada) rodando apenas sobre o subconjunto incremental. Toda vez que a regra muda estruturalmente, planejo um `--full-refresh` controlado.",
    ],
    followUps: [
      "Qual a diferença de custo e segurança entre as estratégias incrementais `merge`, `delete+insert` e `insert_overwrite`?",
      "Como configurar `on_schema_change` para evitar que uma coluna nova quebre o modelo incremental silenciosamente?",
    ],
    topicIds: ["ed-materializacoes-e-incrementais"],
  },
  {
    id: "ed-dbt-testes-e-unit-tests",
    category: "ed-transformacao",
    level: "junior",
    question:
      "Qual a diferença entre data tests (`not_null`, `unique`, `relationships`) e unit tests no dbt, e quando usar severidade `warn` em vez de `error`?",
    answer: [
      "Data tests rodam sobre os dados reais após a materialização do modelo para checar integridade (nulos, chaves duplicadas, valores fora de faixa e integridade referencial). Unit tests rodam sobre entradas sintéticas pequenas para validar a lógica SQL de casos de borda (como empates, nulos e fusos) antes mesmo de processar dados de produção.",
      "Uso `error` em invariantes que corrompem o negócio (como chave primária duplicada ou receita negativa indevida) para impedir a publicação de modelos downstream. Uso `warn` para anomalias informativas de origem que exigem investigação sem parar toda a entrega.",
    ],
    followUps: [
      "Como um teste singular em SQL complementa os quatro testes genéricos padrão do dbt?",
      "Por que um contrato de modelo no dbt protege consumidores contra mudanças silenciosas de tipo?",
    ],
    topicIds: ["ed-testes-e-documentacao-no-dbt", "ed-contratos-de-dados"],
  },
  {
    id: "ed-camada-semantica-metricas",
    category: "ed-transformacao",
    level: "pleno",
    question:
      "O painel da diretoria e o relatório financeiro mostram receitas diferentes usando a mesma tabela fato. Como a camada semântica resolve esse problema?",
    answer: [
      "Sem camada semântica, cada ferramenta de BI ou analista reescreve filtros de cancelamento, impostos ou estornos por conta própria, gerando definições divergentes ao longo do tempo. A camada semântica declara métricas, dimensões e entidades uma única vez em código versionado, acima dos marts.",
      "Todas as ferramentas de consumo consultam a mesma definição compilada de métrica, garantindo governança de fórmula e histórico de mudanças. A armadilha é tentar criar uma camada semântica antes de estabilizar o grão e os testes dos marts — ela não conserta dado quebrado na base.",
    ],
    followUps: [
      "O que pertence à camada de marts no dbt e o que pertence à camada semântica?",
      "Como evitar que macros Jinja excessivas transformem o projeto dbt em código impossível de depurar?",
    ],
    topicIds: ["ed-camada-semantica-e-metricas", "ed-macros-jinja-e-padroes-sql"],
  },

  // ------------------------------------------------------------ ed-orquestracao
  {
    id: "ed-cron-vs-orquestrador",
    category: "ed-orquestracao",
    level: "junior",
    question:
      "Por que encadear cinco scripts Python no `cron` com 15 minutos de intervalo entre eles vira dor de cabeça em produção?",
    answer: [
      "O `cron` não conhece dependências: se o script 1 atrasar 20 minutos ou falhar silenciosamente, o script 2 roda sobre dados incompletos ou do dia anterior. Também não há retentativa controlada com backoff, controle de concorrência, histórico visual de execuções nem mecanismo seguro de backfill.",
      "Um orquestrador como Airflow ou Dagster modela dependências explícitas em DAG, só dispara a etapa seguinte após sucesso verificado, registra logs e alertas centralizados e permite reprocessar datas específicas de forma rastreável.",
    ],
    followUps: [
      "Em que cenário pequeno um `systemd timer` ou agendamento simples ainda basta antes de subir um orquestrador completo?",
      "Por que empacotar cada job em contêiner evita conflitos de dependências dentro do orquestrador?",
    ],
    topicIds: ["ed-por-que-orquestrar", "ed-empacotamento-de-jobs-em-conteiner"],
  },
  {
    id: "ed-airflow-data-interval-e-xcom",
    category: "ed-orquestracao",
    level: "junior",
    question:
      "Por que passar um DataFrame inteiro via XCom no Airflow é má prática, e qual o papel de `data_interval_start` na confiabilidade de uma DAG?",
    answer: [
      "XComs são gravados no banco de metadados do Airflow, que foi desenhado para estado de tarefas, não para volume analítico. Passar DataFrames grandes degrada o banco de metadados e pode derrubar o scheduler; o correto é gravar os dados em armazenamento de objetos (S3/MinIO) e passar apenas o caminho ou metadado pequeno pelo XCom.",
      "Já `data_interval_start` e `data_interval_end` definem exatamente a janela lógica que a execução representa. Parametrizar consultas e partições por esses valores — nunca por `datetime.now()` — é o que torna possível reexecutar uma data passada sem contaminar o dia atual.",
    ],
    followUps: [
      "O que acontece se você colocar consultas pesadas ao banco no código de topo (top-level) de um arquivo de DAG do Airflow?",
      "Como `DockerOperator` ou `KubernetesPodOperator` isolam dependências conflitantes entre tarefas?",
    ],
    topicIds: ["ed-airflow-fundamentos", "ed-empacotamento-de-jobs-em-conteiner"],
  },
  {
    id: "ed-backfill-seguro-origem",
    category: "ed-orquestracao",
    level: "pleno",
    question:
      "Precisamos reprocessar 90 dias de histórico porque uma regra de cálculo estava errada. Como planejar esse backfill sem derrubar o banco de origem nem misturar dados?",
    answer: [
      "Primeiro valido que a DAG é totalmente idempotente e parametrizada pela data lógica, testando o reprocessamento em um único dia passado em ambiente de homologação. Segundo, configuro `max_active_runs` e um pool dedicado para limitar quantos dias rodam em paralelo contra o banco ou API de origem.",
      "Terceiro, verifico se há tarefas downstream que disparam efeitos externos (como envio de e-mail ou webhook) e protejo ou desabilito esses disparos durante o histórico. Ao final, rodo consultas de reconciliação cobrindo os 90 dias inteiros.",
    ],
    followUps: [
      "Qual a diferença entre ligar `catchup=True` na DAG e disparar um comando explícito de backfill?",
      "Como você reprocessa apenas os modelos afetados sem reexecutar a extração da bronze quando a mudança foi só na transformação?",
    ],
    topicIds: ["ed-pipelines-idempotentes-e-backfill"],
  },
  {
    id: "ed-airflow-vs-dagster-ativos",
    category: "ed-orquestracao",
    level: "pleno",
    question:
      "Qual a diferença fundamental entre orquestração orientada a tarefas (Airflow clássico) e orientada a ativos (Dagster), e como escolher?",
    answer: [
      "Na visão orientada a tarefas, você descreve passos imperativos ('execute script A, depois B'). Na visão orientada a ativos (Software-Defined Assets), você declara quais tabelas ou artefatos devem existir e como cada um deriva dos anteriores — a linhagem, as partições e a materialização seletiva nascem do próprio código.",
      "Airflow tem ecossistema enorme, ampla oferta de serviços gerenciados e hoje também suporta gatilhos orientados a datasets/assets. Dagster brilha em ergonomia de testes locais, partições declarativas e integração fina com dbt. A escolha pesa maturidade da equipe, infraestrutura existente e necessidade de catálogo de ativos integrado.",
    ],
    followUps: [
      "Como a abordagem orientada a ativos simplifica reprocessar apenas uma partição desatualizada de uma tabela?",
      "O que testar localmente em um pipeline Dagster ou Airflow antes de fazer deploy?",
    ],
    topicIds: ["ed-dagster-e-ativos-de-dados", "ed-airflow-fundamentos"],
  },
  {
    id: "ed-sensores-reschedule-e-pools",
    category: "ed-orquestracao",
    level: "pleno",
    question:
      "Cinco DAGs aguardam arquivos de parceiros com sensores e travaram todos os workers do Airflow. O que causou o deadlock e como evitar?",
    answer: [
      "Sensores no modo padrão (`poke`) mantêm o slot do worker ocupado enquanto dormem entre verificações. Se vários sensores aguardam ao mesmo tempo, eles consomem todos os slots disponíveis e impedem que até as tarefas que produziriam os arquivos sejam executadas.",
      'A solução é usar `mode="reschedule"` (que libera o slot do worker entre checagens) ou operadores deferrable (que delegam a espera assíncrona ao triggerer com uso mínimo de recurso), sempre com `timeout` definido e pools separados para sensores e tarefas pesadas.',
    ],
    followUps: [
      "Quando o mapeamento dinâmico de tarefas (dynamic task mapping) é melhor do que um laço `for` dentro de uma única tarefa?",
      "Como prioridades e pools protegem um pipeline com SLA crítico de ser atrasado por um backfill?",
    ],
    topicIds: ["ed-orquestracao-dinamica-e-sensores"],
  },

  // ------------------------------------------------------- ed-escala-streaming
  {
    id: "ed-spark-narrow-vs-wide-catalyst",
    category: "ed-escala-streaming",
    level: "junior",
    question:
      "Qual a diferença entre transformações narrow e wide no Apache Spark, e por que a avaliação preguiçosa (lazy evaluation) ajuda o desempenho?",
    answer: [
      "Transformações narrow (como `filter`, `select` e `withColumn`) operam sobre cada partição de forma independente, sem mover dados entre executores. Transformações wide (como `groupBy`, `join` sem broadcast e `repartition`) exigem shuffle — serializar, gravar e redistribuir dados pela rede entre nós, criando fronteiras de estágios (stages).",
      "Como o Spark só executa quando encontra uma ação (`write`, `count`, `collect`), o otimizador Catalyst enxerga o plano lógico inteiro antes de rodar: ele empurra filtros e projeções para a leitura do Parquet (predicate/column pruning) e combina operações narrow num único estágio.",
    ],
    followUps: [
      "Por que chamar `collect()` numa tabela grande pode derrubar o Driver com `OutOfMemoryError`?",
      "Por que UDFs em Python puro degradam muito o PySpark em comparação a `pyspark.sql.functions`?",
    ],
    topicIds: ["ed-spark-arquitetura-e-planos", "ed-pyspark-dataframes-e-sql"],
  },
  {
    id: "ed-spark-skew-e-broadcast",
    category: "ed-escala-streaming",
    level: "pleno",
    question:
      "Na Spark UI, 199 tarefas de um estágio terminam em 8 segundos e a última trava por 25 minutos até falhar por memória. Qual é o diagnóstico e como curar?",
    answer: [
      "É inclinação de dados (data skew): uma ou poucas chaves concentram volume desproporcional (por exemplo, valores `NULL`, um cliente gigante ou um código padrão) e todas caem na mesma partição após o shuffle, provocando spill para disco e OOM nesse executor.",
      "Para curar: filtro ou separo chaves nulas antes do `JOIN`; se um dos lados for pequeno o suficiente para caber em memória, forço broadcast hash join (eliminando o shuffle); se ambos forem grandes, habilito AQE (`spark.sql.adaptive.skewJoin.enabled`) ou aplico salting na chave quente para espalhá-la por várias partições.",
    ],
    followUps: [
      "Como o AQE também ajusta automaticamente o número de partições após o shuffle (`coalescePartitions`)?",
      "Quando chamar `cache()` ou `persist()` no Spark piora o desempenho em vez de ajudar?",
    ],
    topicIds: ["ed-spark-shuffle-e-skew", "ed-spark-memoria-e-aqe"],
  },
  {
    id: "ed-lote-vs-streaming-decisao",
    category: "ed-escala-streaming",
    level: "junior",
    question:
      "Um gerente pediu 'tudo em tempo real com Kafka e Flink' para um painel que só é aberto na reunião das 9h da manhã. Como você conduz a decisão?",
    answer: [
      "Pergunto qual decisão muda se o dado chegar em 2 segundos em vez de a cada 15 minutos ou 1 vez ao dia. Streaming contínuo exige gestão de estado, checkpoints, tratamento de eventos fora de ordem, Schema Registry e plantão mais complexo.",
      "Se o painel é consultado uma vez por dia, lote diário ou horário entrega a mesma utilidade por uma fração do custo operacional. Reservo streaming para casos onde a latência muda o resultado de negócio na hora — como alerta de temperatura de câmara fria, detecção de fraude ou roteamento operacional imediato.",
    ],
    followUps: [
      "Quando micro-lote (ex.: Spark Structured Streaming a cada 1–5 minutos) é um bom meio-termo?",
      "Como a arquitetura Kappa tenta evitar manter dois códigos separados como na arquitetura Lambda?",
    ],
    topicIds: ["ed-lote-versus-streaming", "ed-arquiteturas-kappa-lambda-e-sink"],
  },
  {
    id: "ed-kafka-particoes-ordem-schema",
    category: "ed-escala-streaming",
    level: "pleno",
    question:
      "Como o Apache Kafka garante ordem das mensagens, qual o limite de paralelismo de um grupo de consumidores e por que usar Schema Registry?",
    answer: [
      "O Kafka garante ordem apenas dentro de cada partição, nunca no tópico inteiro. Por isso escolhemos a chave de partição pela entidade que exige ordem (ex.: `embarcacao_id`), garantindo que todos os eventos dela caiam na mesma partição. Num grupo de consumidores, cada partição é lida por no máximo um consumidor ativo: ter mais consumidores do que partições deixa instâncias ociosas.",
      "O Schema Registry impede que um produtor publique JSON livre fora do formato e derrube consumidores em cascata: ele valida esquemas Avro ou Protobuf com regras de compatibilidade (`BACKWARD`, `FORWARD` ou `FULL`) antes de aceitar evolução.",
    ],
    followUps: [
      "Qual a diferença entre compatibilidade `BACKWARD` e `FORWARD`, e quem você atualiza primeiro em cada modo?",
      "O que acontece se você aumentar o número de partições de um tópico existente que depende de ordem por chave?",
    ],
    topicIds: ["ed-kafka-para-engenharia-de-dados", "ed-contratos-de-evento-e-schema-registry"],
  },
  {
    id: "ed-event-time-watermarks-dlq",
    category: "ed-escala-streaming",
    level: "pleno",
    question:
      "Um sensor fluvial ficou sem sinal por 20 minutos e enviou todas as leituras de uma vez. Como tempo de evento, watermarks e checkpoints evitam alertas errados e perda de dados?",
    answer: [
      "Processando por tempo de evento (`event_time`) em vez de tempo de chegada (`processing_time`), as leituras antigas caem nas janelas de quando realmente ocorreram. A watermark define até quanto atraso o motor espera antes de fechar uma janela; eventos que chegam depois da watermark podem ser tratados com `allowed lateness` ou desviados para uma saída lateral (side output) sem corromper o fluxo.",
      "Em paralelo, checkpoints periódicos gravam estado e offsets de forma consistente para retomada após queda, enquanto mensagens corrompidas vão para uma DLQ (dead-letter queue) e sinks idempotentes impedem duplicatas no Lakehouse.",
    ],
    followUps: [
      "Qual o trade-off de aumentar muito o atraso tolerado pela watermark?",
      "Qual a diferença entre entrega `at-least-once` com sink idempotente e `exactly-once` ponta a ponta?",
    ],
    topicIds: [
      "ed-tempo-de-evento-janelas-e-watermarks",
      "ed-processamento-de-fluxo-com-flink",
      "ed-arquiteturas-kappa-lambda-e-sink",
    ],
  },

  // --------------------------------------------------- ed-qualidade-governanca
  {
    id: "ed-wap-e-contratos-de-dados",
    category: "ed-qualidade-governanca",
    level: "pleno",
    question:
      "Como o padrão Write-Audit-Publish (WAP) junto com contratos de dados impede que um lote corrompido chegue aos painéis da empresa?",
    answer: [
      "No padrão WAP, o pipeline grava o lote novo num espaço isolado (como um branch ou snapshot não publicado no Iceberg, ou tabela de staging), executa a suíte de portões de qualidade (completude, unicidade, faixas e volume esperado) e só promove (publish) para a tabela de produção se todas as verificações passarem.",
      "O contrato de dados formaliza esquema, dono, SLA de frescor e política de quebra entre produtor e consumidor. Assim, a responsabilidade de não quebrar a interface fica visível na revisão de código do produtor, não apenas num incêndio descoberto no painel.",
    ],
    followUps: [
      "Como equilibrar alertas de observabilidade (frescor, volume e distribuição) sem gerar fadiga de alerta no time?",
      "O que você faz se o portão de qualidade barrar a carga às 7h da manhã e o SLA do painel é às 8h?",
    ],
    topicIds: [
      "ed-contratos-de-dados",
      "ed-validacao-automatizada-de-qualidade",
      "ed-observabilidade-de-dados",
    ],
  },
  {
    id: "ed-linhagem-impacto-mudanca",
    category: "ed-qualidade-governanca",
    level: "junior",
    question:
      "Um time precisa alterar o cálculo da coluna `peso_liquido` na camada prata. Como usar linhagem e catálogo de dados para medir o impacto antes da mudança?",
    answer: [
      "Consulto o grafo de linhagem em nível de tabela e coluna (coletado via OpenLineage/dbt no Marquez, OpenMetadata ou DataHub) para listar todos os modelos downstream, relatórios de BI, pipelines de ML e contratos que consomem `peso_liquido`.",
      "Com a lista de donos extraída do catálogo, valido a mudança num ambiente efêmero de CI rodando `data diff` para mostrar exatamente quanto o número varia antes do merge, combinando janela de transição se houver quebra de semântica.",
    ],
    followUps: [
      "Qual a diferença entre um catálogo técnico de tabelas (como Iceberg REST/Glue) e um catálogo de governança (como OpenMetadata/DataHub)?",
      "Por que documentação mantida em wiki separada costuma ficar desatualizada em poucas semanas?",
    ],
    topicIds: [
      "ed-linhagem-de-dados-openlineage",
      "ed-catalogos-e-descoberta",
      "ed-ci-cd-para-pipelines-de-dados",
    ],
  },
  {
    id: "ed-lgpd-exclusao-no-lakehouse",
    category: "ed-qualidade-governanca",
    level: "pleno",
    question:
      "Um titular pediu exclusão dos seus dados conforme a LGPD, mas os registros estão em arquivos Parquet imutáveis e snapshots do Apache Iceberg. Como cumprir de verdade?",
    answer: [
      "Em arquivos Parquet puros, é preciso identificar os arquivos afetados e reescrevê-los sem o titular. Em Iceberg ou Delta, rodar `DELETE` remove o registro da versão atual, mas ele continua legível em snapshots antigos (time travel) até executar a reescrita de arquivos de delete (compactação), `expire_snapshots` (ou `VACUUM`) e remoção de arquivos órfãos.",
      "Arquiteturalmente, a estratégia mais limpa é minimizar dados pessoais na entrada e separar identificadores diretos em uma tabela de chaves para pseudonimização (crypto-shredding): ao destruir a chave do titular e limpar a tabela de mapeamento, os registros analíticos históricos perdem o vínculo sem exigir reescrever terabytes todos os dias.",
    ],
    followUps: [
      "Qual a diferença prática entre pseudonimização e anonimização irreversível sob a LGPD?",
      "Como o controle de acesso por linha (RLS) e o mascaramento dinâmico complementam essa proteção no dia a dia?",
    ],
    topicIds: [
      "ed-privacidade-lgpd-e-anonimizacao",
      "ed-controle-de-acesso-em-plataformas",
      "ed-catalogos-e-manutencao-de-tabelas",
    ],
  },
  {
    id: "ed-segredos-e-acesso-minimo",
    category: "ed-qualidade-governanca",
    level: "junior",
    question:
      "Quais riscos existem ao colocar chaves estáticas de nuvem nas variáveis do Airflow ou no repositório Git, e como desenhar acesso seguro para pipelines?",
    answer: [
      "Chaves estáticas em repositório vazam no histórico do Git mesmo após um novo commit e dificilmente têm rotação disciplinada. Em variáveis simples do orquestrador, qualquer pessoa com acesso à interface ou logs pode expor a credencial, e uma única conta com permissão ampla amplia o estrago em caso de erro.",
      "O padrão seguro usa identidades de curta duração (IAM roles / OIDC), cofres de segredos integrados como backend do orquestrador, contas de serviço separadas por pipeline com menor privilégio (leitura na origem, escrita apenas no prefixo ou schema de destino) e trilhas de auditoria ativas.",
    ],
    followUps: [
      "Como diferenciar controle de acesso por papel (RBAC) de controle baseado em atributos/tags (ABAC) numa plataforma de dados?",
      "Por que `prevent_destroy` no OpenTofu/Terraform é essencial em buckets e bancos analíticos?",
    ],
    topicIds: [
      "ed-cifragem-segredos-e-auditoria",
      "ed-controle-de-acesso-em-plataformas",
      "ed-infraestrutura-de-dados-como-codigo",
    ],
  },
  {
    id: "ed-finops-plataforma-dados",
    category: "ed-qualidade-governanca",
    level: "pleno",
    question:
      "Como implementar FinOps prático numa plataforma de dados sem travar o trabalho dos analistas?",
    answer: [
      "Começo por visibilidade e dono: obrigo etiquetas (tags) por domínio/equipe em jobs, buckets e warehouses e cruzo o histórico de consultas para atribuir custo real a cada tabela e painel. Sem visibilidade, ninguém sabe quanto custa uma consulta mal escrita.",
      "Em seguida ataco desperdícios sem atrito: auto-suspend em warehouses ociosos, regras de ciclo de vida movendo bronze antiga para armazenamento frio, remoção de tabelas não consultadas há meses e otimização das 10 consultas mais caras com poda de partição e clusterização.",
    ],
    followUps: [
      "Como o formato aberto FOCUS ajuda a comparar custos de dados entre provedores diferentes?",
      "Quando economizar em armazenamento frio sai mais caro por causa da taxa de restauração e leitura?",
    ],
    topicIds: ["ed-finops-em-engenharia-de-dados", "ed-armazenamento-de-objetos"],
  },

  // --------------------------------------------------- ed-arquitetura-carreira
  {
    id: "ed-vazamento-temporal-ml",
    category: "ed-arquitetura-carreira",
    level: "pleno",
    question:
      "Um modelo de previsão de atraso fluvial teve ótimo desempenho no treino e foi péssimo em produção porque a engenharia juntou tabelas com um `JOIN` simples. O que causou o vazamento temporal?",
    answer: [
      "Um `JOIN` simples pela chave da embarcação ou do porto trouxe atributos atualizados depois da data do despacho (por exemplo, a média de atraso do mês inteiro ou uma manutenção registrada dias depois). O modelo 'espiou o futuro' durante o treino — informação que não existe na hora da previsão real.",
      "A solução é usar junções point-in-time (`ASOF JOIN` ou junção temporal sobre histórico SCD/eventos) garantindo que cada exemplo de treino receba exclusivamente valores conhecidos antes do instante da previsão. Feature stores como Feast automatizam essa consistência entre loja offline (treino) e online (inferência).",
    ],
    followUps: [
      "Qual a diferença entre vazamento temporal e inconsistência de transformação entre treino e inferência (training-serving skew)?",
      "Quais cuidados de versionamento e linhagem são necessários num pipeline de documentos não estruturados para IA?",
    ],
    topicIds: ["ed-pipelines-para-ml-e-feature-stores", "ed-dados-nao-estruturados-para-ia"],
  },
  {
    id: "ed-ci-cd-dados-slim-ci",
    category: "ed-arquitetura-carreira",
    level: "pleno",
    question:
      "Como evitar que um pull request de SQL ou DAG quebre a produção sem precisar reprocessar o Data Warehouse inteiro no CI?",
    answer: [
      "No CI de dados, rodo lint (`ruff`, `sqlfluff`), testes unitários de Python/DAG e um ambiente efêmero isolado por pull request. No dbt, uso slim CI (`state:modified+`) comparando contra o manifesto de produção para construir e testar apenas os modelos alterados e seus dependentes diretos.",
      "Em mudanças críticas de negócio, adiciono uma etapa de `data diff` comparando contagens, chaves e somas do schema efêmero contra produção para que o revisor enxergue o impacto numérico antes de aprovar o merge.",
    ],
    followUps: [
      "Por que testar o parsing de todas as DAGs no CI evita que um erro de sintaxe pare o scheduler inteiro?",
      "Como garantir que o schema efêmero criado no pull request seja limpo automaticamente depois do merge?",
    ],
    topicIds: ["ed-ci-cd-para-pipelines-de-dados", "ed-testes-de-pipeline-em-python"],
  },
  {
    id: "ed-desenho-plataforma-no-quadro",
    category: "ed-arquitetura-carreira",
    level: "pleno",
    question:
      "Numa entrevista de desenho de arquitetura de dados, você recebe o pedido 'projete uma plataforma para 50 GB/dia de pedidos e sensores'. O que você pergunta antes de desenhar caixas?",
    answer: [
      "Antes de escolher qualquer tecnologia, levanto requisitos objetivos: qual a latência exigida por cada consumidor (diária, horária ou segundos), quantos usuários concorrentes consultam, qual a política de retenção e LGPD, o perfil da equipe que vai manter a plataforma e o orçamento aproximado.",
      "Faço estimativa rápida de ordem de grandeza (50 GB/dia dá ~18 TB/ano bruto, bem menor em Parquet comprimido) e desenho a arquitetura mais simples que atende ao requisito, registrando trade-offs claros — por exemplo, começar com Lakehouse/DW gerenciado e lote antes de introduzir streaming complexo.",
    ],
    followUps: [
      "O que um bom Registro de Decisão Arquitetural (ADR) precisa documentar além da ferramenta escolhida?",
      "Como você decide entre Data Warehouse gerenciado e Lakehouse aberto com Iceberg nesse cenário?",
    ],
    topicIds: ["ed-arquitetura-de-plataforma-no-quadro", "ed-arquitetura-dw-versus-lakehouse"],
  },
  {
    id: "ed-incidente-dado-atrasado",
    category: "ed-arquitetura-carreira",
    level: "junior",
    question:
      "Às 8h30 a diretoria avisa que o painel principal está com os números de ontem zerados. Qual é a sua sequência de ação nos primeiros 15 minutos?",
    answer: [
      "Primeiro comunico rapidamente no canal dos consumidores que o incidente foi reconhecido e que o painel está em investigação, evitando decisões sobre dado zerado. Segundo, sigo a linhagem de trás para frente ou de frente para trás de forma ordenada: checo se a tabela ouro foi atualizada, se o job de transformação falhou, se o dado chegou na bronze e se a origem sofreu atraso ou mudança de esquema.",
      "Depois de isolar a causa, corrijo e executo o backfill verificando reconciliação antes de avisar que o painel está normalizado. Por fim, escrevo um pós-incidente sem culpa propondo pelo menos uma barreira automática (como teste de frescor ou portão WAP) para que o mesmo erro não chegue silenciosamente ao painel.",
    ],
    followUps: [
      "Por que um alerta de frescor na camada prata teria evitado descobrir o problema pela diretoria?",
      "Que informações nunca podem faltar na comunicação de um incidente de dados?",
    ],
    topicIds: ["ed-incidentes-de-dados-e-sla", "ed-observabilidade-de-dados"],
  },
  {
    id: "ed-defesa-portfolio-tradeoff",
    category: "ed-arquitetura-carreira",
    level: "junior",
    question:
      "Conte uma decisão técnica em um projeto de dados em que você escolheu uma solução mais simples de propósito, e o que faria diferente se o volume crescesse 100 vezes.",
    answer: [
      "Estruturo a resposta com contexto, decisão e medição: por exemplo, usar DuckDB sobre Parquet no MinIO em vez de subir um cluster Spark para processar 5 milhões de linhas, economizando memória, tempo de desenvolvimento e complexidade operacional, e comprovando o tempo de execução no repositório.",
      "Em seguida mostro consciência de escala: se o volume crescer 100 vezes e ultrapassar a RAM/disco de uma máquina ou exigir vários consumidores concorrentes, o formato aberto (Parquet/Iceberg) permite plugar Spark ou Trino sem reescrever a ingestão nem a modelagem dimensional. A armadilha é defender uma ferramenta por moda em vez de critério mensurável.",
    ],
    followUps: [
      "Qual foi o erro mais instrutivo que você cometeu no seu projeto de portfólio e como o teste automatizado o preveniu depois?",
      "Como estruturar o README para que um recrutador ou engenheiro valide seu projeto em 5 minutos?",
    ],
    topicIds: ["ed-portfolio-e-entrevista-de-engdados", "ed-arquitetura-de-plataforma-no-quadro"],
  },
];
