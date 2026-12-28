import type { Lesson } from "@/domain/lesson";

/** As dez chamadas inventadas da loja. Pequeno de propósito: dá para conferir no papel. */
const BANCO = `CREATE TABLE versoes (
  versao TEXT PRIMARY KEY,
  modelo TEXT NOT NULL,
  no_ar_desde TEXT NOT NULL
);
CREATE TABLE chamadas (
  id INTEGER PRIMARY KEY,
  tarefa_id INTEGER NOT NULL,
  versao TEXT NOT NULL REFERENCES versoes(versao),
  motivo TEXT,
  entrada INTEGER NOT NULL,
  saida INTEGER,
  ms INTEGER NOT NULL,
  custo INTEGER NOT NULL
);
CREATE TABLE rotulos (
  chamada_id INTEGER NOT NULL REFERENCES chamadas(id),
  pessoa TEXT NOT NULL,
  certo INTEGER NOT NULL CHECK (certo IN (0, 1)),
  PRIMARY KEY (chamada_id, pessoa)
);
INSERT INTO versoes VALUES
  ('v1', 'modelo-a', '2026-03-02'),
  ('v2', 'modelo-b', '2026-03-16');
INSERT INTO chamadas VALUES
  (1, 1, 'v1', 'fim', 42, 31, 900, 10),
  (2, 2, 'v1', 'corte', 40, 60, 2100, 16),
  (3, 2, 'v1', 'fim', 48, 33, 1000, 12),
  (4, 3, 'v1', NULL, 41, NULL, 5000, 8),
  (5, 4, 'v1', 'fim', 39, 28, 800, 10),
  (6, 5, 'v1', 'fim', 44, 35, 1100, 14),
  (7, 6, 'v2', 'fim', 42, 30, 1500, 6),
  (8, 7, 'v2', 'recusa', 45, 0, 300, 4),
  (9, 8, 'v2', 'fim', 40, 29, 1300, 9),
  (10, 9, 'v2', 'fim', 41, 32, 1700, 8);
INSERT INTO rotulos VALUES
  (1, 'ana', 1), (1, 'bia', 1),
  (2, 'ana', 0),
  (6, 'ana', 1), (6, 'bia', 0),
  (7, 'ana', 1);
`;

/** Uma versão nova com 40 chamadas de 100 a 4.000 ms: o percentil 95 é 3.800. */
const QUARENTA = `INSERT INTO versoes VALUES ('v3', 'modelo-a', '2026-04-01');
WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM n WHERE i < 40)
INSERT INTO chamadas SELECT 100 + i, 100 + i, 'v3', 'fim', 40, 30, (41 - i) * 100, 5 FROM n`;

const BANCO_PY = `import os as _os
import sqlite3 as _sqlite3

REGISTROS = [
    {"id": 1, "versao": "v1", "motivo": "fim", "ms": 900, "custo": 10},
    {"id": 2, "versao": "v1", "motivo": "corte", "ms": 2100, "custo": 16},
    {"id": 3, "versao": "v1", "ms": 5000, "custo": 8},
    {"id": 4, "versao": "v2", "motivo": "fim", "ms": 1500, "custo": 6},
]


def _novo():
    if _os.path.exists("prova.db"):
        _os.remove("prova.db")
    return "prova.db"


def _linhas(caminho):
    banco = _sqlite3.connect(caminho)
    linhas = banco.execute("SELECT id, versao, motivo, ms, custo FROM chamadas ORDER BY id").fetchall()
    banco.close()
    return linhas


def _contagens(caminho, registros):
    total = carregar(caminho, registros)
    return total, len(_linhas(caminho))


_novo()
if _os.path.exists("triagem.db"):
    _os.remove("triagem.db")
`;

export const lesson: Lesson = {
  topicId: "ae-sql-para-investigar-chamadas",
  opening:
    "O painel mostra que o custo por tarefa subiu um terço desde terça. Ninguém publicou nada na terça. A equipe passa a manhã olhando o modelo, a instrução e a fatura, e está tudo igual. Quem mudou foi a revisão: naquele dia, uma segunda pessoa começou a rotular respostas, e a consulta do painel passou a somar duas vezes cada chamada que as duas olharam.",
  goal: "No fim você pergunta a um banco qual versão falha mais, demora mais e gasta mais por tarefa resolvida, percebe quando uma junção multiplicou linhas ou um nulo sumiu da conta, e grava os registros num banco sem perder nem repetir nenhum.",
  chapters: [
    {
      id: "o-que-e-uma-linha",
      title: "O que é uma linha",
      covers: ["ae-sql-para-investigar-chamadas--tres-tabelas"],
      blocks: [
        {
          k: "texto",
          text: "Um banco de dados guarda tabelas, e SQL é a linguagem em que se pergunta a elas. Você descreve o resultado que quer, e o banco decide como buscar. Para investigar um sistema com modelo, três tabelas bastam no começo. Antes de qualquer consulta, diga em voz alta o que é uma linha de cada uma:",
        },
        {
          k: "tabela",
          caption: "As três tabelas da loja, com dados inventados",
          head: ["Tabela", "Uma linha é", "Colunas"],
          rows: [
            [
              "`chamadas`",
              "Uma chamada ao modelo",
              "`id`, `tarefa_id`, `versao`, `motivo`, `entrada`, `saida`, `ms`, `custo`",
            ],
            ["`versoes`", "O que esteve no ar", "`versao`, `modelo`, `no_ar_desde`"],
            [
              "`rotulos`",
              "A opinião de uma pessoa sobre uma chamada",
              "`chamada_id`, `pessoa`, `certo`",
            ],
          ],
        },
        {
          k: "texto",
          text: "Repare em `tarefa_id`. Uma tarefa é uma mensagem de cliente a triar. Se a resposta veio cortada e o sistema perguntou de novo, são duas chamadas da mesma tarefa. Quem confunde as duas coisas calcula custo por chamada, acha bonito, e não vê que a versão barata precisa de três tentativas. O `custo` aqui está em créditos, uma unidade inventada para esta aula.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "o-que-e-esta-linha",
            title: "O que é esta linha?",
            level: "aquecimento",
            prompt:
              "`GROUP BY` junta linhas de valor igual e devolve uma por grupo. Ligue cada resultado ao que uma linha dele representa.",
            pairs: [
              { left: "`chamadas` como está", right: "Uma pergunta feita ao modelo" },
              {
                left: "`chamadas` com `GROUP BY tarefa_id`",
                right: "Uma mensagem de cliente, com todas as tentativas",
              },
              { left: "`rotulos` como está", right: "O que uma revisora achou de uma resposta" },
              {
                left: "`rotulos` com `GROUP BY chamada_id`",
                right: "Uma resposta revisada, com as opiniões reunidas",
              },
            ],
            hints: [
              "O que vem depois de `GROUP BY` é o que não se repete no resultado.",
              "Uma chamada pode ter zero, uma ou várias opiniões.",
            ],
            explain:
              "Agrupar muda o que é uma linha, e com isso muda o que faz sentido somar. Escreva essa frase como comentário em cada etapa de uma consulta. Quando você não consegue terminar a frase, a consulta ainda não está clara.",
          },
        },
      ],
    },
    {
      id: "olhe-antes-de-somar",
      title: "Olhe antes de somar",
      covers: ["ae-sql-para-investigar-chamadas--escolher-filtrar-ordenar"],
      blocks: [
        {
          k: "texto",
          text: "`SELECT` escolhe colunas, `FROM` diz a tabela, `WHERE` escolhe linhas, `ORDER BY` ordena, com `DESC` para o maior primeiro, e `LIMIT` corta. Comece sempre por umas vinte linhas cruas. É ali que se descobre que a demora está em segundos, que uma versão tem dois nomes ou que falta valor.",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "As quatro chamadas mais demoradas",
          code: `SELECT id, versao, motivo, saida, ms
FROM chamadas
ORDER BY ms DESC
LIMIT 4;`,
          output: `id  versao  motivo  saida   ms
--  ------  ------  -----  ----
 4  v1      NULL    NULL   5000
 2  v1      corte      60  2100
10  v2      fim        32  1700
 7  v2      fim        30  1500`,
        },
        {
          k: "texto",
          text: "A primeira linha já conta uma história. Demorou 5.000 ms redondos, não tem motivo nem saída: a conexão caiu no limite do prazo. `NULL` quer dizer que não se sabe. Guarde essa linha, porque ela vai sumir de uma conta daqui a pouco.",
        },
        {
          k: "tabela",
          caption: "Filtros que resolvem quase toda investigação",
          head: ["No `WHERE`", "Fica com"],
          rows: [
            ["`versao = 'v1'`", "As chamadas de uma versão"],
            ["`ms > 3000 AND versao = 'v2'`", "As lentas da v2: as duas condições valem"],
            ["`motivo IN ('corte', 'recusa')`", "Qualquer um dos dois finais"],
            ["`motivo IS NULL`", "As que não têm motivo. `= NULL` não acha nenhuma"],
          ],
        },
        {
          k: "texto",
          text: 'Sem `ORDER BY`, a ordem das linhas é a que for mais cômoda para o banco, e pode mudar amanhã. `LIMIT` sem ordem devolve algumas quaisquer. Com empate no critério, acrescente um segundo, como `ORDER BY ms DESC, id`. E texto vai entre aspas simples: `"v1"`, com aspas duplas, o SQLite tolera, e o PostgreSQL para com erro, porque ali elas marcam nome de coluna.',
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            id: "as-mais-lentas",
            title: "As mais lentas da v1",
            level: "aquecimento",
            runtime: "sql",
            prompt:
              "Liste `id`, `motivo` e `ms` das três chamadas mais demoradas da versão `v1`, da mais demorada para a menos. Em empate, o menor `id` vem primeiro.",
            setup: BANCO,
            starter: `SELECT id, motivo, ms
FROM chamadas
LIMIT 3;
`,
            solution: `SELECT id, motivo, ms
FROM chamadas
WHERE versao = 'v1'
ORDER BY ms DESC, id
LIMIT 3;
`,
            tests: [
              {
                name: "a 4, a 2 e a 6, nesta ordem",
                hint: "Filtre com `WHERE`, ordene com `ORDER BY ... DESC` e só então corte.",
                rows: [
                  [4, null, 5000],
                  [2, "corte", 2100],
                  [6, "fim", 1100],
                ],
                ordered: true,
              },
              {
                name: "com chamadas novas: outra versão não entra, e o empate segue o id",
                hint: "Duas chamadas de 5.000 ms: qual vem primeiro? Sem você dizer, depende de como o banco guarda as linhas. Diga no `ORDER BY`, depois de uma vírgula.",
                stdin:
                  "INSERT INTO chamadas VALUES (11, 10, 'v2', 'fim', 40, 30, 9000, 6), (12, 11, 'v1', 'fim', 40, 30, 5000, 9); CREATE INDEX por_demora ON chamadas (versao, ms)",
                rows: [
                  [4, null, 5000],
                  [12, "fim", 5000],
                  [2, "corte", 2100],
                ],
                ordered: true,
              },
            ],
            hints: [
              "A ordem das cláusulas é fixa: `WHERE`, `ORDER BY`, `LIMIT`.",
              "Texto em SQL vai entre aspas simples: `'v1'`.",
            ],
            explain:
              "Sem o filtro, a lista mistura versões; sem a ordem, `LIMIT 3` devolve três linhas quaisquer. O desempate parece detalhe até o dia em que duas pessoas rodam a mesma consulta e discutem listas diferentes.",
          },
        },
      ],
    },
    {
      id: "a-taxa-por-versao",
      title: "A taxa por versão",
      covers: [
        "ae-sql-para-investigar-chamadas--taxa-por-versao",
        "ae-sql-para-investigar-chamadas--nulo-some-calado",
      ],
      blocks: [
        {
          k: "texto",
          text: "Taxa de falha é falhas sobre o total, por versão. `COUNT(*)` conta as linhas do grupo, e `FILTER (WHERE ...)` conta só algumas. Do mesmo jeito, `SUM`, `AVG`, `MIN` e `MAX` resumem uma coluna do grupo num valor: soma, média, menor e maior. Juntando as peças, a primeira tentativa costuma ser esta:",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "Zero falha?",
          code: `SELECT versao,
       COUNT(*) FILTER (WHERE motivo <> 'fim') / COUNT(*) AS taxa
FROM chamadas
GROUP BY versao;`,
          notes: [{ from: 2, text: "`<>` quer dizer diferente. `AS` dá nome à coluna." }],
          output: `versao  taxa
------  ----
v1         0
v2         0`,
        },
        {
          k: "texto",
          text: "Deu zero nas duas, e há corte e recusa na tabela. No SQLite e no PostgreSQL, inteiro dividido por inteiro dá inteiro, e a parte depois da vírgula é descartada. Multiplique por `1.0` antes de dividir, e use `ROUND(valor, 3)` para ficar com três casas. Falta ainda um defeito, e este não chama atenção nenhuma:",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "A chamada que sumiu da conta",
          code: `SELECT versao,
       COUNT(*) AS n,
       COUNT(*) FILTER (WHERE motivo <> 'fim') AS simples,
       COUNT(*) FILTER (WHERE motivo IS DISTINCT FROM 'fim') AS tratado
FROM chamadas
GROUP BY versao;`,
          output: `versao  n  simples  tratado
------  -  -------  -------
v1      6        1        2
v2      4        1        1`,
        },
        {
          k: "texto",
          text: "Lembra da chamada 4? Perguntar se um motivo desconhecido é diferente de `fim` tem uma terceira resposta: não se sabe. O filtro só deixa passar o que é verdadeiro, e ela sai. `IS DISTINCT FROM`, que o SQLite aceita desde a versão 3.39, trata o `NULL` como um valor a mais, e a chamada volta. A falha mais grave da tabela era justamente a que a consulta não via.",
        },
        {
          k: "texto",
          text: "O `NULL` some também das médias. `AVG(saida)` da v1 divide por cinco, e não por seis, porque ignora a chamada sem contagem. Pode ser o que você quer, desde que saiba: ponha `COUNT(saida)` ao lado, e a coluna diz sobre quantas a média fala. Do mesmo jeito, leve sempre o total junto da taxa. Uma falha em quatro chamadas e 250 em mil dão a mesma porcentagem, e só uma delas diz alguma coisa. Para esconder grupos pequenos do quadro, use `HAVING COUNT(*) >= 100`, que filtra depois de agrupar; o `WHERE` filtra antes.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            id: "a-taxa-de-falha",
            title: "A taxa de falha",
            level: "pratica",
            runtime: "sql",
            prompt:
              "Devolva uma linha por versão, com quatro colunas nesta ordem: `versao`, `chamadas` (o total), `falhas` e `taxa`.\n- Falha é toda chamada que não terminou em `fim`, inclusive a que ficou sem motivo.\n- `taxa` é falhas dividido por chamadas, entre 0 e 1, com `ROUND(..., 3)`.\nA ordem das linhas não importa.",
            setup: BANCO,
            starter: `SELECT versao,
       COUNT(*) AS chamadas,
       COUNT(*) FILTER (WHERE motivo <> 'fim') AS falhas,
       COUNT(*) FILTER (WHERE motivo <> 'fim') / COUNT(*) AS taxa
FROM chamadas
GROUP BY versao;
`,
            solution: `SELECT versao,
       COUNT(*) AS chamadas,
       COUNT(*) FILTER (WHERE motivo IS DISTINCT FROM 'fim') AS falhas,
       ROUND(1.0 * COUNT(*) FILTER (WHERE motivo IS DISTINCT FROM 'fim') / COUNT(*), 3) AS taxa
FROM chamadas
GROUP BY versao;
`,
            tests: [
              {
                name: "v1 com 2 falhas em 6, v2 com 1 em 4",
                hint: "Se v1 mostrou 1 falha, o motivo nulo sumiu. Se a taxa deu 0, a divisão foi entre inteiros.",
                rows: [
                  ["v1", 6, 2, 0.333],
                  ["v2", 4, 1, 0.25],
                ],
              },
              {
                name: "com dados novos: uma versão só de quedas e outra sem falha",
                hint: "Versão em que todo motivo é nulo tem taxa 1. Versão sem falha aparece com 0.",
                stdin:
                  "INSERT INTO versoes VALUES ('v3', 'modelo-a', '2026-04-01'), ('v4', 'modelo-b', '2026-04-02'); INSERT INTO chamadas VALUES (11, 10, 'v3', NULL, 40, NULL, 5000, 3), (12, 11, 'v3', NULL, 40, NULL, 5000, 3), (13, 12, 'v4', 'fim', 40, 30, 700, 5), (14, 13, 'v2', 'corte', 40, 60, 2500, 9)",
                rows: [
                  ["v1", 6, 2, 0.333],
                  ["v2", 5, 2, 0.4],
                  ["v3", 2, 2, 1],
                  ["v4", 1, 0, 0],
                ],
              },
            ],
            hints: [
              "Troque a comparação nos dois lugares em que ela aparece.",
              "`1.0 * falhas / total` faz a conta com casas decimais. O `ROUND` vai por fora.",
            ],
            explain:
              "Duas correções, e nenhuma das duas vinha acompanhada de erro. Outra saída certa é contar as boas e subtrair do total: `COUNT(*) - COUNT(*) FILTER (WHERE motivo = 'fim')`. Aí o nulo cai do lado da falha sem precisar de cuidado especial.",
          },
        },
      ],
    },
    {
      id: "a-juncao-que-multiplica",
      title: "A junção que multiplica",
      covers: ["ae-sql-para-investigar-chamadas--juncao-que-multiplica"],
      blocks: [
        {
          k: "texto",
          text: "`JOIN` junta duas tabelas: para cada linha da esquerda, procura na direita as que combinam e devolve um par para cada uma. O `JOIN` comum só devolve pares. O `LEFT JOIN` devolve também a linha da esquerda que ficou sozinha, com `NULL` no lugar do que faltou.",
        },
        {
          k: "tabela",
          caption: "`chamadas LEFT JOIN rotulos`, só as três primeiras chamadas",
          head: ["id", "custo", "pessoa", "certo"],
          rows: [
            ["1", "10", "ana", "1"],
            ["1", "10", "bia", "1"],
            ["2", "16", "ana", "0"],
            ["3", "12", "NULL", "NULL"],
          ],
        },
        {
          k: "texto",
          text: "A chamada 1 tem duas opiniões e virou duas linhas, com o custo repetido. Some a coluna, e os 10 créditos entram duas vezes. Aqui está o painel da abertura:",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "O custo verdadeiro da v1 é 70",
          code: `SELECT c.versao, COUNT(*) AS linhas, SUM(c.custo) AS custo
FROM chamadas c
LEFT JOIN rotulos r ON r.chamada_id = c.id
GROUP BY c.versao;`,
          notes: [
            { from: 2, text: "`c` é um apelido para a tabela." },
            { from: 3, text: "`ON` diz quando duas linhas combinam." },
          ],
          output: `versao  linhas  custo
------  ------  -----
v1           8     94
v2           4     27`,
        },
        {
          k: "texto",
          text: "De 70 para 94: um terço a mais, sem erro nenhum. Com o `JOIN` comum é pior de perceber. Ele duplica as chamadas 1 e 6 e perde as três que ninguém rotulou, e a v1 dá 64. Dois defeitos em sentidos opostos quase se cancelam, e o número passa por bom.",
        },
        {
          k: "texto",
          text: "Nem toda junção multiplica. Quem decide é a coluna da direita: se um valor pode se repetir nela, uma linha da esquerda vira várias. Em `versoes`, a coluna `versao` é a chave primária, a que identifica a linha, e o banco não deixa repetir. Cada chamada encontra uma versão só, e o custo sai certo:",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "Custo por modelo: junção que não multiplica",
          code: `SELECT v.modelo, COUNT(*) AS linhas, SUM(c.custo) AS custo
FROM chamadas c
JOIN versoes v ON v.versao = c.versao
GROUP BY v.modelo;`,
          output: ` modelo   linhas  custo
--------  ------  -----
modelo-a       6     70
modelo-b       4     27`,
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "quantas-linhas-saem",
            title: "Quantas linhas saem?",
            level: "pratica",
            prompt:
              "`chamadas` tem 10 linhas. Em `rotulos` há 6: duas da chamada 1, uma da 2, duas da 6 e uma da 7. Quantas linhas devolve `chamadas LEFT JOIN rotulos`, com a condição `rotulos.chamada_id = chamadas.id`?",
            answer: 12,
            tolerance: 0,
            unit: "linhas",
            hints: [
              "Conte quantas linhas cada chamada vira: nenhuma opinião ainda dá uma linha.",
              "Oito chamadas viram uma linha cada. E as outras duas?",
            ],
            explain:
              "Oito chamadas saem com uma linha, e as chamadas 1 e 6, com duas: 8 + 4 = 12. O `JOIN` comum devolveria 6, uma por opinião. Saber o número antes de rodar é o melhor alarme: se a tabela da esquerda tem 10 linhas e o resultado tem 12, nenhuma soma da esquerda vale mais.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "como-desconfiar",
            title: "Como desconfiar?",
            level: "pratica",
            prompt:
              "Você juntou `chamadas` com uma tabela que outra equipe mantém. Qual conferência acusa que alguma chamada foi multiplicada ou perdida?",
            options: [
              {
                text: "Comparar `COUNT(*)` e `SUM(custo)` de `chamadas` com os da junção",
                correct: true,
                feedback:
                  "Se a junção não mexeu nas linhas da esquerda, os dois números são iguais. A soma sozinha pode bater por acaso, como quase aconteceu com 64 e 70. Resta um caso raro: uma chamada repetida no lugar de outra perdida, de mesmo custo. Esse, `COUNT(DISTINCT c.id)` na junção também pega.",
              },
              {
                text: "Trocar `SUM(custo)` por `SUM(DISTINCT custo)` e ver se o total baixou",
                correct: false,
                feedback:
                  "Isso apaga também chamadas diferentes que custaram o mesmo. As chamadas 1 e 5 custam 10 cada, e uma delas sumiria.",
              },
              {
                text: "Olhar vinte linhas do resultado para ver se há chamada repetida",
                correct: false,
                feedback:
                  "Vale como primeira olhada, e não como prova. Numa tabela de um milhão, as repetidas podem estar longe das vinte primeiras.",
              },
              {
                text: "Rodar a consulta duas vezes e comparar um resultado com o outro",
                correct: false,
                feedback:
                  "A consulta errada erra igual toda vez. Repetir confirma que ela é estável, e não que é certa.",
              },
            ],
            hints: [
              "Você tem um número em que confia: qual?",
              "Procure a opção que compara o antes com o depois.",
            ],
            explain:
              "É a mesma ideia da conta que fecha na leitura de arquivos: algo que devia ficar igual é comparado antes e depois. Deixe essa consulta salva ao lado do painel. No dia em que a outra equipe mudar a tabela, ela avisa antes da reunião.",
          },
        },
      ],
    },
    {
      id: "uma-etapa-de-cada-vez",
      title: "Uma etapa de cada vez",
      covers: ["ae-sql-para-investigar-chamadas--consulta-em-etapas"],
      blocks: [
        {
          k: "texto",
          text: "O conserto é resumir antes de juntar. `WITH nome AS (...)` dá nome a uma consulta, e a seguinte a usa como se fosse uma tabela. Cada etapa muda o que é uma linha, e vale um comentário dizendo qual é. Veja o custo por tarefa resolvida, que conta também o dinheiro gasto nas tentativas ruins:",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "Custo por tarefa resolvida",
          code: `WITH por_tarefa AS (
  -- uma linha por tarefa em cada versão
  SELECT versao, tarefa_id,
         SUM(custo) AS custo,
         COUNT(*) FILTER (WHERE motivo = 'fim') AS boas
  FROM chamadas
  GROUP BY versao, tarefa_id
)
-- uma linha por versão
SELECT versao,
       SUM(custo) AS custo,
       COUNT(*) FILTER (WHERE boas > 0) AS prontas,
       1.0 * SUM(custo) / COUNT(*) FILTER (WHERE boas > 0) AS cada
FROM por_tarefa
GROUP BY versao;`,
          notes: [
            { from: 5, text: "Quantas tentativas daquela tarefa terminaram bem." },
            { from: 12, text: "Tarefas com ao menos uma tentativa boa." },
            { from: 13, text: "O custo de todas, dividido só pelas que deram certo." },
          ],
          output: `versao  custo  prontas  cada
------  -----  -------  ----
v1         70        4  17.5
v2         27        3   9.0`,
        },
        {
          k: "texto",
          text: "A tarefa 3 custou 8 créditos e não entregou nada. Ela entra no custo e fica fora da divisão, como deve ser. Se você só precisa contar as resolvidas, `COUNT(DISTINCT tarefa_id) FILTER (WHERE motivo = 'fim')` faz isso direto na tabela, contando cada tarefa uma vez. E versão sem tarefa resolvida divide por zero: o SQLite devolve `NULL`, e o PostgreSQL para com erro. Trocar o divisor por `NULLIF(divisor, 0)` dá `NULL` nos dois.",
        },
        {
          k: "texto",
          text: "Quando um número parecer estranho, rode só a primeira etapa, com um `SELECT * FROM por_tarefa` no fim, e confira duas tarefas à mão. O ponto em que o papel e a tela discordam é onde está o defeito. Uma consulta de sessenta linhas sem etapas não dá essa chance. Quando a investigação terminar, guarde a consulta num arquivo do projeto, ao lado do código: na próxima terça-feira estranha, você começa dela.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            id: "custo-e-aprovacao",
            title: "Custo e aprovação, sem multiplicar",
            level: "pratica",
            runtime: "sql",
            prompt:
              "Conserte o painel. Devolva uma linha por versão, com três colunas nesta ordem: `versao`, `custo` e `aprovadas`.\n- `custo` soma todas as chamadas da versão, uma vez cada, com ou sem rótulo.\n- `aprovadas` conta as chamadas que têm ao menos um rótulo e em que ninguém marcou `certo` igual a 0. Se não houver nenhuma, mostre 0.\nA ordem das linhas não importa.",
            setup: BANCO,
            starter: `SELECT c.versao,
       SUM(c.custo) AS custo,
       COUNT(*) FILTER (WHERE r.certo = 1) AS aprovadas
FROM chamadas c
JOIN rotulos r ON r.chamada_id = c.id
GROUP BY c.versao;
`,
            solution: `WITH por_chamada AS (
  -- uma linha por chamada rotulada
  SELECT chamada_id, MIN(certo) AS todas
  FROM rotulos
  GROUP BY chamada_id
)
SELECT c.versao,
       SUM(c.custo) AS custo,
       COUNT(*) FILTER (WHERE p.todas = 1) AS aprovadas
FROM chamadas c
LEFT JOIN por_chamada p ON p.chamada_id = c.id
GROUP BY c.versao;
`,
            tests: [
              {
                name: "v1 custa 70 com 1 aprovada, v2 custa 27 com 1",
                hint: "94 é a junção multiplicando. 64 é a junção multiplicando e perdendo. Resuma `rotulos` para uma linha por chamada antes de juntar.",
                rows: [
                  ["v1", 70, 1],
                  ["v2", 27, 1],
                ],
              },
              {
                name: "uma terceira pessoa rotulou, e uma opinião mudou o placar",
                hint: "Basta um 0 para a chamada não ser aprovada. `MIN(certo)` diz isso.",
                stdin:
                  "INSERT INTO rotulos VALUES (1, 'caio', 1), (6, 'caio', 1), (7, 'bia', 0), (3, 'ana', 1), (3, 'caio', 1)",
                rows: [
                  ["v1", 70, 2],
                  ["v2", 27, 0],
                ],
              },
              {
                name: "sem rótulo nenhum, o custo continua igual",
                hint: "O `JOIN` comum some com quem não tem par. E uma soma sem nenhuma linha dá `NULL`; a contagem dá 0.",
                stdin: "DELETE FROM rotulos",
                rows: [
                  ["v1", 70, 0],
                  ["v2", 27, 0],
                ],
              },
            ],
            hints: [
              "Comece pela etapa `por_chamada`: `SELECT chamada_id, ... FROM rotulos GROUP BY chamada_id`.",
              "Que resumo de uma lista de zeros e uns só dá 1 quando todos são 1?",
              "Depois, `LEFT JOIN` com a etapa, para a chamada sem rótulo continuar no custo.",
            ],
            explain:
              "Agora há no máximo uma linha da direita para cada chamada, e a soma da esquerda não tem como mudar. Faça a prova: a soma de `custo` na tabela original é 97, e a da coluna do seu resultado também, 70 mais 27.",
          },
        },
      ],
    },
    {
      id: "o-percentil-com-janela",
      title: "O percentil com janela",
      covers: ["ae-sql-para-investigar-chamadas--percentil-com-janela"],
      blocks: [
        {
          k: "texto",
          text: "A média esconde a cauda, e o que irrita cliente é a cauda. O percentil 95 é a menor demora que cobre pelo menos 95% das chamadas: ponha em ordem, e pegue a primeira cuja posição chega a `0.95 * n`. Para numerar as linhas sem juntá-las, existe a função de janela. Ela calcula olhando um grupo e devolve um valor em cada linha.",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "A posição de cada demora, dentro da versão",
          code: `SELECT versao, ms,
       ROW_NUMBER() OVER (PARTITION BY versao ORDER BY ms) AS posicao,
       COUNT(*) OVER (PARTITION BY versao) AS n
FROM chamadas
ORDER BY versao, ms;`,
          notes: [
            {
              from: 2,
              text: "`PARTITION BY` recomeça a numeração em cada versão. O `ORDER BY` de dentro diz a ordem da contagem.",
            },
            { from: 3, text: "O total da versão, repetido em cada linha." },
          ],
          output: `versao   ms   posicao  n
------  ----  -------  -
v1       800        1  6
v1       900        2  6
v1      1000        3  6
v1      1100        4  6
v1      2100        5  6
v1      5000        6  6
v2       300        1  4
v2      1300        2  4
v2      1500        3  4
v2      1700        4  4`,
        },
        {
          k: "texto",
          text: "Na v1, `0.95 * 6` dá 5,7, e a primeira posição que alcança isso é a 6: 5.000 ms. Com tão poucas linhas, o percentil 95 é sempre o maior valor. Ele começa a dizer algo com algumas dezenas de chamadas, e por isso `n` aparece ao lado.",
        },
        {
          k: "texto",
          text: "O filtro pela posição tem de ficar numa etapa seguinte, porque a janela é calculada depois do `WHERE`. Quando essa etapa ainda precisa de todas as linhas para outra conta, troque o `WHERE` por `FILTER`, que vale para qualquer resumo: `MIN(ms) FILTER (WHERE posicao >= 0.95 * n)` escolhe as linhas só para aquela coluna. No PostgreSQL, `percentile_disc(0.95) WITHIN GROUP (ORDER BY ms)` faz o trabalho pronto e dá o mesmo resultado. Fazer à mão uma vez serve para saber o que ele responde.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "complete-o-percentil",
            title: "Complete o percentil",
            level: "pratica",
            prompt:
              "Complete a consulta que devolve o percentil 95 da demora de cada versão, pela definição acima.",
            lang: "sql",
            template: `WITH numeradas AS (
  SELECT versao, ms,
         ROW_NUMBER() OVER (PARTITION BY {{1}} ORDER BY {{2}}) AS posicao,
         COUNT(*) OVER (PARTITION BY versao) AS n
  FROM chamadas
)
SELECT versao, {{3}}(ms) AS p95
FROM numeradas
WHERE posicao {{4}} 0.95 * n
{{5}} BY versao;`,
            blanks: [
              { accept: ["versao"], ignoreCase: true },
              { accept: ["ms", "ms ASC"], ignoreCase: true },
              { accept: ["MIN"], ignoreCase: true },
              { accept: [">="] },
              { accept: ["GROUP"], ignoreCase: true },
            ],
            hints: [
              "A numeração recomeça em cada versão e segue a demora, da menor para a maior.",
              "Sobram as posições que já alcançaram 95%. Dessas, qual demora você quer?",
            ],
            explain:
              "O filtro deixa só o fim da fila, e `MIN` pega o começo desse fim. Com `>` no lugar de `>=`, uma versão com 20 chamadas pularia da posição 19 para a 20, e o percentil viraria o máximo. O erro só aparece quando `0.95 * n` dá um número inteiro, então teste com 20 ou 40 linhas.",
          },
        },
      ],
    },
    {
      id: "do-arquivo-ao-banco",
      title: "Do arquivo ao banco",
      covers: [
        "ae-sql-para-investigar-chamadas--do-arquivo-ao-banco",
        "ae-sql-para-investigar-chamadas--valor-por-parametro",
      ],
      blocks: [
        {
          k: "texto",
          text: "Até aqui as tabelas já existiam. Quem as cria é `CREATE TABLE`, com o nome e o tipo de cada coluna, e quem grava é `INSERT INTO`. `PRIMARY KEY` marca a chave primária. Os registros da aula de arquivos entram num banco SQLite, que é um arquivo só, com o módulo `sqlite3` do Python. `executemany` insere uma lista de linhas, e `commit` confirma. Sem ele, a gravação nunca aconteceu:",
        },
        {
          k: "codigo",
          lang: "python",
          title: "O banco que esqueceu tudo",
          code: `import sqlite3

banco = sqlite3.connect("ensaio.db")
banco.execute("CREATE TABLE IF NOT EXISTS chamadas (id INTEGER PRIMARY KEY, ms INTEGER)")
banco.executemany("INSERT INTO chamadas VALUES (?, ?)", [(1, 812), (2, 2140)])
print("antes de fechar:", banco.execute("SELECT COUNT(*) FROM chamadas").fetchone()[0])
banco.close()

banco = sqlite3.connect("ensaio.db")
print("depois de abrir:", banco.execute("SELECT COUNT(*) FROM chamadas").fetchone()[0])
banco.close()`,
          notes: [
            { from: 5, text: "Cada `?` recebe um valor da linha, na ordem." },
            { from: 6, text: "`fetchone()` traz uma linha; `[0]` é a primeira coluna dela." },
            { from: 7, text: "Fechou sem `banco.commit()`: as duas linhas se perderam." },
          ],
          output: `antes de fechar: 2
depois de abrir: 0`,
        },
        {
          k: "texto",
          text: "Dentro do programa parecia certo, porque quem escreveu enxerga a própria mudança antes de confirmar. A conferência que vale é a de fora: abra de novo, conte e compare com o arquivo. E prepare a segunda execução, porque ela vai acontecer. Com `id` como chave primária, carregar o mesmo arquivo outra vez levanta `IntegrityError`. Acrescente `ON CONFLICT(id) DO NOTHING` ao `INSERT`, e o que já está lá é pulado.",
        },
        {
          k: "terminal",
          title: "A conferência de fora, com o programa `sqlite3`",
          lines: [
            { cmd: "wc -l chamadas.jsonl" },
            { out: "5000 chamadas.jsonl" },
            { cmd: 'sqlite3 triagem.db "SELECT COUNT(*) FROM chamadas"' },
            { out: "4988" },
          ],
        },
        {
          k: "texto",
          text: "Sem o programa `sqlite3` na máquina, `python -m sqlite3 triagem.db` e a mesma pergunta entre aspas dão o mesmo número, do Python 3.12 em diante. Aqui faltam 12. Podem ser as linhas tortas que a leitura separou, e aí a conta fecha com o arquivo delas. Podem ser registros com `id` repetido, que o `DO NOTHING` pulou em silêncio. Enquanto você não souber qual dos dois, nenhuma taxa calculada ali vale.",
        },
        {
          k: "texto",
          text: "O `?` faz mais do que poupar aspas. Ele manda a consulta e o valor em separado. Quem cola o texto na consulta deixa quem digitou mudar a pergunta:",
        },
        {
          k: "codigo",
          lang: "python",
          title: "Uma busca por versão, dois jeitos",
          code: `import sqlite3

banco = sqlite3.connect(":memory:")
banco.execute("CREATE TABLE chamadas (id INTEGER, versao TEXT)")
banco.executemany("INSERT INTO chamadas VALUES (?, ?)", [(1, "v1"), (2, "v1"), (3, "v2")])

digitado = "v1' OR '1'='1"
print(banco.execute(f"SELECT id FROM chamadas WHERE versao = '{digitado}'").fetchall())
print(banco.execute("SELECT id FROM chamadas WHERE versao = ?", (digitado,)).fetchall())`,
          notes: [
            { from: 3, text: "`:memory:` cria um banco que some no fim. Bom para testes." },
            { from: 8, text: "A aspa fechou o texto, e o resto virou parte da pergunta." },
            { from: 9, text: "A vírgula importa: `(digitado,)` é uma sequência de um valor só." },
          ],
          output: `[(1,), (2,), (3,)]
[]`,
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            id: "carregar-e-buscar",
            title: "Carregar e buscar",
            level: "pratica",
            runtime: "python",
            prompt:
              "`REGISTROS` é uma lista de dicionários com `id`, `versao`, `motivo`, `ms` e `custo`; o `motivo` pode faltar. Conserte as duas funções:\n- `carregar(caminho, registros)` cria a tabela se preciso, grava tudo e devolve quantas linhas a tabela tem. Os dados continuam lá depois de fechar. Motivo que falta vira nulo. Carregar o mesmo registro de novo não quebra nem duplica;\n- `ids_da_versao(caminho, versao)` devolve a lista de `id` daquela versão, em qualquer ordem. O texto em `versao` pode ter aspas.",
            setup: BANCO_PY,
            starter: `import sqlite3

CRIAR = """CREATE TABLE IF NOT EXISTS chamadas (
  id INTEGER PRIMARY KEY, versao TEXT NOT NULL, motivo TEXT,
  ms INTEGER NOT NULL, custo INTEGER NOT NULL)"""


def carregar(caminho, registros):
    banco = sqlite3.connect(caminho)
    banco.execute(CRIAR)
    for r in registros:
        banco.execute(
            f"INSERT INTO chamadas VALUES "
            f"({r['id']}, '{r['versao']}', '{r.get('motivo')}', {r['ms']}, {r['custo']})"
        )
    total = banco.execute("SELECT COUNT(*) FROM chamadas").fetchone()[0]
    banco.close()
    return total


def ids_da_versao(caminho, versao):
    banco = sqlite3.connect(caminho)
    linhas = banco.execute(f"SELECT id FROM chamadas WHERE versao = '{versao}'").fetchall()
    banco.close()
    return [linha[0] for linha in linhas]


print("gravadas:", carregar("triagem.db", REGISTROS))
print("da v1:", ids_da_versao("triagem.db", "v1"))
`,
            solution: `import sqlite3

CRIAR = """CREATE TABLE IF NOT EXISTS chamadas (
  id INTEGER PRIMARY KEY, versao TEXT NOT NULL, motivo TEXT,
  ms INTEGER NOT NULL, custo INTEGER NOT NULL)"""


def carregar(caminho, registros):
    linhas = [(r["id"], r["versao"], r.get("motivo"), r["ms"], r["custo"]) for r in registros]
    banco = sqlite3.connect(caminho)
    try:
        banco.execute(CRIAR)
        banco.executemany(
            "INSERT INTO chamadas VALUES (?, ?, ?, ?, ?) ON CONFLICT(id) DO NOTHING", linhas
        )
        banco.commit()
        return banco.execute("SELECT COUNT(*) FROM chamadas").fetchone()[0]
    finally:
        banco.close()


def ids_da_versao(caminho, versao):
    banco = sqlite3.connect(caminho)
    try:
        linhas = banco.execute(
            "SELECT id FROM chamadas WHERE versao = ? ORDER BY id", (versao,)
        ).fetchall()
    finally:
        banco.close()
    return [linha[0] for linha in linhas]


print("gravadas:", carregar("triagem.db", REGISTROS))
print("da v1:", ids_da_versao("triagem.db", "v1"))
`,
            tests: [
              {
                name: "as quatro linhas continuam lá depois de fechar",
                hint: "A função devolveu 4, e o banco reaberto está vazio? Faltou `commit`.",
                expr: "_contagens(_novo(), REGISTROS)",
                expect: "(4, 4)",
              },
              {
                name: "motivo que falta vira nulo, e não a palavra None",
                hint: "Entre aspas, `None` vira texto. Com `?`, o Python entrega um nulo de verdade.",
                expr: "(carregar(_novo(), REGISTROS), [linha[2] for linha in _linhas('prova.db')])[1]",
                expect: "['fim', 'corte', None, 'fim']",
              },
              {
                name: "carregar de novo não quebra nem duplica, e o registro novo entra",
                hint: "`ON CONFLICT(id) DO NOTHING` no fim do `INSERT` pula o que já existe. O total devolvido é o da tabela, e não o da lista que chegou.",
                expr: `(carregar(_novo(), REGISTROS), carregar("prova.db", REGISTROS), carregar("prova.db", [{"id": 9, "versao": "v2", "motivo": "fim", "ms": 1, "custo": 1}]))`,
                expect: "(4, 4, 5)",
              },
              {
                name: "arquivo que cresceu: pula os que já estavam e grava os novos",
                hint: "Um `IntegrityError` no meio do lote não pode levar as linhas novas junto. `ON CONFLICT(id) DO NOTHING` decide linha por linha.",
                expr: `(carregar(_novo(), REGISTROS[:2]), carregar("prova.db", REGISTROS), len(_linhas("prova.db")))`,
                expect: "(2, 4, 4)",
              },
              {
                name: "nome de versão com aspas entra e é encontrado",
                hint: "Uma aspa dentro do texto quebra a consulta colada. O `?` não se importa com o conteúdo.",
                expr: `(carregar(_novo(), [{"id": 1, "versao": "d'água", "ms": 5, "custo": 1}]), list(ids_da_versao("prova.db", "d'água")))`,
                expect: "(1, [1])",
              },
              {
                name: "a busca devolve só a versão pedida",
                hint: "Quem digita `v1' OR '1'='1` não pode receber a tabela inteira.",
                expr: `(carregar(_novo(), REGISTROS[::-1]), sorted(ids_da_versao("prova.db", "v1")), list(ids_da_versao("prova.db", "v1' OR '1'='1")), list(ids_da_versao("prova.db", "v9")))[1:]`,
                expect: "([1, 2, 3], [], [])",
              },
            ],
            hints: [
              "Troque cada valor colado por `?` e entregue os valores como segundo argumento.",
              "`banco.commit()` vai depois de gravar e antes de fechar.",
              'O motivo opcional sai de `r.get("motivo")`, que dá `None` quando falta.',
            ],
            explain:
              "O ponto de partida devolvia 4 e não gravava nada: a contagem foi feita antes de fechar, pela mesma conexão. Confira por outra. Repare também no `try` com `finally`: se uma linha vier torta, o banco fecha sem `commit`, e nenhuma metade do arquivo fica gravada. Corrija a linha e rode de novo.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "codigo",
    id: "qual-versao-fica",
    title: "Qual versão fica?",
    level: "desafio",
    runtime: "sql",
    prompt:
      "A loja vai decidir qual versão fica. Devolva uma linha por versão que tenha chamadas, com seis colunas nesta ordem:\n- `versao` e `chamadas`, o total de chamadas dela;\n- `taxa_falha`: a parte que não terminou em `fim`, contando a que ficou sem motivo, com `ROUND(..., 3)`;\n- `p95`: o percentil 95 de `ms`, a menor demora cuja posição é pelo menos `0.95 * n`;\n- `por_resolvida`: o custo de todas as chamadas dividido pelas tarefas resolvidas, com `ROUND(..., 2)`. Tarefa resolvida tem ao menos uma chamada em `fim` e conta uma vez. Sem nenhuma, mostre `NULL`;\n- `aprovadas`: as chamadas rotuladas em que ninguém marcou 0.\nA ordem das linhas não importa. Os dados são inventados.",
    setup: BANCO,
    starter: `SELECT c.versao,
       COUNT(*) AS chamadas,
       COUNT(*) FILTER (WHERE c.motivo <> 'fim') / COUNT(*) AS taxa_falha,
       MAX(c.ms) AS p95,
       AVG(c.custo) AS por_resolvida,
       SUM(r.certo) AS aprovadas
FROM chamadas c
LEFT JOIN rotulos r ON r.chamada_id = c.id
GROUP BY c.versao;
`,
    solution: `WITH opinioes AS (
  -- uma linha por chamada rotulada
  SELECT chamada_id, MIN(certo) AS todas
  FROM rotulos
  GROUP BY chamada_id
), numeradas AS (
  -- uma linha por chamada, com a posição dela na versão
  SELECT c.versao, c.tarefa_id, c.motivo, c.ms, c.custo, o.todas,
         ROW_NUMBER() OVER (PARTITION BY c.versao ORDER BY c.ms) AS posicao,
         COUNT(*) OVER (PARTITION BY c.versao) AS n
  FROM chamadas c
  LEFT JOIN opinioes o ON o.chamada_id = c.id
)
-- uma linha por versão
SELECT versao,
       COUNT(*) AS chamadas,
       ROUND(1.0 * COUNT(*) FILTER (WHERE motivo IS DISTINCT FROM 'fim') / COUNT(*), 3) AS taxa_falha,
       MIN(ms) FILTER (WHERE posicao >= 0.95 * n) AS p95,
       ROUND(1.0 * SUM(custo)
             / NULLIF(COUNT(DISTINCT tarefa_id) FILTER (WHERE motivo = 'fim'), 0), 2) AS por_resolvida,
       COUNT(*) FILTER (WHERE todas = 1) AS aprovadas
FROM numeradas
GROUP BY versao;
`,
    tests: [
      {
        name: "o quadro das dez chamadas",
        hint: "Compare coluna por coluna com as contas da aula: 2 falhas em 6, 5.000 ms, 70 créditos por 4 tarefas, 1 aprovada.",
        rows: [
          ["v1", 6, 0.333, 5000, 17.5, 1],
          ["v2", 4, 0.25, 1700, 9, 1],
        ],
      },
      {
        name: "uma versão com 40 chamadas: o percentil deixa de ser o máximo",
        hint: "As demoras vão de 100 a 4.000. A posição 38 é a primeira que chega a `0.95 * 40`.",
        stdin: QUARENTA,
        rows: [
          ["v1", 6, 0.333, 5000, 17.5, 1],
          ["v2", 4, 0.25, 1700, 9, 1],
          ["v3", 40, 0, 3800, 5, 0],
        ],
      },
      {
        name: "uma versão em que nada deu certo",
        hint: "Sem tarefa resolvida, a coluna fica nula, e a versão continua no quadro com taxa 1.",
        stdin:
          "INSERT INTO versoes VALUES ('v3', 'modelo-a', '2026-04-01'); INSERT INTO chamadas VALUES (11, 10, 'v3', 'recusa', 40, 0, 200, 3), (12, 11, 'v3', NULL, 40, NULL, 5000, 3)",
        rows: [
          ["v1", 6, 0.333, 5000, 17.5, 1],
          ["v2", 4, 0.25, 1700, 9, 1],
          ["v3", 2, 1, 5000, null, 0],
        ],
      },
      {
        name: "mais rótulos e uma tarefa respondida duas vezes",
        hint: "Rótulo a mais não muda total, taxa nem custo. Tarefa com dois finais bons conta uma vez só. Se o `p95` sumiu, a posição não anda no empate: numere com `ROW_NUMBER`.",
        stdin:
          "INSERT INTO rotulos VALUES (1, 'caio', 1), (3, 'ana', 1), (7, 'bia', 0); INSERT INTO chamadas VALUES (11, 9, 'v2', 'fim', 40, 30, 1700, 6)",
        rows: [
          ["v1", 6, 0.333, 5000, 17.5, 2],
          ["v2", 5, 0.2, 1700, 11, 0],
        ],
      },
    ],
    hints: [
      "Resuma os rótulos numa etapa e numere as demoras em outra. A última etapa só agrupa por versão.",
      "Na etapa que numera, junte os rótulos já resumidos com `LEFT JOIN`. Continua uma linha por chamada, e `MIN(ms) FILTER (...)` tira o percentil sem perder as outras.",
      "`COUNT(DISTINCT tarefa_id) FILTER (WHERE motivo = 'fim')` conta cada tarefa resolvida uma vez.",
    ],
    explain:
      "A v2 gasta cerca de metade por tarefa resolvida, falha menos e tem a cauda mais curta. Você ficaria com ela? Com quatro chamadas, ainda não dá para dizer: uma recusa a mais levaria a taxa de 25% para 40%. O quadro está certo, e o que falta é volume. Guarde esta consulta e o banco de dez linhas juntos. Sempre que alguém mexer nela, os números que você conferiu no papel dizem se ela continua respondendo à mesma pergunta.",
  },
  recap: [
    "Antes de consultar, diga o que é uma linha. Depois de cada etapa, diga de novo.",
    "Divida com `1.0 *` e use `IS DISTINCT FROM` quando o motivo pode ser nulo.",
    "Junção pode multiplicar e perder linhas ao mesmo tempo. Compare contagem e soma com as de antes.",
    "Resuma para uma linha por chamada e só então junte. `WITH` dá nome a cada etapa.",
    "Percentil: numere com janela, e pegue a menor demora com posição a partir de `0.95 * n`.",
    "Valor entra por `?`, gravação termina em `commit`, e a contagem se confere com o banco reaberto.",
  ],
};
