import type { Lesson } from "@/domain/lesson";

// Gravadas fora de ordem e com `INT PRIMARY KEY`: assim a falta de `ORDER BY` ou de desempate aparece.
const RECEBIMENTOS = `CREATE TABLE recebimento (
  id INT PRIMARY KEY,
  apicultor TEXT NOT NULL,
  florada TEXT NOT NULL,
  quilos NUMERIC(6,1) NOT NULL,
  umidade NUMERIC(3,1),
  recebido_em DATE NOT NULL,
  pago BOOLEAN NOT NULL
);
INSERT INTO recebimento (id, apicultor, florada, quilos, umidade, recebido_em, pago) VALUES
  (6, 'Dito', 'marmeleiro', 30, 19.4, '2026-03-11', false),
  (3, 'Maria Alves', 'angico', 25, 20.6, '2026-03-09', false),
  (1, 'Zefa', 'marmeleiro', 42.5, 18.2, '2026-03-02', true),
  (5, 'Maria Alves', 'cipó-uva', 25, NULL, '2026-03-11', true),
  (2, 'Nonato', 'cipó-uva', 30, NULL, '2026-03-02', false),
  (4, 'Zefa', 'angico', 18, 20, '2026-03-09', true);`;

const COLHEITAS = `CREATE TABLE colheita (id INT PRIMARY KEY, apiario TEXT NOT NULL, quilos REAL NOT NULL, umidade REAL, colhida_em TEXT NOT NULL);
INSERT INTO colheita VALUES
  (1, 'Serra', 31.0, 18.2, '2026-03-02'), (5, 'Lajedo', 35.5, 20.6, '2026-03-09'),
  (3, 'Brejo', 40.0, 21.4, '2026-02-20'), (4, 'Brejo', 22.0, 20.0, '2026-03-11'),
  (2, 'Serra', 27.5, NULL, '2026-03-09'), (6, 'Lajedo', 19.0, NULL, '2026-02-27'),
  (7, 'Serra', 44.0, 22.1, '2026-03-15'), (8, 'Brejo', 29.0, 17.9, '2026-03-20');`;

export const lesson: Lesson = {
  topicId: "bd-perguntar-a-uma-tabela",
  opening:
    "O laboratório tem vaga para três análises hoje. Você pede ao banco os meles suspeitos, a resposta vem em um segundo, e três potes sobem no carro. À tarde, a responsável pergunta por um quarto pote, parado há uma semana, que ninguém tinha medido ainda. Você procura na lista e ele não está. Também não houve erro, nem aviso. Por que o banco não contou que tinha deixado alguém de fora?",
  goal: "No fim você escreve uma consulta que filtra com várias condições, trata o vazio, ordena com desempate e corta as primeiras linhas, e diz antes de rodar quem vai aparecer.",
  chapters: [
    {
      id: "pedir-colunas",
      title: "Pedir só o que interessa",
      covers: [
        "bd-perguntar-a-uma-tabela--colunas-e-apelido",
        "bd-perguntar-a-uma-tabela--comparacoes",
      ],
      blocks: [
        {
          k: "texto",
          text: "A aula inteira usa esta tabela de seis recebimentos inventados. Deixe-a à vista: quase todo exercício se confere com o dedo, linha por linha.",
        },
        {
          k: "tabela",
          caption: "Tabela `recebimento`: cada linha é um mel entregue no balcão",
          head: ["id", "apicultor", "florada", "quilos", "umidade", "recebido_em", "pago"],
          rows: [
            ["1", "Zefa", "marmeleiro", "42.5", "18.2", "2026-03-02", "sim"],
            ["2", "Nonato", "cipó-uva", "30", "vazio", "2026-03-02", "não"],
            ["3", "Maria Alves", "angico", "25", "20.6", "2026-03-09", "não"],
            ["4", "Zefa", "angico", "18", "20", "2026-03-09", "sim"],
            ["5", "Maria Alves", "cipó-uva", "25", "vazio", "2026-03-11", "sim"],
            ["6", "Dito", "marmeleiro", "30", "19.4", "2026-03-11", "não"],
          ],
        },
        {
          k: "texto",
          text: "Uma pergunta se chama consulta, e a menor delas tem duas partes: `SELECT` diz as colunas, `FROM` diz a tabela. A resposta também é uma grade, montada na hora. Nada muda na tabela guardada.",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "Escolher colunas e filtrar linhas",
          code: `SELECT id, apicultor AS quem, quilos
FROM recebimento
WHERE quilos >= 30;`,
          notes: [
            {
              from: 1,
              text: "Três colunas, nesta ordem. `AS quem` dá um apelido à coluna, que só vale neste resultado.",
            },
            { from: 3, text: "Fica quem cumpre a condição. As outras linhas não aparecem." },
          ],
          output: ` id |  quem  | quilos
----+--------+--------
  1 | Zefa   |   42.5
  2 | Nonato |   30.0
  6 | Dito   |   30.0
(3 rows)`,
        },
        {
          k: "texto",
          text: "`SELECT *` traz todas as colunas. Serve para espiar uma tabela que você não conhece. Num relatório, escreva os nomes: se alguém criar uma coluna amanhã, ela entra no fim, o `*` passa a trazê-la, e quem lia a última coluna passa a ler outra coisa.",
        },
        {
          k: "texto",
          text: "Os sinais de comparação são `=`, `<>` (diferente), `<`, `<=`, `>` e `>=`, sempre com o igual por último. O sinal se aprende num minuto. O que engana é a borda. “Até 20” e “abaixo de 20” só discordam sobre o mel que marcou 20 exatos, e aqui há um, o 4. Leia o pedido procurando esse caso. `BETWEEN 25 AND 30` inclui as duas pontas, como quem diz “de 25 a 30”.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "a-borda-do-pedido",
            title: "A borda do pedido",
            level: "aquecimento",
            prompt:
              "Cinco pedidos sobre a umidade chegaram por mensagem. Ligue cada um à condição que responde exatamente a ele.",
            pairs: [
              { left: "Os que passaram de 20", right: "`umidade > 20`" },
              { left: "De 20 para cima", right: "`umidade >= 20`" },
              { left: "No máximo 20", right: "`umidade <= 20`" },
              { left: "Os que nem chegaram a 20", right: "`umidade < 20`" },
              { left: "Entre 18 e 20, contando as pontas", right: "`umidade BETWEEN 18 AND 20`" },
            ],
            hints: [
              "Pergunte de cada pedido: o mel que marcou exatamente 20 entra ou fica de fora?",
              "“Passar de” e “nem chegar a” deixam o 20 de fora, cada um de um lado.",
            ],
            explain:
              "Quando o pedido é ambíguo, como “acima de 20 ou 20”, a pergunta de volta custa um minuto: e o que deu exatamente 20? Anote a resposta ao lado da consulta. Quem ler depois vai ter a mesma dúvida.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "sql",
            id: "o-que-falta-pagar",
            title: "O que falta pagar",
            level: "aquecimento",
            prompt:
              "O caixa vai começar pelos recebimentos maiores. Mostre `id`, `apicultor` e `quilos`, nesta ordem, dos recebimentos com 25 quilos ou mais que ainda não foram pagos. Para exigir duas condições, ligue uma à outra com `AND`. A coluna `pago` se compara com `false`.",
            setup: RECEBIMENTOS,
            starter: "SELECT id, apicultor, quilos\nFROM recebimento\nWHERE quilos > 25;\n",
            solution:
              "SELECT id, apicultor, quilos\nFROM recebimento\nWHERE quilos >= 25\n  AND pago = false;\n",
            tests: [
              {
                name: "Nonato, uma Maria Alves e Dito",
                hint: "Um dos três tem 25 quilos exatos. E quem já recebeu não entra.",
                rows: [
                  [2, "Nonato", 30],
                  [3, "Maria Alves", 25],
                  [6, "Dito", 30],
                ],
              },
              {
                name: "com recebimentos novos: 24,9 fica de fora, e pago também",
                hint: "Compare com 25, e não com o número que está na tabela hoje.",
                stdin:
                  "INSERT INTO recebimento VALUES (7, 'Iraci', 'angico', 24.9, 19, '2026-03-12', false), (8, 'Iraci', 'angico', 25, 19, '2026-03-12', true), (9, 'Zefa', 'angico', 40, 19, '2026-03-12', false)",
                rows: [
                  [2, "Nonato", 30],
                  [3, "Maria Alves", 25],
                  [6, "Dito", 30],
                  [9, "Zefa", 40],
                ],
              },
            ],
            hints: [
              "São duas mudanças: a borda do peso e uma segunda condição.",
              "`WHERE quilos >= 25 AND pago = false`.",
            ],
            explain:
              "O teste põe linhas novas na tabela porque uma consulta é uma pergunta que se repete toda semana, com dados que você não viu. A que só acerta as linhas de hoje ainda não está pronta.",
          },
        },
      ],
    },
    {
      id: "listas-e-pedacos",
      title: "Uma lista de valores, um pedaço de texto",
      covers: ["bd-perguntar-a-uma-tabela--lista-e-pedaco"],
      blocks: [
        {
          k: "texto",
          text: "Para aceitar vários valores, `IN` recebe a lista: `florada IN ('angico', 'marmeleiro')`. É o mesmo que perguntar duas vezes com “ou”, em menos espaço e sem risco de esquecer metade. Repare no que não funciona: `florada = 'angico' OR 'marmeleiro'` parece português, mas o lado direito do `OR` ficou sem pergunta. O PostgreSQL recusa com `invalid input syntax for type boolean`; o SQLite desta página aceita e devolve só o angico.",
        },
        {
          k: "texto",
          text: "`LIKE` procura um pedaço de texto com dois curingas: `%` vale por qualquer sequência, até nenhuma, e `_` vale por um caractere. `'Maria%'` é tudo que começa com Maria; `'%uva'`, o que termina em uva; `'%a%'`, o que tem um a em qualquer lugar.",
        },
        {
          k: "tabela",
          caption: "A mesma busca nos dois bancos",
          head: ["Condição", "PostgreSQL", "SQLite, o desta página"],
          rows: [
            ["`apicultor LIKE 'Maria%'`", "Recebimentos 3 e 5", "Recebimentos 3 e 5"],
            ["`apicultor LIKE 'maria%'`", "Nenhum", "Recebimentos 3 e 5"],
            ["`apicultor ILIKE 'maria%'`", "Recebimentos 3 e 5", "`ILIKE` não existe"],
            ["`florada = 'Angico'`", "Nenhum", "Nenhum"],
          ],
        },
        {
          k: "texto",
          text: "Maiúscula importa no `=` dos dois bancos e no `LIKE` do PostgreSQL. Lá, `ILIKE` é o jeito de ignorá-la. A primeira letra digitada errado não gera mensagem: gera uma lista vazia, que se confunde com “não há nenhum”. Antes de responder que não existe, busque um pedaço menor.",
        },
      ],
    },
    {
      id: "e-ou-e-parenteses",
      title: "O parêntese que muda a lista",
      covers: ["bd-perguntar-a-uma-tabela--e-ou-parenteses"],
      blocks: [
        {
          k: "texto",
          text: "Pedido: angico e marmeleiro que ainda não foram pagos. Traduzindo palavra por palavra sai a primeira consulta. Ela roda, e traz o recebimento 4, que já foi pago.",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "Sem parênteses",
          code: `SELECT id, florada, pago
FROM recebimento
WHERE florada = 'angico'
   OR florada = 'marmeleiro' AND pago = false;`,
          output: ` id |  florada   | pago
----+------------+------
  3 | angico     | f
  4 | angico     | t
  6 | marmeleiro | f
(3 rows)`,
        },
        {
          k: "texto",
          text: "O banco resolve o `AND` antes do `OR`, como a multiplicação vem antes da soma. Ele leu: angico de qualquer jeito, ou então marmeleiro que não foi pago. A quebra de linha engana o olho e não muda nada para o banco. O parêntese muda:",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "Com parênteses",
          code: `SELECT id, florada, pago
FROM recebimento
WHERE (florada = 'angico' OR florada = 'marmeleiro')
  AND pago = false;`,
          output: ` id |  florada   | pago
----+------------+------
  3 | angico     | f
  6 | marmeleiro | f
(2 rows)`,
        },
        {
          k: "texto",
          text: "Um hábito resolve de vez: apareceu `OR` junto com `AND`, ponha parênteses, mesmo quando achar que não precisa. Quem lê depois não terá de lembrar a regra.",
        },
        {
          k: "texto",
          text: "Negar tem a sua própria armadilha. “Nem angico nem marmeleiro” sai fácil como `florada <> 'angico' OR florada <> 'marmeleiro'`, e essa consulta devolve as seis linhas: o angico é diferente de marmeleiro, o marmeleiro é diferente de angico, todo mundo passa. Para barrar os dois, as duas recusas têm de valer juntas: `florada <> 'angico' AND florada <> 'marmeleiro'`, que devolve o 2 e o 5. Ou, sem pensar tanto, `florada NOT IN ('angico', 'marmeleiro')`.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            id: "quem-passa-sem-parenteses",
            title: "Quem passa sem os parênteses?",
            level: "pratica",
            prompt:
              "Use a tabela do começo da aula. Escreva o `id` de cada recebimento que esta consulta devolve, um por linha, do menor para o maior.",
            lang: "sql",
            code: `SELECT id
FROM recebimento
WHERE recebido_em = '2026-03-09'
   OR recebido_em = '2026-03-11' AND quilos >= 30;`,
            accept: ["3\n4\n6"],
            hints: [
              "Ponha você os parênteses no lugar em que o banco os vê: em volta do `AND`.",
              "O dia 9 entra inteiro, com qualquer peso. Do dia 11, só quem tem 30 quilos ou mais.",
            ],
            explain:
              "O 4 tem 18 quilos e passou, porque a condição do peso só vale para o dia 11. Se o pedido era “dos dias 9 e 11, os de 30 quilos ou mais”, a resposta certa seria só o 6.",
          },
        },
      ],
    },
    {
      id: "o-vazio-some-dos-dois-lados",
      title: "O vazio some dos dois lados",
      covers: ["bd-perguntar-a-uma-tabela--procurar-o-vazio"],
      blocks: [
        {
          k: "texto",
          text: "Agora o pote esquecido. São seis recebimentos. Pergunte quais passaram de 20 de umidade: um, o 3. Pergunte quais não passaram: `umidade <= 20` traz três, o 1, o 4 e o 6. Um mais três são quatro. Os recebimentos 2 e 5 não entraram em lugar nenhum.",
        },
        {
          k: "texto",
          text: "A umidade deles é `NULL`: ninguém mediu. Se alguém perguntar se um mel não medido passa de 20, a resposta honesta é “não sei”. O banco responde isso mesmo, e o `WHERE` só deixa passar o que é verdadeiro. “Não sei” fica de fora, tanto na pergunta quanto na contrária. Nem `NOT umidade > 20` os traz de volta.",
        },
        {
          k: "diagrama",
          caption: "Para onde vai cada recebimento",
          diagram: {
            type: "fluxo",
            direction: "vertical",
            nodes: [
              { id: "todos", label: "6 recebimentos" },
              { id: "sim", label: "umidade > 20", hint: "verdadeiro: o 3" },
              { id: "nao", label: "umidade <= 20", hint: "verdadeiro: 1, 4 e 6" },
              { id: "vazio", label: "não sei", hint: "2 e 5: em nenhuma lista", accent: true },
            ],
            edges: [
              { from: "todos", to: "sim" },
              { from: "todos", to: "nao" },
              { from: "todos", to: "vazio" },
            ],
          },
        },
        {
          k: "texto",
          text: "Pelo mesmo motivo, `umidade = NULL` não acha nada: um valor desconhecido é igual a outro desconhecido? Não sei. A consulta roda, devolve zero linhas e parece dizer que tudo foi medido. Para o vazio existe uma pergunta própria, que sempre tem resposta: `umidade IS NULL`, e a contrária, `umidade IS NOT NULL`.",
        },
        {
          k: "texto",
          text: "O vazio também contagia a conta. `umidade + 1` dá 19.2 no recebimento 1 e vazio no 2. Somar um a uma medida que não existe não cria uma medida.",
        },
        {
          k: "texto",
          text: "Vale também para o “diferente”: `umidade <> 20` devolve 1, 3 e 6. O 4 sai porque marcou 20, e o 2 e o 5 saem porque ninguém sabe quanto marcariam. Se o pedido é “todos, menos os que deram 20”, os não medidos precisam entrar por escrito: `umidade <> 20 OR umidade IS NULL`.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "os-que-sumiram-dos-dois",
            title: "Os que sumiram dos dois",
            level: "aquecimento",
            prompt:
              "Outra tabela tem 40 recebimentos. A consulta com `umidade > 20` devolveu 9 linhas, e a consulta com `umidade <= 20` devolveu 26. Quantos recebimentos estão sem medida?",
            answer: 5,
            tolerance: 0,
            unit: "recebimentos",
            hints: [
              "As duas consultas não dividem a tabela inteira. Quem ficou fora das duas?",
              "Some as duas respostas e compare com 40.",
            ],
            explain:
              "Essa subtração é um teste que vale para qualquer filtro: some a pergunta, a pergunta contrária e o `IS NULL`. Se não der o total da tabela, uma das três está errada.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "sql",
            id: "cobrar-a-medida",
            title: "Cobrar a medida que falta",
            level: "pratica",
            prompt:
              "O laboratório só mede angico e cipó-uva hoje. Mostre `id` e `apicultor`, nesta ordem, dos recebimentos dessas duas floradas que ainda não têm umidade medida.",
            setup: RECEBIMENTOS,
            starter:
              "SELECT id, apicultor\nFROM recebimento\nWHERE florada = 'angico' OR florada = 'cipó-uva'\n  AND umidade = NULL;\n",
            solution:
              "SELECT id, apicultor\nFROM recebimento\nWHERE florada IN ('angico', 'cipó-uva')\n  AND umidade IS NULL;\n",
            tests: [
              {
                name: "os recebimentos 2 e 5",
                hint: "Dois defeitos na partida: quem o `AND` prende, e como se procura o vazio.",
                rows: [
                  [2, "Nonato"],
                  [5, "Maria Alves"],
                ],
              },
              {
                name: "com linhas novas: angico sem medida entra; marmeleiro, juazeiro e umidade zero, não",
                hint: "Zero é uma medida. Só `NULL` é falta de medida.",
                stdin:
                  "INSERT INTO recebimento VALUES (7, 'Iraci', 'angico', 12, NULL, '2026-03-12', false), (8, 'Dito', 'marmeleiro', 12, NULL, '2026-03-12', false), (9, 'Zefa', 'angico', 12, 0, '2026-03-12', false), (10, 'Dito', 'juazeiro', 12, NULL, '2026-03-12', false)",
                rows: [
                  [2, "Nonato"],
                  [5, "Maria Alves"],
                  [7, "Iraci"],
                ],
              },
            ],
            hints: [
              "`= NULL` nunca é verdadeiro. Troque pela pergunta própria do vazio.",
              "Com `IN`, a lista de floradas vira uma condição só, e o parêntese do `OR` deixa de fazer falta.",
            ],
            explain:
              "A partida trazia os angicos já medidos, porque o `AND` se prendeu só ao cipó-uva, e perdia todos os vazios. São dois erros que não dão mensagem, e um escondia o outro.",
          },
        },
      ],
    },
    {
      id: "ordem-e-corte",
      title: "Ordem que não muda sozinha",
      covers: [
        "bd-perguntar-a-uma-tabela--ordem-com-desempate",
        "bd-perguntar-a-uma-tabela--cortar",
      ],
      blocks: [
        {
          k: "texto",
          text: "Uma tabela não tem primeira linha. Sem você pedir ordem, o banco devolve as linhas do jeito que der menos trabalho, e isso muda quando a tabela cresce ou é alterada. Quem quer ordem escreve `ORDER BY`. O padrão é crescente; `DESC` inverte só a coluna em que foi escrito.",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "Do mais pesado ao mais leve, com desempate",
          code: `SELECT id, quilos
FROM recebimento
ORDER BY quilos DESC, id;`,
          output: ` id | quilos
----+--------
  1 |   42.5
  2 |   30.0
  6 |   30.0
  3 |   25.0
  5 |   25.0
  4 |   18.0
(6 rows)`,
        },
        {
          k: "texto",
          text: "Há dois pares empatados. Sem o `, id`, o 6 poderia vir antes do 2 hoje e depois dele amanhã, e as duas respostas estariam certas para o que foi pedido. O desempate é a segunda coluna, consultada só quando a primeira é igual. A chave primária é uma boa última coluna, porque nunca empata.",
        },
        {
          k: "texto",
          text: "Dá para misturar os sentidos. “Agrupado por florada e, dentro dela, do mais pesado ao mais leve” é uma lista de colunas, cada uma com a sua direção:",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "Três níveis de ordem",
          code: `SELECT florada, id, quilos
FROM recebimento
ORDER BY florada, quilos DESC, id;`,
          output: `  florada   | id | quilos
------------+----+--------
 angico     |  3 |   25.0
 angico     |  4 |   18.0
 cipó-uva   |  2 |   30.0
 cipó-uva   |  5 |   25.0
 marmeleiro |  1 |   42.5
 marmeleiro |  6 |   30.0
(6 rows)`,
        },
        {
          k: "texto",
          text: "`LIMIT 3` entrega as três primeiras linhas e para. É aí que o empate cobra: peça os quatro mais pesados sem desempate, e o quarto lugar fica entre o 3 e o 5, ao gosto do banco. Um deles sai da lista. Toda vez que escrever `LIMIT`, confira se há um `ORDER BY` antes e se ele termina em algo que não repete.",
        },
        {
          k: "comparacao",
          left: {
            title: "Vazios na ordem crescente: PostgreSQL",
            verdict: "neutro",
            text: "Vão para o fim. `ORDER BY umidade, id` devolve 1, 6, 4, 3 e, por último, 2 e 5. Com `DESC`, os vazios pulam para o começo.",
          },
          right: {
            title: "SQLite, o desta página",
            verdict: "neutro",
            text: "Vão para o começo. A mesma consulta devolve 2, 5, 1, 6, 4 e 3. Com `DESC`, os vazios ficam no fim.",
          },
        },
        {
          k: "texto",
          text: "Os dois aceitam que você decida: `ORDER BY umidade NULLS LAST, id` põe os vazios no fim em qualquer um. E se eles não deviam estar na lista, tire-os no `WHERE` em vez de empurrá-los para baixo.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "sql",
            id: "os-dois-mais-secos",
            title: "Os dois mais secos",
            level: "pratica",
            prompt:
              "Mel com pouca água dura mais, e a cooperativa quer separar os dois de menor umidade. Mostre `id` e `umidade`, nesta ordem:\n- do mais seco para o mais úmido, e no empate pelo menor `id`;\n- só entra mel que já foi medido;\n- no máximo duas linhas.",
            setup: RECEBIMENTOS,
            starter: "SELECT id, umidade\nFROM recebimento\nORDER BY umidade DESC\nLIMIT 2;\n",
            solution:
              "SELECT id, umidade\nFROM recebimento\nWHERE umidade IS NOT NULL\nORDER BY umidade, id\nLIMIT 2;\n",
            tests: [
              {
                name: "o 1, com 18,2, e o 6, com 19,4",
                hint: "Crescente é o padrão. E neste banco os vazios vêm primeiro: tire-os antes.",
                rows: [
                  [1, 18.2],
                  [6, 19.4],
                ],
                ordered: true,
              },
              {
                name: "com três empatados em 18,2, ficam os dois de menor `id`",
                hint: "Falta a segunda coluna no `ORDER BY`.",
                stdin:
                  "INSERT INTO recebimento VALUES (9, 'Iraci', 'angico', 12, 18.2, '2026-03-12', false), (8, 'Iraci', 'angico', 12, 18.2, '2026-03-12', false); DELETE FROM recebimento WHERE id = 1; INSERT INTO recebimento VALUES (10, 'Zefa', 'angico', 12, 18.2, '2026-03-12', true)",
                rows: [
                  [8, 18.2],
                  [9, 18.2],
                ],
                ordered: true,
              },
              {
                name: "se só um mel foi medido, vem uma linha só",
                hint: "Empurrar o vazio para o fim não basta: ele volta quando faltam medidos.",
                stdin: "DELETE FROM recebimento WHERE id IN (1, 3, 4)",
                rows: [[6, 19.4]],
                ordered: true,
              },
            ],
            hints: [
              "A ordem está ao contrário, falta um filtro e falta o desempate.",
              "`WHERE umidade IS NOT NULL`, depois `ORDER BY umidade, id`, depois `LIMIT 2`. Nesta ordem.",
            ],
            explain:
              "Com `NULLS LAST` a primeira resposta também sairia certa, e a consulta falharia no dia em que houvesse um mel medido só. O filtro diz o que você quis dizer: quem não foi medido não concorre.",
          },
        },
      ],
    },
    {
      id: "contas-e-repetidos",
      title: "Contas por linha e linhas repetidas",
      covers: ["bd-perguntar-a-uma-tabela--conta-e-repetidos"],
      blocks: [
        {
          k: "texto",
          text: "O `SELECT` também calcula. `SELECT id, quilos * 2 AS dobro FROM recebimento;` faz a conta em cada linha e batiza o resultado. Valem `+`, `-`, `*` e `/`, com parênteses quando precisar. A conta existe só na resposta, e a coluna `quilos` continua como estava.",
        },
        {
          k: "texto",
          text: "`SELECT DISTINCT` elimina linhas iguais do resultado. `SELECT DISTINCT apicultor FROM recebimento;` devolve quatro nomes em vez de seis. Ele compara a linha inteira pedida: com `apicultor, florada`, as duas linhas de Zefa voltam, porque uma é marmeleiro e a outra é angico.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "quatro-nomes-quantas-pessoas",
            title: "Quatro nomes, quantas pessoas?",
            level: "pratica",
            prompt:
              "O presidente quer saber quantas pessoas entregaram mel nesses dias. `SELECT DISTINCT apicultor FROM recebimento;` devolveu Zefa, Nonato, Maria Alves e Dito, e alguém respondeu “quatro”. O que dá para afirmar?",
            options: [
              {
                text: "Foram ao menos quatro: os recebimentos 3 e 5 podem ser de duas Marias",
                correct: true,
                feedback:
                  "A cooperativa tem duas Maria Alves. Esta tabela guarda só o nome, então não dá para saber se foi uma pessoa duas vezes ou duas pessoas.",
              },
              {
                text: "Foram quatro: o `DISTINCT` existe justamente para contar pessoas",
                correct: false,
                feedback:
                  "Ele tira linhas iguais do resultado. Se duas pessoas têm o mesmo nome, viram uma, e nada avisa.",
              },
              {
                text: "Foram seis, porque cada recebimento é de uma pessoa diferente",
                correct: false,
                feedback:
                  "Zefa aparece duas vezes, e há uma Zefa só. Cada linha é um recebimento, e a mesma pessoa pode ter vários.",
              },
              {
                text: "Nada: o `DISTINCT` escolhe ao acaso quais linhas esconder",
                correct: false,
                feedback:
                  "Não há acaso: ele devolve cada valor diferente uma vez. O que falta é o dado que separa uma Maria da outra.",
              },
            ],
            hints: [
              "O que o `DISTINCT` compara: pessoas ou o texto do nome?",
              "Lembre das duas apicultoras de mesmo nome, com cadastros diferentes.",
            ],
            explain:
              "O número certo depende de um dado que esta tabela não tem, o cadastro de cada pessoa. Quando um `DISTINCT` “conserta” uma lista com repetidos, descubra primeiro por que eles existem: podem ser duas pessoas, ou uma entrega lançada duas vezes.",
          },
        },
      ],
    },
    {
      id: "a-ordem-em-que-ele-le",
      title: "A ordem em que o banco lê",
      covers: ["bd-perguntar-a-uma-tabela--ordem-de-leitura"],
      blocks: [
        {
          k: "texto",
          text: "Você escreve `SELECT` primeiro, mas ele não é o primeiro a ser resolvido. O sentido da consulta corre nesta ordem:",
        },
        {
          k: "tabela",
          caption: "O que cada parte recebe e entrega",
          head: ["Passo", "Parte", "O que faz"],
          rows: [
            ["1", "`FROM`", "Pega a tabela inteira"],
            ["2", "`WHERE`", "Descarta linhas, olhando as colunas da tabela"],
            ["3", "`SELECT`", "Monta as colunas da resposta: contas e apelidos nascem aqui"],
            ["4", "`ORDER BY`", "Põe em ordem e já conhece os apelidos"],
            ["5", "`LIMIT`", "Corta o que passar da conta"],
          ],
        },
        {
          k: "texto",
          text: "Isso explica um erro que parece sem sentido. O apelido `dobro` nasce no passo 3, e o `WHERE` trabalha no passo 2:",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "O apelido ainda não existe",
          code: `SELECT id, quilos * 2 AS dobro
FROM recebimento
WHERE dobro > 60;`,
          output: `ERROR:  column "dobro" does not exist
LINE 3: WHERE dobro > 60;
              ^`,
        },
        {
          k: "texto",
          text: "O conserto é repetir a conta no filtro, `WHERE quilos * 2 > 60`, ou simplificar para `quilos > 30`. No `ORDER BY`, o apelido vale: `ORDER BY dobro DESC, id`. O SQLite aceita o apelido também no `WHERE`. Se você se acostumar com isso aqui, a mesma consulta quebra no PostgreSQL.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "ordenar",
            id: "como-o-banco-resolve",
            title: "Como o banco resolve",
            level: "aquecimento",
            prompt:
              "As partes abaixo formam uma consulta. Ponha-as na ordem em que o banco as resolve, e não na ordem em que se escreve.",
            code: true,
            items: [
              "FROM recebimento",
              "WHERE pago = false",
              "SELECT id, quilos * 2 AS dobro",
              "ORDER BY dobro DESC, id",
              "LIMIT 2",
            ],
            hints: [
              "Ninguém filtra linhas de uma tabela que ainda não foi aberta.",
              "`dobro` precisa ter nascido antes de servir para ordenar.",
            ],
            explain:
              "Essa ordem também diz por que o corte vem por último: o `LIMIT` escolhe entre linhas já filtradas e ordenadas. É o sentido da consulta; por dentro, o banco pode trabalhar de outro jeito, desde que a resposta seja a mesma.",
          },
        },
        {
          k: "texto",
          text: "Dá para usar o mesmo caminho para traduzir um pedido. Antes de abrir o editor, responda no papel:",
        },
        {
          k: "lista",
          ordered: true,
          items: [
            "Que linhas entram? Escreva cada condição como uma frase e marque a borda e o vazio de cada uma.",
            "Que colunas a pessoa vai ler, e em que ordem?",
            "O que define “primeiro”? E se empatar?",
            "Quantas linhas você espera? Um palpite serve: nenhuma, umas três, quase todas.",
          ],
        },
        {
          k: "texto",
          text: "O palpite parece dispensável, e é ele que faz a consulta errada chamar a sua atenção. Veio vazio e você esperava três? Os suspeitos de costume são três: um `= NULL`, um texto com maiúscula ou acento trocado e um `AND` entre condições que não acontecem juntas, como `florada = 'angico' AND florada = 'marmeleiro'`. Tire as condições uma a uma até as linhas voltarem. A última que você tirou é a primeira suspeita.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "duas-linhas-que-estragam",
            title: "Duas linhas que estragam",
            level: "pratica",
            prompt:
              "Alguém quer os recebimentos de angico ou marmeleiro sem medida e com o dobro do peso acima de 40. No PostgreSQL, uma linha desta consulta dá erro. Depois de consertada, outra ainda faz a resposta vir sempre vazia. Marque as duas.",
            lang: "sql",
            code: `SELECT id, apicultor AS quem, quilos * 2 AS dobro
FROM recebimento
WHERE (florada = 'angico' OR florada = 'marmeleiro')
  AND umidade = NULL
  AND dobro > 40
ORDER BY quem, id
LIMIT 5;`,
            lines: [4, 5],
            hints: [
              "Uma delas usa um nome antes de ele nascer. A outra faz uma pergunta que nunca tem resposta “sim”.",
              "O `ORDER BY` com apelido está certo. Olhe as três linhas do filtro.",
            ],
            explain:
              "A do apelido se denuncia sozinha, com mensagem. A do `= NULL` só aparece se você souber quantas linhas esperar. Por isso vale escrever o número previsto antes de rodar: zero onde você esperava algum é uma pista.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "codigo",
    runtime: "sql",
    id: "fila-da-analise",
    title: "A fila da análise",
    level: "desafio",
    prompt:
      "Monte a fila do laboratório com a tabela `colheita`. Mostre `id`, `apiario` e `umidade`, nesta ordem:\n- entram as colheitas feitas a partir de `2026-03-01`;\n- delas, só as que ainda não têm umidade medida ou que passaram de 20;\n- da mais antiga para a mais nova e, no mesmo dia, pelo menor `id`;\n- só as três primeiras.",
    setup: COLHEITAS,
    starter: "SELECT id, apiario, umidade\nFROM colheita\nWHERE umidade > 20;\n",
    solution:
      "SELECT id, apiario, umidade\nFROM colheita\nWHERE colhida_em >= '2026-03-01'\n  AND (umidade IS NULL OR umidade > 20)\nORDER BY colhida_em, id\nLIMIT 3;\n",
    tests: [
      {
        name: "sem umidade ou acima de 20, desde março, em ordem",
        hint: "`AND` prende mais forte que `OR`: use parênteses. E vazio se procura com `IS NULL`.",
        rows: [
          [2, "Serra", null],
          [5, "Lajedo", 20.6],
          [7, "Serra", 22.1],
        ],
        ordered: true,
      },
      {
        name: "corta em três, e o empate de dia sai pelo `id`",
        hint: "Três linhas novas são do mesmo dia. Quem decide a ordem entre elas?",
        stdin:
          "INSERT INTO colheita VALUES (10, 'Brejo', 10, 25, '2026-03-01'), (9, 'Brejo', 10, NULL, '2026-03-01'), (11, 'Serra', 10, 19, '2026-03-01')",
        rows: [
          [9, "Brejo", null],
          [10, "Brejo", 25],
          [2, "Serra", null],
        ],
        ordered: true,
      },
      {
        name: "colheita com 20 exatos fica de fora; a do dia 1º entra, e a de abril também",
        hint: "Leia as bordas do pedido: “passaram de 20” e “a partir de”, que não tem data para acabar.",
        stdin:
          "DELETE FROM colheita; INSERT INTO colheita VALUES (1, 'A', 1, 20, '2026-03-05'), (2, 'B', 1, 20.1, '2026-03-01'), (3, 'C', 1, NULL, '2026-02-28'), (4, 'D', 1, NULL, '2026-04-02')",
        rows: [
          [2, "B", 20.1],
          [4, "D", null],
        ],
        ordered: true,
      },
    ],
    hints: [
      "Escreva o filtro em duas partes: a data, que vale para todos, e o par “sem medida ou acima de 20”.",
      "O par vai entre parênteses. Só depois do filtro pronto pense na ordem e no corte.",
      "`WHERE colhida_em >= '2026-03-01' AND (umidade IS NULL OR umidade > 20)`, com `ORDER BY colhida_em, id` e `LIMIT 3`.",
    ],
    explain:
      "O pote esquecido da abertura é a colheita 2: a mais antiga da fila, junto com a 5, e sem medida. Uma consulta com `umidade > 20` sozinho nunca a mostraria. Repare também que comparar o dia como texto funciona aqui porque ele está escrito como ano, mês e dia.",
  },
  recap: [
    "`WHERE` só deixa passar o que é verdadeiro. O vazio responde “não sei” e some da pergunta e da contrária.",
    "Vazio se procura com `IS NULL`. `= NULL` roda e não acha nada.",
    "Leia a borda no pedido: “até 20” inclui o 20, “passou de 20” não.",
    "`AND` é resolvido antes do `OR`. Com os dois na mesma frase, ponha parênteses.",
    "Sem `ORDER BY` não há ordem prometida. Termine em uma coluna que não repete, sobretudo antes de um `LIMIT`.",
    "O sentido corre assim: `FROM`, `WHERE`, `SELECT`, `ORDER BY`, `LIMIT`. O apelido nasce no `SELECT`.",
  ],
};
