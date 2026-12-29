import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const ED_FASE_08: Topic[] = [
  defineTopic("ed-fundamentos-de-processamento-distribuido", {
    summary:
      "Quando uma única máquina deixa de dar conta e como o processamento distribuído divide dados em partições, coordena trabalho em rede e se recupera de falhas sem perder o resultado.",
    why: "Subir um cluster para processar arquivos que cabem na memória de uma máquina costuma deixar o job mais lento e caro por causa de rede, serialização e coordenação. Por outro lado, quando o volume de despachos e telemetria fluvial ultrapassa RAM e disco locais, tentar empurrar código single-node leva a falhas por falta de memória e janelas de carga estouradas. Entender o custo real de mover bytes pela rede evita tanto superengenharia precoce quanto gargalos insolúveis em escala.",
    subtopics: [
      {
        id: "ed-fundamentos-de-processamento-distribuido--vertical-versus-horizontal",
        text: "Escalonamento vertical (mais RAM e núcleos em um nó) versus horizontal (mais nós em paralelo): ponto de inflexão em custo, tempo de inicialização e simplicidade operacional",
      },
      {
        id: "ed-fundamentos-de-processamento-distribuido--particionamento-paralelo",
        text: "Partições lógicas de dados: como o conjunto é fatiado para execução paralela e por que partições demais criam sobrecarga de agendamento enquanto poucas subutilizam núcleos",
      },
      {
        id: "ed-fundamentos-de-processamento-distribuido--localidade-de-dados",
        text: "Localidade de dados no armazenamento de objetos versus HDFS: por que separar computação e storage trocou disco local por largura de banda de rede e cache em SSD temporário",
      },
      {
        id: "ed-fundamentos-de-processamento-distribuido--serializacao-e-rede",
        text: "Custo de serialização e tráfego de rede: transformar objetos em bytes para cruzar máquinas custa CPU e latência, especialmente em formatos baseados em texto ou objetos Python",
      },
      {
        id: "ed-fundamentos-de-processamento-distribuido--shuffle-distribuido",
        text: "Shuffle (embaralhamento entre nós): por que operações como `GROUP BY` e `JOIN` exigem redistribuir chaves pela rede e gravar arquivos intermediários em disco",
      },
      {
        id: "ed-fundamentos-de-processamento-distribuido--tolerancia-a-falhas-linhagem",
        text: "Tolerância a falhas por linhagem determinística: em vez de replicar cada estado intermediário na rede, o motor reexecuta apenas a partição perdida a partir do passo anterior",
      },
      {
        id: "ed-fundamentos-de-processamento-distribuido--efeito-straggler",
        text: "Tarefas retardatárias (stragglers): por que o tempo total de um estágio distribuído é limitado pela tarefa mais lenta, seja por nó degradado ou por partição desbalanceada",
      },
      {
        id: "ed-fundamentos-de-processamento-distribuido--quando-nao-distribuir",
        text: "Critério prático antes de distribuir: medir volume comprimido em Parquet, pico de RAM em DuckDB ou Polars e tempo de SLA antes de pagar pela coordenação de um cluster",
      },
    ],
    tools: [
      "Apache Spark em modo local (`local[*]`) para simular paralelismo",
      "DuckDB ou Polars como linha de base em máquina única",
      "Docker Compose para subir um cluster mínimo de estudo",
      "Monitor de rede e disco do sistema (`iostat`, `htop`)",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Apache Spark: visão geral da arquitetura de cluster",
        url: "https://spark.apache.org/docs/latest/cluster-overview.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Apache Spark: guia de programação de RDDs, partições e shuffle",
        url: "https://spark.apache.org/docs/latest/rdd-programming-guide.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "AWS EMR: o que é processamento distribuído gerenciado",
        url: "https://docs.aws.amazon.com/emr/latest/ManagementGuide/emr-what-is-emr.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para comparar estimativas de volume, rede e memória antes de propor um cluster, mas valide cada cálculo com medidas reais em um recorte local dos seus arquivos.",
      prompt:
        "Atue como revisor de arquitetura para uma carga analítica em lote.\n\nCenário (sem dado pessoal): [descreva o dataset, ex.: 80 GB de manifestos da Rota Verde Fluvial em Parquet, 12 colunas, agregação diária por porto e embarcação].\nRestrições atuais: [janela de SLA, memória disponível em máquina única, frequência de execução].\n\nEntregue:\n1. Uma comparação direta entre rodar em máquina única (DuckDB/Polars) e em cluster distribuído (Spark), listando o gargalo dominante em cada opção (disco, RAM, CPU ou rede).\n2. Três perguntas de medição que eu preciso responder com números reais antes de decidir pelo cluster.\n3. Quais etapas da consulta exigiriam shuffle entre nós e como reduzir o volume trafegado antes da redistribuição.\n\nRegras: não chute custos em moeda; diferencie tamanho comprimido em Parquet do tamanho expandido em memória.",
    },
    challenge:
      "Gere um conjunto sintético de 5 milhões de linhas de telemetria fluvial da Rota Verde Fluvial em Parquet particionado por data. Execute a mesma agregação (média de temperatura e contagem de alertas por porto e embarcação) primeiro em DuckDB e depois em Spark em modo `local[*]`. Meça tempo total, pico de memória e tempo de inicialização em cada execução, e escreva um parecer curto indicando a partir de qual volume ou requisito de SLA o cluster passaria a compensar.",
    mastery: [
      "Explica com clareza por que o shuffle é o principal fator de latência e falha em pipelines distribuídos.",
      "Justifica quando manter o processamento em máquina única em vez de subir um cluster.",
      "Relaciona número de partições, núcleos disponíveis e presença de tarefas retardatárias ao tempo total do job.",
      "Descreve como a reexecução por linhagem recupera uma partição perdida sem reiniciar toda a carga.",
    ],
    selfCheck: [
      {
        question:
          "Por que um job distribuído pode ficar mais lento do que um script em DuckDB ao processar 2 GB de arquivos Parquet?",
        answer:
          "Porque o motor distribuído paga custos fixos que não existem em processo único: subida da JVM e dos executores, agendamento de tarefas, serialização de dados e leitura/escrita de shuffle. Em 2 GB comprimidos, uma máquina moderna com execução vetorizada lê e agrega os dados em segundos, antes mesmo de o cluster terminar de coordenar o plano.",
      },
      {
        question:
          "O que acontece se um dos nós de trabalho cair no meio de uma agregação distribuída?",
        answer:
          "O coordenador detecta a perda das tarefas daquele nó e reescalona apenas as partições que estavam ali em outro nó saudável, reconstruindo-as a partir dos dados de entrada ou do último limite de shuffle gravado em disco. O restante das partições já concluídas não precisa ser descartado.",
      },
      {
        question:
          "Por que dividir um arquivo de 500 MB em 10.000 partições prejudica o desempenho?",
        answer:
          "Cada partição vira uma tarefa separada que precisa ser serializada, agendada pelo driver, despachada e acompanhada. Com 50 KB por partição, o motor gasta mais tempo coordenando metadados e abrindo arquivos do que processando linhas úteis.",
      },
    ],
  }),

  defineTopic("ed-spark-arquitetura-e-planos", {
    summary:
      "Como o Apache Spark transforma código declarativo em execução paralela: papel do Driver e dos Executors, avaliação preguiçosa, divisões em jobs e estágios, otimizador Catalyst e leitura do plano físico.",
    why: "Escrever consultas em Spark sem saber o que acontece entre o código e a execução transforma qualquer lentidão em tentativa e erro. Quem lê o plano físico com `explain()` e navega na Spark UI enxerga exatamente onde houve shuffle, onde um filtro foi empurrado para o Parquet e por que um estágio disparou milhares de tarefas.",
    subtopics: [
      {
        id: "ed-spark-arquitetura-e-planos--driver-e-executors",
        text: "Driver e Executors: o Driver mantém a `SparkSession`, monta o plano e agenda tarefas; os Executors rodam as tarefas em paralelo e guardam partições em memória ou disco",
      },
      {
        id: "ed-spark-arquitetura-e-planos--avaliacao-preguicosa",
        text: "Avaliação preguiçosa (lazy evaluation): transformações (`select`, `filter`, `join`) só acumulam o plano lógico; apenas ações (`count`, `write`, `collect`) disparam a execução real",
      },
      {
        id: "ed-spark-arquitetura-e-planos--narrow-versus-wide",
        text: "Transformações estreitas (narrow) versus largas (wide): `filter` e `withColumn` rodam dentro da mesma partição; `groupBy`, `distinct` e `repartition` abrem limite de shuffle",
      },
      {
        id: "ed-spark-arquitetura-e-planos--jobs-stages-tasks",
        text: "Hierarquia de execução: uma ação cria um ou mais Jobs, cada limite de shuffle divide o Job em Stages, e cada partição dentro de um Stage vira uma Task",
      },
      {
        id: "ed-spark-arquitetura-e-planos--otimizador-catalyst",
        text: "Pipeline do otimizador Catalyst: plano lógico não resolvido, catálogo de metadados, otimizações lógicas (poda de colunas e pushdown de filtros) e escolha do plano físico",
      },
      {
        id: "ed-spark-arquitetura-e-planos--motor-tungsten",
        text: "Motor Tungsten e geração de código (Whole-Stage Codegen): armazenamento binário compacto fora de objetos Java comuns e fusão de operadores em um único laço compilado",
      },
      {
        id: "ed-spark-arquitetura-e-planos--leitura-do-explain",
        text: 'Leitura de `df.explain(mode="formatted")`: identificar `FileScan parquet`, `PushedFilters`, `Exchange` (shuffle), `BroadcastExchange` e `SortMergeJoin` de baixo para cima',
      },
      {
        id: "ed-spark-arquitetura-e-planos--navegacao-spark-ui",
        text: "Navegação na Spark UI: abas Jobs, Stages, SQL/DataFrame e Executors para cruzar o grafo visual do plano com tempo de leitura, bytes de shuffle e falhas de tarefa",
      },
      {
        id: "ed-spark-arquitetura-e-planos--armadilha-do-collect",
        text: "Perigo do `collect()` e `toPandas()` em DataFrames grandes: trazer todas as partições para a memória única do Driver derruba o processo mesmo com executores ociosos",
      },
    ],
    tools: [
      "Apache Spark (`spark-submit` e `pyspark`)",
      "Spark Web UI (porta local 4040 durante a execução)",
      "Spark History Server para inspecionar logs de eventos após o fim do job",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Apache Spark: arquitetura de cluster (Driver, Cluster Manager e Executors)",
        url: "https://spark.apache.org/docs/latest/cluster-overview.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Apache Spark: guia de ajuste de desempenho em Spark SQL",
        url: "https://spark.apache.org/docs/latest/sql-performance-tuning.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Apache Spark: documentação oficial da Spark Web UI",
        url: "https://spark.apache.org/docs/latest/web-ui.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        'Cole o texto real gerado por `df.explain(mode="formatted")` e peça à IA para traduzir cada operador em custo de I/O e rede; depois confirme na Spark UI se os números batem.',
      prompt:
        'Analise o plano físico abaixo gerado pelo Apache Spark (`explain(mode="formatted")`).\n\nObjetivo da consulta (sem dado pessoal): [ex.: cruzar manifestos da Rota Verde Fluvial com cadastro de portos e somar peso por mês].\nPlano físico:\n```\n[cole a saída completa do explain]\n```\n\nResponda:\n1. Quantos limites de shuffle (`Exchange`) existem e quais operações do meu código criaram cada um.\n2. Se os filtros e a seleção de colunas foram empurrados para a leitura (`PushedFilters` e `ReadSchema`) ou se o Spark está lendo colunas extras.\n3. Qual estratégia de join foi escolhida e o que eu devo conferir na Spark UI (aba SQL/DataFrame) para saber se ela está eficiente.\n\nRegras: leia o plano de baixo para cima e cite exatamente o nome do operador que aparece no trecho colado.',
    },
    challenge:
      'Escreva um script PySpark local que leia manifestos sintéticos da Rota Verde Fluvial em Parquet, filtre um intervalo de datas, faça join com a tabela de portos e agregue o frete por rota. Capture a saída de `explain(mode="formatted")` antes e depois de mover o filtro de data para antes do join e de remover um `select("*")` desnecessário. Registre no README quantos operadores `Exchange` e quantas colunas no `ReadSchema` apareceram em cada versão, anexando um print ou resumo das métricas da aba SQL da Spark UI.',
    mastery: [
      "Diferencia transformações estreitas de largas e prevê onde surgirão fronteiras de Stage.",
      'Lê um plano `explain(mode="formatted")` identificando `Exchange`, `PushedFilters` e tipo de join.',
      "Localiza na Spark UI qual estágio concentrou tempo de execução ou volume de shuffle.",
      "Evita trazer volumes grandes para o Driver ao substituir `collect()` por agregações ou escrita direta.",
    ],
    selfCheck: [
      {
        question:
          "Se você encadear cinco `filter()` e três `withColumn()` seguidos em um DataFrame, o Spark fará oito varreduras no arquivo Parquet?",
        answer:
          "Não. Por causa da avaliação preguiçosa e do otimizador Catalyst com Whole-Stage Codegen, o Spark combina esses operadores estreitos em um único estágio e empurra os filtros compatíveis para a leitura do Parquet, percorrendo os dados uma única vez quando uma ação é chamada.",
      },
      {
        question: "Por que o operador `Exchange` no plano físico merece atenção especial?",
        answer:
          "Porque `Exchange` indica redistribuição de dados entre partições — seja via shuffle pela rede (`hashpartitioning`, `rangepartitioning`) ou via `BroadcastExchange`. Cada shuffle envolve serialização, gravação temporária em disco e tráfego de rede, sendo o ponto mais sensível a lentidão e falhas de memória.",
      },
      {
        question:
          "O que significa quando um job falha com erro de falta de memória no Driver, embora os Executors estejam com folga?",
        answer:
          "Significa que uma operação concentrou dados demais no processo coordenador, como `collect()`, `toPandas()`, um broadcast grande demais ou o acúmulo de metadados de milhões de arquivos pequenos. Aumentar memória dos executores não resolve esse erro; é preciso reduzir o que volta ao Driver.",
      },
    ],
  }),

  defineTopic("ed-pyspark-dataframes-e-sql", {
    summary:
      "Escrever pipelines limpos e rápidos em PySpark usando DataFrames, Spark SQL, expressões nativas da JVM, tipos aninhados e funções vetorizadas via Arrow quando lógica Python for inevitável.",
    why: "A armadilha mais frequente de quem vem do Python para o Spark é escrever funções comuns em Python e embrulhá-las como UDFs. Cada linha precisa sair da JVM, ser serializada para um processo Python separado e voltar, anulando o otimizador Catalyst e derrubando a vazão. Dominar `pyspark.sql.functions` e `pandas_udf` entrega código legível com velocidade nativa.",
    subtopics: [
      {
        id: "ed-pyspark-dataframes-e-sql--dataframes-e-spark-sql",
        text: "API de DataFrames versus Spark SQL: ambos compilam para o mesmo plano no Catalyst; escolher SQL para lógica declarativa complexa e DataFrames para composição programática",
      },
      {
        id: "ed-pyspark-dataframes-e-sql--expressoes-nativas",
        text: "Expressões nativas em `pyspark.sql.functions`: `when`/`otherwise`, `coalesce`, `regexp_extract`, `to_timestamp`, agregações condicionais e manipulação de strings dentro da JVM",
      },
      {
        id: "ed-pyspark-dataframes-e-sql--tipos-complexos",
        text: "Tipos aninhados (`StructType`, `ArrayType`, `MapType`): navegar campos com ponto, explodir listas com `explode` ou `explode_outer` e transformar arrays com funções de ordem superior (`transform`, `filter`)",
      },
      {
        id: "ed-pyspark-dataframes-e-sql--esquema-explicito",
        text: "Definição explícita de esquema na leitura de CSV e JSON: evitar `inferSchema=True` em produção para não duplicar varreduras nem aceitar troca silenciosa de tipo",
      },
      {
        id: "ed-pyspark-dataframes-e-sql--joins-e-colunas-ambiguas",
        text: "Tipos de join no PySpark (`inner`, `left`, `left_semi`, `left_anti`) e prevenção de colunas duplicadas ou ambíguas usando aliases e lista de chaves",
      },
      {
        id: "ed-pyspark-dataframes-e-sql--janelas-no-pyspark",
        text: "Funções de janela com `Window.partitionBy(...).orderBy(...)`: deduplicar eventos da Rota Verde Fluvial e calcular médias móveis sem reduzir o grão da tabela",
      },
      {
        id: "ed-pyspark-dataframes-e-sql--custo-de-udf-python",
        text: "Por que UDFs em Python puro são lentas e opacas: serialização linha a linha entre JVM e worker Python, perda de Whole-Stage Codegen e bloqueio de pushdown de filtros pelo Catalyst",
      },
      {
        id: "ed-pyspark-dataframes-e-sql--pandas-udf-arrow",
        text: "Pandas UDFs (Vectorized UDFs) sobre Apache Arrow: quando uma regra exige biblioteca Python (como validação específica), processar lotes em colunas reduz drasticamente o custo de serialização",
      },
      {
        id: "ed-pyspark-dataframes-e-sql--escrita-parquet-controlada",
        text: "Leitura e escrita em Parquet com modos seguros (`overwrite`, `append`, `errorIfExists`), compressão (`snappy`, `zstd`) e cuidado ao sobrescrever partições específicas",
      },
    ],
    tools: [
      "PySpark (`pyspark.sql.functions`, `pyspark.sql.types`, `pyspark.sql.window`)",
      "PyArrow para ativar e acelerar Pandas UDFs",
      "Ruff ou Flake8 para padronização do código Python",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "PySpark: guia oficial de primeiros passos com DataFrames",
        url: "https://spark.apache.org/docs/latest/api/python/getting_started/index.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PySpark: guia oficial de UDFs, Pandas UDFs e Apache Arrow",
        url: "https://spark.apache.org/docs/latest/api/python/user_guide/udfandudtf.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Apache Spark: referência oficial de Spark SQL e funções nativas",
        url: "https://spark.apache.org/docs/latest/sql-ref.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça à IA para reescrever UDFs em Python usando expressões nativas de `pyspark.sql.functions` e verifique o plano físico para confirmar que o operador `BatchEvalPython` desapareceu.",
      prompt:
        "Refatore o trecho PySpark abaixo eliminando UDFs em Python puro sempre que houver expressão nativa equivalente.\n\nContexto (sem dado pessoal): [descreva a transformação, ex.: normalizar códigos de lote e calcular faixa de temperatura da Rota Verde Fluvial].\nCódigo atual:\n```python\n[cole o código PySpark]\n```\n\nEntregue:\n1. A versão reescrita usando apenas `pyspark.sql.functions` (ou `pandas_udf` via Arrow se alguma regra realmente não tiver equivalente nativo, explicando o motivo).\n2. O que muda no plano físico (`explain`) entre a versão original e a refatorada.\n3. Dois casos de borda (`null`, array vazio ou string malformada) em que a versão nativa pode se comportar diferente da função Python original.",
    },
    challenge:
      "Pegue um lote sintético de 2 milhões de eventos JSONL da Rota Verde Fluvial com um campo de lista de sensores por embarcação. Implemente a classificação de risco térmico e a normalização de código de porto de três formas: (1) UDF em Python puro, (2) `pandas_udf` com Arrow e (3) apenas expressões nativas de `pyspark.sql.functions`. Compare o tempo de execução e o plano físico (`BatchEvalPython` versus `ArrowEvalPython` versus `Project`) das três abordagens e valide que os resultados são idênticos.",
    mastery: [
      "Reescreve regras de negócio comuns usando `pyspark.sql.functions` sem recorrer a UDFs em Python.",
      "Manipula structs e arrays com `explode_outer` e funções de ordem superior preservando linhas sem itens.",
      "Declara esquemas explícitos com `StructType` na leitura de arquivos semiestruturados.",
      "Mede a diferença entre UDF comum, Pandas UDF e expressão nativa no plano físico e no tempo total.",
    ],
    selfCheck: [
      {
        question:
          "Por que uma UDF em Python puro pode impedir o Spark de aplicar filtro antecipado no arquivo Parquet?",
        answer:
          "Para o otimizador Catalyst, uma UDF em Python é uma caixa-preta: ele não consegue inspecionar o corpo da função para reordenar filtros ou empurrar predicados para a camada de leitura. Além disso, o operador `BatchEvalPython` precisa enviar linhas para o processo Python e receber o resultado de volta.",
      },
      {
        question:
          "Qual é a diferença prática entre `explode()` e `explode_outer()` ao abrir uma coluna de array?",
        answer:
          "O `explode()` descarta toda linha cujo array seja nulo ou vazio, o que pode sumir silenciosamente com registros válidos da tabela fato. O `explode_outer()` mantém a linha original preenchendo a coluna explodida com `null`, preservando a contagem de registros pai.",
      },
      {
        question:
          "Quando vale usar `left_anti` em vez de `left` seguido de `filter(col(...).isNull())`?",
        answer:
          "Quando o objetivo é apenas encontrar registros da esquerda sem correspondência na direita (por exemplo, despachos com porto inexistente). O `left_anti` deixa a intenção explícita, não traz colunas da tabela direita para o esquema de saída e permite ao otimizador encerrar a busca assim que encontra a primeira correspondência.",
      },
    ],
  }),

  defineTopic("ed-spark-shuffle-e-skew", {
    summary:
      "Diagnosticar e eliminar os dois maiores vilões de jobs Spark em produção: shuffles desnecessários e inclinação de dados (skew), usando a Spark UI, broadcast hash join e salting de chaves.",
    why: "É comum ver um job Spark concluir 199 de 200 tarefas em dois minutos e ficar travado por uma hora na última tarefa até morrer por falta de memória. Sem reconhecer esse padrão de inclinação de dados na Spark UI, a equipe costuma apenas aumentar o tamanho do cluster — pagando caro sem resolver o gargalo em uma única partição.",
    subtopics: [
      {
        id: "ed-spark-shuffle-e-skew--anatomia-do-shuffle",
        text: "O que acontece em um shuffle: gravação de blocos particionados por hash (shuffle write), leitura remota pelos executores do estágio seguinte (shuffle read) e custo de I/O",
      },
      {
        id: "ed-spark-shuffle-e-skew--diagnosticar-skew-ui",
        text: "Diagnosticar skew na Spark UI: comparar mediana, p75 e máximo de duração e bytes de `Shuffle Read` na tabela Summary Metrics de um Stage",
      },
      {
        id: "ed-spark-shuffle-e-skew--causas-classicas-skew",
        text: 'Causas clássicas de skew: valores `null`, chaves sentinela (`"DESCONHECIDO"`, `0`) ou entidades desproporcionais (um porto hub concentrando boa parte dos despachos da Rota Verde Fluvial)',
      },
      {
        id: "ed-spark-shuffle-e-skew--broadcast-hash-join",
        text: "Broadcast Hash Join: enviar uma dimensão pequena para todos os executores com `broadcast(df)` elimina o shuffle da tabela fato inteira; atenção ao limite `autoBroadcastJoinThreshold`",
      },
      {
        id: "ed-spark-shuffle-e-skew--sort-merge-join",
        text: "Sort-Merge Join: algoritmo padrão para duas tabelas grandes, exigindo shuffle e ordenação das chaves antes da junção; sensível a chaves quentes",
      },
      {
        id: "ed-spark-shuffle-e-skew--salting-de-chaves",
        text: "Técnica de salting: acrescentar um sufixo aleatório de `0` a `N-1` na chave quente para espalhar o trabalho em várias partições, replicando a dimensão correspondente ou agregando em dois passos",
      },
      {
        id: "ed-spark-shuffle-e-skew--filtragem-e-agregacao-previa",
        text: "Reduzir volume antes do shuffle: filtrar nulos irrelevantes, selecionar só colunas usadas e pré-agregar dados antes de cruzar tabelas grandes",
      },
      {
        id: "ed-spark-shuffle-e-skew--shuffle-partitions",
        text: "Ajuste de `spark.sql.shuffle.partitions`: por que o padrão de 200 partições pode gerar arquivos minúsculos em datasets pequenos ou partições gigantes em datasets de terabytes",
      },
      {
        id: "ed-spark-shuffle-e-skew--repartition-versus-coalesce",
        text: "`repartition()` versus `coalesce()`: `repartition` dispara shuffle completo para redistribuir uniformemente; `coalesce` apenas junta partições locais para reduzir arquivos sem shuffle, podendo agravar skew",
      },
    ],
    tools: [
      "Spark Web UI (aba Stages -> Summary Metrics e Event Timeline)",
      "PySpark `broadcast()` e `explain()`",
      "Logs de métricas de shuffle (`Shuffle Read Size / Records`)",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Apache Spark: estratégias de join e otimização de SQL",
        url: "https://spark.apache.org/docs/latest/sql-performance-tuning.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Apache Spark: guia geral de ajuste de desempenho e serialização",
        url: "https://spark.apache.org/docs/latest/tuning.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Apache Spark: leitura de métricas de estágios e tarefas na Web UI",
        url: "https://spark.apache.org/docs/latest/web-ui.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Leve à IA a tabela de resumo de tarefas da Spark UI (mínimo, mediana, p75, máximo) e a distribuição das 10 chaves mais frequentes para escolher entre broadcast, filtro de nulos, AQE ou salting.",
      prompt:
        "Ajude a diagnosticar e corrigir um gargalo de shuffle/skew em um job PySpark.\n\nOperação (sem dado pessoal): [ex.: join entre 40 milhões de despachos e tabela de rotas, ou groupBy por porto_id].\nMétricas do Stage lento na Spark UI:\n- Total de tarefas: [número]\n- Duração (mediana / p75 / máx): [valores]\n- Shuffle Read (mediana / máx): [valores]\nDistribuição da chave de junção/agrupamento: [ex.: 65% das linhas têm porto_id = 'PRT-MAN' ou NULL].\n\nProponha:\n1. A causa mais provável do gargalo com base nas métricas.\n2. Duas opções de correção ordenadas da mais simples para a mais invasiva (ex.: broadcast, tratamento de nulos, AQE, salting), com o trecho PySpark correspondente.\n3. Como provar na Spark UI que o skew foi resolvido após a mudança.",
    },
    challenge:
      "Construa um dataset sintético da Rota Verde Fluvial em que um único porto (`PRT-MAN`) concentre 70% das 3 milhões de linhas de eventos e execute um `groupBy` seguido de `join` com a tabela de tarifas. Primeiro rode com `spark.sql.adaptive.enabled` desativado e observe na Spark UI a disparidade entre mediana e máximo de duração das tarefas. Depois corrija o gargalo aplicando broadcast join para a tabela de tarifas e agregação em duas etapas com salting para a chave quente, documentando a redução no tempo da tarefa mais lenta.",
    mastery: [
      "Identifica skew olhando a diferença entre mediana e máximo nas métricas de tarefas da Spark UI.",
      "Aplica `broadcast()` com segurança quando um lado do join cabe na memória do Driver e dos Executors.",
      "Implementa salting em agregação ou join para diluir uma chave quente.",
      "Escolhe entre `repartition()` e `coalesce()` conhecendo o impacto de cada um em shuffle e equilíbrio.",
    ],
    selfCheck: [
      {
        question:
          "Por que aumentar o número de executores no cluster quase não acelera um estágio com skew severo em uma única chave?",
        answer:
          "Porque todas as linhas com a mesma chave de hash vão parar na mesma partição e são processadas por uma única tarefa em um único núcleo. Os novos executores ficam ociosos esperando aquela tarefa isolada terminar.",
      },
      {
        question:
          "Qual o risco de forçar `broadcast()` em uma tabela cujo tamanho cresce sem controle ao longo dos meses?",
        answer:
          "A tabela inteira é coletada para o Driver e copiada para a memória de todos os Executors. Se ela ultrapassar a memória configurada, o job pode falhar com erro de falta de memória no Driver ou estourar o timeout de broadcast.",
      },
      {
        question:
          "Qual a diferença prática entre usar `coalesce(8)` e `repartition(8)` antes de gravar arquivos Parquet?",
        answer:
          "`coalesce(8)` evita shuffle juntando partições que já estão no mesmo executor, mas pode gerar arquivos de tamanhos muito desiguais se os dados estiverem inclinados. `repartition(8)` faz shuffle completo, custando rede, porém entrega oito arquivos bem mais balanceados.",
      },
    ],
  }),

  defineTopic("ed-spark-memoria-e-aqe", {
    summary:
      "Como o Spark divide e disputa memória nos executores, o que causa spill para disco e erros de falta de memória (OOM), quando `cache()` ajuda ou atrapalha, e o que o Adaptive Query Execution (AQE) otimiza em tempo de execução.",
    why: "Ajustar parâmetros de memória no chute leva a clusters superdimensionados ou a jobs que caem no meio da madrugada com `OutOfMemoryError` e `Container killed by YARN/Kubernetes`. Entender o modelo unificado de memória, o impacto do spill e o que o AQE já resolve automaticamente permite focar o tuning onde realmente traz ganho.",
    subtopics: [
      {
        id: "ed-spark-memoria-e-aqe--modelo-unificado-memoria",
        text: "Modelo unificado de memória do Executor: divisão entre Reserved Memory, User Memory e Unified Memory (compartilhada entre Execution para shuffles/joins e Storage para cache)",
      },
      {
        id: "ed-spark-memoria-e-aqe--memory-overhead",
        text: "Memória fora do heap (`memoryOverhead`): onde vivem buffers nativos, threads e processos Python do PySpark; por que o orquestrador mata o contêiner mesmo com heap JVM livre",
      },
      {
        id: "ed-spark-memoria-e-aqe--spill-para-disco",
        text: "Spill para disco (`Spill (Memory)` e `Spill (Disk)` na Spark UI): quando a memória de execução enche, o Spark serializa dados temporários no disco local, evitando queda mas derrubando a velocidade",
      },
      {
        id: "ed-spark-memoria-e-aqe--cache-e-persist",
        text: "Uso criterioso de `cache()` e `persist()`: só compensa quando o mesmo DataFrame caro é reutilizado em múltiplas ações; esquecer `unpersist()` rouba memória de execução e provoca spill",
      },
      {
        id: "ed-spark-memoria-e-aqe--aqe-coalesce-particoes",
        text: "Adaptive Query Execution (AQE) — coalescência dinâmica de partições pós-shuffle: funde automaticamente partições vazias ou pequenas para eliminar tarefas ociosas e arquivos minúsculos",
      },
      {
        id: "ed-spark-memoria-e-aqe--aqe-broadcast-dinamico",
        text: "AQE — conversão dinâmica para Broadcast Join: após medir o tamanho real de um estágio filtrado em tempo de execução, o Spark troca um Sort-Merge Join por Broadcast sem intervenção manual",
      },
      {
        id: "ed-spark-memoria-e-aqe--aqe-skew-join",
        text: "AQE — mitigação automática de Skew Join: detecta partições muito maiores que a mediana em joins e divide a partição quente em sub-partições replicando o lado correspondente",
      },
      {
        id: "ed-spark-memoria-e-aqe--dimensionamento-executor",
        text: "Dimensionamento prático de executores: equilíbrio entre núcleos por executor (concorrência de I/O e GC) e memória por núcleo para evitar pausas longas de garbage collection",
      },
    ],
    tools: [
      "Spark Web UI (abas Storage, Executors e SQL com plano AQE)",
      "Configurações `spark.sql.adaptive.*` e `spark.executor.memoryOverhead`",
      "Logs de erro de JVM e do gerenciador de contêineres",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Apache Spark: gestão de memória e ajuste de desempenho",
        url: "https://spark.apache.org/docs/latest/tuning.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Apache Spark: Adaptive Query Execution (AQE) em Spark SQL",
        url: "https://spark.apache.org/docs/latest/sql-performance-tuning.html#adaptive-query-execution",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Apache Spark: referência de propriedades de configuração de memória",
        url: "https://spark.apache.org/docs/latest/configuration.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Forneça à IA o erro exato (`Java heap space`, `GC overhead` ou morte por OOM do contêiner) junto das configurações atuais do executor e do plano AQE para separar erro de heap de erro de overhead.",
      prompt:
        "Diagnostique o problema de memória no job PySpark abaixo.\n\nSintoma observado (sem dado pessoal): [cole a mensagem de erro ou métricas de Spill (Memory/Disk) da Spark UI].\nConfiguração atual: [executor memory, cores, memoryOverhead, AQE habilitado ou não, uso de cache/UDF].\nOperação no estágio que falhou: [join, agregação, escrita Parquet ou Pandas UDF].\n\nResponda:\n1. Se o gargalo está na memória heap da JVM (Execution/Storage), no `memoryOverhead` (Python/off-heap) ou no Driver.\n2. Quais três verificações rápidas fazer na Spark UI antes de aumentar recursos.\n3. Quais ajustes de plano ou configuração de AQE testar primeiro, explicando o efeito colateral de cada um.",
    },
    challenge:
      "Execute um job PySpark local com memória de executor deliberadamente restrita processando um join e uma agregação sobre 2 milhões de registros da Rota Verde Fluvial. Compare três execuções: (a) AQE desligado com 200 partições de shuffle, (b) AQE ligado observando `AQEShuffleRead` e troca dinâmica para broadcast no plano final, e (c) usando `cache()` desnecessário em um DataFrame lido apenas uma vez. Anote `Spill (Disk)`, número de tarefas geradas após o shuffle e tempo total de cada rodada.",
    mastery: [
      "Distingue falta de memória no heap da JVM de estouro de `memoryOverhead` em jobs PySpark.",
      "Identifica `Spill (Disk)` na Spark UI e explica por que ele degrada o desempenho mesmo sem derrubar o job.",
      "Sabe quando aplicar e liberar `cache()`/`unpersist()` e quando o cache mais atrapalha do que ajuda.",
      "Interpreta os operadores de AQE no plano físico (`AdaptiveSparkPlan`, `AQEShuffleRead`, `isFinalPlan=true`).",
    ],
    selfCheck: [
      {
        question:
          "Por que um job PySpark pode ser encerrado pelo gerenciador de contêineres por falta de memória mesmo quando a aba Executors mostra folga no heap da JVM?",
        answer:
          "Porque os processos workers do Python (usados por UDFs ou bibliotecas como Pandas/PyArrow) e buffers nativos alocam memória fora do heap da JVM, dentro do `memoryOverhead`. Se esse espaço estourar o limite do contêiner, o sistema operacional mata o processo mesmo com o heap da JVM tranquilo.",
      },
      {
        question:
          "Por que dar `cache()` em todo DataFrame intermediário costuma piorar um pipeline Spark?",
        answer:
          "Cada DataFrame em cache ocupa memória de Storage que compete diretamente com a memória de Execution usada por joins e agregações. Se o DataFrame só é consumido uma vez, você paga o custo de serializar e armazenar sem ganho de reutilização e ainda empurra operações úteis para spill em disco.",
      },
      {
        question:
          "O que o AQE consegue enxergar que o otimizador estático do Catalyst não sabia antes de o job começar?",
        answer:
          "O AQE mede estatísticas reais produzidas ao final de cada estágio de shuffle — como tamanho exato em bytes após filtros e distribuição por partição. Com esses números concretos, ele funde partições pequenas, converte joins em broadcast e divide partições inclinadas no meio da execução.",
      },
    ],
  }),

  defineTopic("ed-spark-com-iceberg-e-delta", {
    summary:
      "Integrar o Apache Spark a tabelas abertas de Lakehouse (Apache Iceberg e Delta Lake) para escritas ACID, atualizações em escala com `MERGE INTO`, controle de layout de arquivos e testes automatizados locais em PySpark.",
    why: 'Gravar diretórios de Parquet puro com `mode("overwrite")` expõe leitores a arquivos pela metade e dificulta atualizar registros atrasados sem reprocessar tabelas inteiras. Ao combinar Spark com Iceberg ou Delta Lake — e testar as transformações localmente com `pytest` antes de subir para o cluster —, o pipeline ganha atomicidade, upsert confiável e ciclos curtos de verificação.',
    subtopics: [
      {
        id: "ed-spark-com-iceberg-e-delta--configuracao-catalogo",
        text: "Configuração do Spark com extensões de catálogo para Apache Iceberg e Delta Lake: registrar catálogo SQL, warehouse em object storage e formato padrão",
      },
      {
        id: "ed-spark-com-iceberg-e-delta--escrita-acid-e-idempotencia",
        text: "Escrita ACID e idempotência por partição: usar `replacePartitions` ou `overwritePartitions` em vez de sobrescrever a tabela inteira ao reprocessar um dia de manifestos",
      },
      {
        id: "ed-spark-com-iceberg-e-delta--merge-into-em-escala",
        text: "Upsert distribuído com `MERGE INTO`: tratar inserções, atualizações e exclusões em uma única transação; filtrar a partição alvo no predicado do `MERGE` para evitar varredura completa da tabela",
      },
      {
        id: "ed-spark-com-iceberg-e-delta--cow-versus-mor",
        text: "Copy-on-Write (CoW) versus Merge-on-Read (MoR): reescrever arquivos inteiros na escrita (leitura rápida) versus gravar arquivos de exclusão/delta (escrita rápida em updates frequentes)",
      },
      {
        id: "ed-spark-com-iceberg-e-delta--controle-tamanho-arquivos",
        text: "Controle de tamanho e ordenação dos arquivos na saída: distribuir por chave de partição antes da escrita (`fanout` controlado ou `write.distribution-mode`) para não multiplicar arquivos pequenos",
      },
      {
        id: "ed-spark-com-iceberg-e-delta--evolucao-de-esquema-spark",
        text: "Evolução segura de esquema na escrita: ativar adição controlada de colunas e bloquear alterações incompatíveis antes que quebrem consultas a jusante",
      },
      {
        id: "ed-spark-com-iceberg-e-delta--testes-locais-pytest",
        text: 'Testes unitários e de integração locais com `pytest`: fixture de `SparkSession` compartilhada em escopo de sessão (`master("local[2]")`), `assertDataFrameEqual` e isolamento em diretório temporário',
      },
      {
        id: "ed-spark-com-iceberg-e-delta--reprocessamento-e-viagem-no-tempo",
        text: "Auditoria e recuperação após carga incorreta: consultar snapshots anteriores pelo Spark SQL e executar rollback sem perder a trilha do que aconteceu",
      },
    ],
    tools: [
      "Apache Spark com pacotes `iceberg-spark-runtime` ou `delta-spark`",
      "Pytest e `pyspark.testing.assertDataFrameEqual`",
      "MinIO ou diretório local como warehouse de testes",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Apache Iceberg: configuração e uso com Apache Spark",
        url: "https://iceberg.apache.org/docs/latest/spark-configuration/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Delta Lake: atualizações, exclusões e MERGE INTO",
        url: "https://docs.delta.io/latest/delta-update.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PySpark: referência oficial do módulo pyspark.testing",
        url: "https://spark.apache.org/docs/latest/api/python/reference/pyspark.testing.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para gerar casos de borda de `MERGE INTO` (chaves duplicadas na origem, registros atrasados, exclusões) e escreva testes em `pytest` com Spark local para provar o comportamento real.",
      prompt:
        "Revise a operação `MERGE INTO` em Spark SQL sobre [Apache Iceberg / Delta Lake] abaixo.\n\nTabela destino (sem dado pessoal): [colunas, partição por data_despacho, estratégia CoW ou MoR].\nConsulta atual:\n```sql\n[cole o comando MERGE INTO]\n```\n\nVerifique:\n1. Se o predicado de junção permite poda de partição na tabela destino ou se vai disparar varredura completa.\n2. O que acontece se o lote de entrada trouxer duas linhas com a mesma chave de negócio (deduplicação prévia necessária).\n3. Como escrever um teste em `pytest` usando `SparkSession` local e `assertDataFrameEqual` que prove idempotência ao rodar o mesmo lote duas vezes.",
    },
    challenge:
      "Monte um projeto PySpark local conectado a uma tabela Apache Iceberg (ou Delta Lake) em diretório temporário para os despachos da Rota Verde Fluvial. Implemente uma função de carga incremental com `MERGE INTO` que atualize status de despachos existentes, insira novos e ignore registros mais antigos que o timestamp já gravado. Escreva uma suíte em `pytest` cobrindo carga inicial, reexecução idempotente, chegada de lote com chave duplicada na origem e consulta ao snapshot anterior via viagem no tempo.",
    mastery: [
      "Configura o Spark para ler e escrever em tabelas Iceberg ou Delta Lake com transações ACID.",
      "Escreve comandos `MERGE INTO` com poda de partição e deduplicação prévia da origem.",
      "Escolhe entre Copy-on-Write e Merge-on-Read conforme a frequência de atualizações e leituras.",
      "Mantém testes automatizados em `pytest` com `SparkSession` local que validam transformações e idempotência.",
    ],
    selfCheck: [
      {
        question:
          "O que acontece se o lote de origem de um `MERGE INTO` contiver duas linhas com a mesma chave de correspondência?",
        answer:
          "A operação falha com erro de ambiguidade (ou produz resultado indeterminado conforme o motor), porque o banco não sabe qual das duas linhas deve atualizar o registro destino. Antes do `MERGE`, é obrigatório deduplicar o lote de entrada por chave usando `ROW_NUMBER()` ordenado pelo timestamp mais recente.",
      },
      {
        question:
          "Por que um `MERGE INTO` filtrado apenas por `target.id = source.id` pode ficar lento em uma tabela particionada por data?",
        answer:
          "Sem um predicado explícito na coluna de partição da tabela destino (por exemplo, `target.data_despacho >= ...`), o motor pode precisar varrer todas as partições históricas para verificar se algum `id` existe. Adicionar o intervalo de datas no `ON` permite podar partições antigas.",
      },
      {
        question:
          "Quando Merge-on-Read costuma ser preferível a Copy-on-Write em uma tabela de Lakehouse?",
        answer:
          "Quando há atualizações ou exclusões frequentes em lotes pequenos (como correções de telemetria ou solicitações de exclusão) sobre arquivos grandes: em vez de reescrever arquivos inteiros de centenas de megabytes a cada ajuste, o MoR grava arquivos de delta rapidamente e delega a consolidação à compactação periódica.",
      },
    ],
  }),
];
