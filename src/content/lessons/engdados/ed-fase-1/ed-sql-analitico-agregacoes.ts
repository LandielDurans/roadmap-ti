import type { Lesson } from "@/domain/lesson";

export const lesson: Lesson = {
  topicId: "ed-sql-analitico-agregacoes",
  opening:
    "No fechamento mensal da Rota Verde Fluvial, a consulta de faturamento por porto precisou trazer também o número de ocorrências de viagem. Alguém adicionou um `LEFT JOIN ocorrencias` direto na consulta que já somava `valor_frete`. O SQL rodou sem nenhum aviso de erro, mas o faturamento de Manaus saltou de 120 mil para 310 mil no mesmo dia porque cada manifesto com três ocorrências teve o frete somado três vezes.",
  goal: "No fim você controla o grão de consultas com `GROUP BY`, elimina explosão de linhas (fan-out) com pré-agregação antes do `JOIN`, escreve agregações condicionais em uma única varredura, evita erros de `NULL` e divisão inteira e confere totais de controle entre etapas.",
  chapters: [
    {
      id: "grao-e-group-by",
      title: "Pensar pelo grão antes de escrever o SELECT",
      covers: ["ed-sql-analitico-agregacoes--grao-e-group-by"],
      blocks: [
        {
          k: "texto",
          text: "Antes de digitar qualquer coluna no `SELECT`, responda a uma pergunta simples: o que representa uma única linha da tabela de entrada e o que vai representar uma única linha da saída? Essa definição se chama grão (ou granularidade). Na tabela `manifestos`, o grão é um despacho único identificado por `manifesto_id`. Na tabela `ocorrencias`, o grão é um evento registrado durante a viagem, e um mesmo manifesto pode gerar zero, uma ou várias ocorrências.",
        },
        {
          k: "texto",
          text: "Quando você aplica `GROUP BY porto_origem, data_op`, você muda conscientemente o grão da consulta: a saída passa a ter exatamente uma linha por combinação de porto e data. Cada coluna fora das chaves do `GROUP BY` precisa ser resumida por uma função de agregação (`SUM`, `COUNT`, `AVG`, `MIN`, `MAX`), deixando claro como várias linhas de entrada viram um único número na saída.",
        },
        {
          k: "texto",
          text: "Os exercícios de SQL desta aula rodam em SQLite direto no navegador, o mesmo dialeto usado em muitos laboratórios locais antes de subir para PostgreSQL ou DuckDB. Um cuidado importante do SQLite é que ele aceita colunas no `SELECT` fora do `GROUP BY` sem dar erro de sintaxe, escolhendo um valor arbitrário do grupo. No PostgreSQL e no DuckDB, isso falha na hora. Adote sempre o hábito estrito: toda coluna selecionada está no `GROUP BY` ou dentro de uma função de agregação.",
        },
        {
          k: "tabela",
          caption: "Grão de cada tabela operacional da Rota Verde Fluvial",
          head: ["Tabela", "Chave do grão", "Exemplo de coluna segura para SUM"],
          rows: [
            ["`manifestos`", "1 linha por `manifesto_id`", "`valor_frete`, `peso_total_kg`"],
            [
              "`itens_carga`",
              "1 linha por `(manifesto_id, item_seq)`",
              "`peso_item_kg`, `volume_m3`",
            ],
            ["`ocorrencias`", "1 linha por `ocorrencia_id`", "`minutos_atraso`"],
          ],
        },
        {
          k: "texto",
          text: "Misturar colunas de grãos diferentes sem cuidado é uma fonte frequente de erro em consultas analíticas. Antes de juntar duas tabelas, anote mentalmente qual é a relação entre as chaves: 1-para-1 (cada linha da esquerda casa com no máximo uma da direita), N-para-1 (vários manifestos apontam para o mesmo porto em `dim_portos`, seguro para somar o lado N) ou 1-para-N (um manifesto aponta para várias ocorrências, perigoso para somar o lado 1).",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "ed10-quiz-grao",
            title: "Qual é o grão da consulta?",
            level: "aquecimento",
            prompt:
              "A tabela `manifestos` tem uma linha por despacho (`manifesto_id`). Você executa `SELECT porto_origem, tipo_carga, COUNT(*), SUM(valor_frete) FROM manifestos GROUP BY porto_origem, tipo_carga`. O que representa cada linha da saída?",
            options: [
              {
                text: "Um resumo por combinação de porto de origem e tipo de carga",
                correct: true,
                feedback:
                  "O grão da saída é determinado pelas colunas do `GROUP BY`: uma linha para cada par distinto de `porto_origem` e `tipo_carga`.",
              },
              {
                text: "Um manifesto individual com o total do seu porto ao lado",
                correct: false,
                feedback:
                  "`GROUP BY` colapsa as linhas do grupo em uma só. Manter o grão original com um total ao lado exige função de janela (`OVER`), assunto da próxima aula.",
              },
              {
                text: "Um resumo geral com uma linha por porto de origem apenas",
                correct: false,
                feedback:
                  "Como `tipo_carga` também está no `GROUP BY`, um porto com cargas `SECA` e `FRIA` gera duas linhas na saída.",
              },
              {
                text: "A lista de todas as ocorrências registradas em cada porto",
                correct: false,
                feedback:
                  "A consulta lê apenas `manifestos` e não envolve a tabela de ocorrências.",
              },
            ],
            hints: [
              "Olhe para a lista de colunas que aparece depois de `GROUP BY`.",
              "Cada combinação distinta das colunas agrupadas vira uma linha.",
            ],
            explain:
              "Declarar o grão mentalmente antes de rodar a consulta evita surpresas: `GROUP BY porto_origem, tipo_carga` transforma o grão de '1 manifesto' para '1 par (porto, tipo de carga)'.",
          },
        },
      ],
    },
    {
      id: "fanout-e-pre-agregacao",
      title: "Explosão de linhas (fan-out) e pré-agregação antes do JOIN",
      covers: [
        "ed-sql-analitico-agregacoes--fanout-em-joins",
        "ed-sql-analitico-agregacoes--pre-agregacao-antes-do-join",
      ],
      blocks: [
        {
          k: "texto",
          text: "O incidente mais silencioso em SQL analítico é o fan-out (explosão de linhas). Ele acontece quando você junta uma tabela no grão 1 (como `manifestos`, onde cada linha traz `valor_frete`) com uma tabela no grão N (como `ocorrencias`, que pode ter 3 linhas para o mesmo `manifesto_id`). Na tabela intermediária criada pelo `JOIN`, o manifesto aparece repetido 3 vezes, copiando seu `valor_frete` em todas elas.",
        },
        {
          k: "diagrama",
          caption: "Como um JOIN direto 1-para-N multiplica o frete antes da soma",
          diagram: {
            type: "fluxo",
            direction: "horizontal",
            nodes: [
              { id: "m", label: "manifestos", hint: "M-1: frete 1000 (1 linha)" },
              { id: "o", label: "ocorrencias", hint: "M-1 tem 3 eventos" },
              { id: "j", label: "JOIN direto", hint: "M-1 vira 3 linhas" },
              { id: "s", label: "SUM(frete)", hint: "3000 em vez de 1000", accent: true },
            ],
            edges: [
              { from: "m", to: "j" },
              { from: "o", to: "j" },
              { from: "j", to: "s" },
            ],
          },
        },
        {
          k: "texto",
          text: "A correção segura não é tentar adivinhar um fator de divisão depois da junção. A correção é trazer o lado N para o mesmo grão do lado 1 antes de juntar, usando uma CTE (Expressão de Tabela Comum, bloco `WITH`). Você agrega `ocorrencias` por `manifesto_id` primeiro, produzindo no máximo uma linha por manifesto, e só então faz o `LEFT JOIN` com `manifestos`. Como a junção agora é 1-para-1, `SUM(m.valor_frete)` permanece exato.",
        },
        {
          k: "comparacao",
          left: {
            title: "JOIN direto (fan-out)",
            verdict: "evite",
            code: {
              lang: "sql",
              code: `SELECT m.porto_origem,
       SUM(m.valor_frete) AS total_frete,
       COUNT(o.id) AS qtd_ocorrencias
FROM manifestos m
LEFT JOIN ocorrencias o
  ON o.manifesto_id = m.manifesto_id
GROUP BY m.porto_origem;`,
            },
          },
          right: {
            title: "Pré-agregação antes do JOIN",
            verdict: "prefira",
            code: {
              lang: "sql",
              code: `WITH oc AS (
  SELECT manifesto_id, COUNT(*) AS qtd
  FROM ocorrencias
  GROUP BY manifesto_id
)
SELECT m.porto_origem,
       SUM(m.valor_frete) AS total_frete,
       COALESCE(SUM(oc.qtd), 0) AS qtd_ocorrencias
FROM manifestos m
LEFT JOIN oc ON oc.manifesto_id = m.manifesto_id
GROUP BY m.porto_origem;`,
            },
          },
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "Por que `SUM(DISTINCT m.valor_frete)` não conserta fan-out",
          text: "Uma tentativa apressada de corrigir o fan-out é escrever `SUM(DISTINCT m.valor_frete)`. Isso parece funcionar em exemplos pequenos, mas destrói o resultado em produção: se dois manifestos diferentes do mesmo porto custarem exatamente 800, o `DISTINCT` elimina o segundo 800 e reduz o faturamento real. A única correção confiável é alinhar o grão antes da junção.",
        },
        {
          k: "texto",
          text: "O problema fica ainda mais grave quando você junta duas tabelas de grão N com a mesma tabela pai (por exemplo, `manifestos` com `ocorrencias` e com `itens_carga` ao mesmo tempo). Um manifesto com 3 ocorrências e 4 itens gera `3 * 4 = 12` linhas intermediárias, multiplicando tanto o frete quanto as contagens. Pré-agregar cada tabela filha em sua própria CTE resolve o problema de forma limpa e previsível.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "ed10-achar-fanout",
            title: "Onde nasce o fan-out nesta consulta?",
            level: "pratica",
            lang: "sql",
            prompt:
              "A tabela `manifestos` tem 1 linha por `manifesto_id` e `paradas` tem várias linhas por `manifesto_id`. Marque exatamente as duas linhas responsáveis por inflar o total de frete.",
            code: `SELECT
  m.porto_origem,
  SUM(m.valor_frete) AS total_frete,
  COUNT(p.id) AS total_paradas
FROM manifestos m
LEFT JOIN paradas p ON p.manifesto_id = m.manifesto_id
GROUP BY m.porto_origem;`,
            lines: [3, 6],
            hints: [
              "Qual linha multiplica cada manifesto pelo número de paradas?",
              "Qual coluna do grão de manifesto está sendo somada depois dessa multiplicação?",
            ],
            explain:
              "A linha 6 junta `manifestos` diretamente com `paradas` (1-para-N) sem pré-agregar, replicando cada manifesto. A linha 3 soma `m.valor_frete` sobre essas linhas replicadas, multiplicando o frete real.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "sql",
            id: "ed10-codigo-pre-agregacao",
            title: "Some frete e ocorrências sem fan-out",
            level: "pratica",
            prompt:
              "Corrija a consulta para devolver, por `porto_origem`, o `total_frete` exato e o `total_ocorrencias` (usando `0` quando o porto não tiver ocorrências), ordenados por `porto_origem` em ordem crescente.",
            setup: `CREATE TABLE manifestos (
  manifesto_id TEXT PRIMARY KEY,
  porto_origem TEXT NOT NULL,
  valor_frete INTEGER NOT NULL
);
CREATE TABLE ocorrencias (
  id INTEGER PRIMARY KEY,
  manifesto_id TEXT NOT NULL,
  tipo TEXT NOT NULL
);
INSERT INTO manifestos VALUES
  ('M-1', 'PRT-MAN', 1000),
  ('M-2', 'PRT-MAN', 500),
  ('M-3', 'PRT-SAN', 800);
INSERT INTO ocorrencias (manifesto_id, tipo) VALUES
  ('M-1', 'atraso'),
  ('M-1', 'chuva'),
  ('M-1', 'fila');`,
            starter: `SELECT
  m.porto_origem,
  SUM(m.valor_frete) AS total_frete,
  COUNT(o.id) AS total_ocorrencias
FROM manifestos m
LEFT JOIN ocorrencias o ON o.manifesto_id = m.manifesto_id
GROUP BY m.porto_origem
ORDER BY m.porto_origem;
`,
            solution: `WITH oc AS (
  SELECT manifesto_id, COUNT(*) AS qtd
  FROM ocorrencias
  GROUP BY manifesto_id
)
SELECT
  m.porto_origem,
  SUM(m.valor_frete) AS total_frete,
  COALESCE(SUM(oc.qtd), 0) AS total_ocorrencias
FROM manifestos m
LEFT JOIN oc ON oc.manifesto_id = m.manifesto_id
GROUP BY m.porto_origem
ORDER BY m.porto_origem;
`,
            tests: [
              {
                name: "soma o frete sem multiplicar pelas 3 ocorrências de M-1 e mostra 0 em PRT-SAN",
                hint: "Pré-agregue `ocorrencias` por `manifesto_id` em uma CTE antes do `LEFT JOIN`.",
                rows: [
                  ["PRT-MAN", 1500, 3],
                  ["PRT-SAN", 800, 0],
                ],
                ordered: true,
              },
              {
                name: "mantém a soma exata com novas ocorrências e novo porto",
                stdin:
                  "INSERT INTO manifestos VALUES ('M-4', 'PRT-BEL', 1200); INSERT INTO ocorrencias (manifesto_id, tipo) VALUES ('M-3', 'neblina'), ('M-3', 'fila'), ('M-4', 'atraso');",
                rows: [
                  ["PRT-BEL", 1200, 1],
                  ["PRT-MAN", 1500, 3],
                  ["PRT-SAN", 800, 2],
                ],
                ordered: true,
              },
            ],
            hints: [
              "Crie uma CTE `oc` com `SELECT manifesto_id, COUNT(*) AS qtd FROM ocorrencias GROUP BY manifesto_id`.",
              "Faça `LEFT JOIN oc` e use `COALESCE(SUM(oc.qtd), 0)` para portos sem ocorrência.",
            ],
            explain:
              "Ao reduzir `ocorrencias` para uma linha por `manifesto_id` na CTE, o `LEFT JOIN` deixa de multiplicar `M-1`. O frete de `PRT-MAN` volta a ser 1500 em vez de 3500, e `COALESCE` garante `0` onde não há ocorrências.",
          },
        },
      ],
    },
    {
      id: "agregacao-condicional",
      title: "Agregação condicional em uma única varredura",
      covers: ["ed-sql-analitico-agregacoes--agregacao-condicional"],
      blocks: [
        {
          k: "texto",
          text: "Muitas consultas de pipeline precisam calcular várias métricas filtradas da mesma tabela: total de viagens, quantas atrasaram e quanto de frete veio de carga refrigerada. Escrever uma subconsulta separada para cada métrica obriga o banco a varrer a tabela várias vezes e deixa o código longo.",
        },
        {
          k: "texto",
          text: "Com agregação condicional, o banco lê cada linha uma única vez e acumula cada métrica segundo sua condição. No PostgreSQL, no SQLite (desde a versão 3.30) e no DuckDB, existe a sintaxe padrão `COUNT(*) FILTER (WHERE status = 'atrasado')` e `SUM(valor_frete) FILTER (WHERE tipo = 'FRIA')`. Em motores que não suportam `FILTER` (como MySQL e BigQuery), o equivalente portável é `SUM(CASE WHEN status = 'atrasado' THEN 1 ELSE 0 END)`.",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "Agregação condicional com FILTER e equivalente portável com CASE",
          code: `SELECT
  porto_origem,
  COUNT(*) FILTER (WHERE status = 'atrasado') AS atrasos_filter,
  SUM(CASE WHEN status = 'atrasado' THEN 1 ELSE 0 END) AS atrasos_case
FROM manifestos
GROUP BY porto_origem;`,
          notes: [
            {
              from: 3,
              text: "Sintaxe padrão SQL suportada por PostgreSQL, SQLite e DuckDB; lê-se direto como português.",
            },
            {
              from: 4,
              text: "Equivalente aceito em qualquer banco SQL, inclusive MySQL, BigQuery e SQL Server.",
            },
          ],
        },
        {
          k: "aviso",
          tone: "dica",
          title: "Atenção ao NULL no SUM com FILTER",
          text: "`COUNT(*) FILTER (WHERE ...)` devolve `0` quando nenhuma linha do grupo satisfaz a condição. Já `SUM(valor_frete) FILTER (WHERE tipo = 'FRIA')` devolve `NULL` se o porto não tiver nenhuma carga refrigerada. Envolva o `SUM` com `COALESCE(..., 0)` quando quiser zero no relatório.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "sql",
            id: "ed10-codigo-filtro-condicional",
            title: "Resuma atrasos e frete refrigerado por porto",
            level: "pratica",
            prompt:
              "Escreva uma consulta sobre `manifestos` que devolva, para cada `porto_origem` em ordem alfabética:\n- `porto_origem`\n- `total_viagens`: contagem total de manifestos do porto\n- `viagens_atrasadas`: quantidade com `status = 'atrasado'`\n- `frete_fria`: soma de `valor_frete` apenas para `tipo = 'FRIA'`, devolvendo `0` se o porto não tiver carga fria.",
            setup: `CREATE TABLE manifestos (
  manifesto_id TEXT PRIMARY KEY,
  porto_origem TEXT NOT NULL,
  tipo TEXT NOT NULL,
  status TEXT NOT NULL,
  valor_frete INTEGER NOT NULL
);
INSERT INTO manifestos VALUES
  ('M-1', 'PRT-MAN', 'FRIA', 'entregue', 900),
  ('M-2', 'PRT-MAN', 'SECA', 'atrasado', 400),
  ('M-3', 'PRT-MAN', 'FRIA', 'atrasado', 600),
  ('M-4', 'PRT-SAN', 'SECA', 'entregue', 700);`,
            starter: `SELECT
  porto_origem,
  COUNT(*) AS total_viagens
FROM manifestos
GROUP BY porto_origem
ORDER BY porto_origem;
`,
            solution: `SELECT
  porto_origem,
  COUNT(*) AS total_viagens,
  COUNT(*) FILTER (WHERE status = 'atrasado') AS viagens_atrasadas,
  COALESCE(SUM(valor_frete) FILTER (WHERE tipo = 'FRIA'), 0) AS frete_fria
FROM manifestos
GROUP BY porto_origem
ORDER BY porto_origem;
`,
            tests: [
              {
                name: "calcula atrasos e devolve 0 para porto sem carga FRIA",
                hint: "Envolva o `SUM(...) FILTER (...)` com `COALESCE(..., 0)`.",
                rows: [
                  ["PRT-MAN", 3, 2, 1500],
                  ["PRT-SAN", 1, 0, 0],
                ],
                ordered: true,
              },
              {
                name: "funciona com novos portos e status variados",
                stdin:
                  "INSERT INTO manifestos VALUES ('M-5', 'PRT-BEL', 'FRIA', 'atrasado', 1100), ('M-6', 'PRT-SAN', 'SECA', 'atrasado', 300);",
                rows: [
                  ["PRT-BEL", 1, 1, 1100],
                  ["PRT-MAN", 3, 2, 1500],
                  ["PRT-SAN", 2, 1, 0],
                ],
                ordered: true,
              },
            ],
            hints: [
              "Use `COUNT(*) FILTER (WHERE status = 'atrasado')` ou `SUM(CASE WHEN status = 'atrasado' THEN 1 ELSE 0 END)`.",
              "Para `frete_fria`, some `valor_frete` somente quando `tipo = 'FRIA'` e troque `NULL` por `0` com `COALESCE`.",
            ],
            explain:
              "Todas as três métricas saem de uma única passagem sobre `manifestos`. Tanto `FILTER (WHERE ...)` quanto `SUM(CASE WHEN ...)` produzem o mesmo resultado, desde que `NULL` seja convertido para `0` no `SUM`.",
          },
        },
      ],
    },
    {
      id: "nulos-where-e-having",
      title: "Como NULL, WHERE e HAVING mudam o resultado",
      covers: [
        "ed-sql-analitico-agregacoes--nulos-em-agregacoes",
        "ed-sql-analitico-agregacoes--where-vs-having",
      ],
      blocks: [
        {
          k: "texto",
          text: "Valores ausentes (`NULL`) se comportam de um jeito específico em funções de agregação e costumam enganar quem confere médias no olho:",
        },
        {
          k: "lista",
          items: [
            "`COUNT(*)` conta todas as linhas do grupo, inclusive aquelas em que a coluna medida está `NULL`.",
            "`COUNT(coluna)` conta apenas as linhas em que `coluna` não é `NULL`.",
            "`AVG(coluna)` soma os valores presentes e divide por `COUNT(coluna)`, nunca por `COUNT(*)`. Um sensor com três leituras (`2, 4, NULL`) tem média `3.0`, não `2.0`.",
            "`SUM(coluna)` sobre um grupo sem nenhum valor não nulo devolve `NULL`, exigindo `COALESCE(SUM(coluna), 0)` quando o zero representa ausência de valor.",
          ],
        },
        {
          k: "texto",
          text: "O segundo ponto que gera confusão é a diferença entre `WHERE` e `HAVING`. O SQL não executa a consulta na ordem em que você a escreve (`SELECT` no topo). Na ordem lógica, o banco resolve primeiro `FROM` e `JOIN`, depois filtra linhas individuais com `WHERE`, só então agrupa em `GROUP BY`, filtra grupos prontos com `HAVING`, projeta as expressões do `SELECT` e, por fim, ordena com `ORDER BY`.",
        },
        {
          k: "texto",
          text: "Por isso, qualquer filtro que dependa de coluna de linha (como `data_op >= '2026-05-01'`) pertence ao `WHERE`, reduzindo o volume antes do agrupamento. Já filtros sobre o resultado agregado (como `HAVING SUM(valor_frete) >= 1000`) só podem ficar no `HAVING`, porque a soma ainda não existe na etapa do `WHERE`.",
        },
        {
          k: "tabela",
          caption: "Resultado de agregações sobre `[2, 4, NULL]` versus um grupo vazio",
          head: ["Expressão", "Sobre `[2, 4, NULL]`", "Sobre 0 linhas"],
          rows: [
            ["`COUNT(*)`", "3", "0"],
            ["`COUNT(temp_c)`", "2", "0"],
            ["`AVG(temp_c)`", "3.0", "NULL"],
            ["`SUM(temp_c)`", "6", "NULL"],
            ["`COALESCE(SUM(temp_c), 0)`", "6", "0"],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            id: "ed10-prever-nulos-avg",
            title: "Quanto dá COUNT e AVG com um valor NULL?",
            level: "aquecimento",
            lang: "sql",
            prompt:
              "A tabela `leituras` tem 4 linhas com `temp_c` iguais a `2`, `4`, `6` e `NULL`. Qual será a linha única devolvida por `SELECT COUNT(*), COUNT(temp_c), AVG(temp_c) FROM leituras;`? Escreva os três números separados por vírgula e espaço (ex.: `4, 3, 4.0`).",
            code: `CREATE TABLE leituras (id INTEGER, temp_c REAL);
INSERT INTO leituras VALUES (1, 2), (2, 4), (3, 6), (4, NULL);
SELECT COUNT(*), COUNT(temp_c), AVG(temp_c) FROM leituras;`,
            accept: ["4, 3, 4.0", "4, 3, 4", "4,3,4.0", "4,3,4"],
            hints: [
              "`COUNT(*)` conta todas as 4 linhas; `COUNT(temp_c)` pula o `NULL`.",
              "`AVG` divide `2 + 4 + 6 = 12` pela quantidade de valores não nulos (`3`), não por `4`.",
            ],
            explain:
              "`COUNT(*)` devolve `4`, `COUNT(temp_c)` ignora o `NULL` e devolve `3`, e `AVG(temp_c)` calcula `12 / 3 = 4.0`. Se você precisasse tratar o `NULL` como zero (o que raramente faz sentido em temperatura), teria de escrever `AVG(COALESCE(temp_c, 0))`.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "ordenar",
            id: "ed10-ordenar-execucao-sql",
            title: "Ordene a execução lógica de uma consulta analítica",
            level: "aquecimento",
            prompt:
              "Coloque as cláusulas SQL na ordem lógica em que o motor as avalia (do primeiro passo até o último).",
            items: ["FROM e JOIN", "WHERE", "GROUP BY", "HAVING", "SELECT", "ORDER BY"],
            hints: [
              "Primeiro o banco escolhe as tabelas e descarta linhas individuais; só depois forma os grupos.",
              "O `ORDER BY` é a última etapa, já sobre as colunas projetadas pelo `SELECT`.",
            ],
            explain:
              "Lembrar dessa ordem explica duas regras clássicas: por que `WHERE` não aceita `SUM(...)` (o grupo ainda não existe) e por que `ORDER BY` consegue ordenar por um apelido criado no `SELECT`.",
          },
        },
      ],
    },
    {
      id: "aritmetica-e-divisao",
      title: "Divisão inteira truncada e proteção contra divisão por zero",
      covers: ["ed-sql-analitico-agregacoes--divisao-inteira-e-zero"],
      blocks: [
        {
          k: "texto",
          text: "Uma armadilha frequente ao calcular taxas e percentuais no PostgreSQL e no SQLite é a divisão inteira. Se `viagens_atrasadas` é `3` (inteiro) e `total_viagens` é `10` (inteiro), a expressão `3 / 10` devolve `0`, e não `0.3`. O banco trunca a parte decimal em silêncio e o painel de atrasos passa a mostrar zero por cento para todos os portos que não atrasaram todas as viagens.",
        },
        {
          k: "texto",
          text: "Para forçar aritmética decimal ou de ponto flutuante, multiplique o numerador por `1.0` (como `atrasadas * 1.0 / total`) ou converta explicitamente com `CAST(atrasadas AS REAL)` (no PostgreSQL, `NUMERIC` ou `DOUBLE PRECISION`).",
        },
        {
          k: "texto",
          text: "O segundo cuidado é o denominador igual a zero. Quando um filtro deixa um grupo sem registros elegíveis, dividir por `0` gera erro no PostgreSQL e devolve `NULL` no SQLite. Para ter comportamento previsível e seguro em todos os bancos, envolva o denominador em `NULLIF(denominador, 0)`: se o denominador for `0`, `NULLIF` devolve `NULL`, e qualquer número dividido por `NULL` resulta em `NULL` sem derrubar a consulta.",
        },
        {
          k: "aviso",
          tone: "na-pratica",
          title: "Arredonde só na camada final de apresentação",
          text: "No SQLite, `* 1.0` converte para `REAL` (ponto flutuante binário). Em PostgreSQL e DuckDB, quando a métrica é financeira, prefira `NUMERIC` ou `DECIMAL` para manter precisão exata no centavo. Em qualquer banco, evite aplicar `ROUND()` em CTEs intermediárias que ainda serão somadas depois, pois erros de arredondamento se acumulam entre portos.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "ed10-lacunas-taxa-segura",
            title: "Proteja o cálculo de taxa de atraso",
            level: "pratica",
            lang: "sql",
            prompt:
              "Complete a expressão SQL para calcular a taxa de atrasos com 2 casas decimais sem sofrer divisão inteira nem erro quando o denominador for zero.",
            template: `SELECT
  porto_origem,
  ROUND(
    COUNT(*) FILTER (WHERE status = 'atrasado') * {{1}}
    / {{2}}(COUNT(*), 0),
    2
  ) AS taxa_atraso
FROM manifestos
GROUP BY porto_origem;`,
            blanks: [{ accept: ["1.0"] }, { accept: ["NULLIF"], ignoreCase: true }],
            hints: [
              "Qual fator decimal transforma o inteiro em número com casas decimais antes da divisão?",
              "Qual função SQL devolve `NULL` quando dois argumentos são iguais?",
            ],
            explain:
              "Multiplicar por `1.0` evita o truncamento da divisão inteira (`3 * 1.0 / 10 = 0.3`), e `NULLIF(COUNT(*), 0)` evita divisão por zero em qualquer dialeto SQL.",
          },
        },
      ],
    },
    {
      id: "conferencia-de-totais",
      title: "Conferência de totais entre etapas do pipeline",
      covers: ["ed-sql-analitico-agregacoes--conferencia-de-totais"],
      blocks: [
        {
          k: "texto",
          text: "Mesmo engenheiros experientes cometem erros de `JOIN` quando uma tabela cresce ou ganha uma segunda linha por chave sem aviso. A defesa prática é o hábito de conferência de totais (control totals): antes e depois de cada junção ou agregação, compare `COUNT(*)` e `SUM(valor_frete)` da saída com os mesmos totais da tabela base.",
        },
        {
          k: "texto",
          text: "Se `SELECT SUM(valor_frete) FROM manifestos` devolve `3000` e a soma da coluna `total_frete` da sua consulta agregada devolve `6500`, há fan-out garantido. Se devolve `2200`, um `INNER JOIN` ou um filtro no `WHERE` sobre a tabela da direita eliminou manifestos sem ocorrência. Essa verificação leva cinco segundos e bloqueia incidentes antes de chegarem ao painel.",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "Consulta rápida de conferência de totais entre base e resumo",
          code: `WITH resumo AS (
  SELECT porto_origem, COUNT(*) AS qtd, SUM(valor_frete) AS frete
  FROM manifestos
  GROUP BY porto_origem
)
SELECT
  (SELECT COUNT(*) FROM manifestos) AS base_linhas,
  (SELECT SUM(qtd) FROM resumo) AS resumo_linhas,
  (SELECT SUM(valor_frete) FROM manifestos) AS base_frete,
  (SELECT SUM(frete) FROM resumo) AS resumo_frete;`,
          notes: [
            {
              from: 7,
              to: 10,
              text: "Se `base_frete` e `resumo_frete` não baterem exatamente, existe fan-out ou perda de linhas na consulta intermediária.",
            },
          ],
        },
        {
          k: "pense",
          question:
            "Você fez `LEFT JOIN ocorrencias o ON o.manifesto_id = m.manifesto_id` e acrescentou `WHERE o.tipo = 'atraso'`. Ao conferir os totais, a soma de `valor_frete` caiu pela metade. Por quê?",
          answer:
            "Colocar um filtro sobre a tabela da direita no `WHERE` elimina as linhas onde `o.tipo` é `NULL`, transformando o `LEFT JOIN` em `INNER JOIN` na prática. O filtro deve ir dentro da CTE pré-agregada ou na cláusula `ON`.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "ed10-numero-conferencia",
            title: "Quanto o fan-out inflou o frete?",
            level: "aquecimento",
            prompt:
              "A tabela `manifestos` tem 3 viagens: `M-1` (frete 1000), `M-2` (frete 1500) e `M-3` (frete 500). A tabela `ocorrencias` tem 3 registros para `M-1`, 2 para `M-2` e 0 para `M-3`. Se alguém rodar `SELECT SUM(m.valor_frete) FROM manifestos m LEFT JOIN ocorrencias o ON o.manifesto_id = m.manifesto_id`, qual valor inflado será devolvido?",
            answer: 6500,
            tolerance: 0,
            unit: "unidades de frete",
            hints: [
              "`M-1` aparece 3 vezes, `M-2` aparece 2 vezes e `M-3` (por ser `LEFT JOIN`) aparece 1 vez.",
              "Calcule `1000 * 3 + 1500 * 2 + 500 * 1`.",
            ],
            explain:
              "O frete real é `1000 + 1500 + 500 = 3000`, mas o `LEFT JOIN` sem pré-agregação gera `3000 + 3000 + 500 = 6500`. A conferência de totais acusa imediatamente a diferença de 3500.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "codigo",
    runtime: "sql",
    id: "ed10-desafio-resumo-analitico",
    title: "Painel confiável por porto sem fan-out nem truncamento",
    level: "desafio",
    prompt:
      "Escreva uma consulta SQL sobre `manifestos` e `ocorrencias` que devolva apenas os portos com soma total de `valor_frete >= 1000`, ordenados por `porto_origem` em ordem crescente, com exatamente 5 colunas nesta ordem:\n1. `porto_origem`\n2. `total_manifestos`: quantidade exata de manifestos do porto (sem fan-out)\n3. `total_frete`: soma exata de `valor_frete` do porto (sem fan-out)\n4. `ocorrencias_graves`: quantidade de ocorrências com `severidade = 'alta'` nos manifestos do porto (devolvendo `0` se não houver)\n5. `taxa_atraso`: proporção de manifestos com `status = 'atrasado'` sobre `total_manifestos`, arredondada para 2 casas decimais (`ROUND(..., 2)`) sem divisão inteira e protegida com `NULLIF`.",
    setup: `CREATE TABLE manifestos (
  manifesto_id TEXT PRIMARY KEY,
  porto_origem TEXT NOT NULL,
  status TEXT NOT NULL,
  valor_frete INTEGER NOT NULL
);
CREATE TABLE ocorrencias (
  id INTEGER PRIMARY KEY,
  manifesto_id TEXT NOT NULL,
  severidade TEXT NOT NULL
);
INSERT INTO manifestos VALUES
  ('M-1', 'PRT-MAN', 'atrasado', 800),
  ('M-2', 'PRT-MAN', 'entregue', 700),
  ('M-3', 'PRT-MAN', 'entregue', 500),
  ('M-4', 'PRT-SAN', 'entregue', 1200),
  ('M-5', 'PRT-BEL', 'atrasado', 600);
INSERT INTO ocorrencias (manifesto_id, severidade) VALUES
  ('M-1', 'alta'),
  ('M-1', 'alta'),
  ('M-1', 'baixa'),
  ('M-2', 'baixa'),
  ('M-5', 'alta');`,
    starter: `SELECT
  m.porto_origem,
  COUNT(m.manifesto_id) AS total_manifestos,
  SUM(m.valor_frete) AS total_frete,
  COUNT(o.id) AS ocorrencias_graves,
  COUNT(*) FILTER (WHERE m.status = 'atrasado') / COUNT(*) AS taxa_atraso
FROM manifestos m
LEFT JOIN ocorrencias o ON o.manifesto_id = m.manifesto_id
GROUP BY m.porto_origem
ORDER BY m.porto_origem;
`,
    solution: `WITH oc_graves AS (
  SELECT
    manifesto_id,
    COUNT(*) FILTER (WHERE severidade = 'alta') AS graves
  FROM ocorrencias
  GROUP BY manifesto_id
)
SELECT
  m.porto_origem,
  COUNT(*) AS total_manifestos,
  SUM(m.valor_frete) AS total_frete,
  COALESCE(SUM(og.graves), 0) AS ocorrencias_graves,
  ROUND(
    COUNT(*) FILTER (WHERE m.status = 'atrasado') * 1.0
    / NULLIF(COUNT(*), 0),
    2
  ) AS taxa_atraso
FROM manifestos m
LEFT JOIN oc_graves og ON og.manifesto_id = m.manifesto_id
GROUP BY m.porto_origem
HAVING SUM(m.valor_frete) >= 1000
ORDER BY m.porto_origem;
`,
    tests: [
      {
        name: "elimina fan-out, filtra por HAVING >= 1000 e calcula taxa decimal",
        hint: "Pré-agregue `ocorrencias` por `manifesto_id`, use `HAVING SUM(m.valor_frete) >= 1000` e multiplique por `1.0`.",
        rows: [
          ["PRT-MAN", 3, 2000, 2, 0.33],
          ["PRT-SAN", 1, 1200, 0, 0],
        ],
        ordered: true,
      },
      {
        name: "mantém totais corretos com novos manifestos e ocorrências extras",
        stdin:
          "INSERT INTO manifestos VALUES ('M-6', 'PRT-BEL', 'entregue', 400); INSERT INTO ocorrencias (manifesto_id, severidade) VALUES ('M-4', 'alta'), ('M-4', 'baixa'), ('M-6', 'alta');",
        rows: [
          ["PRT-BEL", 2, 1000, 2, 0.5],
          ["PRT-MAN", 3, 2000, 2, 0.33],
          ["PRT-SAN", 1, 1200, 1, 0],
        ],
        ordered: true,
      },
    ],
    hints: [
      "Comece com uma CTE que conta, por `manifesto_id`, quantas ocorrências têm `severidade = 'alta'`.",
      "Faça `LEFT JOIN` dessa CTE com `manifestos` para manter a junção 1-para-1 e não inflar `SUM(m.valor_frete)`.",
      "Use `HAVING SUM(m.valor_frete) >= 1000` (inclusive 1000 exato) e `* 1.0 / NULLIF(COUNT(*), 0)` na taxa.",
    ],
    explain:
      "A consulta combina todos os pilares da aula: a CTE alinha o grão de `ocorrencias` ao de `manifestos` eliminando fan-out, `COALESCE` transforma `NULL` em `0`, `HAVING` filtra grupos prontos mantendo o limite exato `>= 1000` e `* 1.0 / NULLIF(...)` garante taxa decimal segura.",
  },
  recap: [
    "Defina sempre o grão de entrada e o grão de saída antes de escrever o `SELECT` e o `GROUP BY`.",
    "Junção 1-para-N multiplica métricas da tabela 1 (fan-out); pré-agregue o lado N em uma CTE antes do `JOIN`.",
    "Use `FILTER (WHERE ...)` ou `SUM(CASE WHEN ...)` para calcular várias métricas condicionais em uma única varredura.",
    "`COUNT(col)` e `AVG(col)` ignoram `NULL`, enquanto `COUNT(*)` conta todas as linhas; `WHERE` filtra linhas e `HAVING` filtra grupos.",
    "Multiplique por `1.0` e use `NULLIF(denominador, 0)` para evitar truncamento inteiro e divisão por zero, e sempre confira totais de controle antes e depois da junção.",
  ],
};
