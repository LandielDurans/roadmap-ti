import type { Lesson } from "@/domain/lesson";

const TABELA =
  "CREATE TABLE emprestimo (id INTEGER PRIMARY KEY, casa TEXT NOT NULL, ferramenta TEXT NOT NULL, saiu TEXT NOT NULL, prazo TEXT NOT NULL, voltou TEXT);";

/** Dez saídas em março, uma em fevereiro e uma no primeiro dia de abril. */
const MARCO = `${TABELA}
INSERT INTO emprestimo VALUES
  (1,'Centro','furadeira','2026-03-02','2026-03-09','2026-03-06'),(2,'Barra','escada','2026-03-03','2026-03-10','2026-03-10'),
  (3,'Barra','lixadeira','2026-03-05','2026-03-12','2026-03-15'),(4,'Ilha','escada','2026-03-09','2026-03-16',NULL),
  (5,'Centro','escada','2026-03-12','2026-03-19','2026-03-18'),(6,'Barra','furadeira','2026-03-16','2026-03-23','2026-03-20'),
  (7,'Centro','furadeira','2026-03-20','2026-03-27','2026-03-30'),(8,'Ilha','lixadeira','2026-03-24','2026-03-31','2026-03-28'),
  (9,'Barra','escada','2026-03-30','2026-04-06',NULL),(10,'Centro','lixadeira','2026-03-31','2026-04-07','2026-04-02'),
  (11,'Ilha','furadeira','2026-04-01','2026-04-08','2026-04-03'),(12,'Barra','escada','2026-02-27','2026-03-06','2026-03-05');`;

/** Como o .import do SQLite deixa um .csv: coluna sem tipo, tudo texto, e o vazio como ''. */
const IMPORTADA = `CREATE TABLE multa (socio, valor, paga_em);
INSERT INTO multa VALUES
  ('S-1','9','2026-03-10'),('S-2','10,5',''),('S-3','100',''),('S-4','8',''),('S-5','30','2026-03-12'),('S-6','25,5','  ');`;

const EMPRESTIMOS = `${TABELA}
INSERT INTO emprestimo VALUES
  (1,'Centro','furadeira','2026-03-01','2026-03-08','2026-03-05'),(2,'Centro','furadeira','2026-03-02','2026-03-09','2026-03-12'),
  (3,'Barra','furadeira','2026-03-10','2026-03-17','2026-03-17'),(4,'Barra','escada','2026-03-03','2026-03-10','2026-03-04'),
  (5,'Centro','escada','2026-03-05','2026-03-12',NULL),(6,'Barra','escada','2026-03-11','2026-03-18','2026-03-20'),
  (7,'Mirante','escada','2026-03-12','2026-03-19','2026-03-15'),(8,'Mirante','betoneira','2026-03-01','2026-03-08','2026-03-16'),
  (9,'Mirante','betoneira','2026-03-20','2026-04-05',NULL),(10,'Barra','betoneira','2026-03-15','2026-03-22',NULL),
  (11,'Centro','serra','2026-03-02','2026-03-09','2026-03-22');`;

export const lesson: Lesson = {
  topicId: "an-da-dinamica-ao-sql",
  opening:
    "Segunda-feira, alguém da direção responde ao seu resumo com uma linha: “esse total é só de março ou já tem abril?”. Você abre a tabela dinâmica, clica no filtro, rola a lista de datas e tenta lembrar o que estava marcado na sexta. A pergunta inteira cabia em cinco linhas de texto, que poderiam ter ido junto com o número. Hoje você escreve essas linhas.",
  goal: "No fim você lê e escreve em SQL os resumos que já fazia arrastando campos, separa filtro de linha de filtro de resumo, trata um `.csv` recém-importado e confere a consulta contra a planilha.",
  chapters: [
    {
      id: "a-mesma-pergunta-por-escrito",
      title: "A mesma pergunta, por escrito",
      covers: ["an-da-dinamica-ao-sql--por-que-escrever", "an-da-dinamica-ao-sql--lado-a-lado"],
      blocks: [
        {
          k: "texto",
          text: "Quantos empréstimos cada casa fez em março? Na dinâmica são três gestos: `casa` em linhas, contagem em valores, filtro no mês. Uma consulta é um texto que pede a mesma coisa a um banco de dados. SQL é a linguagem desse texto:",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "Saídas de março, por casa",
          code: `SELECT casa, COUNT(*) AS saidas
FROM emprestimo
WHERE saiu >= '2026-03-01' AND saiu < '2026-04-01'
GROUP BY casa
ORDER BY saidas DESC, casa;`,
          notes: [
            {
              from: 1,
              text: "O que mostrar: a casa e uma contagem, que passa a se chamar `saidas`.",
            },
            { from: 2, text: "De que tabela." },
            { from: 3, text: "Que linhas entram: de 1º de março até antes de 1º de abril." },
            { from: 4, text: "Um grupo para cada casa." },
            { from: 5, text: "Da maior contagem para a menor. No empate, pelo nome." },
          ],
          output: `casa   | saidas
-------+-------
Barra  | 4
Centro | 4
Ilha   | 2`,
        },
        {
          k: "texto",
          text: "A resposta à direção está na terceira linha, à vista de todos. É esse o ganho: o texto fica guardado, outra pessoa revisa sem abrir seu arquivo, e amanhã ele roda igual. O preço é ser exato. Um nome de coluna errado, e não vem resposta nenhuma. Texto e data vão entre aspas simples, a data na ordem ano, mês e dia. E `'barra'` não acha `Barra`: maiúscula conta no que está entre aspas, e não conta nas palavras da linguagem.",
        },
        {
          k: "texto",
          text: "Um `SELECT` só lê: não grava, não muda e não apaga, então você pode errar à vontade. A única exceção desta aula aparece quando você arrumar a sua cópia de um arquivo importado. E a planilha não sai de cena: é com ela que você vai conferir se a consulta diz a verdade.",
        },
      ],
    },
    {
      id: "cada-caixa-vira-uma-parte",
      title: "Cada caixa vira uma parte",
      covers: ["an-da-dinamica-ao-sql--cada-caixa-uma-clausula"],
      blocks: [
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "da-caixa-para-o-texto",
            title: "Da caixa para o texto",
            level: "aquecimento",
            prompt:
              "Volte à consulta das saídas de março e ligue cada gesto da tabela dinâmica à parte que faz o mesmo serviço.",
            pairs: [
              { left: "Escolher o intervalo de origem", right: "`FROM emprestimo`" },
              { left: "Marcar só março no filtro", right: "`WHERE saiu >= …`" },
              { left: "Arrastar um campo para Linhas", right: "`GROUP BY casa`" },
              { left: "Pôr a contagem em Valores", right: "`COUNT(*)`" },
              { left: "Dar outro título à coluna", right: "`AS saidas`" },
              { left: "Classificar do maior para o menor", right: "`ORDER BY saidas DESC`" },
            ],
            hints: [
              "`GROUP BY` quer dizer agrupar por, `ORDER BY`, ordenar por, e `AS`, como.",
              "O filtro escolhe as linhas antes de qualquer conta.",
            ],
            explain:
              "O campo de Linhas aparece duas vezes na consulta: no `GROUP BY`, que forma os grupos, e no `SELECT`, que mostra o nome de cada um. Sem ele no `SELECT`, você receberia 4, 4 e 2 sem saber de quem.",
          },
        },
        {
          k: "texto",
          text: "Em Valores você escolhia entre contagem, soma e média. Aqui são `COUNT`, `SUM` e `AVG`, de average, média em inglês. Dentro dos parênteses cabe uma conta. Para os dias que uma ferramenta passou fora, subtraia as datas, depois de passar cada uma por `julianday`, que a transforma num número de dias:",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "Quanto tempo cada ferramenta fica fora",
          code: `SELECT ferramenta,
       ROUND(AVG(
         julianday(voltou) - julianday(saiu)
       ), 1) AS dias
FROM emprestimo
WHERE saiu >= '2026-03-01' AND saiu < '2026-04-01'
GROUP BY ferramenta
ORDER BY ferramenta;`,
          output: `ferramenta | dias
-----------+-----
escada     | 6.5
furadeira  | 6
lixadeira  | 5.3`,
        },
        {
          k: "texto",
          text: "`ROUND(…, 1)` deixa uma casa decimal, com ponto no lugar da vírgula. Quatro escadas saíram em março e só duas voltaram. A média é das duas, porque `AVG` pula o que está vazio, como `MÉDIA` na planilha.",
        },
        {
          k: "texto",
          text: "Falta a caixa Colunas, e ela não tem tradução direta. Em vez de arrastar `ferramenta` e ganhar uma coluna para cada uma, você escreve uma conta por coluna, com o filtro dela junto: `COUNT(*) FILTER (WHERE ferramenta = 'escada') AS escada`. Dá mais trabalho, e uma ferramenta nova não aparece sozinha. Em troca, o relatório não muda de largura sem ninguém pedir.",
        },
        {
          k: "texto",
          text: "Um descuido passa calado aqui. Se você puser `ferramenta` no `SELECT` e deixar só `casa` no `GROUP BY`, o SQLite aceita e mostra uma ferramenta qualquer do grupo, ao lado da contagem de todas: `Barra`, `escada`, 4, quando só duas das quatro eram escadas. O PostgreSQL recusa. Regra para não cair: o que aparece solto no `SELECT` aparece também no `GROUP BY`.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "sql",
            id: "uma-conta-por-coluna",
            title: "Uma conta por coluna",
            level: "pratica",
            prompt:
              "Traduza esta tabela dinâmica:\n- filtro: saídas de março de 2026;\n- linhas: `ferramenta`;\n- colunas: `casa`, só Barra e Centro;\n- valores: contagem.\nDevolva três colunas, nesta ordem: a ferramenta, a contagem da Barra e a do Centro. Ferramenta que saiu em março só por outra casa aparece com 0 nas duas. A ordem das linhas é livre.",
            setup: MARCO,
            starter:
              "SELECT ferramenta, COUNT(*) AS barra\nFROM emprestimo\nWHERE casa = 'Barra'\nGROUP BY ferramenta;\n",
            solution:
              "SELECT ferramenta,\n       COUNT(*) FILTER (WHERE casa = 'Barra') AS barra,\n       COUNT(*) FILTER (WHERE casa = 'Centro') AS centro\nFROM emprestimo\nWHERE saiu >= '2026-03-01' AND saiu < '2026-04-01'\nGROUP BY ferramenta;\n",
            tests: [
              {
                name: "três ferramentas, duas casas",
                hint: "A Barra emprestou também uma escada em fevereiro, e ela não entra.",
                rows: [
                  ["escada", 2, 1],
                  ["furadeira", 1, 2],
                  ["lixadeira", 1, 1],
                ],
              },
              {
                name: "bordas do mês e uma ferramenta de outra casa",
                hint: "Entraram uma saída em 31 de março, uma em 1º de abril, uma de março de 2025 e uma trena, que só a Ilha emprestou. Se a trena sumiu, a casa está no `WHERE` de fora.",
                stdin:
                  "INSERT INTO emprestimo VALUES (20,'Barra','furadeira','2026-03-31','2026-04-07',NULL),(21,'Centro','escada','2026-04-01','2026-04-08',NULL),(22,'Ilha','trena','2026-03-01','2026-03-08',NULL),(23,'Centro','escada','2025-03-10','2025-03-17','2025-03-12')",
                rows: [
                  ["escada", 2, 1],
                  ["furadeira", 2, 2],
                  ["lixadeira", 1, 1],
                  ["trena", 0, 0],
                ],
              },
            ],
            hints: [
              "No `WHERE` de fora fica só o mês. A casa vai no filtro de cada conta.",
              "`COUNT(*) FILTER (WHERE casa = 'Barra') AS barra`, e outra igual para o Centro.",
            ],
            explain:
              "O `WHERE` de fora vale para a consulta inteira, e o que ele corta não volta em coluna nenhuma. O `FILTER` vale só para a conta em que está. É a diferença entre o filtro da dinâmica e uma coluna dela.",
          },
        },
      ],
    },
    {
      id: "filtrar-a-linha-ou-o-resumo",
      title: "Filtrar a linha ou o resumo",
      covers: ["an-da-dinamica-ao-sql--filtrar-grupo", "an-da-dinamica-ao-sql--ordem-e-desempate"],
      blocks: [
        {
          k: "texto",
          text: "“Só as casas com três saídas ou mais.” Olhe uma linha da tabela, a escada que a Ilha emprestou no dia 9. Dá para dizer se ela entra? Não, porque depende de quantas outras a Ilha tem. A condição é sobre o grupo, e o `WHERE` age antes de os grupos existirem. Se você insistir, o SQLite responde `misuse of aggregate: COUNT()`. O lugar dela é o `HAVING`, depois do agrupamento:",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "Casas com três saídas ou mais em março",
          code: `SELECT casa, COUNT(*) AS saidas
FROM emprestimo
WHERE saiu >= '2026-03-01' AND saiu < '2026-04-01'
GROUP BY casa
HAVING COUNT(*) >= 3
ORDER BY saidas DESC, casa;`,
          output: `casa   | saidas
-------+-------
Barra  | 4
Centro | 4`,
        },
        {
          k: "texto",
          text: "O mês continua no `WHERE`, porque cada linha sabe em que dia saiu. Na planilha, o `HAVING` é o filtro aplicado aos valores da dinâmica pronta.",
        },
        {
          k: "texto",
          text: "Agora o empate. Barra e Centro têm 4 saídas cada. Com `ORDER BY saidas DESC` e mais nada, este mesmo banco devolveu o Centro na frente. Com `casa` no fim, devolve a Barra. Nenhuma das respostas está errada: sem desempate, você não disse o que queria, e outro banco pode trocar as duas de lugar. Quem compara o relatório de hoje com o de ontem vê uma mudança que não houve. Sem `ORDER BY` nenhum, nem o maior primeiro está prometido.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "traducao-com-tres-erros",
            title: "Tradução com três erros",
            level: "pratica",
            prompt:
              "O pedido era: casas com três saídas ou mais em março de 2026, da que mais emprestou para a que menos emprestou, com empate pelo nome. Marque as linhas que não fazem o que foi pedido.",
            lang: "sql",
            code: `SELECT casa, COUNT(*) AS saidas
FROM emprestimo
WHERE saiu >= '2026-03-01' AND saiu <= '2026-04-01'
  AND COUNT(*) >= 3
GROUP BY casa
ORDER BY saidas, casa;`,
            lines: [3, 4, 6],
            hints: [
              "Leia a borda do mês em voz alta: que dias entram?",
              "Uma condição está no lugar errado, e uma palavra curta falta na ordem.",
            ],
            explain:
              "O `<=` deixa entrar o dia 1º de abril. A contagem precisa ir para um `HAVING`. E sem `DESC` a ordem é do menor para o maior. Só o segundo erro faz o banco reclamar. Os outros dois devolvem uma tabela bonita com a resposta de outra pergunta.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "ordenar",
            id: "a-ordem-de-escrever",
            title: "A ordem de escrever",
            level: "aquecimento",
            prompt:
              "Monte a consulta: ferramentas que a Barra emprestou pelo menos duas vezes, com a mais emprestada primeiro. As partes só são aceitas pelo banco numa ordem.",
            code: true,
            items: [
              "SELECT ferramenta, COUNT(*) AS saidas",
              "FROM emprestimo",
              "WHERE casa = 'Barra'",
              "GROUP BY ferramenta",
              "HAVING COUNT(*) >= 2",
              "ORDER BY saidas DESC, ferramenta;",
            ],
            hints: [
              "O que se decide olhando uma linha vem antes de agrupar.",
              "A ordenação é a última coisa, quando o resumo já está pronto.",
            ],
            explain:
              "Tirando o `SELECT`, que fica na frente, a escrita segue o caminho dos dados: pega a tabela, corta linhas, agrupa, corta grupos e ordena o que sobrou.",
          },
        },
      ],
    },
    {
      id: "quantos-o-que",
      title: "Quantos o quê?",
      covers: ["an-da-dinamica-ao-sql--tres-contagens"],
      blocks: [
        {
          k: "texto",
          text: "“Quantos em março?” Na dinâmica, a resposta dependia do campo que você soltava em Valores, e era fácil não notar. Escrita, a diferença aparece:",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "Dez, oito e três",
          code: `SELECT COUNT(*) AS saidas,
       COUNT(voltou) AS voltaram,
       COUNT(DISTINCT casa) AS casas
FROM emprestimo
WHERE saiu >= '2026-03-01' AND saiu < '2026-04-01';`,
          output: `saidas | voltaram | casas
-------+----------+------
10     | 8        | 3`,
        },
        {
          k: "texto",
          text: "`COUNT(*)` conta linhas. Com o nome de uma coluna, conta as linhas em que ela está preenchida, e duas ferramentas ainda não voltaram. Com `DISTINCT`, conta valores diferentes. São as três perguntas da sua primeira aula de dinâmica: quantas visitas, quantas com resposta e quanta gente. Antes de escrever, complete a frase “quantos…” com uma palavra só. Se ela for `casas`, `COUNT(*)` está errado.",
        },
        {
          k: "texto",
          text: "E, como você já viu na dinâmica, valores diferentes não se somam entre grupos. Três casas em março mais uma em abril não são quatro casas. Para o total dos dois meses, faça outra consulta com o período inteiro.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            id: "tres-numeros-por-ferramenta",
            title: "Três números por ferramenta",
            level: "pratica",
            prompt:
              "A tabela `ficha` tem as seis linhas do comentário. Escreva o que a consulta devolve, uma linha por linha do resultado, com as colunas separadas por `|` e sem espaços. A primeira começa por `escada|`.",
            lang: "sql",
            code: `-- ferramenta | casa   | voltou
-- escada     | Barra  | 2026-03-10
-- escada     | Ilha   | vazio
-- lixadeira  | Barra  | 2026-03-15
-- furadeira  | Barra  | vazio
-- escada     | Centro | 2026-03-18
-- lixadeira  | Ilha   | 2026-03-28

SELECT ferramenta, COUNT(*), COUNT(voltou), COUNT(DISTINCT casa)
FROM ficha
GROUP BY ferramenta
ORDER BY COUNT(*) DESC, ferramenta;`,
            accept: ["escada|3|2|3\nlixadeira|2|2|2\nfuradeira|1|0|1"],
            hints: [
              "Separe as linhas em três montes, um por ferramenta. Em cada monte, conte três coisas.",
              "A furadeira tem uma linha só, e ela não voltou.",
            ],
            explain:
              "A furadeira continua no resultado com zero devoluções, porque a linha dela existe. Se o `WHERE` pedisse só o que voltou, ela sumiria, e quem lê não saberia que há uma furadeira na rua.",
          },
        },
      ],
    },
    {
      id: "o-csv-que-chegou-como-texto",
      title: "O arquivo que chegou como texto",
      covers: ["an-da-dinamica-ao-sql--arquivo-importado"],
      blocks: [
        {
          k: "texto",
          text: "Na aula de importação, a planilha perguntava o que era número e o que era data. O SQLite, um banco que cabe num arquivo, não pergunta. O comando `.import --csv multa.csv multa` cria a tabela com tudo como texto, e a célula vazia vira um texto vazio. Se o arquivo separa por ponto e vírgula, acrescente `--colsep ';'`. Veja três multas, de 9, 10.5 e 100, a segunda ainda não paga:",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "Nenhum erro, duas respostas falsas",
          code: `SELECT MAX(valor) AS maior, COUNT(paga_em) AS pagas
FROM multa;`,
          output: `maior | pagas
------+------
9     | 3`,
        },
        {
          k: "texto",
          text: "Como texto, 9 é maior que 100, do mesmo jeito que “n” vem depois de “ba” no dicionário: compara-se a primeira letra. E um texto vazio não é ausência, então `COUNT` o conta como pagamento. Já `SUM(valor)` daria 119.5, certinho, porque para somar o SQLite converte. Uma conta certa ao lado de duas erradas é o que faz ninguém desconfiar.",
        },
        {
          k: "texto",
          text: "Onde você compara, ordena ou pega o maior, converta: `CAST(valor AS REAL)` lê o texto como número com casas. Onde a coluna pode faltar, procure o texto vazio: `TRIM(paga_em) = ''`, em que `TRIM` tira os espaços das pontas. Se for usar o arquivo muitas vezes, conserte de uma vez, na sua cópia: `UPDATE multa SET paga_em = NULL WHERE TRIM(paga_em) = '';`. `NULL` é o nome do vazio de verdade, e se procura com `paga_em IS NULL` ou, para os preenchidos, `paga_em IS NOT NULL`; com `=` ou `<>` ele não é achado nunca, e nada avisa. Esse é o comando que altera a tabela, a exceção prometida.",
        },
        {
          k: "texto",
          text: "Código também chegou como texto, e se compara com aspas: `id = '3'`. Sem elas, a resposta é nenhuma linha.",
        },
      ],
    },
    {
      id: "a-data-e-a-virgula-daqui",
      title: "A data e a vírgula daqui",
      covers: ["an-da-dinamica-ao-sql--data-e-virgula-do-arquivo"],
      blocks: [
        {
          k: "texto",
          text: "O arquivo que sai de uma planilha brasileira traz `05/03/2026` e `10,5`. O banco aceita os dois, como texto, e responde sem reclamar. Uma tabela com saídas em 28/02, 05/03 e 02/04 de 2026:",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "Da primeira à última saída",
          code: `SELECT MIN(saiu) AS primeira,
       MAX(saiu) AS ultima
FROM multa;`,
          output: `primeira   | ultima
-----------+-----------
02/04/2026 | 28/02/2026`,
        },
        {
          k: "texto",
          text: "A primeira data seria a de abril, e a última, a de fevereiro. A comparação foi pelo dia, que está na frente. O filtro de março, `saiu >= '2026-03-01' AND saiu < '2026-04-01'`, devolve zero linhas, quando deveria achar uma. O conserto é antes de exportar: na planilha, selecione as colunas de data e mude o formato para `AAAA-MM-DD`. Assim o texto fica na ordem do calendário. Depois rode `MIN` e `MAX` de cada data, sempre, e veja se são o começo e o fim que você esperava.",
        },
        {
          k: "texto",
          text: "A vírgula corta: `CAST('10,5' AS REAL)` devolve 10, porque a leitura para onde o número acaba. Troque-a por ponto com `REPLACE`, que recebe o texto, o que procurar e o que pôr no lugar: `CAST(REPLACE(valor, ',', '.') AS REAL)`. E se houver ponto de milhar, tire-o antes, com outro `REPLACE` por dentro. Sem isso, `1.250,50` vira 1.25, e a maior multa da casa passa a ser a menor.",
        },
        {
          k: "texto",
          text: "O DuckDB, outro banco que lê `.csv`, entende a data brasileira e já traz o vazio como `NULL`. O número ele também precisa que você explique, na leitura: `read_csv('arquivo.csv', decimal_separator = ',', thousands = '.')`.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "sql",
            id: "multa-que-veio-de-csv",
            title: "Multa que veio de um arquivo",
            level: "pratica",
            prompt:
              "Esta tabela acabou de ser importada: tudo é texto. O valor usa vírgula decimal e pode ter ponto de milhar, como `1.250,50`. Quem não pagou tem a data em branco, às vezes com espaços. Liste as multas acima de 10 reais que ainda não foram pagas, com duas colunas: o sócio e o valor, como número. Da maior para a menor; no empate, pelo sócio.",
            setup: IMPORTADA,
            starter:
              "SELECT socio, valor\nFROM multa\nWHERE valor > 10 AND paga_em IS NULL\nORDER BY valor DESC, socio;\n",
            solution:
              "SELECT socio, CAST(REPLACE(REPLACE(valor, '.', ''), ',', '.') AS REAL) AS reais\nFROM multa\nWHERE CAST(REPLACE(REPLACE(valor, '.', ''), ',', '.') AS REAL) > 10\n  AND TRIM(paga_em) = ''\nORDER BY reais DESC, socio;\n",
            tests: [
              {
                name: "três multas, a de 100 na frente",
                hint: "S-4 deve 8, abaixo do corte. S-2 deve 10,5, acima. S-6 tem dois espaços na data. Se nada veio, o vazio daqui não é `NULL`.",
                rows: [
                  ["S-3", 100],
                  ["S-6", 25.5],
                  ["S-2", 10.5],
                ],
                ordered: true,
              },
              {
                name: "uma multa com milhar, uma no limite e um empate",
                hint: "Entraram 1.250,50 e 1000. E uma de 10, que não é acima de 10. Se a maior virou 1.25, o ponto de milhar ficou.",
                stdin:
                  "INSERT INTO multa VALUES ('S-10','1000',''),('S-9','1.250,50',''),('S-8','10',''),('S-1','25,5',''),('S-7','300','2026-03-20')",
                rows: [
                  ["S-9", 1250.5],
                  ["S-10", 1000],
                  ["S-3", 100],
                  ["S-1", 25.5],
                  ["S-6", 25.5],
                  ["S-2", 10.5],
                ],
                ordered: true,
              },
            ],
            hints: [
              "Monte primeiro o número, de dentro para fora: tira o ponto, troca a vírgula, converte.",
              "`CAST(REPLACE(REPLACE(valor, '.', ''), ',', '.') AS REAL) AS reais`",
              "O número convertido é o que se mostra, o que se compara e o que se ordena. No SQLite, o apelido serve nos três lugares: `WHERE reais > 10`. A data em branco é `TRIM(paga_em) = ''`.",
            ],
            explain:
              "A consulta de partida não devolvia nada, e “ninguém deve” é uma resposta em que se acredita com prazer. Com arquivo importado, comece por `SELECT COUNT(*)` e olhe cinco linhas antes de confiar num resultado vazio. O apelido no `WHERE` é um costume do SQLite: em outros bancos, repita a conta.",
          },
        },
      ],
    },
    {
      id: "os-dois-lados-tem-de-bater",
      title: "Os dois lados têm de bater",
      covers: [
        "an-da-dinamica-ao-sql--a-mesma-resposta",
        "an-da-dinamica-ao-sql--onde-praticar",
        "an-da-dinamica-ao-sql--o-que-muda-entre-bancos",
      ],
      blocks: [
        {
          k: "texto",
          text: "A primeira versão de uma consulta é um palpite. Para conferir, monte a dinâmica sobre os mesmos dados e compare quatro coisas: quantas linhas tem o resumo, o total geral e duas células à sua escolha, uma grande e uma pequena. Se não baterem, procure nesta ordem: a borda da data e os cancelados, contagem de linhas contra valores diferentes, vazios, número ou data guardados como texto, e por fim se a origem é mesmo a mesma.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "dez-na-planilha-onze-no-banco",
            title: "Dez na planilha, onze no banco",
            level: "pratica",
            prompt:
              "A dinâmica diz que março teve 10 saídas. A consulta diz 11, com `WHERE saiu BETWEEN '2026-03-01' AND '2026-04-01'`. As duas leem a mesma lista, sem linhas vazias. `BETWEEN … AND …` quer dizer “entre… e…”, com as duas pontas dentro. O que aconteceu?",
            options: [
              {
                text: "A dinâmica juntou duas saídas iguais numa só linha do resumo",
                correct: false,
                feedback:
                  "Ela agrupa para mostrar, mas a contagem soma todas as linhas. Repetição não some.",
              },
              {
                text: "O banco contou uma saída que não tem data de volta",
                correct: false,
                feedback:
                  "As duas contagens incluem o que ainda não voltou: o filtro é pela saída.",
              },
              {
                text: "Entrou na consulta uma saída do dia 1º de abril",
                correct: true,
                feedback:
                  "O segundo limite entra junto. Por isso `saiu < '2026-04-01'` é mais seguro.",
              },
              {
                text: "O texto da data foi comparado como palavra, e saiu errado",
                correct: false,
                feedback:
                  "É comparado como texto, sim. Mas ano, mês e dia, nessa ordem e com zeros, ficam na ordem do calendário.",
              },
            ],
            hints: [
              "A diferença é de uma linha. Que linha a consulta aceita e o filtro do mês não?",
              "Quais são as pontas do intervalo?",
            ],
            explain:
              "A diferença estava na pergunta, e não no banco. Trocar por `'2026-03-31'` resolveria aqui e falharia no dia em que a coluna ganhasse hora: `2026-03-31 14:20` fica depois de `2026-03-31`. Com `<` e o primeiro dia do mês seguinte, funciona nos dois casos.",
          },
        },
        {
          k: "texto",
          text: "Para praticar, use os exercícios daqui, que rodam SQLite no seu navegador, ou instale o SQLite ou o DuckDB e abra um `.csv` seu. Se travar em filtro, junção ou grupo, a área de Banco de dados ensina a linguagem inteira. O que você precisa por enquanto é ler e escrever a pergunta.",
        },
        {
          k: "tabela",
          caption: "O que muda quando você copia uma consulta de outro banco",
          head: ["Para fazer", "SQLite", "PostgreSQL", "BigQuery"],
          rows: [
            [
              "Agrupar por mês",
              "`strftime('%Y-%m', saiu)`",
              "`date_trunc('month', saiu)`",
              "`DATE_TRUNC(saiu, MONTH)`",
            ],
            ["Contar com condição", "`FILTER (WHERE …)`", "`FILTER (WHERE …)`", "`COUNTIF(…)`"],
            ["Usar o apelido no `HAVING`", "Aceita", "Não aceita: repita a conta", "Aceita"],
          ],
        },
        {
          k: "texto",
          text: "Por isso, ao guardar uma consulta, anote na primeira linha em que banco ela roda. Um comentário começa com dois hifens e é ignorado: `-- SQLite, saídas de março por casa`. Aproveite e escreva a pergunta em português, a que a pessoa fez, para ninguém precisar deduzi-la do código.",
        },
      ],
    },
  ],
  challenge: {
    kind: "codigo",
    runtime: "sql",
    id: "a-dinamica-escrita",
    title: "A dinâmica, escrita",
    level: "desafio",
    prompt:
      "A direção quer saber que ferramentas passam mais tempo fora. Escreva uma consulta com uma linha por ferramenta e três colunas, nesta ordem: o nome, quantas vezes ela foi devolvida e a média de dias fora, com 1 casa decimal.\n- Só conta o que já voltou.\n- Só aparece ferramenta com duas devoluções ou mais.\n- A maior média vem primeiro. No empate, segue o nome.",
    setup: EMPRESTIMOS,
    starter: "SELECT ferramenta, COUNT(*) AS saidas\nFROM emprestimo\nGROUP BY ferramenta;\n",
    solution:
      "SELECT ferramenta, COUNT(*) AS devolvidas,\n       ROUND(AVG(julianday(voltou) - julianday(saiu)), 1) AS dias\nFROM emprestimo\nWHERE voltou IS NOT NULL\nGROUP BY ferramenta\nHAVING COUNT(*) >= 2\nORDER BY dias DESC, ferramenta;\n",
    tests: [
      {
        name: "furadeira e escada, nessa ordem",
        hint: "A escada saiu quatro vezes e voltou três. A betoneira saiu três vezes e voltou uma.",
        rows: [
          ["furadeira", 3, 7],
          ["escada", 3, 4.3],
        ],
        ordered: true,
      },
      {
        name: "uma ferramenta nova empata em 7 dias",
        hint: "Entrou um alicate com duas devoluções e um ainda fora, com a mesma média da furadeira. No empate, a ordem é a do nome.",
        stdin:
          "INSERT INTO emprestimo VALUES (20,'Ilha','alicate','2026-03-01','2026-03-08','2026-03-08'),(21,'Ilha','alicate','2026-03-02','2026-03-09','2026-03-09'),(22,'Ilha','alicate','2026-03-02','2026-03-09',NULL)",
        rows: [
          ["alicate", 2, 7],
          ["furadeira", 3, 7],
          ["escada", 3, 4.3],
        ],
        ordered: true,
      },
    ],
    hints: [
      "Separe as condições: “já voltou” se vê numa linha, e “duas devoluções ou mais” só se vê no grupo.",
      "`voltou IS NOT NULL` no `WHERE`, `COUNT(*) >= 2` no `HAVING`.",
      "Os dias: `ROUND(AVG(julianday(voltou) - julianday(saiu)), 1)`. A ordem: `ORDER BY dias DESC, ferramenta`.",
    ],
    explain:
      "A betoneira ficou de fora por ter uma devolução só, e ela levou 15 dias. Diga isso ao entregar, porque a direção pode querer saber dela. Outra coisa que a média não conta: as betoneiras que ainda estão na rua, porque só se mede o que voltou.",
  },
  recap: [
    "Filtro é `WHERE`, linhas é `GROUP BY`, valores é `COUNT`, `SUM` ou `AVG`; colunas vira uma conta com `FILTER` para cada uma.",
    "Condição que se vê numa linha vai no `WHERE`. Condição sobre o grupo vai no `HAVING`.",
    "Termine a ordem com um desempate, ou o relatório muda sem o dado mudar.",
    "`COUNT(*)` conta linhas, `COUNT(coluna)` conta preenchidos, `COUNT(DISTINCT coluna)` conta diferentes.",
    "`.csv` importado no SQLite chega como texto: exporte a data em `AAAA-MM-DD`, trate o vazio, a vírgula e o milhar, e confira com `MIN` e `MAX`.",
    "Confira contra a dinâmica: linhas, total e duas células.",
  ],
};
