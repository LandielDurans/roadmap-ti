import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const ED_FASE_02: Topic[] = [
  defineTopic("ed-linha-versus-coluna", {
    summary:
      "Por que bancos e formatos analíticos armazenam dados por coluna em vez de por linha: leitura seletiva de colunas (projeção), compressão superior em dados homogêneos e impacto direto em tempo e custo de I/O.",
    why: "Quando uma consulta soma o `valor_frete` de 50 milhões de manifestos com 40 colunas, um arquivo CSV ou tabela orientada a linhas obriga o disco a ler todas as 40 colunas de todas as linhas. Entender o layout colunar explica por que a mesma consulta cai de minutos para menos de um segundo e reduz drasticamente a fatura de leitura na nuvem.",
    subtopics: [
      {
        id: "ed-linha-versus-coluna--layout-orientado-a-linhas",
        text: "Armazenamento orientado a linhas (row-oriented): grava todos os campos de um registro juntos no disco, favorecendo leitura e atualização pontual de uma entidade inteira (padrão OLTP)",
      },
      {
        id: "ed-linha-versus-coluna--layout-orientado-a-colunas",
        text: "Armazenamento orientado a colunas (column-oriented): agrupa os valores de cada coluna contiguamente, permitindo ler do disco apenas as colunas citadas no `SELECT` e no `WHERE`",
      },
      {
        id: "ed-linha-versus-coluna--projecao-e-select-estrela",
        text: "Projeção de colunas (column pruning): por que `SELECT *` anula o principal ganho do armazenamento colunar e aumenta tempo de rede, memória e cobrança por bytes escaneados",
      },
      {
        id: "ed-linha-versus-coluna--compressao-homogenea",
        text: "Compressão natural por homogeneidade: valores do mesmo tipo e com padrões parecidos ficam vizinhos na mesma coluna, multiplicando a taxa de compressão frente a linhas misturadas de texto, data e número",
      },
      {
        id: "ed-linha-versus-coluna--rle-dicionario-delta",
        text: "Codificações colunares clássicas: Run-Length Encoding (RLE) para valores repetidos consecutivos, Dictionary Encoding para colunas de baixa cardinalidade (como código de porto `PRT-MAN`) e Delta Encoding para timestamps crescentes",
      },
      {
        id: "ed-linha-versus-coluna--execucao-vetorizada-cache",
        text: "Execução vetorizada e localidade de cache de CPU: processar blocos contíguos de números da mesma coluna aproveita melhor o cache do processador e instruções vetoriais (SIMD)",
      },
      {
        id: "ed-linha-versus-coluna--custo-de-escrita-pontual",
        text: "O outro lado da moeda: inserir, atualizar ou apagar uma única linha em formato colunar é caro porque exige tocar vários blocos de colunas diferentes; por isso cargas analíticas gravam em lotes",
      },
      {
        id: "ed-linha-versus-coluna--quando-linha-vence",
        text: "Quando o layout em linha continua sendo a escolha certa: gravação transacional de alta concorrência, eventos individuais em trânsito (como mensagens Avro/JSON) e buscas por chave primária retornando o registro completo",
      },
    ],
    tools: [
      "DuckDB CLI para medir tempo e bytes lidos entre CSV e Parquet",
      "Python com PyArrow para comparar tamanho em disco de tabelas com colunas repetitivas e ordenadas",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Apache Parquet: conceitos fundamentais de armazenamento colunar",
        url: "https://parquet.apache.org/docs/concepts/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "ClickHouse: por que o armazenamento colunar acelera consultas analíticas",
        url: "https://clickhouse.com/docs/concepts/why-clickhouse-is-so-fast",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "DuckDB: armazenamento colunar e compressão interna",
        url: "https://duckdb.org/docs/stable/internals/storage",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça à IA para prever qual codificação (RLE, dicionário ou delta) tende a comprimir melhor cada coluna da sua tabela, e depois teste a hipótese convertendo um arquivo sintético para Parquet e medindo o tamanho real em disco.",
      prompt:
        "Ajude-me a analisar o comportamento colunar de uma tabela analítica da Rota Verde Fluvial antes de definir ordenação e formato.\n\nEsquema da tabela (`manifestos_analitico`, 30 colunas):\n[liste 6 a 8 colunas principais com tipo e cardinalidade aproximada, ex.: `porto_origem`, `data_despacho`, `embarcacao_id`, `observacao_texto`, `valor_frete`]\nConsultas mais frequentes: [ex.: soma de frete por porto e mês; contagem de viagens atrasadas].\n\nResponda:\n1. Para cada coluna listada, qual codificação colunar (dicionário, RLE, delta ou texto simples) tende a economizar mais espaço e por quê?\n2. Como a ordenação das linhas antes de gravar o arquivo afeta o ganho de RLE e delta encoding?\n3. Em qual consulta desse esquema o layout colunar traria pouco benefício e por quê?\n\nRegras:\n- Baseie as explicações na mecânica de disco, projeção e codificação, sem inventar percentuais fixos de ganho.",
    },
    challenge:
      "Gere localmente um CSV sintético com 500.000 manifestos da Rota Verde Fluvial contendo 20 colunas (incluindo `porto_origem`, `status`, `data_despacho`, `valor_frete` e 10 colunas de texto descritivo longo). Converta o arquivo para Parquet usando DuckDB ou PyArrow em duas versões: desordenado e ordenado por `(porto_origem, data_despacho)`. Compare o tamanho em disco das três versões e o tempo de execução de `SELECT porto_origem, SUM(valor_frete) FROM ... GROUP BY porto_origem` versus `SELECT *`.",
    mastery: [
      "Explica como a projeção de colunas reduz leitura de disco e por que `SELECT *` desperdiça o ganho colunar.",
      "Diferencia RLE, Dictionary Encoding e Delta Encoding indicando que tipo de coluna se beneficia de cada um.",
      "Demonstra por medição local a diferença de tamanho e tempo entre CSV e formato colunar.",
      "Justifica por que formatos colunares são inadequados para atualizações pontuais de uma linha por vez.",
    ],
    selfCheck: [
      {
        question:
          "Você converteu uma tabela de 30 colunas de CSV para Parquet, mas a consulta `SELECT * FROM tabela LIMIT 500000` continuou demorando quase o mesmo tempo. Por quê?",
        answer:
          "Porque `SELECT *` exige reconstruir todas as 30 colunas de cada linha, anulando a leitura seletiva de colunas (projeção). O ganho colunar aparece com força quando a consulta lê poucas colunas (por exemplo, 3 de 30) para filtrar e agregar.",
      },
      {
        question:
          "Por que ordenar os dados por `porto_origem` antes de gravar um arquivo colunar costuma reduzir ainda mais o tamanho em disco?",
        answer:
          "Quando as linhas ficam ordenadas por `porto_origem`, valores idênticos passam a aparecer em longas sequências contíguas, maximizando a eficiência do Run-Length Encoding (RLE) e melhorando a localidade dos blocos compactados.",
      },
      {
        question:
          "Por que bancos transacionais como o PostgreSQL usam armazenamento orientado a linhas por padrão em vez de colunas?",
        answer:
          "Porque cargas OLTP inserem, leem e atualizam registros individuais inteiros com alta concorrência. No layout orientado a linhas, gravar um novo despacho escreve em um único lugar contíguo, enquanto no layout colunar exigiria espalhar escritas em dezenas de páginas de colunas diferentes.",
      },
    ],
  }),

  defineTopic("ed-apache-parquet-na-pratica", {
    summary:
      "Estrutura interna do Apache Parquet — row groups, column chunks, pages e footer —, uso de estatísticas `min/max` para pular dados (predicate pushdown), codecs de compressão (Snappy e Zstd) e inspeção de metadados.",
    why: "Gravar Parquet com configurações padrão sem olhar o tamanho dos arquivos ou dos row groups pode produzir arquivos lentos que obrigam o motor a ler tudo. Conhecer a anatomia do Parquet permite ajustar compressão, ordenação e tamanho de bloco para consultas muito mais rápidas.",
    subtopics: [
      {
        id: "ed-apache-parquet-na-pratica--anatomia-arquivo",
        text: "Hierarquia interna do arquivo Parquet: `File -> Row Groups -> Column Chunks -> Pages` e o `Footer` no final do arquivo com o esquema e os metadados de localização",
      },
      {
        id: "ed-apache-parquet-na-pratica--leitura-pelo-footer",
        text: "Por que o motor lê primeiro o rodapé (`Footer`) no final do arquivo: ele descobre o esquema, onde começa cada coluna e quais row groups podem ser ignorados antes de baixar o resto do arquivo",
      },
      {
        id: "ed-apache-parquet-na-pratica--estatisticas-predicate-pushdown",
        text: "Estatísticas `min`, `max` e `null_count` por row group e página: como o `predicate pushdown` descarta blocos inteiros quando `WHERE data_despacho = '2026-05-10'` cai fora da faixa `[min, max]`",
      },
      {
        id: "ed-apache-parquet-na-pratica--ordenacao-para-poda",
        text: "Impacto da ordenação nas estatísticas: em dados embaralhados, quase todo row group tem o mesmo intervalo `[min, max]` e nada é pulado; ordenar pela coluna de filtro torna a poda de row groups efetiva",
      },
      {
        id: "ed-apache-parquet-na-pratica--codecs-snappy-zstd",
        text: "Escolha de codec de compressão: Snappy prioriza velocidade de leitura e escrita com compressão moderada; Zstd entrega arquivos bem menores com velocidade próxima e níveis ajustáveis",
      },
      {
        id: "ed-apache-parquet-na-pratica--tamanho-row-group-e-arquivo",
        text: "Tamanho de row group e de arquivo: row groups muito pequenos multiplicam metadados e reduzem compressão; row groups gigantes aumentam o consumo de RAM na escrita e reduzem paralelismo",
      },
      {
        id: "ed-apache-parquet-na-pratica--tipos-fisicos-e-logicos",
        text: "Tipos físicos versus tipos lógicos no Parquet: como `DECIMAL`, `DATE`, `TIMESTAMP` (com atenção a unidade de precisão e UTC) e estruturas aninhadas (`STRUCT`, `LIST`) são representados no esquema",
      },
      {
        id: "ed-apache-parquet-na-pratica--inspecao-metadados",
        text: "Inspecionar metadados sem ler os dados usando `parquet_metadata()` no DuckDB ou `pyarrow.parquet.ParquetFile` em Python para auditar row groups, codecs e faixas `min/max`",
      },
      {
        id: "ed-apache-parquet-na-pratica--esquema-embutido-vs-csv",
        text: "Esquema autodescritivo embutido no arquivo: ao contrário do CSV, o Parquet carrega tipos explícitos e impede que códigos com zero à esquerda ou datas sejam reinterpretados a cada leitura",
      },
    ],
    tools: [
      "PyArrow (`pyarrow.parquet`) para escrita, controle de row group e leitura de metadados",
      "DuckDB (`parquet_metadata()`, `parquet_schema()`, `COPY ... TO ... (FORMAT PARQUET)`)",
    ],
    resources: [
      {
        kind: "especificacao",
        title: "Apache Parquet: especificação oficial do formato de arquivo",
        url: "https://parquet.apache.org/docs/file-format/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Apache Arrow (Python Cookbook): leitura e escrita de arquivos Parquet",
        url: "https://arrow.apache.org/cookbook/py/io.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "DuckDB: visão geral e inspeção de arquivos Parquet",
        url: "https://duckdb.org/docs/stable/data/parquet/overview",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Apache Parquet: configurações de row group, páginas e compressão",
        url: "https://parquet.apache.org/docs/file-format/configurations/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Mostre à IA a saída de `parquet_metadata()` de um arquivo real que você gerou e peça diagnóstico sobre tamanho de row group, codec e sobreposição de faixas `min/max`. Confirme qualquer sugestão reescrevendo o arquivo e inspecionando os metadados de novo.",
      prompt:
        "Diagnostique os metadados do arquivo Parquet abaixo e sugira melhorias de escrita para acelerar filtros analíticos.\n\nSaída de `parquet_metadata()` ou `ParquetFile.metadata`:\n[cole resumo com número de row groups, linhas por row group, codec e min/max da coluna de filtro]\nFiltro principal das consultas: [ex.: `WHERE data_despacho BETWEEN ... AND ... AND porto_origem = ...`].\n\nResponda:\n1. Os row groups estão sendo efetivamente podados pelo `predicate pushdown` ou as faixas `min/max` estão sobrepostas?\n2. O tamanho de row group e o codec atual (Snappy, Zstd ou sem compressão) fazem sentido para esse volume?\n3. Escreva o comando `COPY ... TO ... (FORMAT PARQUET, ...)` no DuckDB ou `pq.write_table(...)` em PyArrow para corrigir os pontos encontrados.",
    },
    challenge:
      "Gere uma tabela sintética de 1 milhão de manifestos da Rota Verde Fluvial distribuídos ao longo de 365 dias e grave dois arquivos Parquet com `row_group_size` de 100.000 linhas: um gravado em ordem aleatória com Snappy e outro ordenado por `data_despacho` com Zstd. Use `SELECT row_group_id, stats_min, stats_max, total_compressed_size FROM parquet_metadata(...)` no DuckDB para comparar os dois arquivos e rode `EXPLAIN ANALYZE` filtrando uma única semana para comprovar a poda de row groups.",
    mastery: [
      "Descreve a hierarquia interna do Parquet (`Row Group`, `Column Chunk`, `Page`, `Footer`) e o papel de cada peça.",
      "Explica como `predicate pushdown` usa estatísticas `min/max` para pular blocos e por que a ordenação dos dados determina se a poda funciona.",
      "Inspeciona metadados de arquivos Parquet com DuckDB ou PyArrow para diagnosticar compressão e granularidade de row groups.",
      "Escolhe entre Snappy e Zstd ponderando espaço em armazenamento, largura de banda e CPU.",
    ],
    selfCheck: [
      {
        question:
          "Por que o rodapé (`Footer`) do Parquet fica no final do arquivo e não no início?",
        answer:
          "Porque durante a escrita em fluxo o gravador só conhece os deslocamentos exatos, tamanhos comprimidos e estatísticas `min/max` de todos os row groups depois de terminar de escrevê-los. Colocar o footer no fim permite escrever em uma única passagem sequencial e, na leitura, basta ler os últimos bytes do arquivo para localizar qualquer coluna.",
      },
      {
        question:
          "Sua tabela Parquet tem 10 row groups, mas ao filtrar `WHERE data_despacho = '2026-05-10'` o motor ainda lê os 10 row groups. Qual é a causa mais provável?",
        answer:
          "As linhas não foram ordenadas por `data_despacho` antes da escrita, então todos os 10 row groups contêm datas espalhadas do ano inteiro (por exemplo, `min = 2026-01-01` e `max = 2026-12-31`). Como `2026-05-10` cai dentro da faixa de todos eles, o predicate pushdown não consegue descartar nenhum bloco.",
      },
      {
        question:
          "Qual é a diferença prática entre gravar uma coluna de data como `STRING` versus tipo lógico `DATE` no Parquet?",
        answer:
          "Como `DATE`, o Parquet armazena inteiros compactos (dias desde a época Unix), com compressão superior, estatísticas `min/max` numéricas exatas e validação de tipo na leitura. Como `STRING`, ocupa mais espaço e não impede que datas malformadas entrem silenciosamente na coluna.",
      },
    ],
  }),

  defineTopic("ed-apache-arrow-e-avro", {
    summary:
      "Como o Apache Arrow padroniza dados colunares em memória para troca sem cópia (zero-copy) entre motores e como o Apache Avro resolve serialização orientada a linhas com evolução de esquema para eventos e filas.",
    why: "Sem um formato comum em memória, passar dados entre Python, DuckDB, Polars e Spark exige serializar e copiar gigabytes a cada fronteira, consumindo mais tempo em conversão do que no cálculo em si. E, no sentido oposto, enviar eventos individuais em Parquet não faz sentido — é aí que entra o Avro. Saber onde cada formato se encaixa evita usar a ferramenta certa no lugar errado.",
    subtopics: [
      {
        id: "ed-apache-arrow-e-avro--arrow-colunar-em-memoria",
        text: "Apache Arrow como formato colunar padrão em memória: buffers contíguos alinhados com mapa de validade (bitmask de nulos) e suporte direto a operações vetorizadas",
      },
      {
        id: "ed-apache-arrow-e-avro--zero-copy-entre-motores",
        text: "Troca zero-copy entre ferramentas: passar uma tabela Arrow entre PyArrow, DuckDB e Polars (via Arrow C Data Interface / PyCapsule) sem serializar para CSV nem duplicar gigabytes na RAM",
      },
      {
        id: "ed-apache-arrow-e-avro--arrow-ipc-e-flight",
        text: "Arrow IPC (Feather) para troca rápida entre processos no mesmo disco/rede e Arrow Flight como protocolo de transporte de alto desempenho sobre gRPC para grandes conjuntos analíticos",
      },
      {
        id: "ed-apache-arrow-e-avro--parquet-vs-arrow",
        text: "Relação complementar entre Parquet e Arrow: Parquet otimiza armazenamento compacto em disco e nuvem; Arrow otimiza leitura e cálculo em memória sem descompressão repetida",
      },
      {
        id: "ed-apache-arrow-e-avro--avro-orientado-a-linhas",
        text: "Apache Avro como formato binário orientado a linhas: ideal para serializar eventos individuais em streaming, filas de mensagens e arquivos de ingestão linha a linha",
      },
      {
        id: "ed-apache-arrow-e-avro--avro-esquema-e-compactacao",
        text: "Esquema Avro definido em JSON separado dos dados: cada registro binário omite nomes de colunas, ficando muito menor do que JSON em texto sem perder tipagem forte",
      },
      {
        id: "ed-apache-arrow-e-avro--evolucao-de-esquema-avro",
        text: 'Evolução de esquema no Avro (writer schema versus reader schema): uso de valores `default` e uniões `["null", "string"]` para adicionar ou remover campos opcionais sem quebrar leitores antigos',
      },
      {
        id: "ed-apache-arrow-e-avro--matriz-parquet-arrow-avro",
        text: "Quando escolher cada formato no pipeline da Rota Verde Fluvial: Avro para eventos individuais de telemetria em trânsito, Parquet para armazenamento histórico no lago e Arrow como ponte em memória entre etapas",
      },
    ],
    tools: [
      "PyArrow (`pyarrow`, `pyarrow.ipc`) para tabelas colunares em memória",
      "DuckDB e Polars integrados via Arrow sem cópia",
      "Biblioteca `fastavro` ou especificação Avro para experimentar esquemas em JSON",
    ],
    resources: [
      {
        kind: "especificacao",
        title: "Apache Arrow: especificação oficial do formato colunar em memória",
        url: "https://arrow.apache.org/docs/format/Columnar.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Apache Arrow (Python): documentação oficial do PyArrow",
        url: "https://arrow.apache.org/docs/python/index.html",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "Apache Avro: especificação oficial de esquema e serialização",
        url: "https://avro.apache.org/docs/current/specification/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Apache Arrow: interoperabilidade e troca sem cópia no ecossistema Python",
        url: "https://arrow.apache.org/docs/python/integration.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para validar se uma mudança em um esquema Avro (adição de campo, mudança de tipo ou remoção) mantém compatibilidade com leitores antigos, e depois teste a leitura de um arquivo gravado com a versão 1 usando o esquema da versão 2.",
      prompt:
        "Avalie a evolução de esquema Avro abaixo e a estratégia de troca de dados em memória do nosso pipeline.\n\nEsquema Avro v1 (telemetria da Rota Verde Fluvial):\n```json\n[cole seu esquema Avro v1 com 4 ou 5 campos]\n```\nMudança proposta para v2: [ex.: adicionar `umidade_pct` opcional e renomear `temp` para `temperatura_c`].\n\nResponda:\n1. Quais partes da mudança v2 são compatíveis retroativamente (leitor v2 lendo dado v1) e quais quebram compatibilidade? Explique o papel de `default` e `aliases` no Avro.\n2. Em que ponto do pipeline faz sentido converter os lotes de Avro para Arrow/Parquet?\n3. Escreva um trecho curto em Python mostrando como consultar uma tabela PyArrow diretamente no DuckDB sem exportar para CSV nem copiar para lista de dicionários.",
    },
    challenge:
      "Escreva um script Python que: (1) cria uma tabela PyArrow com 200.000 leituras de telemetria da Rota Verde Fluvial; (2) consulta essa tabela diretamente no DuckDB via Arrow sem gravar arquivo intermediário nem converter para lista Python; e (3) define em JSON dois esquemas Avro (v1 e v2, adicionando um campo opcional com valor `default`) e documenta o tamanho comparado entre o mesmo lote em JSONL e em binário Avro.",
    mastery: [
      "Explica a diferença de propósito entre Parquet (disco), Arrow (memória) e Avro (eventos/linhas).",
      "Demonstra troca de dados zero-copy entre PyArrow e DuckDB ou Polars sem serialização intermediária.",
      'Escreve um esquema Avro válido com campo opcional (`["null", tipo]` e `default: null`) mantendo compatibilidade.',
      "Justifica por que Avro sem nomes de campo repetidos por registro reduz tráfego em comparação a JSONL.",
    ],
    selfCheck: [
      {
        question: "Se o Parquet já é colunar e compactado, por que o Apache Arrow existe?",
        answer:
          "O Parquet é otimizado para ocupar menos espaço em disco e rede usando compressão e codificações que precisam ser decodificadas antes do cálculo. O Arrow é otimizado para CPU e RAM: seus buffers já ficam descomprimidos, contíguos e padronizados para que dois motores diferentes (como DuckDB e PyArrow) acessem os mesmos bytes sem copiar nem reconverter.",
      },
      {
        question:
          "Por que tentar enviar cada evento individual de telemetria (1 linha por segundo) como um arquivo Parquet separado é um antipadrão?",
        answer:
          "Porque o Parquet exige acumular milhares de linhas em row groups para compensar metadados e compressão colunar. Para eventos individuais em trânsito, um formato orientado a linhas como o Avro serializa cada mensagem em poucos bytes com esquema forte; o Parquet entra depois, ao consolidar lotes no lago.",
      },
      {
        question:
          "No Avro, se você adiciona um campo novo `umidade_pct` sem definir `default`, o que acontece quando um leitor com o esquema novo tenta ler registros gravados antes da mudança?",
        answer:
          'A leitura falha por incompatibilidade de esquema, porque o leitor espera `umidade_pct` mas os registros antigos não contêm esse campo nem sabem qual valor assumir. Declarar o campo como união `["null", "double"]` com `"default": null` resolve a compatibilidade retroativa.',
      },
    ],
  }),

  defineTopic("ed-armazenamento-de-objetos", {
    summary:
      "Como funciona o armazenamento de objetos (Amazon S3, Google Cloud Storage e MinIO local): imutabilidade, prefixos em vez de pastas reais, consistência forte, versionamento, classes de armazenamento e políticas de ciclo de vida.",
    why: "Quem trata um bucket S3 ou GCS como se fosse uma pasta local de disco tenta fazer append em arquivo, renomear diretórios inteiros ou listar milhões de objetos a cada execução — e descobre tarde demais que isso gera custos inesperados e falhas de concorrência. Entender o modelo de objetos é indispensável para qualquer plataforma analítica moderna.",
    subtopics: [
      {
        id: "ed-armazenamento-de-objetos--modelo-bucket-chave-objeto",
        text: "Modelo de armazenamento de objetos: cada arquivo é um objeto identificado por uma chave plana (`bucket/prefixo/arquivo.parquet`) com metadados próprios, sem hierarquia real de diretórios POSIX",
      },
      {
        id: "ed-armazenamento-de-objetos--imutabilidade-sem-append",
        text: "Imutabilidade na prática: não existe edição no meio do arquivo nem append local; alterar um objeto significa gravar uma nova versão inteira sob a mesma chave (ou gravar um novo objeto com outra chave)",
      },
      {
        id: "ed-armazenamento-de-objetos--renomear-custa-copia",
        text: "Por que `mv` de uma 'pasta' com 10.000 arquivos em object storage não é instantâneo: como diretórios não existem, mover um prefixo exige copiar e apagar cada objeto individualmente, operação cara e não atômica",
      },
      {
        id: "ed-armazenamento-de-objetos--consistencia-forte",
        text: "Consistência forte de leitura após escrita (read-after-write) nos serviços modernos (S3 e GCS): logo após confirmar o `PUT`, qualquer leitura ou listagem já enxerga o objeto novo",
      },
      {
        id: "ed-armazenamento-de-objetos--convencao-de-prefixos",
        text: "Organização limpa de prefixos para plataformas de dados: `camada/dominio/tabela/dt=YYYY-MM-DD/arquivo.parquet`, facilitando permissões por prefixo, listagem seletiva e auditoria",
      },
      {
        id: "ed-armazenamento-de-objetos--versionamento-e-exclusao",
        text: "Versionamento de objetos e proteção contra sobrescrita acidental: como marcadores de exclusão funcionam e o risco de esquecer versões antigas acumulando custo indefinidamente",
      },
      {
        id: "ed-armazenamento-de-objetos--classes-e-ciclo-de-vida",
        text: "Classes de armazenamento (quente/padrão, acesso infrequente e arquivo frio) e regras de ciclo de vida (lifecycle) para mover dados brutos antigos automaticamente e expirar arquivos temporários",
      },
      {
        id: "ed-armazenamento-de-objetos--minio-laboratorio-local",
        text: "Simular object storage compatível com S3 na sua máquina com MinIO em contêiner, permitindo testar credenciais, prefixos e leitura direta pelo DuckDB sem conta em nuvem",
      },
    ],
    tools: [
      "MinIO local em contêiner (API compatível com S3)",
      "DuckDB (extensão `httpfs`) para ler e gravar Parquet direto em buckets S3/MinIO",
      "Cliente CLI (`mc` do MinIO ou AWS CLI) para inspecionar prefixos e regras de lifecycle",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Amazon S3: guia oficial de conceitos, buckets, chaves e consistência",
        url: "https://docs.aws.amazon.com/AmazonS3/latest/userguide/Welcome.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Google Cloud Storage: introdução a objetos, buckets e classes",
        url: "https://cloud.google.com/storage/docs/introduction",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "MinIO: documentação oficial de armazenamento de objetos compatível com S3",
        url: "https://docs.min.io/aistor/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Amazon S3: gerenciamento de ciclo de vida de objetos (Lifecycle)",
        url: "https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-lifecycle-mgmt.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça à IA para revisar seu esquema de prefixos e suas regras de ciclo de vida buscando pontos cegos (como uploads multiparte incompletos ou versões antigas sem expiração), mas valide as políticas testando no MinIO local.",
      prompt:
        "Revise o desenho de buckets, prefixos e ciclo de vida abaixo para o lago de dados da Rota Verde Fluvial.\n\nPrefixos propostos:\n[cole sua árvore de buckets e prefixos para bruto, prata, ouro e quarentena]\nRetenção desejada: [ex.: bruto quente por 90 dias, depois arquivo frio por 2 anos; temporários apagados em 7 dias].\n\nAvalie:\n1. Essa estrutura de prefixos permite conceder permissão separada por camada e listar apenas um dia sem varrer o bucket inteiro?\n2. Quais regras de ciclo de vida devo configurar (incluindo limpeza de uploads multiparte incompletos e versões não correntes)?\n3. Quais operações comuns em disco local (como append ou `mv` de pasta) devo evitar nesse desenho e qual o substituto correto em object storage?",
    },
    challenge:
      "Suba uma instância local do MinIO em contêiner (usando variáveis de ambiente fora do Git e porta vinculada a `127.0.0.1`), crie o bucket `rota-verde-datalake` com prefixos `bronze/manifestos/dt=2026-05-10/` e `prata/manifestos/dt=2026-05-10/`, ative o versionamento e envie um arquivo Parquet. Leia o arquivo diretamente do MinIO usando DuckDB sem baixar para o disco local e documente uma política de ciclo de vida em JSON para expirar objetos sob `tmp/` após 7 dias.",
    mastery: [
      "Explica por que object storage não tem diretórios reais nem append in-place e o impacto disso em operações de movimentação.",
      "Projeta uma convenção de prefixos clara que isola camadas, facilita permissões e reduz chamadas de listagem.",
      "Define regras de ciclo de vida cobrindo transição para classe fria, expiração de temporários e limpeza de uploads multiparte.",
      "Lê e grava arquivos Parquet diretamente em um bucket MinIO local compatível com S3.",
    ],
    selfCheck: [
      {
        question:
          "Um pipeline tenta renomear o prefixo `staging/2026-05-10/` (com 5.000 arquivos) para `prata/2026-05-10/` no S3 achando que é uma publicação atômica. O que pode dar errado?",
        answer:
          "No armazenamento de objetos, renomear um prefixo executa 5.000 cópias seguidas de 5.000 exclusões. Durante os vários segundos dessa operação, um consumidor lendo `prata/2026-05-10/` enxerga apenas metade dos arquivos, e uma falha no meio deixa os dados divididos entre os dois prefixos. Publicação atômica sobre object storage exige um catálogo/formato de tabela transacional (como Iceberg ou Delta) ou troca de ponteiro/manifesto.",
      },
      {
        question:
          "Você ativou versionamento no bucket da camada prata, mas a conta de armazenamento continuou crescendo mesmo sobrescrevendo os mesmos arquivos diariamente. Por quê?",
        answer:
          "Com versionamento ligado, cada sobrescrita mantém a versão anterior intacta como versão não corrente, continuando a ser cobrada. É necessário configurar uma regra de ciclo de vida para expirar versões não correntes após um prazo definido (por exemplo, 30 dias).",
      },
      {
        question:
          "Por que configurar uma regra de lifecycle para abortar uploads multiparte incompletos?",
        answer:
          "Quando o envio de um arquivo grande falha na metade, as partes já enviadas ficam armazenadas e cobradas no bucket de forma invisível na listagem comum. Uma regra automática que aborta uploads incompletos após alguns dias elimina esse vazamento silencioso de espaço.",
      },
    ],
  }),

  defineTopic("ed-particionamento-e-pequenos-arquivos", {
    summary:
      "Organizar arquivos analíticos com particionamento estilo Hive, garantir poda de partição nas consultas, evitar superparticionamento e diagnosticar e corrigir o problema dos arquivos pequenos com compactação.",
    why: "Particionar uma tabela de 100 MB por `ano/mes/dia/hora/porto` cria dezenas de milhares de arquivos de 3 KB. O motor gasta minutos só listando objetos e abrindo cabeçalhos Parquet em vez de ler dados. Saber escolher a chave de partição e compactar lotes pequenos é uma das habilidades mais valorizadas em engenharia de dados.",
    subtopics: [
      {
        id: "ed-particionamento-e-pequenos-arquivos--particionamento-hive",
        text: "Particionamento estilo Hive (`tabela/data_operacional=2026-05-10/parte-001.parquet`): o valor da coluna fica codificado no caminho do prefixo e é inferido automaticamente pelos motores de leitura",
      },
      {
        id: "ed-particionamento-e-pequenos-arquivos--poda-de-particao",
        text: "Poda de partição (partition pruning): quando a consulta filtra pela coluna de partição (`WHERE data_operacional BETWEEN '2026-05-01' AND '2026-05-07'`), o motor ignora completamente os demais prefixos",
      },
      {
        id: "ed-particionamento-e-pequenos-arquivos--o-que-quebra-a-poda",
        text: "Consultas que quebram a poda de partição: aplicar funções sobre a coluna particionada (como `WHERE YEAR(data_operacional) = 2026` ou `CAST(dt AS VARCHAR) LIKE '2026-05%'`) impede o otimizador de podar e força varredura total",
      },
      {
        id: "ed-particionamento-e-pequenos-arquivos--problema-arquivos-pequenos",
        text: "O problema dos arquivos pequenos (small files problem): cada arquivo Parquet exige chamada de listagem, abertura de conexão HTTP/disco e leitura do footer; 50.000 arquivos de 50 KB são ordens de grandeza mais lentos do que 20 arquivos de 128 MB",
      },
      {
        id: "ed-particionamento-e-pequenos-arquivos--superparticionamento",
        text: "Superparticionamento por alta cardinalidade: nunca particionar por `manifesto_id`, `embarcacao_id` com milhares de valores ou timestamp completo; escolher chaves de baixa/média cardinalidade alinhadas ao filtro dominante (em geral data por dia ou mês)",
      },
      {
        id: "ed-particionamento-e-pequenos-arquivos--tamanho-alvo-arquivo",
        text: "Faixa saudável de tamanho de arquivo Parquet em lagos analíticos: mirar dezenas a centenas de megabytes por arquivo (por exemplo, 64 MB a 256 MB) para equilibrar paralelismo e baixo custo de metadados",
      },
      {
        id: "ed-particionamento-e-pequenos-arquivos--ordenacao-dentro-da-particao",
        text: "Combinar particionamento grosseiro (por data) com ordenação interna (por `porto_origem` ou `embarcacao_id`): a partição poda o tempo e as estatísticas `min/max` do Parquet podam a segunda dimensão sem explodir o número de pastas",
      },
      {
        id: "ed-particionamento-e-pequenos-arquivos--compactacao-periodica",
        text: "Compactação (compaction / bin-packing): rotina periódica que lê dezenas de arquivos pequenos gravados ao longo do dia em uma partição e os reescreve em poucos arquivos otimizados e ordenados",
      },
      {
        id: "ed-particionamento-e-pequenos-arquivos--particionamento-oculto-previa",
        text: "Limitação do particionamento físico por pasta: mudar a chave de partição exige reescrever e mover todos os arquivos (problema que formatos de tabela como Apache Iceberg resolvem com particionamento oculto na Fase 7)",
      },
    ],
    tools: [
      "DuckDB (`COPY ... PARTITION_BY (...)`, `hive_partitioning = true`, `EXPLAIN ANALYZE`)",
      "Terminal ou cliente de bucket para contar arquivos e medir distribuição de tamanhos por partição",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "DuckDB: leitura e escrita com Hive Partitioning",
        url: "https://duckdb.org/docs/stable/data/partitioning/hive_partitioning",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Apache Iceberg: conceitos de particionamento e limites do modelo Hive",
        url: "https://iceberg.apache.org/docs/latest/partitioning/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Apache Parquet: configurações e boas práticas de tamanho de bloco",
        url: "https://parquet.apache.org/docs/file-format/configurations/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Informe à IA o volume diário real em megabytes, o número de valores distintos de cada coluna candidata e os filtros principais, e peça que ela calcule quantos arquivos e qual tamanho médio cada esquema de partição produziria antes de gravar qualquer dado.",
      prompt:
        "Faça a conta de particionamento para a tabela analítica descrita abaixo e aponte se há risco de arquivos pequenos.\n\nTabela: [ex.: `telemetria_camara_fria` da Rota Verde Fluvial].\nVolume diário em Parquet: [ex.: 40 MB por dia].\nFrequência de escrita: [ex.: micro-lotes a cada 15 minutos].\nColunas candidatas a partição: [ex.: `data_operacional` (365/ano), `hora` (24/dia), `porto_origem` (18 valores), `embarcacao_id` (400 valores)].\nConsultas principais: [ex.: últimos 7 dias por embarcação].\n\nEntregue:\n1. Quantidade de arquivos por dia e tamanho médio aproximado em 3 opções de particionamento.\n2. Qual opção você recomenda (combinando partição + ordenação interna) e qual rotina de compactação é necessária por causa dos micro-lotes de 15 minutos.\n3. Exemplo de filtro SQL que ativa a poda de partição e exemplo de filtro que a quebra sem erro.",
    },
    challenge:
      "Gere um conjunto sintético de 500.000 leituras da Rota Verde Fluvial ao longo de 30 dias e grave-o em disco no formato Parquet de duas formas usando DuckDB: (A) superparticionado por `dia`, `hora` e `porto` (gerando centenas de arquivos minúsculos); (B) particionado apenas por `dia` e ordenado internamente por `porto`. Conte o número de arquivos gerados em cada layout, meça o tempo de uma consulta que agrega 7 dias e implemente um script de compactação que funde arquivos pequenos de uma partição em um único arquivo ordenado.",
    mastery: [
      "Calcula o número e o tamanho médio de arquivos antes de escolher chaves de partição.",
      "Escreve filtros SQL que preservam a poda de partição e identifica expressões que a desativam.",
      "Explica por que milhares de arquivos pequenos degradam listagem e leitura em object storage.",
      "Combina particionamento grosseiro por data com ordenação interna e compactação periódica.",
    ],
    selfCheck: [
      {
        question:
          "Uma tabela de 60 MB por dia foi particionada por `data_operacional` e `embarcacao_id` (300 embarcações). O que vai acontecer ao longo de um ano?",
        answer:
          "Cada dia gera cerca de 300 arquivos de apenas ~200 KB cada; em um ano serão mais de 100.000 arquivos minúsculos. Consultas de período longo gastarão muito mais tempo listando objetos e lendo footers do que processando dados. Particionar apenas por mês (ou dia) e ordenar por `embarcacao_id` resolve o filtro sem explodir a quantidade de arquivos.",
      },
      {
        question:
          "Por que `WHERE DATE_TRUNC('month', data_operacional) = DATE '2026-05-01'` pode impedir a poda de partição, enquanto `WHERE data_operacional >= DATE '2026-05-01' AND data_operacional < DATE '2026-06-01'` ativa a poda?",
        answer:
          "Quando você envolve a coluna de partição em uma função, muitos otimizadores não conseguem inverter a função para descobrir quais pastas correspondem ao resultado e acabam varrendo todas as partições. Comparar a coluna diretamente com intervalos explícitos permite descartar todos os prefixos fora de maio.",
      },
      {
        question:
          "Se a ingestão grava um pequeno arquivo Parquet a cada 10 minutos, como manter baixa latência sem destruir o desempenho das consultas?",
        answer:
          "Aceita-se a chegada em arquivos pequenos na janela recente e agenda-se uma tarefa de compactação (por exemplo, a cada hora ou no fechamento do dia) que reescreve os arquivos da partição em poucos arquivos maiores e ordenados, substituindo os antigos de forma segura.",
      },
    ],
  }),

  defineTopic("ed-arquitetura-de-camadas", {
    summary:
      "Estruturar a plataforma em camadas progressivas de refinamento — bronze (bruto imutável), prata (limpo, tipado e deduplicado) e ouro (modelado para consumo) — garantindo rastreabilidade e reconstrução completa a partir da origem gravada.",
    why: "Misturar arquivos brutos de parceiros com tabelas prontas para diretoria no mesmo bucket ou esquema impede saber o que é confiável, dificulta permissões e torna impossível reprocessar o histórico quando uma regra de negócio muda. A arquitetura em camadas separa responsabilidades e transforma o dado bruto em um seguro permanente contra bugs de transformação.",
    subtopics: [
      {
        id: "ed-arquitetura-de-camadas--camada-bronze-bruto",
        text: "Camada bronze (raw / landing): guarda os dados exatamente como chegaram da origem, imutáveis e com metadados de ingestão (`_ingested_at`, `_source_file`, `_batch_id`), preservando histórico completo para auditoria e reprocessamento",
      },
      {
        id: "ed-arquitetura-de-camadas--camada-prata-refinado",
        text: "Camada prata (silver / cleaned): dados tipados, padronizados em UTC, deduplicados, validados (com inválidos desviados para quarentena) e integrados por entidade de negócio em formato colunar",
      },
      {
        id: "ed-arquitetura-de-camadas--camada-ouro-consumo",
        text: "Camada ouro (gold / marts): tabelas prontas para consumo por painéis, relatórios, APIs ou modelos de ML, com nomes de negócio claros, métricas consistentes e SLA publicado",
      },
      {
        id: "ed-arquitetura-de-camadas--reconstrucao-a-partir-do-bronze",
        text: "Teste decisivo de uma boa arquitetura em camadas: se você apagar a camada prata ou ouro após corrigir um bug de cálculo, consegue reconstruí-las do zero apenas lendo a bronze?",
      },
      {
        id: "ed-arquitetura-de-camadas--fluxo-unidirecional",
        text: "Fluxo estritamente unidirecional (`origem -> bronze -> prata -> ouro`): evitar que um modelo prata leia da ouro ou que uma ferramenta de BI consulte diretamente arquivos crus da bronze",
      },
      {
        id: "ed-arquitetura-de-camadas--nomenclatura-e-isolamento",
        text: "Isolamento físico e de acesso por camada: prefixos/buckets ou esquemas separados (`bronze_*`, `prata_*`, `ouro_*`), restringindo a bronze à equipe de engenharia e expondo a ouro aos consumidores",
      },
      {
        id: "ed-arquitetura-de-camadas--quarentena-ao-lado-da-prata",
        text: "Onde fica a quarentena na arquitetura: registros que falham nos portões de qualidade entre bronze e prata são desviados para um prefixo/tabela de quarentena sem contaminar a prata nem apagar o registro original da bronze",
      },
      {
        id: "ed-arquitetura-de-camadas--nao-criar-camadas-por-burocracia",
        text: "Evitar rigidez excessiva: três camadas são um modelo mental de responsabilidades, não uma obrigação de copiar o mesmo dado dez vezes sem transformar nada; cada passagem precisa agregar valor verificável",
      },
    ],
    tools: [
      "MinIO ou armazenamento de objetos com prefixos separados (`bronze/`, `prata/`, `ouro/`, `quarentena/`)",
      "DuckDB ou PostgreSQL para inspecionar e reconciliar totais entre camadas",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Delta Lake: documentação oficial e arquitetura em camadas",
        url: "https://docs.delta.io/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "dbt Best Practices: como estruturar camadas de transformação",
        url: "https://docs.getdbt.com/best-practices/how-we-structure/1-guide-overview",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "AWS Whitepaper: construindo um data lake em zonas de refinamento",
        url: "https://docs.aws.amazon.com/whitepapers/latest/building-data-lakes/building-data-lake-aws.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para auditar se há regras de negócio vazando para a camada bronze ou se alguma tabela ouro está lendo direto do bruto sem passar pela limpeza da prata. Valide o desenho testando a reconstrução completa a partir da bronze.",
      prompt:
        "Revise a divisão de camadas (bronze, prata, ouro e quarentena) que desenhei para a Rota Verde Fluvial.\n\nProposta atual:\n- Bronze: [descreva o que entra, formato e retenção]\n- Prata: [descreva limpeza, deduplicação e formato]\n- Ouro: [descreva tabelas entregues e consumidores]\n\nVerifique:\n1. Há alguma transformação prematura na bronze que impeça reprocessar o histórico se a regra mudar?\n2. Quais metadados de ingestão devo adicionar na passagem para a bronze para rastrear a origem de cada linha?\n3. Descreva um roteiro de teste de reconstrução (apagar prata e ouro e regerar a partir da bronze) e as duas consultas de reconciliação para provar que nada se perdeu.",
    },
    challenge:
      "Organize no seu laboratório local (MinIO ou pasta local) um mini-lago da Rota Verde Fluvial com `bronze/` (CSV/JSONL brutos exatamente como recebidos + `_ingested_at`), `prata/` (Parquet tipado, em UTC, deduplicado e particionado por `data_operacional`), `quarentena/` (registros rejeitados com motivo) e `ouro/` (Parquet agregado de frete e atrasos por porto e dia). Apague completamente as pastas `prata/` e `ouro/`, rode seu script novamente apenas a partir da `bronze/` e comprove com uma consulta DuckDB que os totais regenerados são idênticos.",
    mastery: [
      "Define com clareza o que pertence às camadas bronze, prata, ouro e quarentena sem misturar responsabilidades.",
      "Preserva a imutabilidade da bronze com metadados de ingestão que permitem rastrear qualquer linha até o arquivo original.",
      "Comprova na prática a capacidade de reconstruir prata e ouro do zero a partir da camada bronze.",
      "Impede dependências circulares mantendo o fluxo estritamente unidirecional entre camadas.",
    ],
    selfCheck: [
      {
        question:
          "Um analista pediu para corrigir manualmente um valor errado direto na camada bronze porque o porto digitou errado. Por que essa prática é desaconselhada?",
        answer:
          "Porque a bronze é o registro histórico imutável do que a origem realmente enviou. Editar a bronze na mão destrói a trilha de auditoria e cria divergência inexplicável se alguém comparar com o sistema de origem. A correção correta é receber um novo arquivo/evento de retificação na bronze ou aplicar uma regra documentada e versionada na passagem para a prata.",
      },
      {
        question: "Por que bloquear o acesso de ferramentas de BI diretamente à camada bronze?",
        answer:
          "A bronze contém duplicatas, tipos inconsistentes, registros que ainda não passaram por validação e nomes técnicos da origem. Se painéis forem construídos direto sobre a bronze, cada área vai aplicar filtros diferentes e os números da empresa deixarão de bater — além de qualquer mudança na origem quebrar dezenas de painéis de uma vez.",
      },
      {
        question:
          "Se um conjunto de dados já chega limpo de uma fonte interna, ainda vale separar bronze e prata?",
        answer:
          "Sim, mantendo a bronze leve (o snapshot bruto recebido com metadados de ingestão) e a prata como o ponto padronizado em formato colunar com contratos e testes. Mesmo fontes internas mudam colunas ou reenviam lotes duplicados; a fronteira garante que você nunca perca o bruto original nem exponha mudanças inesperadas direto ao consumo.",
      },
    ],
  }),
];
