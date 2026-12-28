import type { Lesson } from "@/domain/lesson";

const QUATRO_RELATORIOS = `CREATE TABLE apicultor (id INT PRIMARY KEY, nome TEXT NOT NULL);
CREATE TABLE entrega (id INT PRIMARY KEY, apicultor_id INT NOT NULL REFERENCES apicultor(id), quilos REAL);
CREATE VIEW certo AS
  SELECT a.nome, count(e.id) AS entregas, coalesce(sum(e.quilos), 0) AS quilos
  FROM apicultor a LEFT JOIN entrega e ON e.apicultor_id = a.id GROUP BY a.id, a.nome;
CREATE VIEW por_nome AS
  SELECT a.nome, count(e.id) AS entregas, coalesce(sum(e.quilos), 0) AS quilos
  FROM apicultor a LEFT JOIN entrega e ON e.apicultor_id = a.id GROUP BY a.nome;
CREATE VIEW juncao_comum AS
  SELECT a.nome, count(e.id) AS entregas, coalesce(sum(e.quilos), 0) AS quilos
  FROM apicultor a JOIN entrega e ON e.apicultor_id = a.id GROUP BY a.id, a.nome;
CREATE VIEW conta_peso AS
  SELECT a.nome, count(e.quilos) AS entregas, coalesce(sum(e.quilos), 0) AS quilos
  FROM apicultor a LEFT JOIN entrega e ON e.apicultor_id = a.id GROUP BY a.id, a.nome;
CREATE VIEW peso_distinto AS
  SELECT a.nome, count(e.id) AS entregas, coalesce(sum(DISTINCT e.quilos), 0) AS quilos
  FROM apicultor a LEFT JOIN entrega e ON e.apicultor_id = a.id GROUP BY a.id, a.nome;`;

const difere = (relatorio: string) =>
  `SELECT (SELECT count(*) FROM certo) <> (SELECT count(*) FROM ${relatorio}) OR EXISTS (SELECT * FROM certo EXCEPT SELECT * FROM ${relatorio}) OR EXISTS (SELECT * FROM ${relatorio} EXCEPT SELECT * FROM certo)`;

const PLANILHA = `CREATE TABLE apicultor (id INT PRIMARY KEY, nome TEXT NOT NULL);
CREATE TABLE planilha (linha INT PRIMARY KEY, recibo TEXT NOT NULL, apicultor_id INT, quilos REAL);
INSERT INTO apicultor VALUES (1, 'Zefa'), (2, 'Nonato'), (3, 'Maria Alves');
INSERT INTO planilha VALUES
  (1, 'R-10', 1, 42.5), (2, 'R-11', 2, 30), (3, 'R-12', 1, 18), (4, 'R-11', 2, 30),
  (5, 'R-13', 8, 25), (6, 'R-14', NULL, 12), (7, 'R-15', 3, NULL);`;

const RELATORIO = `CREATE TABLE entrega (id INTEGER PRIMARY KEY, apicultor TEXT NOT NULL, quilos INTEGER NOT NULL);
CREATE TABLE relatorio (apicultor TEXT PRIMARY KEY, quilos INTEGER);
INSERT INTO entrega VALUES (1, 'Zefa', 40), (2, 'Zefa', 25), (3, 'Nonato', 30), (4, 'Iraci', 12);
INSERT INTO relatorio VALUES ('Zefa', 65), ('Nonato', 30), ('Iraci', 12);`;

export const lesson: Lesson = {
  topicId: "bd-conferir-a-consulta",
  opening:
    "O relatório de março somou 135,5 quilos. Você, por cautela, somou direto na tabela de entregas: 135,5. Bateu, foi para o pagamento. Na sexta, Zefa aparece no balcão com três recibos na mão. Recebeu por 30,5 quilos e entregou 60,5. Nonato, mais quieto, recebeu por 60 e entregou 30. A conferência existia, foi feita e aprovou um relatório errado. Que conferência teria reprovado?",
  goal: "No fim você planta as linhas que derrubam uma consulta, refaz o número por outro caminho, lista só o que não fecha e escreve ao lado do total o que ficou de fora dele.",
  chapters: [
    {
      id: "rodou-nao-quer-dizer-certo",
      title: "Rodou não quer dizer certo",
      covers: [
        "bd-conferir-a-consulta--rodar-nao-e-acertar",
        "bd-conferir-a-consulta--banco-de-dez-linhas",
      ],
      blocks: [
        {
          k: "texto",
          text: "O banco reclama quando não entende o comando. Ele não tem como saber que você queria outra coisa. Nas aulas passadas, todos os erros caros rodaram: a junção que dobrou os quilos, o `NOT IN` que calou, o grupo que fundiu duas Marias. Cada um devolveu um número plausível, e número plausível não chama atenção.",
        },
        {
          k: "texto",
          text: "Troque a pergunta “está certo?” por esta: que linha, se existisse, faria a minha consulta errar? E escreva essa linha. Um banco de estudo com umas dez linhas basta, desde que você saiba a resposta de cor antes de rodar. Dados de verdade não servem para isso, porque neles ninguém sabe a resposta, só o que a consulta disse.",
        },
        {
          k: "tabela",
          caption: "O que plantar, e o defeito que cada linha acusa",
          head: ["Plante", "Porque há consulta que…"],
          rows: [
            ["Alguém sem nenhuma entrega", "perde quem não tem par"],
            ["Alguém com três entregas", "só acerta quando é uma para um"],
            ["Duas pessoas de mesmo nome", "agrupa pelo nome"],
            ["Uma entrega sem peso", "conta ou divide pelo que está preenchido"],
            ["Uma entrega sem dono", "some com ela, ou a cala num `NOT IN`"],
            [
              "Dois pesos iguais da mesma pessoa",
              "usa `DISTINCT` ou `UNION` para esconder repetição",
            ],
            ["Uma entrega na borda do período", "troca `<` por `<=`, ou para na meia-noite"],
          ],
        },
        {
          k: "texto",
          text: "Uma linha pode servir a dois propósitos, e dez costumam sobrar. Calcule a resposta no papel, com o dedo, e só então rode a consulta. Se discordarem, com dez linhas você acha a culpada em minutos. Às vezes a culpada é a sua conta, e isso também é bom saber antes de entregar.",
        },
        {
          k: "texto",
          text: "Veja funcionando. O pedido é: entregas e quilos de março, por apicultor, todos eles. O banco de estudo tem quatro pessoas e seis entregas, e a resposta foi feita à mão antes:",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "Os dados e a resposta no papel",
          code: `entrega
id | de quem         | quilos | entregue_em
1  | 1 (Zefa)        | 20     | 2026-03-01
2  | 1 (Zefa)        | 20     | 2026-03-15
3  | 1 (Zefa)        | vazio  | 2026-03-31
4  | 2 (Maria Alves) | 25     | 2026-03-10
5  | 3 (Maria Alves) | 30     | 2026-04-01
6  | vazio           | 12     | 2026-03-12

no papel: Zefa 3 entregas, 40 kg | Maria (2) 1 entrega, 25 kg
          Maria (3) nenhuma em março | Dito nenhuma`,
        },
        {
          k: "codigo",
          lang: "sql",
          title: "A consulta em julgamento",
          code: `SELECT a.id, a.nome, count(e.id) AS entregas, sum(e.quilos) AS quilos
FROM apicultor a
LEFT JOIN entrega e ON e.apicultor_id = a.id
WHERE e.entregue_em BETWEEN '2026-03-01' AND '2026-04-01'
GROUP BY a.id, a.nome
ORDER BY a.id;`,
          output: ` id |    nome     | entregas | quilos
----+-------------+----------+--------
  1 | Zefa        |        3 |   40.0
  2 | Maria Alves |        1 |   25.0
  3 | Maria Alves |        1 |   30.0
(3 rows)`,
        },
        {
          k: "texto",
          text: "Duas linhas discordam do papel. A Maria 3 ganhou uma entrega de 1º de abril, porque o `BETWEEN` inclui a ponta. E Dito sumiu, porque a condição sobre `e` está no `WHERE`. Com os dados de verdade, num mês sem carga no dia 1º e com todo mundo entregando, a mesma consulta passaria por perfeita.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "sql",
            id: "as-linhas-que-derrubam",
            title: "As linhas que derrubam",
            level: "pratica",
            prompt:
              "Há cinco relatórios prontos sobre as mesmas tabelas vazias. Todos devolvem nome, número de entregas e quilos, uma linha por apicultor. `certo` está certo. Os outros quatro têm um defeito cada, descrito nos comentários. Grave linhas para que os quatro deem resposta diferente de `certo`:\n- em `apicultor`, com `id` e `nome`;\n- em `entrega`, com `id`, `apicultor_id` e `quilos`;\n- no máximo dez linhas, somando as duas tabelas.\nPara comparar, rode `SELECT * FROM certo;` e o mesmo com os outros.",
            setup: QUATRO_RELATORIOS,
            starter:
              "-- por_nome:      agrupa pelo nome\n-- juncao_comum:  usa JOIN no lugar de LEFT JOIN\n-- conta_peso:    usa count(quilos) para contar entregas\n-- peso_distinto: usa sum(DISTINCT quilos)\n\nINSERT INTO apicultor (id, nome) VALUES (1, 'Zefa');\nINSERT INTO entrega (id, apicultor_id, quilos) VALUES (1, 1, 42.5);\n",
            solution:
              "INSERT INTO apicultor (id, nome) VALUES\n  (1, 'Zefa'), (2, 'Maria Alves'), (3, 'Maria Alves'), (4, 'Dito');\nINSERT INTO entrega (id, apicultor_id, quilos) VALUES\n  (1, 1, 20), (2, 1, 20), (3, 1, NULL), (4, 2, 25), (5, 3, 30);\n",
            tests: [
              {
                name: "`por_nome` erra",
                hint: "Quem precisa existir para o nome não bastar?",
                expr: difere("por_nome"),
                rows: [[1]],
              },
              {
                name: "`juncao_comum` erra",
                hint: "A junção comum só perde quem não tem par.",
                expr: difere("juncao_comum"),
                rows: [[1]],
              },
              {
                name: "`conta_peso` erra",
                hint: "Uma entrega que existe e ainda não foi pesada.",
                expr: difere("conta_peso"),
                rows: [[1]],
              },
              {
                name: "`peso_distinto` erra",
                hint: "O `DISTINCT` só atrapalha quando dois pesos da mesma pessoa coincidem.",
                expr: difere("peso_distinto"),
                rows: [[1]],
              },
              {
                name: "no máximo dez linhas",
                hint: "Conte as linhas das duas tabelas. Uma pessoa pode carregar mais de um caso.",
                expr: "SELECT (SELECT count(*) FROM apicultor) + (SELECT count(*) FROM entrega) <= 10",
                rows: [[1]],
              },
            ],
            hints: [
              "Com uma pessoa e uma entrega pesada, os cinco relatórios concordam. É por isso que ninguém percebe.",
              "Você precisa de dois homônimos, alguém sem entrega, um peso vazio e dois pesos iguais da mesma pessoa.",
              "Peso vazio se grava com `NULL`: `(3, 1, NULL)`.",
            ],
            explain:
              "Nove linhas derrubaram quatro consultas que passariam meses juntas no mesmo relatório. Guarde o arquivo: ele serve para a próxima consulta sobre essas tabelas, e cada defeito novo que você descobrir na vida real vira mais uma linha nele.",
          },
        },
      ],
    },
    {
      id: "o-total-que-se-anula",
      title: "O total que se anula",
      covers: ["bd-conferir-a-consulta--total-que-se-anula"],
      blocks: [
        {
          k: "texto",
          text: "Volte ao balcão. O relatório tirou 30 quilos de Zefa e os deu a Nonato. O total não se mexeu, porque um erro cobriu o outro. A soma geral só enxerga mel que entrou ou saiu da conta inteira, nunca mel que mudou de dono.",
        },
        {
          k: "tabela",
          caption: "Quilos de março, pessoa por pessoa",
          head: ["Apicultor", "Origem", "Relatório"],
          rows: [
            ["1, Zefa", "60,5", "30,5"],
            ["2, Nonato", "30", "60"],
            ["3, Maria Alves", "25", "25"],
            ["4, Maria Alves", "20", "20"],
            ["Total", "135,5", "135,5"],
          ],
        },
        {
          k: "texto",
          text: "A comparação tem de ser feita no grão do relatório: se ele tem uma linha por apicultor, confere-se apicultor por apicultor. Subir o grão enfraquece a prova. O mesmo engano acontece por outra via quando uma entrega sai em dobro e outra, de peso parecido, some. Por isso “a diferença é pequena” também não tranquiliza: uma diferença pequena pode ser a sobra de dois erros grandes.",
        },
        {
          k: "texto",
          text: "Ainda assim, comece pelo total. Ele custa uma linha e, se não bater, o relatório já está reprovado. Bateu? Então faça a comparação que vale. Quando ela acusar, leia as diferenças em conjunto antes de abrir caso por caso. Menos 30 numa pessoa e mais 30 em outra contam a história de uma troca. A mesma diferença em todas sugere uma conta errada, e um valor exatamente dobrado, uma junção que repetiu linhas.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "o-que-o-total-escondeu",
            title: "O que o total escondeu",
            level: "aquecimento",
            prompt:
              "Em outro mês, a origem diz: Zefa 40, Nonato 55, Dito 10, Iraci 33. O relatório diz: Zefa 55, Nonato 40, Dito 12, Iraci 33. O total geral difere em 2 quilos. Some as diferenças de cada pessoa, todas sem sinal. Quantos quilos estão fora do lugar?",
            answer: 32,
            tolerance: 0,
            unit: "kg",
            hints: [
              "Faça a conta de cada pessoa, uma por vez, e ignore se foi para mais ou para menos.",
              "15 de Zefa, 15 de Nonato e mais dois casos.",
            ],
            explain:
              "Dois quilos de diferença no total, trinta e dois na soma das pessoas. Zefa e Nonato parecem trocados um pelo outro, o que sugere uma junção errada. O caso de Dito é de outra espécie, e sozinho ele teria passado por arredondamento.",
          },
        },
      ],
    },
    {
      id: "outro-caminho",
      title: "Outro caminho até o mesmo número",
      covers: ["bd-conferir-a-consulta--outro-caminho"],
      blocks: [
        {
          k: "texto",
          text: "A segunda conta só vale se puder discordar da primeira. Se o relatório atravessa cinco junções e a conferência é uma cópia dele com outro nome, as duas erram juntas e se dão razão. Vá pelo caminho mais curto que existir: a tabela de origem, sem junção nenhuma, com um `sum` e um `GROUP BY`.",
        },
        {
          k: "texto",
          text: "Ela não precisa ser bonita nem trazer nome, município ou florada. Precisa ter o mesmo grão e ser simples a ponto de você apostar nela. Quando existir, a melhor segunda conta vem de fora do banco: o maço de recibos, o caderno do balcão, a nota do caminhão. O papel não sabe nada das suas junções.",
        },
        {
          k: "texto",
          text: "E se só existir uma tabela para consultar? Some por outro lado. Os quilos por florada e os quilos por município são resumos diferentes das mesmas sete entregas, e os totais deveriam coincidir. Aqui dão 147,5 e 135,5. O segundo passa pelo cadastro para descobrir o município, e a entrega sem dono não tem cadastro. Nenhum dos dois números estava errado sozinho. O desencontro mostrou a linha que um deles não via.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "qual-conta-pode-discordar",
            title: "Qual conta pode discordar?",
            level: "aquecimento",
            prompt:
              "O relatório de quilos por apicultor junta `entrega`, `apicultor`, `cuidado`, `apiario` e `laudo`. Qual destas serve de segunda conta para ele?",
            options: [
              {
                text: "Somar `entrega` por `apicultor_id`, sem juntar com nada",
                correct: true,
                feedback:
                  "Não passa por nenhuma das junções suspeitas e tem o mesmo grão. Se as duas concordarem, a concordância quer dizer alguma coisa.",
              },
              {
                text: "Rodar o relatório outra vez no dia seguinte e comparar as folhas",
                correct: false,
                feedback:
                  "O mesmo erro sobre os mesmos dados dá o mesmo número. Isso prova que ele se repete.",
              },
              {
                text: "Somar a coluna de quilos do relatório e comparar com o rodapé dele",
                correct: false,
                feedback:
                  "Confere se o relatório concorda consigo mesmo. As entregas nem entraram na conta.",
              },
              {
                text: "Reescrever as mesmas cinco junções com `WITH`, uma por etapa",
                correct: false,
                feedback:
                  "Ajuda a achar onde o erro entrou, depois que você já sabe que ele existe. Se a ideia da junção está errada, as duas versões erram.",
              },
            ],
            hints: [
              "Imagine que uma das cinco junções está errada. Em qual opção o erro não teria por onde entrar?",
              "Concordar com uma cópia não é prova.",
            ],
            explain:
              "Vale também para quem escreveu. Se um assistente fizer a consulta e a conferência na mesma conversa, as duas podem partir do mesmo mal-entendido. Peça a ele dados que quebrem a consulta, e faça a conta de referência você.",
          },
        },
      ],
    },
    {
      id: "so-o-que-nao-fecha",
      title: "Só o que não fecha",
      covers: ["bd-conferir-a-consulta--listar-o-que-nao-fecha"],
      blocks: [
        {
          k: "texto",
          text: "Com cinco pessoas dá para comparar no olho. Com quinhentas, peça ao banco só as linhas em que as duas contas discordam. O relatório está guardado em `relatorio`, com `apicultor_id` e `quilos`:",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "A lista das divergências",
          code: `WITH origem AS (
  SELECT apicultor_id, sum(quilos) AS quilos
  FROM entrega
  WHERE apicultor_id IS NOT NULL
  GROUP BY apicultor_id
)
SELECT apicultor_id, o.quilos AS origem, r.quilos AS relatorio
FROM origem o
FULL JOIN relatorio r USING (apicultor_id)
WHERE o.quilos IS DISTINCT FROM r.quilos;`,
          notes: [
            { from: 4, text: "As entregas sem dono se conferem à parte, no fim da aula." },
            { from: 9, text: "Mantém quem só existe de um lado, qualquer que seja o lado." },
            { from: 10, text: "O diferente que enxerga o vazio." },
          ],
          output: ` apicultor_id | origem | relatorio
--------------+--------+-----------
            1 |   60.5 |      30.5
            2 |   30.0 |      60.0
(2 rows)`,
        },
        {
          k: "texto",
          text: "Zero linhas quer dizer que fechou. Cada linha que volta é um caso para abrir, já com os dois números lado a lado. As duas escolhas do final trabalham juntas. Quem falta no relatório chega pelo `FULL JOIN` com vazio daquele lado, e só o `IS DISTINCT FROM` percebe que 20 e vazio discordam.",
        },
        {
          k: "texto",
          text: "O filtro da linha 4 merece explicação. Sem ele, a pilha dos sem dono sairia todo mês na lista, com 12 contra nada, embora todos saibam que ela ficou de fora. Se o relatório também tivesse uma linha para os sem dono, seria pior: vazio não casa com vazio na junção, e sairiam duas, 12 contra nada e nada contra 12. Conferência que grita à toa é abandonada em duas semanas.",
        },
        {
          k: "texto",
          text: "Relatório que arredonda pede folga. Se ele mostra 33,3 e a origem tem 33,33, toda linha vai acusar. Compare com `abs(o.quilos - r.quilos) > 0.05`, em que `abs` tira o sinal, e a diferença pequena passa. Só não perca o que você acabou de ganhar: subtração com vazio dá vazio, e quem falta deixa de aparecer. Acrescente `OR (o.quilos IS NULL) <> (r.quilos IS NULL)`, que acusa quando só um dos lados está vazio.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            id: "quem-volta-na-lista",
            title: "Quem volta na lista",
            level: "pratica",
            prompt:
              "Escreva os números de apicultor que a conferência devolve, um por linha, em ordem crescente.",
            lang: "sql",
            code: `-- origem: apicultor_id, quilos     relatorio: apicultor_id, quilos
--         1, 60.5                            1, 60.5
--         2, 30                              2, 30
--         3, 25                              3, 20
--         4, vazio                           4, 0
--         6, vazio                           5, 12
--                                            6, vazio

SELECT apicultor_id
FROM origem o
FULL JOIN relatorio r USING (apicultor_id)
WHERE o.quilos IS DISTINCT FROM r.quilos
ORDER BY apicultor_id;`,
            accept: ["3\n4\n5"],
            hints: [
              "Três situações voltam: número diferente, vazio contra número e quem só existe de um lado.",
              "O 6 está nos dois lados com vazio. Para `IS DISTINCT FROM`, isso é igual ou diferente?",
            ],
            explain:
              "O 4 é o caso para conversar. As entregas dele ainda não foram pesadas, e o relatório escreveu 0. Com `<>`, o 4 e o 5 passariam em silêncio. Com `JOIN`, o 5 nem chegaria à comparação.",
          },
        },
      ],
    },
    {
      id: "onde-o-numero-mudou",
      title: "Onde o número mudou",
      covers: [
        "bd-conferir-a-consulta--contar-nas-juncoes",
        "bd-conferir-a-consulta--tres-perguntas-prontas",
      ],
      blocks: [
        {
          k: "texto",
          text: "A lista diz quem está errado. Falta dizer em que passo. Ponha cada junção numa etapa do `WITH` e peça a contagem de todas de uma vez. Aqui, as sete entregas ganham o laudo e depois o nome:",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "Quantas linhas depois de cada passo",
          code: `WITH p1 AS (
  SELECT id, apicultor_id, quilos FROM entrega
), p2 AS (
  SELECT p1.*, l.umidade
  FROM p1 LEFT JOIN laudo l ON l.entrega_id = p1.id
), p3 AS (
  SELECT p2.*, a.nome
  FROM p2 JOIN apicultor a ON a.id = p2.apicultor_id
)
SELECT (SELECT count(*) FROM p1) AS entregas,
       (SELECT count(*) FROM p2) AS com_laudo,
       (SELECT count(*) FROM p3) AS com_nome;`,
          output: ` entregas | com_laudo | com_nome
----------+-----------+----------
        7 |         9 |        8
(1 row)`,
        },
        {
          k: "texto",
          text: "Quem contasse só no fim veria 8 no lugar de 7 e procuraria uma linha a mais. São duas a mais e uma a menos: duas entregas têm dois laudos cada, e a entrega sem dono caiu no `JOIN` com o cadastro. Na contagem também os erros se cobrem.",
        },
        {
          k: "texto",
          text: "Esses casos costumam nascer antes da consulta, no dado. Uma tabela criada com chave e `REFERENCES` já recusa repetido e órfão na gravação. Uma planilha importada às pressas não recusa nada. Três perguntas à tabela de origem evitam a investigação. Há repetido onde não podia? Agrupe pelas colunas que deviam identificar e peça `HAVING count(*) > 1`. Há órfão, uma linha que aponta para um cadastro que não existe? `LEFT JOIN` e procure quem ficou sem par, com o cuidado de exigir que a referência esteja preenchida. Há vazio onde a conta precisa de valor? `WHERE quilos IS NULL OR apicultor_id IS NULL`, que aqui devolve as entregas 5 e 7.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "sql",
            id: "tres-perguntas-a-planilha",
            title: "Três perguntas à planilha",
            level: "pratica",
            prompt:
              "A `planilha` acabou de ser importada, sem regra nenhuma. Antes de somar qualquer coisa, liste os defeitos em duas colunas: `recibo` e `problema`. O problema é um destes textos:\n- `repetido`: o recibo aparece em mais de uma linha;\n- `sem cadastro`: o `apicultor_id` está preenchido e não existe em `apicultor`;\n- `falta dado`: `quilos` ou `apicultor_id` está vazio.\nUm recibo pode ter mais de um problema, uma linha para cada. O mesmo par de recibo e problema não se repete.",
            setup: PLANILHA,
            starter: "SELECT recibo, 'repetido' AS problema\nFROM planilha\nGROUP BY recibo;\n",
            solution:
              "SELECT recibo, 'repetido' AS problema\nFROM planilha\nGROUP BY recibo\nHAVING count(*) > 1\nUNION\nSELECT p.recibo, 'sem cadastro'\nFROM planilha p\nLEFT JOIN apicultor a ON a.id = p.apicultor_id\nWHERE a.id IS NULL AND p.apicultor_id IS NOT NULL\nUNION\nSELECT recibo, 'falta dado'\nFROM planilha\nWHERE quilos IS NULL OR apicultor_id IS NULL;\n",
            tests: [
              {
                name: "um repetido, um sem cadastro e dois com dado faltando",
                hint: "O recibo sem apicultor anotado é falta de dado, não cadastro inexistente.",
                rows: [
                  ["R-11", "repetido"],
                  ["R-13", "sem cadastro"],
                  ["R-14", "falta dado"],
                  ["R-15", "falta dado"],
                ],
              },
              {
                name: "um recibo com dois problemas sai duas vezes, e o mesmo problema uma vez só",
                hint: "O R-20 está em duas linhas, as duas sem peso e com cadastro que não existe. O R-10 também está em duas, com pessoa e peso diferentes: o recibo repete do mesmo jeito.",
                stdin:
                  "INSERT INTO planilha VALUES (8, 'R-20', 9, NULL), (9, 'R-20', 9, NULL), (10, 'R-21', 1, 0), (11, 'R-10', 3, 5)",
                rows: [
                  ["R-10", "repetido"],
                  ["R-11", "repetido"],
                  ["R-13", "sem cadastro"],
                  ["R-14", "falta dado"],
                  ["R-15", "falta dado"],
                  ["R-20", "repetido"],
                  ["R-20", "sem cadastro"],
                  ["R-20", "falta dado"],
                ],
              },
            ],
            hints: [
              "Escreva as três consultas separadas, cada uma com o seu texto fixo, e rode uma por vez.",
              "Para o órfão: `LEFT JOIN apicultor a … WHERE a.id IS NULL AND p.apicultor_id IS NOT NULL`.",
              "Para empilhar sem repetir o mesmo par, `UNION` no lugar de `UNION ALL`.",
            ],
            explain:
              "Aqui o `UNION` é a escolha certa, porque a lista é de defeitos, e não de lançamentos a somar. Cada linha tem um conserto diferente: o repetido se decide olhando o papel, o sem cadastro é digitação ou pessoa nova, e a falta de dado se resolve perguntando. Nenhum deles se conserta na consulta do relatório.",
          },
        },
      ],
    },
    {
      id: "a-conferencia-que-fica",
      title: "A conferência que fica",
      covers: [
        "bd-conferir-a-consulta--guardar-junto",
        "bd-conferir-a-consulta--diferenca-esperada",
      ],
      blocks: [
        {
          k: "texto",
          text: "O relatório volta todo mês, então a conferência também precisa voltar. Guarde as duas no mesmo arquivo, com um comentário que diga o resultado esperado: `-- conferência: deve devolver zero linhas`. Rode as duas em seguida. Se alguém gravar uma entrega entre uma e outra, a diferença pode vir daí, e não de erro. Como fazer as duas lerem a mesma foto do banco é assunto da fase de concorrência.",
        },
        {
          k: "texto",
          text: "Antes de confiar no silêncio dela, prove que ela sabe falar. Numa cópia de rascunho, troque 5 quilos de pessoa, apague alguém do relatório, ponha um vazio. Se em algum caso ela continuar devolvendo zero linhas, o defeito está na conferência. Um alarme que nunca tocou pode estar bom ou desligado, e só o teste diz qual.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "a-conferencia-surda",
            title: "A conferência surda",
            level: "pratica",
            prompt:
              "Apagaram Nonato do relatório e deixaram o total de Dito em branco. Esta conferência devolveu zero linhas mesmo assim. Marque as duas linhas que a deixam surda a esses casos.",
            lang: "sql",
            code: `WITH origem AS (
  SELECT apicultor_id, sum(quilos) AS quilos
  FROM entrega
  WHERE apicultor_id IS NOT NULL
  GROUP BY apicultor_id
)
SELECT o.apicultor_id, o.quilos, r.quilos
FROM origem o
JOIN relatorio r ON r.apicultor_id = o.apicultor_id
WHERE o.quilos <> r.quilos;`,
            lines: [9, 10],
            hints: [
              "Siga Nonato desde a origem. Em que linha ele deixa de existir?",
              "Dito chega até o fim com um número de um lado e vazio do outro. O que a última linha responde?",
            ],
            explain:
              "Cada linha cala um defeito, e consertar só uma deixa o outro escondido. Com `FULL JOIN` e `IS DISTINCT FROM` os dois aparecem. Repare que ela acusaria a troca entre Zefa e Nonato, e por isso já tinha passado por boa.",
          },
        },
        {
          k: "texto",
          text: "E há a conta que não deve fechar. Somando todas as entregas de março, dá 147,5; o relatório tem 135,5. Os 12 quilos são a entrega sem dono, deixada de fora de propósito, porque não há a quem pagar. Então mostre essa parte com a mesma clareza do resto:",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "O que ficou de fora, com quantidade e peso",
          code: `-- fora do relatório: entregas sem apicultor anotado
SELECT count(*) AS entregas, sum(quilos) AS quilos
FROM entrega
WHERE apicultor_id IS NULL;`,
          output: ` entregas | quilos
----------+--------
        1 |   12.0
(1 row)`,
        },
        {
          k: "texto",
          text: "135,5 mais 12 dá 147,5, e agora tudo tem explicação. Escreva isso ao lado do número. A diferença conhecida é informação, e no mês que vem alguém pode notar que ela passou de 1 entrega para 40. A mesma diferença, calada, vira a pergunta que derruba o relatório no meio da reunião.",
        },
        {
          k: "texto",
          text: "Escreva também o que a conferência não alcança. Se o balcão digitou 52 no lugar de 25, a origem e o relatório concordam no número errado. Só o recibo de papel ou a balança pegam esse. Um comentário de uma linha no arquivo evita que alguém, daqui a um ano, tome “zero divergências” por “tudo conferido”.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "texto",
            id: "a-pergunta-da-presidente",
            title: "A pergunta da presidente",
            level: "pratica",
            prompt:
              "A presidente somou os recibos do mês na calculadora e escreveu: “Deu 147,5 quilos. O seu relatório diz 135,5. Qual dos dois está errado?” Responda em poucas frases, sem termo de banco de dados, dizendo:\n- de quantos quilos é a diferença, e que ela é conhecida;\n- por que essa parte ficou de fora;\n- o que precisa acontecer para ela entrar.",
            starter: "O relatório está certo, pode confiar.",
            rules: [
              {
                name: "Diz o tamanho da diferença",
                must: ["(?<![\\d,.])12(?![\\d]|[.,][1-9])|(?<![\\p{L}])doze(?![\\p{L}])"],
                fix: "Diga de quantos quilos é a diferença entre os dois números.",
              },
              {
                name: "Diz por que ficou de fora",
                must: [
                  "sem\\s+(o\\s+)?(dono|dona|nome|apicultor|identifica|anota|respons|assina)|sem\\s+(dizer|informar|indicar|mostrar|trazer|constar)[^.!?]{0,40}(dono|dona|nome|quem|apicultor)|an[ôo]nim|ningu[ée]m\\s+(sabe|lembra)[^.!?]{0,30}(dono|dona|nome|quem|apicultor)|ningu[ée]m\\s+(anotou|escreveu|assinou|identificou)|(dono|dona|nome|quem|apicultor)[^.!?]{0,40}desconhec|desconhec[^.!?]{0,40}(dono|dona|nome|quem|apicultor)|n[ãa]o\\s+(tem|tinha|traz|trazia|diz|dizia|consta|constava|sab|foi|est[áa]|anot|informa|h[áa])[^.!?]{0,50}(dono|dona|nome|quem|apicultor|anotad)|(recibo|entrega|carga|mel|tambor|pessoa|apicultor)[^.!?]{0,40}n[ãa]o\\s+((foi|foram|est[áa]|ficou|veio)\\s+)?identificad|(falta|faltou|esquec)[^.!?]{0,50}(dono|dona|nome|quem|apicultor)|em\\s+branco",
                ],
                fix: "Conte o motivo: um recibo chegou sem dizer de quem era o mel.",
              },
              {
                name: "Diz o que falta para entrar",
                must: [
                  "(assim que|quando|depois que|logo que|t[ãa]o logo|se)\\s[^.!?]{0,60}(descobr|identific|encontr|ach|soub|confirm|diss|anot|aparec|lembr|localiz|reconhec)|(precis|falta|vamos|vou|é só|basta|pe[çc]o|pedi|preciso)[^.!?]{0,60}(descobr|identific|encontr|achar|saber|confirm|perguntar|localiz|procurar|verificar|reconhec|contar|conte|do nome|dizer\\s+(de\\s+)?quem)|(depois|antes)\\s+d[aeo][^.!?]{0,30}(identifica|descobr|confirma)",
                ],
                fix: "Diga o próximo passo: descobrir de quem é o recibo.",
              },
            ],
            model:
              "Nenhum dos dois. A diferença é de 12 quilos, e já é conhecida: há um recibo do dia 12 sem o nome de quem entregou. Como o relatório serve para pagar, só entrou o mel com dono anotado. Assim que descobrirmos de quem é o recibo, os 12 quilos entram, e os dois números ficam iguais.",
            hints: [
              "Ela só quer saber em qual número confiar e o que falta fazer. Comece pela resposta.",
              "Três frases bastam: o tamanho da diferença, o motivo e o próximo passo.",
            ],
            explain:
              "A plataforma confere se as três informações estão no texto, e não o tom. Compare com o ponto de partida: “pode confiar” pede fé e não explica nada. Com o tamanho, o motivo e o próximo passo, ela pode até ajudar a achar o dono do recibo.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "codigo",
    runtime: "sql",
    id: "a-prova-do-relatorio",
    title: "A prova do relatório",
    level: "desafio",
    prompt:
      "O relatório do mês está na tabela `relatorio`: um total de quilos por apicultor. Escreva a consulta que o confere contra a tabela `entrega`. Aqui os nomes não se repetem, e a coluna `apicultor` serve de chave nas duas. Devolva três colunas, nesta ordem, só para quem não bate:\n- `apicultor`, sempre preenchido;\n- o total que está no relatório;\n- o total recontado nas entregas.\nQuem falta em um dos lados também aparece, com vazio nesse lado. Relatório certo devolve nenhuma linha.",
    setup: RELATORIO,
    starter: "SELECT sum(quilos) FROM relatorio;\n",
    solution:
      "WITH recontado AS (\n  SELECT apicultor, sum(quilos) AS quilos\n  FROM entrega\n  GROUP BY apicultor\n)\nSELECT coalesce(r.apicultor, c.apicultor) AS apicultor,\n       r.quilos AS relatorio,\n       c.quilos AS recontado\nFROM relatorio r\nFULL JOIN recontado c ON c.apicultor = r.apicultor\nWHERE r.quilos IS DISTINCT FROM c.quilos;\n",
    tests: [
      {
        name: "relatório certo não acusa ninguém",
        hint: "Zefa tem duas entregas: some antes de comparar.",
        rows: [],
      },
      {
        name: "duas entregas de mesmo peso são duas entregas",
        hint: "Some todas as entregas da pessoa. `DISTINCT` jogaria uma das iguais fora.",
        stdin:
          "INSERT INTO entrega VALUES (5, 'Iraci', 12); UPDATE relatorio SET quilos = 24 WHERE apicultor = 'Iraci'",
        rows: [],
      },
      {
        name: "acusa o total errado mesmo quando a soma geral bate",
        hint: "Um erro para mais e outro para menos se escondem no total. Confira pessoa por pessoa.",
        stdin:
          "UPDATE relatorio SET quilos = 60 WHERE apicultor = 'Zefa'; UPDATE relatorio SET quilos = 35 WHERE apicultor = 'Nonato'",
        rows: [
          ["Zefa", 60, 65],
          ["Nonato", 35, 30],
        ],
      },
      {
        name: "acusa quem falta e quem sobra",
        hint: "Que junção mantém quem só existe de um lado, seja qual for o lado? E de que lado vem o nome? Dito tem 0 no relatório e nenhuma entrega: 0 e vazio não são iguais.",
        stdin:
          "DELETE FROM relatorio WHERE apicultor = 'Iraci'; INSERT INTO relatorio VALUES ('Raimundo', 50), ('Dito', 0)",
        rows: [
          ["Iraci", null, 12],
          ["Raimundo", 50, null],
          ["Dito", 0, null],
        ],
      },
      {
        name: "acusa um total deixado em branco",
        hint: "`<>` contra vazio não dá verdadeiro.",
        stdin: "UPDATE relatorio SET quilos = NULL WHERE apicultor = 'Zefa'",
        rows: [["Zefa", null, 65]],
      },
    ],
    hints: [
      "Comece pela segunda conta: `entrega` somada por apicultor, sozinha, numa etapa do `WITH`.",
      "Junte com `FULL JOIN` e filtre com `IS DISTINCT FROM`.",
      "Quem só existe nas entregas chega com `r.apicultor` vazio: `coalesce(r.apicultor, c.apicultor)`.",
    ],
    explain:
      "Repare que os dois primeiros testes pedem silêncio e os outros três pedem barulho. Uma consulta que nunca acusa passaria nos dois primeiros. Foi assim, plantando a troca, a falta, a sobra e o vazio, que se provou que esta serve. O que ela ainda não pega: uma entrega anotada com o peso errado no balcão, porque aí as duas contas partem do mesmo erro.",
  },
  recap: [
    "Pergunte que linha faria a consulta errar, plante essa linha num banco pequeno e calcule a resposta antes de rodar.",
    "Total igual é a prova mais fraca. Compare no grão do relatório.",
    "A segunda conta vai por outro caminho: a origem, sem as junções do relatório.",
    "`FULL JOIN` com `IS DISTINCT FROM` lista quem difere, quem falta e quem sobra.",
    "Conte as linhas depois de cada junção. No fim, dois erros podem se cobrir.",
    "Teste a conferência com um erro plantado, e escreva ao lado do total o que ficou de fora.",
  ],
};
