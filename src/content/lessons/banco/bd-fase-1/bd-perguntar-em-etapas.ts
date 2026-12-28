import type { Lesson } from "@/domain/lesson";

// Gravadas fora de ordem, para que a resposta não dependa da ordem do `id`.
const COOPERATIVA = `CREATE TABLE apicultor (id INT PRIMARY KEY, nome TEXT NOT NULL, municipio TEXT NOT NULL);
CREATE TABLE entrega (id INT PRIMARY KEY, apicultor_id INT REFERENCES apicultor(id), florada TEXT NOT NULL, quilos NUMERIC(6,1), entregue_em DATE NOT NULL);
INSERT INTO apicultor VALUES
  (5, 'Dito', 'Crato'), (1, 'Zefa', 'Picos'), (3, 'Maria Alves', 'Picos'),
  (2, 'Nonato', 'Oeiras'), (4, 'Maria Alves', 'Crato');
INSERT INTO entrega VALUES
  (1, 1, 'marmeleiro', 42.5, '2026-03-02'), (2, 2, 'cipó-uva', 30, '2026-03-02'),
  (3, 1, 'angico', 18, '2026-03-09'), (4, 3, 'angico', 25, '2026-03-09'),
  (5, 1, 'marmeleiro', NULL, '2026-03-11'), (6, 4, 'cipó-uva', 20, '2026-03-11'),
  (7, NULL, 'angico', 12, '2026-03-12');`;

const LAUDOS = `CREATE TABLE tambor (id INT PRIMARY KEY, entreposto TEXT NOT NULL);
CREATE TABLE laudo (id INT PRIMARY KEY, tambor_id INT, umidade REAL);
INSERT INTO tambor VALUES (4, 'Crato'), (1, 'Picos'), (5, 'Crato'), (2, 'Picos'), (3, 'Picos');
INSERT INTO laudo VALUES (1, 1, 18.2), (2, 3, 19.5), (3, NULL, 17.9), (4, 3, 19.4);`;

const CONTAGENS = `CREATE TABLE contagem_abril (tambor TEXT PRIMARY KEY, quilos INTEGER);
CREATE TABLE contagem_maio (tambor TEXT PRIMARY KEY, quilos INTEGER);
INSERT INTO contagem_abril VALUES ('T01', 280), ('T02', 300), ('T03', 290), ('T04', 0);
INSERT INTO contagem_maio VALUES ('T01', 280), ('T03', 265), ('T04', 0), ('T05', 310);`;

export const lesson: Lesson = {
  topicId: "bd-perguntar-em-etapas",
  opening:
    "A secretária da cooperativa quer telefonar para quem ainda não entregou mel. Escreve a pergunta quase como se fala: apicultores cujo número não está na lista de entregas. O banco responde na hora, sem erro: zero linhas. Ela comemora, porque todo mundo entregou, e fecha a tela. Dito, que não entregou nada e esperava aquela ligação, fica esperando. O que havia na lista de entregas para esconder uma pessoa inteira?",
  goal: "No fim você divide uma pergunta em etapas com nome, pergunta por quem tem e por quem não tem, explica por que um vazio cala o `NOT IN` e compara duas listas nos dois sentidos.",
  chapters: [
    {
      id: "um-resultado-com-nome",
      title: "Um resultado com nome",
      covers: ["bd-perguntar-em-etapas--rascunho-com-nome"],
      blocks: [
        {
          k: "texto",
          text: "“Quem entregou mais que a média das pessoas?” cabe numa frase e esconde três contas: o total de cada um, a média desses totais e a comparação. Escrita de uma vez, vira uma consulta que ninguém confere. `WITH` deixa você fazer como no papel: calcula um pedaço, dá um nome a ele e segue a partir do nome. As tabelas são as das aulas anteriores, com cinco apicultores e sete entregas.",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "Duas etapas e uma pergunta final",
          code: `WITH por_pessoa AS (
  SELECT apicultor_id, sum(quilos) AS quilos
  FROM entrega
  WHERE apicultor_id IS NOT NULL
  GROUP BY apicultor_id
), media AS (
  SELECT avg(quilos) AS quilos
  FROM por_pessoa
)
SELECT a.nome, p.quilos
FROM por_pessoa p
JOIN apicultor a ON a.id = p.apicultor_id
WHERE p.quilos > (SELECT quilos FROM media);`,
          notes: [
            { from: 1, text: "Uma linha por pessoa que entregou: quatro linhas." },
            {
              from: 6,
              text: "A segunda etapa lê a primeira pelo nome. Entre uma e outra vai vírgula, e o `WITH` não se repete.",
            },
            { from: 10, text: "A pergunta final. Só ela aparece na tela." },
          ],
          output: ` nome | quilos
------+--------
 Zefa |   60.5
(1 row)`,
        },
        {
          k: "texto",
          text: "O ganho está na conferência. Troque tudo depois do último parêntese por `SELECT * FROM por_pessoa` e olhe o passo sozinho: 60,5, 30, 25 e 20. Depois `SELECT * FROM media`: 33,875. Cada número cabe na sua mão, e o erro, se houver, está na primeira etapa que não bater. Ao lado de cada nome, escreva num comentário o que é uma linha dela.",
        },
        {
          k: "texto",
          text: "O nome vale só dentro daquela consulta. Não fica tabela nenhuma no banco, e o comando seguinte já não conhece `por_pessoa`. Se precisar da mesma etapa em outra consulta, copie-a junto.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "ordenar",
            id: "o-municipio-que-mais-entregou",
            title: "O município que mais entregou",
            level: "aquecimento",
            prompt:
              "Ponha os pedaços na ordem em que formam uma consulta que roda e devolve o município com o maior total de quilos. Cada etapa só pode usar nomes que já apareceram.",
            code: true,
            items: [
              "WITH por_pessoa AS (\n  SELECT apicultor_id, sum(quilos) AS quilos\n  FROM entrega\n  GROUP BY apicultor_id\n),",
              "por_municipio AS (\n  SELECT a.municipio, sum(p.quilos) AS quilos\n  FROM por_pessoa p\n  JOIN apicultor a ON a.id = p.apicultor_id\n  GROUP BY a.municipio\n),",
              "maior AS (\n  SELECT max(quilos) AS quilos FROM por_municipio\n)",
              "SELECT municipio FROM por_municipio\nWHERE quilos = (SELECT quilos FROM maior);",
            ],
            hints: [
              "Qual pedaço não lê nenhuma outra etapa, só tabelas?",
              "`maior` lê `por_municipio`, que lê `por_pessoa`.",
            ],
            explain:
              "A resposta é Picos. Leia as setas ao contrário para conferir: a pergunta final usa `maior` e `por_municipio`, e cada uma já existia. Quando houver empate no primeiro lugar, esta forma devolve os dois municípios, o que um `LIMIT 1` esconderia.",
          },
        },
      ],
    },
    {
      id: "tem-ou-nao-tem",
      title: "Tem ou não tem?",
      covers: ["bd-perguntar-em-etapas--existe", "bd-perguntar-em-etapas--nao-existe"],
      blocks: [
        {
          k: "texto",
          text: "Quem trouxe marmeleiro? Uma junção com `entrega` devolve Zefa duas vezes, porque ela tem duas entregas dessa florada. Só que a pergunta era de sim ou não. `EXISTS` faz exatamente essa: olha uma consulta entre parênteses e responde se veio alguma linha.",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "Há ao menos uma?",
          code: `SELECT a.id, a.nome
FROM apicultor a
WHERE EXISTS (
  SELECT 1 FROM entrega e
  WHERE e.apicultor_id = a.id AND e.florada = 'marmeleiro'
);`,
          notes: [
            {
              from: 4,
              text: "O `1` é só para preencher o lugar. `EXISTS` olha se há linha, e não o que há nela.",
            },
            {
              from: 5,
              text: "`a.id` vem da linha de fora. É essa ligação que faz a pergunta ser sobre aquela pessoa.",
            },
          ],
          output: ` id | nome
----+------
  1 | Zefa
(1 row)`,
        },
        {
          k: "texto",
          text: "Pense numa pessoa por vez. O banco pega Zefa, põe o 1 dela no lugar de `a.id` e pergunta se existe entrega assim. Existe, ela passa, uma vez só, tenha duas entregas ou duzentas. Depois pega Nonato e repete.",
        },
        {
          k: "texto",
          text: "`NOT EXISTS` é a pergunta contrária, e responde ao que a secretária queria: apicultores para os quais não existe entrega nenhuma. Com `WHERE NOT EXISTS (SELECT 1 FROM entrega e WHERE e.apicultor_id = a.id)`, volta uma linha, a de Dito. É o mesmo resultado do `LEFT JOIN` com `IS NULL` da aula de junções, dito com as palavras da pergunta.",
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "A ligação esquecida",
          text: "Tire o `e.apicultor_id = a.id` e a consulta continua rodando. Só que “existe alguma entrega de marmeleiro?” passa a ter a mesma resposta para todos: com `EXISTS` voltam os cinco apicultores, com `NOT EXISTS` não volta nenhum. Lista inteira ou lista vazia, sem meio-termo, é sinal de que falta ligar o de dentro ao de fora.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "sql",
            id: "angico-sim-marmeleiro-nao",
            title: "Angico sim, marmeleiro não",
            level: "pratica",
            prompt:
              "A cooperativa vai oferecer mudas de marmeleiro a quem trabalha com angico e nunca trouxe marmeleiro. Mostre `id` e `nome`, nesta ordem, de quem tem ao menos uma entrega de angico e nenhuma de marmeleiro. Cada pessoa sai uma vez.",
            setup: COOPERATIVA,
            starter:
              "SELECT a.id, a.nome\nFROM apicultor a\nJOIN entrega e ON e.apicultor_id = a.id\nWHERE e.florada = 'angico' AND e.florada <> 'marmeleiro';\n",
            solution:
              "SELECT a.id, a.nome\nFROM apicultor a\nWHERE EXISTS (\n  SELECT 1 FROM entrega e\n  WHERE e.apicultor_id = a.id AND e.florada = 'angico'\n)\nAND NOT EXISTS (\n  SELECT 1 FROM entrega e\n  WHERE e.apicultor_id = a.id AND e.florada = 'marmeleiro'\n);\n",
            tests: [
              {
                name: "só a Maria Alves de Picos",
                hint: "Zefa trouxe as duas floradas, em entregas diferentes. Uma entrega sozinha não mostra isso.",
                rows: [[3, "Maria Alves"]],
              },
              {
                name: "duas entregas de angico não repetem Dito, e marmeleiro sem dono não atrapalha ninguém",
                hint: "São duas perguntas sobre a mesma pessoa: existe angico dela? Existe marmeleiro dela? Nonato trouxe angico e cipó-uva, e o cipó-uva não o tira da lista.",
                stdin:
                  "INSERT INTO entrega VALUES (8, 5, 'angico', 10, '2026-03-13'), (9, 5, 'angico', 11, '2026-03-14'), (10, 4, 'angico', 5, '2026-03-14'), (11, 4, 'marmeleiro', 5, '2026-03-14'), (12, NULL, 'marmeleiro', 7, '2026-03-14'), (13, 2, 'angico', 6, '2026-03-15')",
                rows: [
                  [2, "Nonato"],
                  [3, "Maria Alves"],
                  [5, "Dito"],
                ],
              },
            ],
            hints: [
              "A partida olha uma entrega por vez. Toda entrega de angico é diferente de marmeleiro, então a segunda condição não faz nada.",
              "Escreva um `EXISTS` para o angico e um `NOT EXISTS` para o marmeleiro, ligados por `AND`.",
            ],
            explain:
              "“Nunca trouxe” fala de todas as entregas da pessoa ao mesmo tempo, e o `WHERE` de uma junção só enxerga uma linha de cada vez. O `NOT EXISTS` abre uma busca separada para cada apicultor e só aprova quando ela volta vazia.",
          },
        },
      ],
    },
    {
      id: "a-lista-com-um-buraco",
      title: "A lista com um buraco",
      covers: ["bd-perguntar-em-etapas--not-in-com-vazio"],
      blocks: [
        {
          k: "texto",
          text: "Esta foi a consulta da secretária. Leia em voz alta, e ela parece perfeita:",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "Zero linhas, zero avisos",
          code: `SELECT id, nome
FROM apicultor
WHERE id NOT IN (SELECT apicultor_id FROM entrega);`,
          output: ` id | nome
----+------
(0 rows)`,
        },
        {
          k: "texto",
          text: "A entrega 7 está sem dono, então a lista de dentro é 1, 2, 1, 3, 1, 4 e um vazio. O banco testa Dito, o 5. É diferente de 1, de 2, de 3 e de 4. É diferente do vazio? O vazio quer dizer “não sei quem foi”, e podia ter sido Dito. O banco não afirma o que não sabe, a resposta fica em “não sei”, e o `WHERE` só deixa passar o que é verdadeiro.",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "O 5 e o 1 diante da mesma lista",
          code: `SELECT 5 IN (1, 2, NULL) AS "5 IN", 5 NOT IN (1, 2, NULL) AS "5 NOT IN",
       1 IN (1, 2, NULL) AS "1 IN", 1 NOT IN (1, 2, NULL) AS "1 NOT IN";`,
          output: ` 5 IN | 5 NOT IN | 1 IN | 1 NOT IN
------+----------+------+----------
      |          | t    | f
(1 row)`,
        },
        {
          k: "texto",
          text: "O 1 tem resposta, porque foi achado. O 5 não tem nenhuma das duas. Por isso, com um vazio na lista, o `NOT IN` nunca é verdadeiro: quem está na lista é recusado por estar, e quem não está fica na dúvida. O `IN` sem `NOT` não tem esse problema prático, já que só perde quem de fato não foi achado.",
        },
        {
          k: "texto",
          text: "Há dois consertos. Tirar os vazios de dentro, com `WHERE apicultor_id IS NOT NULL`, ou trocar por `NOT EXISTS`, que procura linha por linha e não se importa com a entrega sem dono. Prefira o segundo: ele continua certo no dia em que alguém gravar o primeiro vazio. Pior que uma consulta quebrada é a que funcionou por meses porque ninguém tinha deixado aquele campo em branco.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "sql",
            id: "o-laudo-sem-etiqueta",
            title: "O laudo sem etiqueta",
            level: "pratica",
            prompt:
              "O laboratório mandou um laudo sem dizer de que tambor era. Desde então, a lista de tambores que ainda não têm laudo sai vazia. Conserte a consulta para devolver `id` e `entreposto`, nesta ordem, dos tambores sem nenhum laudo. Laudo que já chegou, mas com a umidade em branco, conta como laudo.",
            setup: LAUDOS,
            starter:
              "SELECT id, entreposto\nFROM tambor\nWHERE id NOT IN (SELECT tambor_id FROM laudo);\n",
            solution:
              "SELECT t.id, t.entreposto\nFROM tambor t\nWHERE NOT EXISTS (\n  SELECT 1 FROM laudo l\n  WHERE l.tambor_id = t.id\n);\n",
            tests: [
              {
                name: "faltam os tambores 2, 4 e 5",
                hint: "Olhe a tabela `laudo`: um dos `tambor_id` está vazio.",
                rows: [
                  [2, "Picos"],
                  [4, "Crato"],
                  [5, "Crato"],
                ],
              },
              {
                name: "com laudos novos, um deles ainda sem umidade, e mais um sem etiqueta",
                hint: "Pergunte se existe linha de laudo para o tambor, e não se existe umidade.",
                stdin:
                  "INSERT INTO laudo VALUES (5, 4, NULL), (6, NULL, NULL); INSERT INTO tambor VALUES (6, 'Crato')",
                rows: [
                  [2, "Picos"],
                  [5, "Crato"],
                  [6, "Crato"],
                ],
              },
            ],
            hints: [
              "Para o tambor 2, a lista de dentro tem 1, 3, 3 e um vazio. O que o `NOT IN` responde?",
              "Troque por `NOT EXISTS`, ligando `l.tambor_id` a `t.id`. Filtrar os vazios da lista também serve.",
            ],
            explain:
              "Os dois consertos passam aqui. O laudo sem etiqueta continua sendo um problema, só que agora ele tem o tamanho certo: um papel para identificar, e não uma lista inteira apagada. Procure-o com `WHERE tambor_id IS NULL` e pergunte ao laboratório.",
          },
        },
      ],
    },
    {
      id: "uma-consulta-no-lugar-de-um-numero",
      title: "Uma consulta no lugar de um número",
      covers: ["bd-perguntar-em-etapas--um-valor-so"],
      blocks: [
        {
          k: "texto",
          text: "Na primeira consulta da aula apareceu `(SELECT quilos FROM media)` onde caberia um número. Isso se chama subconsulta escalar: entre parênteses, uma consulta de uma coluna e no máximo uma linha vale pelo valor que devolve. Dá para usar sem `WITH`:",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "Entregas acima da média das entregas",
          code: `SELECT id, quilos
FROM entrega
WHERE quilos > (SELECT avg(quilos) FROM entrega)
ORDER BY id;`,
          output: ` id | quilos
----+--------
  1 |   42.5
  2 |   30.0
  4 |   25.0
(3 rows)`,
        },
        {
          k: "texto",
          text: "A média é recalculada toda vez que a consulta roda. Escrever 24,58 à mão daria o mesmo hoje e envelheceria na próxima entrega. O preço é que o valor pode faltar ou vir demais. Se nenhuma linha for achada, a subconsulta vale vazio, e a comparação não aprova ninguém. Peça a entrega 99, que não existe, e a resposta é zero linhas.",
        },
        {
          k: "texto",
          text: "Se vierem duas ou mais, o PostgreSQL para: `more than one row returned by a subquery used as an expression`. É a mensagem que sai de `WHERE apicultor_id = (SELECT id FROM apicultor WHERE nome = 'Maria Alves')`, porque há duas. O SQLite desta página não para. Ele usa a primeira linha que encontrar e segue, com cara de certo.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "funcionou-ate-maio",
            title: "Funcionou até maio",
            level: "pratica",
            prompt:
              "O relatório lista as cargas maiores que a de Nonato: `WHERE quilos > (SELECT quilos FROM entrega WHERE apicultor_id = 2)`. Rodou bem em março e abril. Em maio, o PostgreSQL responde `more than one row returned by a subquery used as an expression`. O que fazer?",
            options: [
              {
                text: "Decidir com qual carga de Nonato comparar, porque agora há mais de uma",
                correct: true,
                feedback:
                  "A maior? A última? A soma? Cada resposta é uma consulta diferente, como `SELECT max(quilos) …`. A mensagem chegou no dia em que a pergunta ficou ambígua.",
              },
              {
                text: "Acrescentar `LIMIT 1` dentro dos parênteses, para voltar a vir uma linha só",
                correct: false,
                feedback:
                  "O erro some, e o banco escolhe uma das cargas sem dizer qual. É o que o SQLite já faz sozinho, e é pior que a mensagem.",
              },
              {
                text: "Recadastrar Nonato, porque o `apicultor_id` dele deixou de ser encontrado",
                correct: false,
                feedback:
                  "Se nada fosse encontrado, a subconsulta valeria vazio e o relatório sairia em branco, sem erro. A mensagem fala de linhas demais.",
              },
              {
                text: "Trocar `>` por `IN`, que aceita lista do lado direito",
                correct: false,
                feedback:
                  "`IN` aceita a lista, mas pergunta outra coisa: se o peso é igual a algum deles. O relatório queria as cargas maiores.",
              },
            ],
            hints: [
              "Leia a mensagem ao pé da letra: quantas linhas ela esperava?",
              "O que Nonato fez em maio pela segunda vez?",
            ],
            explain:
              "Antes de pôr uma subconsulta no lugar de um valor, pergunte o que garante uma linha só. Filtrar pela chave garante, e uma conta como `max` ou `avg` sem `GROUP BY` também. “Por enquanto só tem uma” não garante nada.",
          },
        },
      ],
    },
    {
      id: "empilhar-cruzar-subtrair",
      title: "Empilhar, cruzar, subtrair",
      covers: ["bd-perguntar-em-etapas--uniao", "bd-perguntar-em-etapas--em-comum-e-diferenca"],
      blocks: [
        {
          k: "texto",
          text: "A junção põe tabelas lado a lado. Há outro jeito de combinar resultados: um embaixo do outro. Para isso os dois precisam ter o mesmo número de colunas, com tipos que combinem na mesma posição. `UNION ALL` empilha tudo; `UNION` empilha e depois elimina linhas repetidas.",
        },
        {
          k: "texto",
          text: "Se uma turma de curso tem gente de Picos e Oeiras, e a outra, de Picos e Crato, `UNION ALL` das cidades dá quatro linhas, e `UNION` dá três. Para uma lista de cidades, três está ótimo. Para somar quilos, a diferença custa mel: duas cargas de 20 quilos são duas cargas, e o `UNION` só vê duas linhas iguais.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            id: "duas-somas-do-mesmo-dia",
            title: "Duas somas do mesmo dia",
            level: "pratica",
            prompt:
              "Cada entreposto tem a sua tabela de recibos do dia. Escreva o número que cada consulta devolve, um por linha.",
            lang: "sql",
            code: `-- picos: recibo, quilos     crato: recibo, quilos
--        1,      20                1,      20
--        2,      20                2,      12
--        3,      35

SELECT sum(quilos) FROM (
  SELECT quilos FROM picos UNION ALL SELECT quilos FROM crato
) AS dia;

SELECT sum(quilos) FROM (
  SELECT quilos FROM picos UNION SELECT quilos FROM crato
) AS dia;`,
            accept: ["107\n67"],
            hints: [
              "Na segunda, escreva a pilha de cinco pesos e risque os repetidos antes de somar.",
              "O 20 aparece três vezes, e o `UNION` guarda um. Ele tira repetidos também dentro da mesma tabela.",
            ],
            explain:
              "Quarenta quilos sumiram, e a consulta parece mais limpa que a outra. Se `recibo` e o entreposto estivessem no `SELECT`, as linhas seriam diferentes e nada se perderia. Mesmo assim, quando a intenção é juntar lançamentos, escreva `UNION ALL`.",
          },
        },
        {
          k: "texto",
          text: "As outras duas operações comparam. `INTERSECT` devolve o que está nos dois resultados. `EXCEPT` devolve o que está no primeiro e não no segundo, e por isso tem direção. Veja numa contagem de tambores feita em março e repetida em abril:",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "Duas contagens do mesmo depósito",
          code: `contagem_marco          contagem_abril
tambor | quilos         tambor | quilos
P1     | 280            P1     | 280
P2     | 300            P3     | 295
P3     | vazio          P4     | vazio
P4     | vazio          P5     | 310`,
        },
        {
          k: "tabela",
          caption: "Só a coluna `tambor` de cada contagem",
          head: ["Operação", "Volta", "Em palavras"],
          rows: [
            ["março `INTERSECT` abril", "P1, P3, P4", "Contados nas duas vezes"],
            ["março `EXCEPT` abril", "P2", "Sumiu"],
            ["abril `EXCEPT` março", "P5", "Apareceu"],
          ],
        },
        {
          k: "texto",
          text: "Aqui o vazio se comporta de outro jeito. Peça `SELECT * FROM contagem_marco INTERSECT SELECT * FROM contagem_abril`, com as duas colunas, e voltam P1 e P4. O P4 está sem peso nos dois meses, e as operações de conjunto tratam dois vazios como iguais. As três sem `ALL` também tiram repetidos.",
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "Três operações na mesma consulta",
          text: "Misturou `INTERSECT` com `UNION` ou `EXCEPT`? O PostgreSQL resolve o `INTERSECT` primeiro, e o SQLite vai de cima para baixo. A mesma linha dá respostas diferentes nos dois. Ponha cada parte numa etapa do `WITH` e a ordem deixa de depender do banco.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "qual-das-quatro-operacoes",
            title: "Qual das quatro operações?",
            level: "aquecimento",
            prompt:
              "Duas listas de colmeias, a do outono e a da primavera, só com o número de cada uma. Ligue a pergunta à operação.",
            pairs: [
              {
                left: "Quais morreram ou foram embora no inverno?",
                right: "`outono EXCEPT primavera`",
              },
              {
                left: "Quais são enxames novos?",
                right: "`primavera EXCEPT outono`",
              },
              {
                left: "Quais atravessaram o inverno?",
                right: "`outono INTERSECT primavera`",
              },
              {
                left: "Que números já foram usados algum dia, sem repetir?",
                right: "`outono UNION primavera`",
              },
            ],
            hints: [
              "Duas perguntas são subtrações. Em qual delas a primavera vem primeiro?",
              "Enxame novo está na lista mais recente e não na antiga.",
            ],
            explain:
              "Quem faz só uma das subtrações vê as perdas ou os ganhos, nunca os dois. Com os números trocados, 10 colmeias perdidas e 10 novas dão o mesmo total de colmeias, e a contagem geral diria que nada aconteceu.",
          },
        },
      ],
    },
    {
      id: "sumiu-apareceu-mudou",
      title: "Sumiu, apareceu, mudou",
      covers: ["bd-perguntar-em-etapas--duas-contagens"],
      blocks: [
        {
          k: "texto",
          text: "Falta a terceira diferença, a de quem está nas duas contagens com peso diferente. Junte pelo tambor e compare os pesos. O P3 não tinha peso em março e tem 295 em abril. Isso mudou? Para quem confere estoque, mudou. Com `m.quilos <> a.quilos`, porém, a consulta volta vazia, porque comparar com vazio dá “não sei”.",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "O diferente que enxerga o vazio",
          code: `SELECT m.tambor, m.quilos AS marco, a.quilos AS abril
FROM contagem_marco m
JOIN contagem_abril a ON a.tambor = m.tambor
WHERE m.quilos IS DISTINCT FROM a.quilos;`,
          output: ` tambor | marco | abril
--------+-------+-------
 P3     |       |   295
(1 row)`,
        },
        {
          k: "texto",
          text: "`IS DISTINCT FROM` sempre responde sim ou não. Vazio contra 295 é diferente. Vazio contra vazio, o caso do P4, não é. Trocar os vazios por zero antes de comparar parece equivalente e cria um engano novo: um tambor pesado e vazio de verdade, com 0 quilo, ficaria igual a um que ninguém pesou.",
        },
        {
          k: "texto",
          text: "Com as três partes prontas, resta entregá-las juntas. Cada uma devolve o tambor e um texto fixo, como `SELECT tambor, 'sumiu' AS situacao …`. `UNION ALL` empilha as três, e não há risco de repetição, porque um tambor não pode sumir e aparecer ao mesmo tempo.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "sql",
            id: "duas-contagens",
            title: "Duas contagens",
            level: "desafio",
            prompt:
              "Compare a contagem de abril com a de maio e devolva só o que não bate, em duas colunas: `tambor` e `situacao`. A situação é uma destas:\n- `sumiu`: estava em abril e não está em maio;\n- `apareceu`: só está em maio;\n- `mudou`: está nas duas, com peso diferente.\nPeso não anotado é diferente de peso anotado, e igual a outro não anotado.",
            setup: CONTAGENS,
            starter: "SELECT tambor, 'sumiu' AS situacao\nFROM contagem_abril;\n",
            solution:
              "SELECT a.tambor, 'sumiu' AS situacao\nFROM contagem_abril a\nWHERE NOT EXISTS (SELECT 1 FROM contagem_maio m WHERE m.tambor = a.tambor)\nUNION ALL\nSELECT m.tambor, 'apareceu'\nFROM contagem_maio m\nWHERE NOT EXISTS (SELECT 1 FROM contagem_abril a WHERE a.tambor = m.tambor)\nUNION ALL\nSELECT a.tambor, 'mudou'\nFROM contagem_abril a\nJOIN contagem_maio m ON m.tambor = a.tambor\nWHERE m.quilos IS DISTINCT FROM a.quilos;\n",
            tests: [
              {
                name: "T02 sumiu, T03 mudou e T05 apareceu",
                hint: "Escreva e rode uma parte por vez. A primeira deve devolver só o T02.",
                rows: [
                  ["T02", "sumiu"],
                  ["T03", "mudou"],
                  ["T05", "apareceu"],
                ],
              },
              {
                name: "peso vazio contra peso anotado é mudança, e vazio nas duas não é",
                hint: "`<>` com vazio não dá verdadeiro. E um tambor sem peso continua no depósito: decida quem sumiu pelo tambor, não pelo peso.",
                stdin:
                  "INSERT INTO contagem_abril VALUES ('T06', NULL), ('T07', NULL), ('T08', 200), ('T09', NULL), ('T10', 0); INSERT INTO contagem_maio VALUES ('T06', NULL), ('T07', 150), ('T08', NULL), ('T10', NULL)",
                rows: [
                  ["T02", "sumiu"],
                  ["T03", "mudou"],
                  ["T05", "apareceu"],
                  ["T07", "mudou"],
                  ["T08", "mudou"],
                  ["T09", "sumiu"],
                  ["T10", "mudou"],
                ],
              },
            ],
            hints: [
              "São três perguntas. Resolva cada uma sozinha e só depois empilhe com `UNION ALL`.",
              "Sumiu e apareceu são o mesmo `NOT EXISTS`, com as tabelas trocadas de lugar.",
              "Mudou é uma junção pelo tambor com `WHERE m.quilos IS DISTINCT FROM a.quilos`.",
            ],
            explain:
              "Dá para fazer em uma tacada, com `FULL JOIN` e um `CASE`, e o teste aceita. A versão em três partes tem uma vantagem: quando alguém duvidar do T09, você roda só a parte do “sumiu” e mostra. No depósito, essa lista vira a folha de quem vai procurar.",
          },
        },
      ],
    },
    {
      id: "tres-jeitos-uma-resposta",
      title: "Três jeitos, uma resposta",
      covers: ["bd-perguntar-em-etapas--tres-jeitos"],
      blocks: [
        {
          k: "texto",
          text: "Quem trouxe marmeleiro pode ser perguntado com `EXISTS`, com `IN` ou com junção. Escrever de dois jeitos é uma conferência barata, desde que a comparação seja completa: a primeira menos a segunda, a segunda menos a primeira e o número de linhas de cada uma.",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "`EXISTS` contra junção",
          code: `WITH jeito_1 AS (
  SELECT a.id FROM apicultor a
  WHERE EXISTS (SELECT 1 FROM entrega e
                WHERE e.apicultor_id = a.id AND e.florada = 'marmeleiro')
), jeito_2 AS (
  SELECT a.id FROM apicultor a
  JOIN entrega e ON e.apicultor_id = a.id
  WHERE e.florada = 'marmeleiro'
)
SELECT (SELECT count(*) FROM (SELECT id FROM jeito_1 EXCEPT SELECT id FROM jeito_2) AS x) AS so_no_1,
       (SELECT count(*) FROM (SELECT id FROM jeito_2 EXCEPT SELECT id FROM jeito_1) AS y) AS so_no_2,
       (SELECT count(*) FROM jeito_1) AS linhas_1,
       (SELECT count(*) FROM jeito_2) AS linhas_2;`,
          output: ` so_no_1 | so_no_2 | linhas_1 | linhas_2
---------+---------+----------+----------
       0 |       0 |        1 |        2
(1 row)`,
        },
        {
          k: "texto",
          text: "As duas subtrações voltaram vazias, e os resultados são diferentes. `EXCEPT` elimina repetidos antes de comparar, então não vê que Zefa saiu duas vezes na junção. Só a contagem acusou. Falta um `DISTINCT` no segundo jeito, sobre o `id`, e não sobre o nome: com o nome, as duas Maria Alves virariam uma no dia em que as duas trouxessem a mesma florada.",
        },
        {
          k: "texto",
          text: "Quando duas escritas discordam, não escolha a mais bonita. Rode a subtração sem o `count` e veja quem sobrou. Essa linha é o caso em que uma das duas entendeu mal a pergunta: um vazio, um repetido, alguém sem par. Depois de achá-lo, fique com a forma que se lê como a pergunta.",
        },
        {
          k: "texto",
          text: "Para escolher de saída, pense no que a resposta precisa mostrar. Quer dados dos dois lados, como o nome e o peso de cada carga? Junção. Quer só saber se há ou não há? `EXISTS`. Quer comparar duas listas com as mesmas colunas? `EXCEPT` ou `INTERSECT`.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "a-do-meio-discorda",
            title: "A do meio discorda",
            level: "pratica",
            prompt:
              "Três escritas de “quem trouxe angico”. A primeira e a terceira devolvem os apicultores 1 e 3. A do meio devolve 3 e 4, e está errada. Marque a linha que faz a do meio discordar.",
            lang: "sql",
            code: `SELECT id FROM apicultor
WHERE id IN (SELECT apicultor_id FROM entrega WHERE florada = 'angico');

SELECT a.id FROM apicultor a
WHERE EXISTS (SELECT 1 FROM entrega e
              WHERE e.id = a.id
                AND e.florada = 'angico');

SELECT DISTINCT a.id FROM apicultor a
JOIN entrega e ON e.apicultor_id = a.id
WHERE e.florada = 'angico';`,
            lines: [6],
            hints: [
              "As entregas de angico são a 3, a 4 e a 7. Compare com o que a do meio devolveu.",
              "Que coluna de `entrega` guarda o número da pessoa?",
            ],
            explain:
              "A do meio casou o número da entrega com o número da pessoa. A entrega 7 não apareceu só porque não existe apicultor 7. Uma linha a mais no cadastro mudaria a resposta outra vez, e nenhuma versão daria erro. As outras duas, escritas de forma independente, foram o alarme.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "prever",
    id: "sete-perguntas-duas-visitas",
    title: "Sete perguntas sobre duas visitas",
    level: "desafio",
    prompt:
      "Duas listas de visitas e a tabela de apiários. Numa visita de cada mês, esqueceram de anotar o apiário. Escreva o número que cada consulta devolve, um por linha, na ordem.",
    lang: "sql",
    code: `-- apiario.id:             11, 12, 13, 14
-- visita_marco.apiario:   11, 12, 12, vazio
-- visita_abril.apiario:   12, 13, vazio

SELECT count(*) FROM (SELECT apiario FROM visita_marco
            UNION ALL SELECT apiario FROM visita_abril) AS t;
SELECT count(*) FROM (SELECT apiario FROM visita_marco
                UNION SELECT apiario FROM visita_abril) AS t;
SELECT count(*) FROM (SELECT apiario FROM visita_marco
            INTERSECT SELECT apiario FROM visita_abril) AS t;
SELECT count(*) FROM (SELECT apiario FROM visita_marco
               EXCEPT SELECT apiario FROM visita_abril) AS t;

SELECT count(*) FROM apiario a
WHERE a.id NOT IN (SELECT apiario FROM visita_marco);
SELECT count(*) FROM apiario a
WHERE NOT EXISTS (SELECT 1 FROM visita_marco v WHERE v.apiario = a.id);
SELECT count(*) FROM apiario a
WHERE EXISTS (SELECT 1 FROM visita_marco v WHERE v.apiario = a.id);`,
    accept: ["7\n4\n2\n1\n0\n2\n2"],
    hints: [
      "Nas quatro primeiras, o vazio conta como uma linha, e dois vazios são iguais entre si.",
      "`UNION` guarda 11, 12, 13 e o vazio. `INTERSECT` guarda o que há nos dois: 12 e o vazio.",
      "Na quinta, a lista de dentro tem um vazio. Nas duas últimas, cada apiário conta uma vez, mesmo com duas visitas.",
    ],
    explain:
      "A quinta e a sexta fazem a mesma pergunta em português e respondem 0 e 2. A sexta e a sétima somam 4, o número de apiários, porque “existe” e “não existe” dividem a tabela em duas partes sem sobra. Vale como conferência: se as duas metades não somarem o todo, há um vazio no caminho.",
  },
  recap: [
    "`WITH nome AS (…)` dá nome a um passo. Troque a pergunta final por `SELECT * FROM nome` para conferir o passo sozinho.",
    "`EXISTS` e `NOT EXISTS` respondem sim ou não para cada linha de fora, desde que a consulta de dentro esteja ligada a ela.",
    "Um único vazio na lista faz o `NOT IN` devolver nada, sem erro. Use `NOT EXISTS`.",
    "Subconsulta no lugar de um valor precisa de algo que garanta uma linha: a chave ou uma conta sobre o todo.",
    "`UNION ALL` empilha, `UNION` empilha e tira repetidos. Para somar lançamentos, use o `ALL`.",
    "Comparar listas são três perguntas: sumiu, apareceu, mudou. Na última, `IS DISTINCT FROM` enxerga o vazio.",
  ],
};
