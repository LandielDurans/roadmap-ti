import type { Lesson } from "@/domain/lesson";

export const lesson: Lesson = {
  topicId: "ed-sql-ctes-e-janelas",
  opening:
    "As câmaras frias da Rota Verde Fluvial enviam leituras de temperatura a cada 15 minutos, mas quando o sinal de rádio oscila no rio, a embarcação reenvia o mesmo pacote de eventos duas ou três vezes. A equipe precisa manter apenas a versão mais recente de cada evento, calcular quanto a temperatura subiu desde a leitura anterior e gerar uma média móvel das últimas três leituras, tudo sem colapsar as linhas com `GROUP BY`.",
  goal: "No fim você organiza transformações SQL em CTEs encadeadas, deduplica eventos com `ROW_NUMBER()` e desempate determinístico, distingue `ROW_NUMBER()`, `RANK()` e `DENSE_RANK()`, compara linhas vizinhas com `LAG()` e `LEAD()`, e controla molduras `ROWS BETWEEN` inclusive para corrigir `LAST_VALUE()`.",
  chapters: [
    {
      id: "ctes-e-over",
      title: "CTEs encadeadas e anatomia de OVER (PARTITION BY ... ORDER BY ...)",
      covers: [
        "ed-sql-ctes-e-janelas--ctes-encadeadas",
        "ed-sql-ctes-e-janelas--over-partition-order",
      ],
      blocks: [
        {
          k: "texto",
          text: "Quando uma transformação SQL passa de duas etapas, aninhar subconsultas dentro de subconsultas obriga quem lê a decifrar o código de dentro para fora. Uma CTE (Common Table Expression, escrita com `WITH nome AS (...)`) transforma a consulta em um pipeline linear de blocos nomeados: você lê de cima para baixo, etapa por etapa, exatamente como um script de dados.",
        },
        {
          k: "texto",
          text: "Você pode encadear várias CTEs separadas por vírgula sob um único `WITH`: a segunda CTE consulta a primeira, a terceira consulta a segunda, e o `SELECT` final entrega o resultado. Em pipelines analíticos, dar nomes claros às etapas (como `deduplicados`, `com_variacao`, `resumo_final`) reduz bugs na revisão de código e facilita depurar uma etapa isolada trocando apenas o `SELECT` final.",
        },
        {
          k: "texto",
          text: "Já as funções de janela resolvem um problema que o `GROUP BY` não resolve: calcular métricas por grupo sem perder o grão original das linhas. Com `GROUP BY embarcacao_id`, dez leituras de uma embarcação viram uma única linha resumida. Com `AVG(temp_c) OVER (PARTITION BY embarcacao_id)`, as dez linhas continuam lá, cada uma carregando a média da sua embarcação ao lado.",
        },
        {
          k: "texto",
          text: "A cláusula `OVER (...)` define a janela de linhas visível para cada linha atual. `PARTITION BY` divide os dados em grupos independentes (como um `GROUP BY` sem colapsar), e `ORDER BY` define a sequência dentro de cada partição, indispensável para numeração, comparação com a linha anterior e somas acumuladas. Todos os exemplos e exercícios desta aula rodam em SQLite, que suporta funções de janela completas desde a versão 3.25.",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "CTEs encadeadas com função de janela preservando o grão",
          code: `WITH base_filtrada AS (
  SELECT embarcacao_id, leitura_ts, temp_c
  FROM telemetria
  WHERE temp_c IS NOT NULL
),
com_media AS (
  SELECT
    embarcacao_id,
    leitura_ts,
    temp_c,
    AVG(temp_c) OVER (PARTITION BY embarcacao_id) AS media_embarcacao
  FROM base_filtrada
)
SELECT *
FROM com_media
ORDER BY embarcacao_id, leitura_ts;`,
          notes: [
            {
              from: 1,
              to: 5,
              text: "Primeira CTE remove leituras nulas antes de qualquer cálculo.",
            },
            {
              from: 6,
              to: 13,
              text: "Segunda CTE adiciona `media_embarcacao` sem reduzir o número de linhas.",
            },
            {
              from: 11,
              text: "`PARTITION BY embarcacao_id` reinicia o cálculo da média para cada embarcação.",
            },
          ],
        },
        {
          k: "aviso",
          tone: "na-pratica",
          title: "Custo de ordenação e reaproveitamento de janela",
          text: "Cada combinação diferente de `PARTITION BY` e `ORDER BY` obriga o banco a ordenar os dados novamente (uma etapa `Sort` visível no `EXPLAIN`). Quando duas funções usam exatamente a mesma partição e ordenação, o otimizador consegue reaproveitar uma única ordenação. Você também pode nomear a janela com `WINDOW w AS (PARTITION BY embarcacao_id ORDER BY leitura_ts)` para evitar repetição e manter o código legível.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "ed11-quiz-group-vs-over",
            title: "Quando usar OVER em vez de GROUP BY?",
            level: "aquecimento",
            prompt:
              "Você precisa listar cada despacho individual de `manifestos` com seu `manifesto_id`, `valor_frete` e, numa terceira coluna, o percentual que aquele despacho representa no frete total do seu `porto_origem`. Qual recurso atende melhor?",
            options: [
              {
                text: "`SUM(valor_frete) OVER (PARTITION BY porto_origem)`",
                correct: true,
                feedback:
                  "A função de janela mantém uma linha por manifesto enquanto calcula o total do porto na mesma consulta, sem auto-junção.",
              },
              {
                text: "`GROUP BY porto_origem` direto no `SELECT` principal",
                correct: false,
                feedback:
                  "`GROUP BY porto_origem` colapsa todos os manifestos do porto em uma única linha, impedindo listar cada `manifesto_id` individual.",
              },
              {
                text: "`HAVING SUM(valor_frete) > 0` sem agrupamento",
                correct: false,
                feedback:
                  "`HAVING` apenas filtra grupos já agregados; não preserva as linhas individuais nem cria coluna de total por porto.",
              },
              {
                text: "`ORDER BY porto_origem, valor_frete DESC`",
                correct: false,
                feedback:
                  "`ORDER BY` apenas reordena o resultado final e não calcula somas por partição.",
              },
            ],
            hints: [
              "A saída precisa manter 1 linha por manifesto, não 1 linha por porto.",
              "Qual cláusula agrega por grupo sem colapsar as linhas?",
            ],
            explain:
              "`OVER (PARTITION BY porto_origem)` preserva o grão de manifesto e disponibiliza o total do porto em cada linha, permitindo dividir `valor_frete * 1.0 / SUM(valor_frete) OVER (PARTITION BY porto_origem)` diretamente.",
          },
        },
      ],
    },
    {
      id: "deduplicacao-e-filtro-de-janela",
      title: "Deduplicação com ROW_NUMBER() e onde filtrar o resultado",
      covers: [
        "ed-sql-ctes-e-janelas--deduplicacao-row-number",
        "ed-sql-ctes-e-janelas--ordem-execucao-filtro-janela",
      ],
      blocks: [
        {
          k: "texto",
          text: "Um dos padrões mais usados em engenharia de dados é deduplicar eventos ou atualizações mantendo apenas o registro mais recente de cada entidade. Para isso, atribuímos `ROW_NUMBER() OVER (PARTITION BY chave_entidade ORDER BY atualizado_em DESC, lote_id DESC) AS rn` e filtramos `rn = 1` na etapa seguinte.",
        },
        {
          k: "texto",
          text: "Repare na segunda coluna do `ORDER BY`: `lote_id DESC`. Esse critério de desempate determinístico é obrigatório. Se duas atualizações do mesmo manifesto chegam com exatamente o mesmo `atualizado_em` e você ordena só por `atualizado_em DESC`, o banco pode devolver qualquer uma das duas linhas conforme a ordem física em disco. Em duas rodadas do mesmo lote, o pipeline pode escolher versões diferentes. Acrescentar uma coluna estável (como `lote_id DESC` ou `id DESC`) garante reprodutibilidade.",
        },
        {
          k: "texto",
          text: "Outro erro clássico é tentar filtrar a função de janela diretamente no `WHERE`: `WHERE ROW_NUMBER() OVER (...) = 1`. No SQL padrão (incluindo PostgreSQL e SQLite), isso gera erro de sintaxe porque as funções de janela só são avaliadas depois do `WHERE`, do `GROUP BY` e do `HAVING`. A solução portável é calcular `rn` dentro de uma CTE e aplicar `WHERE rn = 1` no `SELECT` externo. Motores analíticos como DuckDB, BigQuery e Snowflake oferecem a cláusula `QUALIFY rn = 1` como atalho, mas a CTE funciona em todos os bancos.",
        },
        {
          k: "comparacao",
          left: {
            title: "Portável (SQLite, PostgreSQL, DuckDB)",
            verdict: "prefira",
            text: "Calcula `rn` em uma CTE e filtra `WHERE rn = 1` no `SELECT` externo. Funciona em todos os bancos SQL modernos sem depender de extensão proprietária.",
          },
          right: {
            title: "Atalho `QUALIFY` (DuckDB, BigQuery, Snowflake)",
            verdict: "neutro",
            text: "Permite escrever `QUALIFY ROW_NUMBER() OVER (...) = 1` direto na mesma consulta, encurtando o código onde o motor suporta, mas gera erro de sintaxe no SQLite e no PostgreSQL.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "ed11-achar-where-janela",
            title: "Ache o erro de ordem de execução",
            level: "pratica",
            lang: "sql",
            prompt:
              "A consulta abaixo tenta deduplicar `eventos` mantendo o registro mais recente de cada `manifesto_id`, mas falha no SQLite e no PostgreSQL. Marque exatamente a linha que causa erro de sintaxe.",
            code: `SELECT
  manifesto_id,
  status,
  ROW_NUMBER() OVER (PARTITION BY manifesto_id ORDER BY atualizado_em DESC, lote_id DESC) AS rn
FROM eventos
WHERE ROW_NUMBER() OVER (PARTITION BY manifesto_id ORDER BY atualizado_em DESC, lote_id DESC) = 1
ORDER BY manifesto_id;`,
            lines: [6],
            hints: [
              "Funções de janela não podem ser avaliadas antes do agrupamento.",
              "Qual cláusula executa antes das funções de janela?",
            ],
            explain:
              "Na linha 6, `ROW_NUMBER()` aparece dentro do `WHERE`, o que viola a ordem lógica do SQL. Para filtrar `rn = 1`, coloque a consulta com `ROW_NUMBER()` em uma CTE e aplique `WHERE rn = 1` fora dela.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "sql",
            id: "ed11-codigo-deduplicar",
            title: "Deduplique atualizações com desempate determinístico",
            level: "pratica",
            prompt:
              "Escreva uma consulta usando CTE e `ROW_NUMBER()` sobre `eventos_manifesto` para devolver apenas a versão mais recente de cada `manifesto_id`, escolhendo o maior `atualizado_em` e, em caso de empate de horário, o maior `lote_id`. Retorne `(manifesto_id, status, lote_id)` ordenados por `manifesto_id`.",
            setup: `CREATE TABLE eventos_manifesto (
  lote_id INTEGER NOT NULL,
  manifesto_id TEXT NOT NULL,
  status TEXT NOT NULL,
  atualizado_em TEXT NOT NULL
);
INSERT INTO eventos_manifesto VALUES
  (1, 'M-10', 'carregando', '2026-05-10 08:00'),
  (2, 'M-10', 'em_transito', '2026-05-10 09:00'),
  (3, 'M-10', 'entregue', '2026-05-10 09:00'),
  (1, 'M-20', 'carregando', '2026-05-10 07:30'),
  (2, 'M-20', 'atrasado', '2026-05-10 11:00');`,
            starter: `SELECT manifesto_id, status, lote_id
FROM eventos_manifesto
ORDER BY manifesto_id;
`,
            solution: `WITH numerados AS (
  SELECT
    manifesto_id,
    status,
    lote_id,
    ROW_NUMBER() OVER (
      PARTITION BY manifesto_id
      ORDER BY atualizado_em DESC, lote_id DESC
    ) AS rn
  FROM eventos_manifesto
)
SELECT manifesto_id, status, lote_id
FROM numerados
WHERE rn = 1
ORDER BY manifesto_id;
`,
            tests: [
              {
                name: "mantém a versão mais recente e desempata pelo maior lote_id",
                hint: "Em `M-10`, os lotes 2 e 3 empatam às `09:00`; o lote 3 deve vencer.",
                rows: [
                  ["M-10", "entregue", 3],
                  ["M-20", "atrasado", 2],
                ],
                ordered: true,
              },
              {
                name: "funciona com novos manifestos e empates adicionais",
                stdin:
                  "INSERT INTO eventos_manifesto VALUES (4, 'M-20', 'entregue', '2026-05-10 11:00'), (1, 'M-30', 'carregando', '2026-05-10 12:00');",
                rows: [
                  ["M-10", "entregue", 3],
                  ["M-20", "entregue", 4],
                  ["M-30", "carregando", 1],
                ],
                ordered: true,
              },
            ],
            hints: [
              "Crie uma CTE `numerados` com `ROW_NUMBER() OVER (PARTITION BY manifesto_id ORDER BY atualizado_em DESC, lote_id DESC) AS rn`.",
              "No `SELECT` externo, filtre `WHERE rn = 1` e ordene por `manifesto_id`.",
            ],
            explain:
              "Com `ORDER BY atualizado_em DESC, lote_id DESC`, mesmo quando dois lotes chegam com o mesmo carimbo de tempo, o resultado é determinístico e sempre seleciona o lote mais alto.",
          },
        },
      ],
    },
    {
      id: "ranking-com-empates",
      title: "ROW_NUMBER(), RANK() e DENSE_RANK() diante de empates",
      covers: ["ed-sql-ctes-e-janelas--row-number-rank-dense-rank"],
      blocks: [
        {
          k: "texto",
          text: "Quando você ordena embarcações por peso transportado e duas empatam no segundo lugar, o SQL oferece três funções de ranqueamento que tratam o empate de maneiras diferentes. Escolher a função errada muda quais linhas entram num filtro de top 3.",
        },
        {
          k: "tabela",
          caption: "Comparação sobre pesos ordenados `500, 400, 400, 300`",
          head: ["Peso (kg)", "`ROW_NUMBER()`", "`RANK()`", "`DENSE_RANK()`"],
          rows: [
            ["500", "1", "1", "1"],
            ["400", "2", "2", "2"],
            ["400", "3", "2", "2"],
            ["300", "4", "4 (pula o 3)", "3 (não pula)"],
          ],
        },
        {
          k: "texto",
          text: "Use `ROW_NUMBER()` quando você precisa de exatamente uma linha por posição (como deduplicação `rn = 1`, sempre com desempate no `ORDER BY`). Use `RANK()` quando empates devem ocupar as mesmas posições e pular os números seguintes (como pódio esportivo: dois segundos lugares significam que o próximo é quarto). Use `DENSE_RANK()` quando você quer os três maiores valores distintos sem lacunas na numeração (por exemplo, as três maiores faixas de peso, independentemente de quantas embarcações empataram).",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            id: "ed11-prever-empates",
            title: "Quais posições o quarto registro recebe?",
            level: "aquecimento",
            lang: "sql",
            prompt:
              "A tabela `pesos` tem quatro embarcações com `peso_kg` iguais a `500`, `400`, `400` e `300`. A consulta calcula `ROW_NUMBER()`, `RANK()` e `DENSE_RANK()` ordenados por `peso_kg DESC`. Quais três números saem para a linha de peso `300`? Escreva separados por vírgula e espaço (ex.: `4, 4, 3`).",
            code: `CREATE TABLE pesos (emb TEXT, peso_kg INTEGER);
INSERT INTO pesos VALUES ('E1', 500), ('E2', 400), ('E3', 400), ('E4', 300);
SELECT
  ROW_NUMBER() OVER (ORDER BY peso_kg DESC) AS rn,
  RANK() OVER (ORDER BY peso_kg DESC) AS rk,
  DENSE_RANK() OVER (ORDER BY peso_kg DESC) AS drk
FROM pesos
ORDER BY peso_kg DESC;`,
            accept: ["4, 4, 3", "4,4,3"],
            hints: [
              "Os dois `400` empatam na posição 2 em `RANK()` e `DENSE_RANK()`.",
              "`RANK()` pula a posição 3; `DENSE_RANK()` continua na 3 sem pular.",
            ],
            explain:
              "`ROW_NUMBER()` numera sequencialmente até `4`. `RANK()` atribui `2` aos dois `400` e pula para `4` no `300`. `DENSE_RANK()` atribui `2` aos dois `400` e segue para `3` sem criar buracos.",
          },
        },
      ],
    },
    {
      id: "lag-e-lead",
      title: "Comparar registros consecutivos com LAG() e LEAD()",
      covers: ["ed-sql-ctes-e-janelas--lag-e-lead"],
      blocks: [
        {
          k: "texto",
          text: "Sem funções de janela, comparar a temperatura atual de uma câmara fria com a leitura anterior exigia uma auto-junção complexa e lenta. `LAG(coluna, deslocamento, padrao)` lê o valor de uma linha anterior na mesma partição; `LEAD(coluna, deslocamento, padrao)` lê o valor de uma linha posterior. O deslocamento padrão é `1` e o valor padrão quando não há vizinho (primeira linha no `LAG`, última no `LEAD`) é `NULL`.",
        },
        {
          k: "texto",
          text: "Na Rota Verde Fluvial, `LAG()` serve para três tarefas diárias de engenharia: medir o salto de temperatura entre duas leituras consecutivas da mesma embarcação, calcular o intervalo de tempo desde a leitura anterior para detectar sensores travados e detectar transições inválidas de status (por exemplo, um manifesto que pulou de `carregando` direto para `entregue`).",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "Detectando o próximo status de um manifesto com LEAD()",
          code: `SELECT
  manifesto_id,
  evento_ts,
  status,
  LEAD(status) OVER (
    PARTITION BY manifesto_id
    ORDER BY evento_ts
  ) AS proximo_status
FROM historico_status;`,
          notes: [
            {
              from: 5,
              to: 8,
              text: "`LEAD(status)` olha para a linha seguinte do mesmo manifesto. Na última linha da partição, devolve `NULL`.",
            },
          ],
        },
        {
          k: "aviso",
          tone: "dica",
          title: "Não esqueça o PARTITION BY no LAG()",
          text: "Se você escrever `LAG(temp_c) OVER (ORDER BY leitura_ts)` sem `PARTITION BY embarcacao_id`, a primeira leitura de `EMB-022` será comparada com a última leitura de `EMB-014`, gerando um alerta falso de variação térmica entre navios diferentes.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "sql",
            id: "ed11-codigo-lag-variacao",
            title: "Calcule a variação de temperatura entre leituras",
            level: "pratica",
            prompt:
              "Escreva uma consulta sobre `leituras_fria` que devolva `(embarcacao_id, leitura_ts, temp_c, delta_temp)` ordenados por `embarcacao_id, leitura_ts`. A coluna `delta_temp` deve ser a diferença entre `temp_c` atual e a `temp_c` imediatamente anterior da mesma embarcação, arredondada com `ROUND(..., 1)` (ficando `NULL` na primeira leitura de cada embarcação).",
            setup: `CREATE TABLE leituras_fria (
  embarcacao_id TEXT NOT NULL,
  leitura_ts TEXT NOT NULL,
  temp_c REAL NOT NULL
);
INSERT INTO leituras_fria VALUES
  ('EMB-014', '2026-05-10 08:00', 2.0),
  ('EMB-014', '2026-05-10 08:15', 2.5),
  ('EMB-014', '2026-05-10 08:30', 9.0),
  ('EMB-022', '2026-05-10 08:00', 1.5),
  ('EMB-022', '2026-05-10 08:15', 1.2);`,
            starter: `SELECT
  embarcacao_id,
  leitura_ts,
  temp_c,
  NULL AS delta_temp
FROM leituras_fria
ORDER BY embarcacao_id, leitura_ts;
`,
            solution: `SELECT
  embarcacao_id,
  leitura_ts,
  temp_c,
  ROUND(
    temp_c - LAG(temp_c) OVER (PARTITION BY embarcacao_id ORDER BY leitura_ts),
    1
  ) AS delta_temp
FROM leituras_fria
ORDER BY embarcacao_id, leitura_ts;
`,
            tests: [
              {
                name: "calcula delta por embarcação deixando NULL na primeira leitura de cada uma",
                hint: "Use `PARTITION BY embarcacao_id ORDER BY leitura_ts` dentro do `OVER`.",
                rows: [
                  ["EMB-014", "2026-05-10 08:00", 2.0, null],
                  ["EMB-014", "2026-05-10 08:15", 2.5, 0.5],
                  ["EMB-014", "2026-05-10 08:30", 9.0, 6.5],
                  ["EMB-022", "2026-05-10 08:00", 1.5, null],
                  ["EMB-022", "2026-05-10 08:15", 1.2, -0.3],
                ],
                ordered: true,
              },
              {
                name: "calcula corretamente com novas leituras inseridas",
                stdin: "INSERT INTO leituras_fria VALUES ('EMB-022', '2026-05-10 08:30', 4.2);",
                rows: [
                  ["EMB-014", "2026-05-10 08:00", 2.0, null],
                  ["EMB-014", "2026-05-10 08:15", 2.5, 0.5],
                  ["EMB-014", "2026-05-10 08:30", 9.0, 6.5],
                  ["EMB-022", "2026-05-10 08:00", 1.5, null],
                  ["EMB-022", "2026-05-10 08:15", 1.2, -0.3],
                  ["EMB-022", "2026-05-10 08:30", 4.2, 3.0],
                ],
                ordered: true,
              },
            ],
            hints: [
              "Subtraia `LAG(temp_c) OVER (PARTITION BY embarcacao_id ORDER BY leitura_ts)` de `temp_c`.",
              "Envolva a subtração com `ROUND(..., 1)` para evitar imprecisão binária em `1.2 - 1.5`.",
            ],
            explain:
              "Com `PARTITION BY embarcacao_id`, a janela reinicia em `EMB-022` e devolve `NULL` na primeira leitura dela em vez de subtrair `9.0` de `EMB-014`. O salto de `6.5` graus às `08:30` fica imediatamente visível para alerta.",
          },
        },
      ],
    },
    {
      id: "molduras-e-medias-moveis",
      title: "Molduras ROWS vs RANGE, acumulados e médias móveis",
      covers: [
        "ed-sql-ctes-e-janelas--molduras-rows-vs-range",
        "ed-sql-ctes-e-janelas--medias-moveis-e-acumulados",
      ],
      blocks: [
        {
          k: "texto",
          text: "Quando você escreve `SUM(peso_kg) OVER (PARTITION BY porto ORDER BY data_op)` sem especificar moldura, o SQL aplica um padrão que pega muita gente de surpresa: `RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW`. A palavra `RANGE` agrupa todas as linhas que têm o mesmo valor no `ORDER BY` (empates de data). Se dois despachos acontecem em `2026-05-10`, ambos recebem a soma já incluindo os dois despachos, em vez de crescer linha a linha.",
        },
        {
          k: "texto",
          text: "Quando você quer uma soma acumulada estritamente linha a linha ou uma média móvel de N registros, declare a moldura com `ROWS BETWEEN` explicitamente:",
        },
        {
          k: "lista",
          items: [
            "Soma acumulada linha a linha: `ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW`.",
            "Média móvel das últimas 3 leituras (incluindo a atual): `ROWS BETWEEN 2 PRECEDING AND CURRENT ROW`.",
            "Média móvel das últimas 7 linhas (incluindo a atual): `ROWS BETWEEN 6 PRECEDING AND CURRENT ROW`.",
          ],
        },
        {
          k: "tabela",
          caption:
            "Soma acumulada com `ROWS` versus `RANGE` quando duas linhas empatam na data `2026-05-10`",
          head: ["Data", "Peso (kg)", "Acumulado com `ROWS`", "Acumulado com `RANGE` (padrão)"],
          rows: [
            ["`2026-05-09`", "100", "100", "100"],
            ["`2026-05-10`", "200", "300", "450 (já soma o empate)"],
            ["`2026-05-10`", "150", "450", "450"],
          ],
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "7 linhas nem sempre equivalem a 7 dias corridos",
          text: "`ROWS BETWEEN 6 PRECEDING AND CURRENT ROW` conta linhas físicas presentes na tabela, não dias do calendário. Se um porto ficou 2 dias sem despacho e não tem linhas para aqueles dias, a janela volta 9 dias no calendário para juntar 7 linhas. Quando a regra de negócio exige 7 dias corridos exatos, preencha primeiro a série de datas (tema da próxima aula) ou use `RANGE` baseado em intervalo de tempo em motores que suportam.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "ed11-lacunas-moldura-movel",
            title: "Declare a moldura de média móvel de 3 leituras",
            level: "pratica",
            lang: "sql",
            prompt:
              "Complete a cláusula de janela para calcular a média móvel das últimas 3 leituras físicas (as 2 anteriores mais a linha atual) de cada embarcação.",
            template: `SELECT
  embarcacao_id,
  leitura_ts,
  AVG(temp_c) OVER (
    PARTITION BY embarcacao_id
    ORDER BY leitura_ts
    {{1}} BETWEEN {{2}} PRECEDING AND CURRENT ROW
  ) AS media_3
FROM leituras_fria;`,
            blanks: [{ accept: ["ROWS"], ignoreCase: true }, { accept: ["2"] }],
            hints: [
              "Para contar linhas físicas sem agrupar empates, use `ROWS` no lugar de `RANGE`.",
              "A linha atual já é uma das 3 leituras; quantas anteriores faltam?",
            ],
            explain:
              "`ROWS BETWEEN 2 PRECEDING AND CURRENT ROW` inclui até 2 linhas anteriores mais a atual (total de 3). Nas duas primeiras linhas da partição, o banco calcula a média apenas com as linhas já disponíveis (1 e 2 leituras).",
          },
        },
      ],
    },
    {
      id: "first-value-e-last-value",
      title: "FIRST_VALUE() e a armadilha padrão de LAST_VALUE()",
      covers: ["ed-sql-ctes-e-janelas--first-value-e-last-value"],
      blocks: [
        {
          k: "texto",
          text: "`FIRST_VALUE(coluna)` e `LAST_VALUE(coluna)` devolvem o primeiro e o último valor dentro da moldura da janela. `FIRST_VALUE(status) OVER (PARTITION BY embarcacao_id ORDER BY evento_ts)` funciona de primeira porque a moldura padrão começa em `UNBOUNDED PRECEDING`, o início da partição.",
        },
        {
          k: "texto",
          text: "Já `LAST_VALUE(status) OVER (PARTITION BY embarcacao_id ORDER BY evento_ts)` cai numa armadilha famosa: como a moldura padrão termina em `CURRENT ROW`, o último valor visível na moldura é a própria linha atual. Para que `LAST_VALUE()` realmente enxergue o último evento da embarcação inteira, você precisa estender o fim da moldura até `UNBOUNDED FOLLOWING`: `ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING`.",
        },
        {
          k: "comparacao",
          left: {
            title: "LAST_VALUE com moldura padrão",
            verdict: "evite",
            text: "A janela termina em `CURRENT ROW`, então cada linha enxerga a si mesma como o último elemento e devolve o próprio status.",
          },
          right: {
            title: "Moldura estendida até o fim",
            verdict: "prefira",
            text: "Declarar `ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING` faz todas as linhas da partição enxergarem o verdadeiro último valor.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "ed11-quiz-last-value",
            title: "Por que LAST_VALUE() devolveu o valor da própria linha?",
            level: "pratica",
            prompt:
              "Ao rodar `LAST_VALUE(status) OVER (PARTITION BY embarcacao_id ORDER BY evento_ts)`, cada linha mostrou o próprio `status` em vez do último `status` da embarcação. Qual é a causa e o conserto?",
            options: [
              {
                text: "A moldura padrão para em `CURRENT ROW`; use `UNBOUNDED FOLLOWING`",
                correct: true,
                feedback:
                  "Quando há `ORDER BY` sem moldura explícita, a janela vai até `CURRENT ROW`. Declarar `ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING` inclui o fim da partição.",
              },
              {
                text: "`LAST_VALUE()` exige `GROUP BY embarcacao_id` no final da consulta",
                correct: false,
                feedback:
                  "`LAST_VALUE()` é função de janela e não precisa de `GROUP BY`; o problema está apenas no limite final da moldura.",
              },
              {
                text: "Faltou colocar `WHERE evento_ts IS NOT NULL` antes do `OVER`",
                correct: false,
                feedback:
                  "Mesmo sem nenhum `NULL`, a moldura padrão termina na linha atual e devolve o próprio `status`.",
              },
              {
                text: "O SQLite não suporta `LAST_VALUE()` com `ORDER BY`",
                correct: false,
                feedback:
                  "O SQLite segue exatamente o padrão SQL nesse comportamento, igual ao PostgreSQL e ao DuckDB.",
              },
            ],
            hints: [
              "Onde termina a moldura padrão quando existe `ORDER BY` dentro do `OVER`?",
              "Qual limite permite olhar até a última linha da partição?",
            ],
            explain:
              "Por padrão, `ORDER BY` na janela limita a moldura até `CURRENT ROW`. Outra alternativa limpa quando você só quer o último valor é usar `FIRST_VALUE(status) OVER (PARTITION BY embarcacao_id ORDER BY evento_ts DESC)`.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "ed11-associar-funcoes-janela",
            title: "Ligue cada recurso de janela ao seu caso de uso",
            level: "aquecimento",
            prompt:
              "Associe cada função ou cláusula de janela ao problema de pipeline que ela resolve.",
            pairs: [
              {
                left: "`ROW_NUMBER()` com desempate",
                right: "Manter exatamente 1 versão mais recente por chave",
              },
              {
                left: "`DENSE_RANK()`",
                right: "Classificar empates sem criar lacunas na numeração",
              },
              {
                left: "`LAG()`",
                right: "Ler o registro imediatamente anterior na partição",
              },
              {
                left: "`UNBOUNDED FOLLOWING`",
                right: "Estender a moldura até o fim da partição para `LAST_VALUE()`",
              },
            ],
            hints: [
              "Pense em qual função olha para trás e qual cláusula abre a moldura até o final.",
              "Qual função nunca repete número e qual permite empate sem pular posições?",
            ],
            explain:
              "Dominar esse quarteto cobre a maior parte das transformações analíticas de pipeline: deduplicação, ranqueamento sem lacunas, deltas sequenciais e acesso ao estado final da partição.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "codigo",
    runtime: "sql",
    id: "ed11-desafio-telemetria-janelas",
    title: "Pipeline SQL de telemetria: deduplicar, medir salto e suavizar",
    level: "desafio",
    prompt:
      "A tabela `telemetria_bruta` contém leituras de câmaras frias com eventos reenviados (`evento_id` repetido). Escreva uma consulta usando CTEs e funções de janela que devolva `(embarcacao_id, leitura_ts, temp_c, delta_temp, media_movel_3)` ordenados por `embarcacao_id, leitura_ts`:\n1. Deduplique por `evento_id`, mantendo a linha com maior `ingerido_em` (e maior `leitura_ts` em caso de empate).\n2. Sobre as linhas deduplicadas, calcule `delta_temp` como `ROUND(temp_c - LAG(temp_c) OVER (PARTITION BY embarcacao_id ORDER BY leitura_ts), 2)` (ficando `NULL` na primeira leitura de cada embarcação).\n3. Calcule `media_movel_3` como a média móvel das últimas 3 leituras físicas da embarcação (`ROWS BETWEEN 2 PRECEDING AND CURRENT ROW`), arredondada com `ROUND(..., 2)`.",
    setup: `CREATE TABLE telemetria_bruta (
  evento_id TEXT NOT NULL,
  embarcacao_id TEXT NOT NULL,
  leitura_ts TEXT NOT NULL,
  ingerido_em TEXT NOT NULL,
  temp_c REAL NOT NULL
);
INSERT INTO telemetria_bruta VALUES
  ('EV-1', 'EMB-014', '2026-05-10 08:00', '2026-05-10 08:01', 2.0),
  ('EV-1', 'EMB-014', '2026-05-10 08:00', '2026-05-10 08:05', 2.2),
  ('EV-2', 'EMB-014', '2026-05-10 08:15', '2026-05-10 08:16', 2.8),
  ('EV-3', 'EMB-014', '2026-05-10 08:30', '2026-05-10 08:31', 9.1),
  ('EV-4', 'EMB-014', '2026-05-10 08:45', '2026-05-10 08:46', 4.0),
  ('EV-5', 'EMB-022', '2026-05-10 08:00', '2026-05-10 08:01', 1.0),
  ('EV-6', 'EMB-022', '2026-05-10 08:15', '2026-05-10 08:16', 1.6);`,
    starter: `SELECT
  embarcacao_id,
  leitura_ts,
  temp_c,
  NULL AS delta_temp,
  temp_c AS media_movel_3
FROM telemetria_bruta
ORDER BY embarcacao_id, leitura_ts;
`,
    solution: `WITH numerados AS (
  SELECT
    evento_id,
    embarcacao_id,
    leitura_ts,
    temp_c,
    ROW_NUMBER() OVER (
      PARTITION BY evento_id
      ORDER BY ingerido_em DESC, leitura_ts DESC
    ) AS rn
  FROM telemetria_bruta
),
dedup AS (
  SELECT evento_id, embarcacao_id, leitura_ts, temp_c
  FROM numerados
  WHERE rn = 1
)
SELECT
  embarcacao_id,
  leitura_ts,
  temp_c,
  ROUND(
    temp_c - LAG(temp_c) OVER (PARTITION BY embarcacao_id ORDER BY leitura_ts),
    2
  ) AS delta_temp,
  ROUND(
    AVG(temp_c) OVER (
      PARTITION BY embarcacao_id
      ORDER BY leitura_ts
      ROWS BETWEEN 2 PRECEDING AND CURRENT ROW
    ),
    2
  ) AS media_movel_3
FROM dedup
ORDER BY embarcacao_id, leitura_ts;
`,
    tests: [
      {
        name: "deduplica EV-1 pela ingestão mais recente, calcula LAG e média móvel de 3 leituras",
        hint: "Faça a deduplicação por `evento_id` numa CTE antes de aplicar `LAG` e `AVG` sobre `embarcacao_id`.",
        rows: [
          ["EMB-014", "2026-05-10 08:00", 2.2, null, 2.2],
          ["EMB-014", "2026-05-10 08:15", 2.8, 0.6, 2.5],
          ["EMB-014", "2026-05-10 08:30", 9.1, 6.3, 4.7],
          ["EMB-014", "2026-05-10 08:45", 4.0, -5.1, 5.3],
          ["EMB-022", "2026-05-10 08:00", 1.0, null, 1.0],
          ["EMB-022", "2026-05-10 08:15", 1.6, 0.6, 1.3],
        ],
        ordered: true,
      },
      {
        name: "responde corretamente a nova leitura e novo reenvio de evento existente",
        stdin:
          "INSERT INTO telemetria_bruta VALUES ('EV-6', 'EMB-022', '2026-05-10 08:15', '2026-05-10 08:20', 2.0), ('EV-7', 'EMB-022', '2026-05-10 08:30', '2026-05-10 08:31', 3.0);",
        rows: [
          ["EMB-014", "2026-05-10 08:00", 2.2, null, 2.2],
          ["EMB-014", "2026-05-10 08:15", 2.8, 0.6, 2.5],
          ["EMB-014", "2026-05-10 08:30", 9.1, 6.3, 4.7],
          ["EMB-014", "2026-05-10 08:45", 4.0, -5.1, 5.3],
          ["EMB-022", "2026-05-10 08:00", 1.0, null, 1.0],
          ["EMB-022", "2026-05-10 08:15", 2.0, 1.0, 1.5],
          ["EMB-022", "2026-05-10 08:30", 3.0, 1.0, 2.0],
        ],
        ordered: true,
      },
    ],
    hints: [
      "Na primeira CTE, use `ROW_NUMBER() OVER (PARTITION BY evento_id ORDER BY ingerido_em DESC, leitura_ts DESC) AS rn`.",
      "Na segunda CTE (ou no `WHERE` externo), filtre `rn = 1` antes de calcular `LAG` e `AVG`, para que duplicatas não contaminem a média móvel.",
      "Use `ROWS BETWEEN 2 PRECEDING AND CURRENT ROW` para a média móvel das últimas 3 leituras.",
    ],
    explain:
      "Separar deduplicação e métricas em CTEs encadeadas é crucial: se `LAG` ou `AVG` rodasse antes de remover `EV-1` duplicado, a média móvel contaria a leitura das `08:00` duas vezes e o `delta_temp` seria distorcido.",
  },
  recap: [
    "CTEs encadeadas (`WITH etapa_1 AS (...), etapa_2 AS (...)`) deixam transformações SQL legíveis de cima para baixo.",
    "Funções de janela com `OVER (PARTITION BY ... ORDER BY ...)` calculam métricas por grupo sem colapsar o grão da tabela.",
    "Deduplicação reproduzível exige `ROW_NUMBER()` com critério determinístico de desempate no `ORDER BY` e filtro `rn = 1` fora da CTE.",
    "`ROW_NUMBER()`, `RANK()` e `DENSE_RANK()` divergem em empates; `LAG()` e `LEAD()` comparam registros consecutivos na partição.",
    "Declare `ROWS BETWEEN` explicitamente em acumulados e médias móveis, e use `UNBOUNDED FOLLOWING` quando precisar de `LAST_VALUE()` sobre a partição inteira.",
  ],
};
