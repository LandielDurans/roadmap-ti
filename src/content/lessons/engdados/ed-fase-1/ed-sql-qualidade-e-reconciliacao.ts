import type { Lesson } from "@/domain/lesson";

export const lesson: Lesson = {
  topicId: "ed-sql-qualidade-e-reconciliacao",
  opening:
    "O pipeline noturno da Rota Verde Fluvial terminou com código de saída `0` e nenhuma exceção nos logs. Só às 11h da manhã a diretoria notou que o dia `2026-05-14` estava completamente vazio no painel e que dois manifestos apontavam para um código de porto inexistente. Um pipeline que não quebra ainda pode entregar dados errados; reconciliação automatizada em SQL encontra esses defeitos antes do usuário.",
  goal: "No fim você escreve consultas de auditoria em SQL no padrão 'zero linhas = aprovado' para detectar chaves órfãs sem cair na armadilha do `NOT IN`, achar buracos de calendário com CTE recursiva, caçar duplicatas silenciosas e reconciliar origem e destino com `FULL OUTER JOIN` e controle de tolerância.",
  chapters: [
    {
      id: "padrao-zero-linhas-e-perfil",
      title: "Padrão 'zero linhas = aprovado' e perfil de qualidade",
      covers: [
        "ed-sql-qualidade-e-reconciliacao--consulta-que-retorna-falhas",
        "ed-sql-qualidade-e-reconciliacao--nulos-e-dominios-invalidos",
      ],
      blocks: [
        {
          k: "texto",
          text: "Uma consulta de qualidade em pipeline não foi feita para alguém abrir e interpretar um relatório bonito todo dia. Ela foi feita para rodar automaticamente ao final da carga e decidir se a publicação pode seguir. Por isso, o padrão adotado por ferramentas como dbt e por scripts de orquestração é simples: a consulta devolve apenas as linhas que violam a regra. Zero linhas retornadas significa aprovado; qualquer linha devolvida já é o próprio culpado que vai anexado no alerta.",
        },
        {
          k: "texto",
          text: "As verificações de perfil de qualidade cobrem três frentes básicas sobre a tabela carregada: proporção de nulos em colunas críticas (`manifesto_id IS NULL` ou `porto_id IS NULL`), valores fora da faixa física (`peso_kg <= 0` ou `valor_frete < 0`) e categorias fora do domínio oficial (`status NOT IN ('carregando', 'em_transito', 'entregue', 'atrasado')`). Escrever cada regra como uma consulta de falhas evita ter de rodar uma segunda consulta investigativa quando o alerta dispara.",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "Consulta de perfil no padrão zero linhas = aprovado",
          code: `SELECT
  manifesto_id,
  peso_kg,
  status,
  CASE
    WHEN peso_kg IS NULL OR peso_kg <= 0 THEN 'peso_invalido'
    WHEN status NOT IN ('carregando', 'em_transito', 'entregue', 'atrasado') THEN 'status_invalido'
  END AS motivo
FROM prata_manifestos
WHERE peso_kg IS NULL
   OR peso_kg <= 0
   OR status NOT IN ('carregando', 'em_transito', 'entregue', 'atrasado');`,
          notes: [
            {
              from: 5,
              to: 8,
              text: "Quando a tabela está limpa, o `WHERE` elimina tudo e a consulta devolve 0 linhas.",
            },
            {
              from: 10,
              to: 12,
              text: "Se aparecer algum defeito, o resultado já traz o `manifesto_id` exato e o `motivo` da falha.",
            },
          ],
        },
        {
          k: "tabela",
          caption: "Verificações de perfil de qualidade mais comuns em tabelas analíticas",
          head: ["Dimensão", "O que checar em SQL", "Exemplo de falha capturada"],
          rows: [
            [
              "Completude",
              "`COUNT(*) FILTER (WHERE col IS NULL)`",
              "Mais de 1% de `porto_id` nulo na carga do dia",
            ],
            [
              "Faixa física",
              "`peso_kg <= 0 OR valor_frete < 0`",
              "Peso zerado ou frete negativo vindo de erro de digitação",
            ],
            [
              "Domínio fechado",
              "`status NOT IN (...)`",
              "Código novo `'cancelado_parcial'` fora da lista oficial",
            ],
            [
              "Coerência temporal",
              "`entrega_ts < despacho_ts`",
              "Data de entrega anterior à saída por erro de fuso horário",
            ],
          ],
        },
        {
          k: "texto",
          text: "Quando você quer monitorar a proporção de nulos de uma coluna crítica antes de travar a publicação, combine `FILTER` com `HAVING`: calcule `COUNT(*) FILTER (WHERE temperatura_c IS NULL) * 1.0 / NULLIF(COUNT(*), 0)` e devolva a linha do lote apenas se a taxa ultrapassar o limiar acordado com a operação (por exemplo, `> 0.02`). Assim a verificação continua obedecendo ao padrão de zero linhas quando tudo está saudável.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "ed12-quiz-zero-linhas",
            title: "Por que adotar 'zero linhas = aprovado'?",
            level: "aquecimento",
            prompt:
              "Ao automatizar verificações de qualidade em SQL dentro de um pipeline, por que o padrão de devolver apenas os registros problemáticos (`0 linhas = aprovado`) supera devolver uma tabela com colunas `regra` e `ok/erro`?",
            options: [
              {
                text: "Uma regra única (`len(rows) == 0`) decide o status e já entrega os culpados",
                correct: true,
                feedback:
                  "O orquestrador não precisa parsear texto de status, e qualquer linha retornada já identifica exatamente qual chave ou data falhou.",
              },
              {
                text: "Consultas que devolvem zero linhas não consomem leitura de disco no banco",
                correct: false,
                feedback:
                  "O banco ainda precisa varrer a tabela ou o índice para provar que nenhuma linha viola o filtro; o ganho é na automação e no diagnóstico imediato.",
              },
              {
                text: "O SQL padrão proíbe retornar colunas de texto como `'ok'` em consultas `SELECT`",
                correct: false,
                feedback:
                  "O SQL permite literais de texto normalmente; a escolha é de engenharia de automação, não uma limitação da linguagem.",
              },
              {
                text: "Esse padrão elimina a necessidade de testar chaves órfãs e datas faltantes",
                correct: false,
                feedback:
                  "Ele é justamente o formato usado para escrever os testes de chaves órfãs, buracos de data e duplicatas.",
              },
            ],
            hints: [
              "Pense no código Python ou no orquestrador que vai consumir o resultado da consulta.",
              "O que você precisa saber imediatamente quando um teste falha às 3h da manhã?",
            ],
            explain:
              "Com `0 linhas = aprovado`, o executor checa apenas se o conjunto de resultados está vazio. Se houver linhas, ele falha a tarefa e imprime as chaves culpadas diretamente no alerta.",
          },
        },
      ],
    },
    {
      id: "chaves-orfas-e-armadilha-not-in",
      title: "Chaves órfãs com anti-join e a armadilha do NOT IN com NULL",
      covers: ["ed-sql-qualidade-e-reconciliacao--chaves-orfas-anti-join"],
      blocks: [
        {
          k: "texto",
          text: "Em bancos analíticos e data warehouses, restrições `FOREIGN KEY` muitas vezes não são aplicadas durante a carga em lote para não travar a ingestão. O preço disso é o surgimento de chaves órfãs: um manifesto chega em `prata_manifestos` com `porto_id = 'PRT-XYZ'`, mas `'PRT-XYZ'` não existe em `dim_portos`. Se um painel fizer `INNER JOIN dim_portos`, esses manifestos desaparecem em silêncio do faturamento.",
        },
        {
          k: "texto",
          text: "Para caçar chaves órfãs, use um anti-join: ou `LEFT JOIN dim_portos d ON d.porto_id = m.porto_id WHERE d.porto_id IS NULL`, ou `WHERE NOT EXISTS (SELECT 1 FROM dim_portos d WHERE d.porto_id = m.porto_id)`. Ambas as formas são seguras, legíveis e bem otimizadas pelo planejador.",
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "Nunca use `NOT IN (SELECT ...)` quando a subconsulta pode ter NULL",
          text: "No SQL existe lógica de três valores: verdadeiro, falso e desconhecido (`UNKNOWN`). A expressão `'PRT-XYZ' NOT IN ('PRT-MAN', NULL)` equivale a `'PRT-XYZ' <> 'PRT-MAN' AND 'PRT-XYZ' <> NULL`. Como qualquer comparação com `NULL` resulta em `UNKNOWN`, o `WHERE` inteiro deixa de ser verdadeiro e a consulta devolve zero linhas mesmo quando existem chaves órfãs. Seu teste de qualidade aprovaria dados quebrados em silêncio.",
        },
        {
          k: "comparacao",
          left: {
            title: "NOT IN com subconsulta",
            verdict: "evite",
            text: "Se a tabela de referência tiver um único `NULL`, qualquer comparação com `NULL` vira `UNKNOWN` e a consulta devolve zero linhas, aprovando chaves órfãs em silêncio.",
          },
          right: {
            title: "NOT EXISTS ou LEFT JOIN ... IS NULL",
            verdict: "prefira",
            text: "Avalia a existência de um par real linha a linha, ignorando `NULL` na tabela de dimensão e ainda acusando manifestos cuja chave estrangeira chegou nula.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            id: "ed12-prever-not-in-null",
            title: "Quantas chaves órfãs o NOT IN encontra com um NULL na dimensão?",
            level: "aquecimento",
            lang: "sql",
            prompt:
              "A tabela `dim_portos` tem duas linhas: `'PRT-MAN'` e `NULL`. A tabela `manifestos` tem `'PRT-MAN'` e `'PRT-XXX'`. Qual número único será devolvido pelo `SELECT COUNT(*)` com `NOT IN` abaixo?",
            code: `CREATE TABLE dim_portos (porto_id TEXT);
CREATE TABLE manifestos (id TEXT, porto_id TEXT);
INSERT INTO dim_portos VALUES ('PRT-MAN'), (NULL);
INSERT INTO manifestos VALUES ('M-1', 'PRT-MAN'), ('M-2', 'PRT-XXX');
SELECT COUNT(*)
FROM manifestos
WHERE porto_id NOT IN (SELECT porto_id FROM dim_portos);`,
            accept: ["0"],
            hints: [
              "Em SQL, `'PRT-XXX' <> NULL` não é verdadeiro; é `UNKNOWN`.",
              "Quantas linhas passam num `WHERE` cujo resultado é `UNKNOWN`?",
            ],
            explain:
              "O `NOT IN` devolve `0`, escondendo completamente o manifesto órfão `M-2`. Trocar por `NOT EXISTS` ou `LEFT JOIN ... WHERE d.porto_id IS NULL` devolve `1` mesmo com o `NULL` presente em `dim_portos`.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "sql",
            id: "ed12-codigo-chaves-orfas",
            title: "Encontre manifestos com porto órfão sem cair no NOT IN",
            level: "pratica",
            prompt:
              "Escreva uma consulta de auditoria (0 linhas = aprovado) sobre `prata_manifestos` e `dim_portos` que devolva `(manifesto_id, porto_id)` de todo manifesto cujo `porto_id` não exista em `dim_portos`, ordenados por `manifesto_id`. A consulta precisa funcionar mesmo quando `dim_portos` contém linhas com `porto_id IS NULL`.",
            setup: `CREATE TABLE dim_portos (porto_id TEXT);
CREATE TABLE prata_manifestos (
  manifesto_id TEXT PRIMARY KEY,
  porto_id TEXT
);
INSERT INTO dim_portos VALUES ('PRT-MAN'), ('PRT-SAN'), (NULL);
INSERT INTO prata_manifestos VALUES
  ('M-1', 'PRT-MAN'),
  ('M-2', 'PRT-XXX'),
  ('M-3', 'PRT-SAN'),
  ('M-4', NULL);`,
            starter: `SELECT manifesto_id, porto_id
FROM prata_manifestos
WHERE porto_id NOT IN (SELECT porto_id FROM dim_portos)
ORDER BY manifesto_id;
`,
            solution: `SELECT m.manifesto_id, m.porto_id
FROM prata_manifestos m
WHERE NOT EXISTS (
  SELECT 1
  FROM dim_portos d
  WHERE d.porto_id = m.porto_id
)
ORDER BY m.manifesto_id;
`,
            tests: [
              {
                name: "detecta M-2 (porto inexistente) e M-4 (porto NULL) mesmo com NULL em dim_portos",
                hint: "Troque `NOT IN` por `NOT EXISTS` ou `LEFT JOIN ... WHERE d.porto_id IS NULL`.",
                rows: [
                  ["M-2", "PRT-XXX"],
                  ["M-4", null],
                ],
                ordered: true,
              },
              {
                name: "retorna zero linhas quando os órfãos são corrigidos e detecta novo órfão",
                stdin:
                  "INSERT INTO dim_portos VALUES ('PRT-XXX'); UPDATE prata_manifestos SET porto_id = 'PRT-MAN' WHERE manifesto_id = 'M-4'; INSERT INTO prata_manifestos VALUES ('M-5', 'PRT-ZZZ');",
                rows: [["M-5", "PRT-ZZZ"]],
                ordered: true,
              },
            ],
            hints: [
              "Com `NOT EXISTS (SELECT 1 FROM dim_portos d WHERE d.porto_id = m.porto_id)`, a igualdade `NULL = NULL` é desconhecida, então `M-4` também é flagrado como órfão.",
              "`LEFT JOIN dim_portos d ON d.porto_id = m.porto_id WHERE d.porto_id IS NULL` tem o mesmo comportamento seguro.",
            ],
            explain:
              "Tanto `NOT EXISTS` quanto o anti-join com `LEFT JOIN ... IS NULL` são imunes a `NULL` na tabela de dimensão e ainda capturam manifestos cujo `porto_id` veio nulo.",
          },
        },
      ],
    },
    {
      id: "buracos-de-calendario",
      title: "Achar buracos de calendário com série contínua de datas",
      covers: ["ed-sql-qualidade-e-reconciliacao--buracos-de-calendario"],
      blocks: [
        {
          k: "texto",
          text: "Se o job do dia `2026-05-04` nem sequer disparou, nenhuma linha de `2026-05-04` existe na tabela. Um `GROUP BY data_op` sobre a própria tabela de cargas nunca vai mostrar um dia que não tem nenhuma linha. Para detectar dias ou horas faltantes, você precisa gerar uma série contínua de datas de referência e cruzar com `LEFT JOIN` contra as datas realmente carregadas.",
        },
        {
          k: "texto",
          text: "No PostgreSQL e no DuckDB, essa série nasce com `generate_series('2026-05-01'::date, '2026-05-07'::date, interval '1 day')`. Como os exercícios desta página rodam em SQLite (que não tem `generate_series` embutido por padrão), usamos uma CTE recursiva com `WITH RECURSIVE`: começamos na data inicial e somamos `'+1 day'` com a função `date(d, '+1 day')` até atingir a data final.",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "Gerando calendário contínuo com WITH RECURSIVE no SQLite",
          code: `WITH RECURSIVE calendario(dia) AS (
  SELECT date('2026-05-01')
  UNION ALL
  SELECT date(dia, '+1 day')
  FROM calendario
  WHERE dia < date('2026-05-07')
)
SELECT c.dia AS data_faltante
FROM calendario c
LEFT JOIN cargas_diarias d ON d.data_op = c.dia
WHERE d.data_op IS NULL
ORDER BY c.dia;`,
          notes: [
            {
              from: 1,
              to: 7,
              text: "O caso base gera `'2026-05-01'`; o passo recursivo avança 1 dia por vez enquanto `dia < '2026-05-07'`.",
            },
            {
              from: 10,
              to: 11,
              text: "O anti-join devolve apenas as datas do calendário que não apareceram em `cargas_diarias`.",
            },
          ],
        },
        {
          k: "aviso",
          tone: "dica",
          title: "Calendário por porto ou por hora",
          text: "Se você precisa garantir que cada um dos portos da Rota Verde Fluvial enviou carga todos os dias, faça `calendario CROSS JOIN dim_portos` para montar todas as combinações esperadas `(dia, porto_id)` e cruze com `LEFT JOIN` sobre `cargas_diarias`. Para séries horárias no SQLite, basta trocar `'+1 day'` por `'+1 hour'` usando `datetime(...)`. No PostgreSQL e no DuckDB, `generate_series` faz o mesmo em uma linha.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "sql",
            id: "ed12-codigo-buracos-data",
            title: "Detecte os dias sem carga na primeira semana de maio",
            level: "pratica",
            prompt:
              "Escreva uma consulta usando `WITH RECURSIVE` que gere todas as datas de `'2026-05-01'` até `'2026-05-07'` (inclusive) e devolva apenas a coluna `data_faltante` para os dias que não possuem nenhum registro em `cargas_diarias`, em ordem crescente.",
            setup: `CREATE TABLE cargas_diarias (
  data_op TEXT NOT NULL,
  qtd_manifestos INTEGER NOT NULL
);
INSERT INTO cargas_diarias VALUES
  ('2026-05-01', 12),
  ('2026-05-02', 15),
  ('2026-05-04', 10),
  ('2026-05-05', 18),
  ('2026-05-07', 9);`,
            starter: `SELECT data_op AS data_faltante
FROM cargas_diarias
ORDER BY data_op;
`,
            solution: `WITH RECURSIVE calendario(dia) AS (
  SELECT date('2026-05-01')
  UNION ALL
  SELECT date(dia, '+1 day')
  FROM calendario
  WHERE dia < date('2026-05-07')
)
SELECT c.dia AS data_faltante
FROM calendario c
LEFT JOIN cargas_diarias d ON d.data_op = c.dia
WHERE d.data_op IS NULL
ORDER BY c.dia;
`,
            tests: [
              {
                name: "encontra 2026-05-03 e 2026-05-06 como dias faltantes",
                hint: "Gere o intervalo completo de `2026-05-01` a `2026-05-07` com `WITH RECURSIVE` e faça anti-join com `cargas_diarias`.",
                rows: [["2026-05-03"], ["2026-05-06"]],
                ordered: true,
              },
              {
                name: "atualiza a lista quando o dia 03 é carregado e inclui o dia 07 se for apagado",
                stdin:
                  "INSERT INTO cargas_diarias VALUES ('2026-05-03', 14); DELETE FROM cargas_diarias WHERE data_op = '2026-05-07';",
                rows: [["2026-05-06"], ["2026-05-07"]],
                ordered: true,
              },
            ],
            hints: [
              "Na CTE recursiva, use `WHERE dia < date('2026-05-07')` (estritamente menor) para que o último passo gere `'2026-05-07'` e pare.",
              "Faça `LEFT JOIN cargas_diarias d ON d.data_op = c.dia WHERE d.data_op IS NULL`.",
            ],
            explain:
              "Gerar o calendário contínuo desacopla a verificação dos dados que chegaram. Se `2026-05-07` também sumir, o limite inclusivo da CTE recursiva captura imediatamente o buraco na ponta do intervalo.",
          },
        },
      ],
    },
    {
      id: "duplicatas-silenciosas",
      title: "Caçar duplicatas silenciosas no grão esperado",
      covers: ["ed-sql-qualidade-e-reconciliacao--duplicatas-silenciosas"],
      blocks: [
        {
          k: "texto",
          text: "Assim como chaves estrangeiras, muitos data warehouses e tabelas de staging em Parquet ou DuckDB não impõem `PRIMARY KEY` em tempo de escrita. Se um reprocessamento falha na idempotência, o mesmo `manifesto_id` aparece duas ou três vezes sem erro algum. A consulta de auditoria para esse caso é uma das mais curtas e úteis da engenharia de dados: `SELECT manifesto_id, COUNT(*) AS ocorrencias FROM prata_manifestos GROUP BY manifesto_id HAVING COUNT(*) > 1`.",
        },
        {
          k: "texto",
          text: "Quando o grão é composto (por exemplo, `embarcacao_id` e `leitura_ts` na telemetria), coloque todas as colunas da chave natural no `GROUP BY`. Se a consulta devolver zero linhas, a unicidade no grão está provada para aquele lote; se devolver linhas, você já sabe exatamente qual chave duplicou e quantas cópias existem.",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "Detectando duplicatas em grão composto na telemetria",
          code: `SELECT
  embarcacao_id,
  leitura_ts,
  COUNT(*) AS copias
FROM prata_telemetria
GROUP BY embarcacao_id, leitura_ts
HAVING COUNT(*) > 1
ORDER BY embarcacao_id, leitura_ts;`,
          notes: [
            {
              from: 6,
              to: 7,
              text: "Todas as colunas que definem a unicidade entram no `GROUP BY`, e `HAVING COUNT(*) > 1` devolve apenas os pares repetidos.",
            },
          ],
        },
        {
          k: "texto",
          text: "Detectar duplicatas na camada prata é especialmente importante porque uma única chave duplicada em uma dimensão (como `dim_portos`) gera fan-out automático em todas as consultas e painéis que fizerem `JOIN` com ela no dia seguinte. Rodar o teste de unicidade logo após a carga bloqueia o efeito cascata na origem.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "ed12-achar-duplicata-falha",
            title: "Por que este teste de duplicatas acusa a tabela inteira?",
            level: "pratica",
            lang: "sql",
            prompt:
              "Esta consulta deveria seguir o padrão 'zero linhas = aprovado' e listar apenas `manifesto_id` duplicados, mas mesmo numa tabela limpa ela devolve todas as linhas. Marque a linha com o defeito.",
            code: `SELECT
  manifesto_id,
  COUNT(*) AS qtd
FROM prata_manifestos
GROUP BY manifesto_id
HAVING COUNT(*) >= 1
ORDER BY manifesto_id;`,
            lines: [6],
            hints: [
              "Uma chave única válida aparece quantas vezes na tabela?",
              "Qual operador exige pelo menos duas ocorrências?",
            ],
            explain:
              "Na linha 6, `HAVING COUNT(*) >= 1` inclui todas as chaves únicas (que têm contagem `1`), fazendo o teste disparar falso positivo sempre. O filtro correto é `HAVING COUNT(*) > 1`.",
          },
        },
      ],
    },
    {
      id: "reconciliacao-e-full-outer-join",
      title: "Reconciliar origem e destino com FULL OUTER JOIN",
      covers: [
        "ed-sql-qualidade-e-reconciliacao--reconciliacao-origem-destino",
        "ed-sql-qualidade-e-reconciliacao--full-outer-join-diff",
      ],
      blocks: [
        {
          k: "texto",
          text: "Comparar apenas `COUNT(*)` global entre `bronze_manifestos` e `prata_manifestos` é uma armadilha clássica. Se a prata perdeu 5 manifestos de Manaus e duplicou 5 manifestos de Santarém, ambas as tabelas fecham em exatamente 10.000 linhas e a checagem ingênua aprova o lote corrompido.",
        },
        {
          k: "texto",
          text: "Uma reconciliação sólida compara três grandezas agrupadas por período (e por origem, quando disponível): contagem total de linhas (`COUNT(*)`), contagem de chaves distintas (`COUNT(DISTINCT manifesto_id)`) e soma das métricas financeiras (`SUM(valor_frete)`). Para cruzar os dois lados sem perder uma data que só existe na bronze nem uma data que só existe na prata, usamos `FULL OUTER JOIN`.",
        },
        {
          k: "texto",
          text: "O `FULL OUTER JOIN` (suportado no PostgreSQL, no DuckDB e no SQLite desde a versão 3.39) mantém todas as chaves da esquerda e todas as chaves da direita. Quando uma chave só existe na bronze, as colunas da prata vêm `NULL`; quando só existe na prata, as colunas da bronze vêm `NULL`. Com `COALESCE(b.chave, p.chave)` e `COALESCE(..., 0)` nas métricas, uma única consulta lista o que faltou, o que sobrou e o que divergiu em valor.",
        },
        {
          k: "diagrama",
          caption:
            "Os três tipos de divergência revelados por um FULL OUTER JOIN entre bronze e prata",
          diagram: {
            type: "fluxo",
            direction: "horizontal",
            nodes: [
              { id: "b", label: "Bronze (origem)", hint: "linhas, distintos, frete" },
              { id: "p", label: "Prata (destino)", hint: "linhas, distintos, frete" },
              { id: "f", label: "FULL OUTER JOIN", hint: "por data_op ou chave" },
              {
                id: "d",
                label: "Só falhas",
                hint: "ausente, extra ou valor diferente",
                accent: true,
              },
            ],
            edges: [
              { from: "b", to: "f" },
              { from: "p", to: "f" },
              { from: "f", to: "d", label: "WHERE <> ou IS NULL" },
            ],
          },
        },
        {
          k: "aviso",
          tone: "na-pratica",
          title: "E em versões antigas do SQLite sem FULL OUTER JOIN?",
          text: "Se você precisar manter compatibilidade com um SQLite anterior à versão 3.39, emule `FULL OUTER JOIN` unindo um `LEFT JOIN` com um segundo `LEFT JOIN` invertido filtrado por `WHERE b.chave IS NULL` usando `UNION ALL`.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "ed12-lacunas-full-outer",
            title: "Complete o diff linha a linha entre bronze e prata",
            level: "pratica",
            lang: "sql",
            prompt:
              "Preencha as lacunas para listar os `manifesto_id` que existem só na bronze, só na prata ou com `valor_frete` diferente entre as duas camadas.",
            template: `SELECT
  {{1}}(b.manifesto_id, p.manifesto_id) AS manifesto_id,
  b.valor_frete AS frete_bronze,
  p.valor_frete AS frete_prata
FROM bronze_manifestos b
{{2}} JOIN prata_manifestos p
  ON p.manifesto_id = b.manifesto_id
WHERE b.manifesto_id {{3}}
   OR p.manifesto_id IS NULL
   OR b.valor_frete <> p.valor_frete;`,
            blanks: [
              { accept: ["COALESCE"], ignoreCase: true },
              { accept: ["FULL OUTER", "FULL"], ignoreCase: true },
              { accept: ["IS NULL"], ignoreCase: true },
            ],
            hints: [
              "Qual função devolve o primeiro argumento não nulo para exibir a chave mesmo quando um dos lados falhou?",
              "Qual tipo de `JOIN` preserva linhas sem par tanto da esquerda quanto da direita?",
            ],
            explain:
              "`COALESCE(b.manifesto_id, p.manifesto_id)` garante a chave visível dos dois lados, `FULL OUTER JOIN` traz ausências em qualquer direção e o `WHERE` devolve zero linhas quando bronze e prata batem exatamente.",
          },
        },
      ],
    },
    {
      id: "tolerancia-e-precisao",
      title: "Tolerância de arredondamento versus diferença zero absoluta",
      covers: ["ed-sql-qualidade-e-reconciliacao--tolerancia-arredondamento"],
      blocks: [
        {
          k: "texto",
          text: "Nem toda divergência numérica tem a mesma regra de corte. Quando você apenas copia e soma valores monetários em `DECIMAL`/`NUMERIC` (ou inteiros em centavos) da bronze para a prata, a diferença aceitável entre as somas é exatamente zero: `frete_bronze <> frete_prata`. Qualquer centavo de diferença indica linha perdida, duplicada ou truncada.",
        },
        {
          k: "texto",
          text: "Por outro lado, quando a transformação envolve rateio proporcional (por exemplo, dividir o custo de combustível de uma viagem entre 7 itens de carga) ou conversão de câmbio em ponto flutuante, podem surgir resíduos de arredondamento de 0,01. Nesses casos específicos, documente uma tolerância explícita na consulta de reconciliação: `WHERE ABS(soma_origem - soma_destino) > 0.01`, e nunca mascare um problema de cópia direta com tolerância folgada.",
        },
        {
          k: "tabela",
          caption: "Quando exigir diferença zero versus tolerância explícita",
          head: ["Tipo de transformação", "Regra de corte", "Por quê"],
          rows: [
            [
              "Cópia ou soma direta de `DECIMAL`/centavos",
              "`soma_a <> soma_b` (zero absoluto)",
              "Não há motivo matemático para perder sequer 1 centavo",
            ],
            [
              "Rateio proporcional ou câmbio em `REAL`",
              "`ABS(soma_a - soma_b) > 0.01`",
              "Divisões geram dízimas que arredondam na casa do centavo",
            ],
          ],
        },
        {
          k: "pense",
          question:
            "Uma equipe configurou tolerância de `ABS(frete_bronze - frete_prata) > 500` na reconciliação diária 'para não dar falso alerta'. Qual é o risco imediato dessa escolha?",
          answer:
            "Se um manifesto pequeno de 350 reais desaparecer todo dia por um bug de filtro, o alarme nunca vai disparar, acumulando mais de 10 mil reais de divergência silenciosa no fechamento do mês.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "ed12-associar-verificacoes",
            title: "Ligue cada defeito silencioso à consulta SQL que o pega",
            level: "aquecimento",
            prompt:
              "Associe cada falha comum em pipelines analíticos à técnica de reconciliação SQL adequada.",
            pairs: [
              {
                left: "Código de porto inexistente em `dim_portos`",
                right: "`NOT EXISTS` ou `LEFT JOIN ... WHERE d.id IS NULL`",
              },
              {
                left: "Dia inteiro sem execução do job",
                right: "Calendário contínuo (`WITH RECURSIVE`) com anti-join",
              },
              {
                left: "Mesmo `manifesto_id` gravado duas vezes",
                right: "`GROUP BY manifesto_id HAVING COUNT(*) > 1`",
              },
              {
                left: "5 linhas perdidas num porto e 5 duplicadas noutro",
                right: "`FULL OUTER JOIN` comparando `COUNT(DISTINCT)` e `SUM` por dia",
              },
            ],
            hints: [
              "Buraco de data exige gerar um calendário fora da tabela de cargas.",
              "Erro compensado exige comparar chaves distintas e somas agrupadas, não só `COUNT(*)` global.",
            ],
            explain:
              "Cada tipo de falha exige uma sonda específica. Rodar esse conjunto de quatro verificações no padrão 'zero linhas = aprovado' cobre a maior parte dos defeitos silenciosos entre camadas.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "ordenar",
            id: "ed12-ordenar-reconciliacao",
            title: "Ordene o ciclo de validação de uma consulta de reconciliação",
            level: "aquecimento",
            prompt:
              "Coloque na ordem recomendada as etapas para criar e provar uma suíte de reconciliação antes de colocá-la em produção.",
            items: [
              "Escrever cada consulta de verificação no padrão 'zero linhas = aprovado'",
              "Injetar defeitos propositais num banco de teste (dia faltante, órfão, duplicata)",
              "Confirmar que cada consulta retorna exatamente as chaves defeituosas",
              "Corrigir os defeitos sintéticos e comprovar que todas as consultas retornam zero linhas",
            ],
            hints: [
              "Uma consulta que sempre devolve zero linhas (como `NOT IN` com `NULL`) parece certa se você nunca testar com erro real.",
              "Primeiro prove que o alarme dispara; só depois prove que ele apaga quando o dado está limpo.",
            ],
            explain:
              "Testar a consulta de auditoria contra defeitos injetados é o equivalente ao teste de mutação: prova que o alarme realmente dispara quando algo quebra e não está silenciosamente quebrado.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "codigo",
    runtime: "sql",
    id: "ed12-desafio-reconciliacao-camadas",
    title: "Reconcilie bronze e prata por dia no padrão zero linhas",
    level: "desafio",
    prompt:
      "Escreva uma consulta SQL de reconciliação entre `bronze_manifestos` e `prata_manifestos` no padrão 'zero linhas = aprovado', usando CTEs pré-agregadas por `data_op` e `FULL OUTER JOIN`:\n- Para cada `data_op` presente em qualquer uma das camadas, calcule `linhas` (`COUNT(*)`), `distintos` (`COUNT(DISTINCT manifesto_id)`) e `frete` (`SUM(valor_frete)`), trocando `NULL` por `0` com `COALESCE`.\n- Devolva exatamente 5 colunas: `(data_op, linhas_bronze, linhas_prata, frete_bronze, frete_prata)`, ordenadas por `data_op`.\n- Retorne apenas as datas em que houver divergência em `linhas`, `distintos` ou `frete` (datas onde tudo bate não devem aparecer).",
    setup: `CREATE TABLE bronze_manifestos (
  data_op TEXT NOT NULL,
  manifesto_id TEXT NOT NULL,
  valor_frete INTEGER NOT NULL
);
CREATE TABLE prata_manifestos (
  data_op TEXT NOT NULL,
  manifesto_id TEXT NOT NULL,
  valor_frete INTEGER NOT NULL
);
INSERT INTO bronze_manifestos VALUES
  ('2026-05-01', 'M-1', 300),
  ('2026-05-01', 'M-2', 200),
  ('2026-05-02', 'M-3', 400),
  ('2026-05-03', 'M-4', 250),
  ('2026-05-03', 'M-5', 250),
  ('2026-05-04', 'M-6', 600);
INSERT INTO prata_manifestos VALUES
  ('2026-05-01', 'M-1', 300),
  ('2026-05-01', 'M-2', 200),
  ('2026-05-03', 'M-4', 250),
  ('2026-05-03', 'M-4', 250),
  ('2026-05-04', 'M-6', 585);`,
    starter: `SELECT
  b.data_op,
  COUNT(*) AS linhas_bronze,
  0 AS linhas_prata,
  SUM(b.valor_frete) AS frete_bronze,
  0 AS frete_prata
FROM bronze_manifestos b
GROUP BY b.data_op
ORDER BY b.data_op;
`,
    solution: `WITH b AS (
  SELECT
    data_op,
    COUNT(*) AS linhas,
    COUNT(DISTINCT manifesto_id) AS distintos,
    SUM(valor_frete) AS frete
  FROM bronze_manifestos
  GROUP BY data_op
),
p AS (
  SELECT
    data_op,
    COUNT(*) AS linhas,
    COUNT(DISTINCT manifesto_id) AS distintos,
    SUM(valor_frete) AS frete
  FROM prata_manifestos
  GROUP BY data_op
)
SELECT
  COALESCE(b.data_op, p.data_op) AS data_op,
  COALESCE(b.linhas, 0) AS linhas_bronze,
  COALESCE(p.linhas, 0) AS linhas_prata,
  COALESCE(b.frete, 0) AS frete_bronze,
  COALESCE(p.frete, 0) AS frete_prata
FROM b
FULL OUTER JOIN p ON p.data_op = b.data_op
WHERE COALESCE(b.linhas, 0) <> COALESCE(p.linhas, 0)
   OR COALESCE(b.distintos, 0) <> COALESCE(p.distintos, 0)
   OR COALESCE(b.frete, 0) <> COALESCE(p.frete, 0)
ORDER BY data_op;
`,
    tests: [
      {
        name: "omite dia íntegro (01) e flagra dia ausente (02), duplicata compensada (03) e frete divergente (04)",
        hint: "No dia `2026-05-03`, `linhas` e `frete` empatam (2 e 500), mas `COUNT(DISTINCT manifesto_id)` difere (2 vs 1).",
        rows: [
          ["2026-05-02", 1, 0, 400, 0],
          ["2026-05-03", 2, 2, 500, 500],
          ["2026-05-04", 1, 1, 600, 585],
        ],
        ordered: true,
      },
      {
        name: "captura data que existe só na prata (FULL OUTER JOIN) e omite data corrigida",
        stdin:
          "UPDATE prata_manifestos SET valor_frete = 600 WHERE manifesto_id = 'M-6'; INSERT INTO prata_manifestos VALUES ('2026-05-05', 'M-9', 150);",
        rows: [
          ["2026-05-02", 1, 0, 400, 0],
          ["2026-05-03", 2, 2, 500, 500],
          ["2026-05-05", 0, 1, 0, 150],
        ],
        ordered: true,
      },
    ],
    hints: [
      "Crie duas CTEs (`b` e `p`), cada uma agrupando por `data_op` e calculando `COUNT(*)`, `COUNT(DISTINCT manifesto_id)` e `SUM(valor_frete)`.",
      "Una `b` e `p` com `FULL OUTER JOIN` em `data_op` e use `COALESCE(..., 0)` para tratar datas ausentes em qualquer lado.",
      "No `WHERE`, compare `linhas`, `distintos` e `frete` com `<>` para devolver apenas os dias com divergência.",
    ],
    explain:
      "O dia `2026-05-03` mostra por que comparar só `COUNT(*)` e `SUM` não basta: `M-4` duplicado com o mesmo valor de `M-5` empatou linhas e frete, mas `COUNT(DISTINCT manifesto_id)` acusou a divergência imediatamente. Já o `FULL OUTER JOIN` garante visibilidade tanto de dias faltantes na prata quanto de dias inesperados só na prata.",
  },
  recap: [
    "Escreva verificações de qualidade em SQL no padrão 'zero linhas = aprovado': qualquer linha devolvida já é o registro defeituoso para o alerta.",
    "Use `NOT EXISTS` ou `LEFT JOIN ... WHERE d.id IS NULL` para chaves órfãs; evite `NOT IN` quando a subconsulta pode retornar `NULL`.",
    "Para achar buracos de calendário, gere a série contínua (`generate_series` ou `WITH RECURSIVE` no SQLite) e faça anti-join com a tabela carregada.",
    "Caçe duplicatas silenciosas no grão esperado com `GROUP BY chave HAVING COUNT(*) > 1`.",
    "Reconcilie camadas com `FULL OUTER JOIN` comparando contagem, `COUNT(DISTINCT chave)` e somas de controle, exigindo diferença zero em cópias diretas e tolerância explícita só quando há rateio ou arredondamento.",
  ],
};
