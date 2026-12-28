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

const ESTRADA = `CREATE TABLE apiario (id INTEGER PRIMARY KEY, nome TEXT NOT NULL UNIQUE, estrada TEXT, km REAL NOT NULL);
INSERT INTO apiario VALUES
  (1, 'Serra', 'PB-1', 4.0), (2, 'Brejo', 'PB-1', 6.5), (3, 'Lajedo', 'PB-1', 9.5),
  (4, 'Várzea', 'PB-2', 5.0), (5, 'Furna', NULL, 6.0), (6, 'Curral', NULL, 6.2);`;

export const lesson: Lesson = {
  topicId: "bd-juntar-tabelas",
  opening:
    "O relatório de março saiu lindo: nome, florada e quilos, uma linha por entrega. A presidente da cooperativa lê e faz três perguntas. Cadê o Dito, que está cadastrado? Por que a entrega de 12 quilos do dia 12 não aparece? E como a Zefa, que trouxe 60,5 quilos, soma 121 na folha de trás? A consulta rodou sem um único erro nas duas folhas. Que conta, feita antes, teria acusado os três?",
  goal: "No fim você diz quantas linhas uma junção vai devolver antes de rodá-la, mantém no resultado quem não tem par, junta pela chave inteira e acha a junção que multiplicou linhas.",
  chapters: [
    {
      id: "a-conta-do-dedo",
      title: "A conta do dedo",
      covers: ["bd-juntar-tabelas--zero-uma-varias", "bd-juntar-tabelas--juncao-comum"],
      blocks: [
        {
          k: "texto",
          text: "Os dados da pessoa moram em `apicultor`, os da entrega em `entrega`, e a coluna `apicultor_id` guarda o `id` de quem entregou. Estas são as duas tabelas da aula, com dados inventados:",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "Cinco apicultores, sete entregas",
          code: `apicultor
id | nome        | municipio
1  | Zefa        | Picos
2  | Nonato      | Oeiras
3  | Maria Alves | Picos
4  | Maria Alves | Crato
5  | Dito        | Crato

entrega
id | apicultor_id | florada    | quilos
1  | 1            | marmeleiro | 42.5
2  | 2            | cipó-uva   | 30
3  | 1            | angico     | 18
4  | 3            | angico     | 25
5  | 1            | marmeleiro | vazio
6  | 4            | cipó-uva   | 20
7  | vazio        | angico     | 12`,
        },
        {
          k: "texto",
          text: "Antes de escrever qualquer coisa, ponha o dedo em cada linha de um lado e conte quantas do outro combinam. Zefa: três. Nonato: uma. As duas Marias: uma cada. Dito: nenhuma. Agora do outro lado: cada entrega tem no máximo um apicultor, e a 7 não tem nenhum. Zero, uma ou várias. O tamanho de qualquer junção sai dessa contagem.",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "A junção comum",
          code: `SELECT a.nome, e.id, e.quilos
FROM apicultor a
JOIN entrega e ON e.apicultor_id = a.id;`,
          notes: [
            {
              from: 1,
              text: "`a.nome` é a coluna `nome` da tabela apelidada de `a`. As duas têm `id`, então é preciso dizer de qual.",
            },
            { from: 2, text: "`a` e `e` são apelidos das tabelas, só nesta consulta." },
            { from: 3, text: "`ON` diz quando duas linhas formam par." },
          ],
          output: `    nome     | id | quilos
-------------+----+--------
 Zefa        |  1 |   42.5
 Nonato      |  2 |   30.0
 Zefa        |  3 |   18.0
 Maria Alves |  4 |   25.0
 Zefa        |  5 |
 Maria Alves |  6 |   20.0
(6 rows)`,
        },
        {
          k: "texto",
          text: "Saiu uma linha por par: 3 + 1 + 1 + 1 + 0 = 6. Zefa aparece três vezes, porque o lado dela foi repetido para acompanhar cada entrega. Dito e a entrega 7 não formaram par e sumiram em silêncio. O `apicultor_id` da 7 é vazio, e vazio não é igual a nada.",
        },
        {
          k: "texto",
          text: 'Se você escrever só `id`, sem o apelido, o PostgreSQL recusa com `column reference "id" is ambiguous`: há dois, e ele não escolhe por você. Crie o hábito de pôr o apelido em toda coluna quando houver mais de uma tabela. Quem lê sabe de onde veio cada dado, e a consulta não quebra no dia em que a outra tabela ganhar uma coluna de mesmo nome.',
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "Casar `id` com `id`",
          text: "`ON e.id = a.id` parece simétrico e roda. Ele junta a entrega 2 com o apicultor 2, a 3 com o 3, e devolve cinco linhas com cara de relatório. Só que o número da entrega não tem relação com o número da pessoa. O par é sempre a coluna que aponta com a chave apontada.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "sql",
            id: "a-lista-do-caminhao",
            title: "A lista do caminhão",
            level: "aquecimento",
            prompt:
              "O motorista precisa saber de onde veio cada carga grande. Mostre, nesta ordem, o `id` da entrega, o nome do apicultor e o município dele, só para entregas de 20 quilos ou mais que tenham dono anotado.",
            setup: COOPERATIVA,
            starter:
              "SELECT e.id, a.nome, a.municipio\nFROM entrega e\nJOIN apicultor a ON a.id = e.id\nWHERE e.quilos > 20;\n",
            solution:
              "SELECT e.id, a.nome, a.municipio\nFROM entrega e\nJOIN apicultor a ON a.id = e.apicultor_id\nWHERE e.quilos >= 20;\n",
            tests: [
              {
                name: "as entregas 1, 2, 4 e 6, cada uma com o dono certo",
                hint: "Que coluna de `entrega` guarda o número da pessoa? E o 20 exato entra.",
                rows: [
                  [1, "Zefa", "Picos"],
                  [2, "Nonato", "Oeiras"],
                  [4, "Maria Alves", "Picos"],
                  [6, "Maria Alves", "Crato"],
                ],
              },
              {
                name: "com entregas novas: 50 quilos de Dito entram, 19,9 não, e sem dono também não",
                hint: "A lista muda quando a tabela muda. Compare com a tabela, e não com a resposta de hoje.",
                stdin:
                  "INSERT INTO entrega VALUES (8, 5, 'angico', 50, '2026-03-13'), (9, 5, 'angico', 19.9, '2026-03-13'), (10, NULL, 'angico', 60, '2026-03-13')",
                rows: [
                  [1, "Zefa", "Picos"],
                  [2, "Nonato", "Oeiras"],
                  [4, "Maria Alves", "Picos"],
                  [6, "Maria Alves", "Crato"],
                  [8, "Dito", "Crato"],
                ],
              },
            ],
            hints: [
              "O `ON` da partida compara o número da entrega com o número da pessoa.",
              "`ON a.id = e.apicultor_id` e `WHERE e.quilos >= 20`.",
            ],
            explain:
              "Tanto faz começar por `entrega` ou por `apicultor`: na junção comum, os pares são os mesmos. As duas Marias saíram com municípios diferentes porque a ligação foi pelo `id`. Pelo nome, cada entrega de Maria Alves teria combinado com as duas.",
          },
        },
      ],
    },
    {
      id: "quem-nao-tem-par",
      title: "Quem não tem par também conta",
      covers: ["bd-juntar-tabelas--manter-quem-nao-tem-par"],
      blocks: [
        {
          k: "texto",
          text: "Dito está cadastrado e não entregou nada, e isso é uma informação. Para mantê-lo, troque `JOIN` por `LEFT JOIN`: toda linha da tabela da esquerda, a que vem antes da palavra, aparece ao menos uma vez. Quem não tem par ganha vazio nas colunas do outro lado.",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "Todos os apicultores, com ou sem entrega",
          code: `SELECT a.nome, e.id
FROM apicultor a
LEFT JOIN entrega e ON e.apicultor_id = a.id;`,
          output: `    nome     | id
-------------+----
 Zefa        |  1
 Nonato      |  2
 Zefa        |  3
 Maria Alves |  4
 Zefa        |  5
 Maria Alves |  6
 Dito        |
(7 rows)`,
        },
        {
          k: "tabela",
          caption: "O mesmo par de tabelas, quatro perguntas",
          head: ["Junção", "Linhas", "Quem fica sem par e aparece"],
          rows: [
            ["`JOIN`", "6", "Ninguém"],
            ["`LEFT JOIN`", "7", "Dito"],
            ["`RIGHT JOIN`", "7", "A entrega 7"],
            ["`FULL JOIN`", "8", "Dito e a entrega 7"],
          ],
        },
        {
          k: "texto",
          text: "Os dois setes da tabela são setes diferentes. Contar linhas ajuda, desde que você saiba dizer quem são elas. Na prática, escolha a tabela que não pode perder ninguém, ponha-a na esquerda e use `LEFT JOIN`; quem lê de cima para baixo entende sem inverter nada.",
        },
        {
          k: "texto",
          text: "O vazio que a junção criou serve de pista. Para achar quem nunca entregou, junte à esquerda e fique só com as linhas em que não houve par: `WHERE e.id IS NULL` devolve Dito. Teste uma coluna que nunca é vazia numa linha de verdade, como a chave. Com `e.quilos IS NULL` viria também a entrega 5 de Zefa, que existe e só não foi pesada.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "todos-de-cada-lado",
            title: "Todos, de cada lado",
            level: "pratica",
            prompt:
              "Outra dupla de tabelas:\n- `entreposto`: 1 Picos, 2 Crato, 3 Oeiras;\n- `tambor`, com o entreposto de cada um: o 1, o 2 e o 5 estão no 1; o 3 e o 6 estão no 2; o 4 não tem entreposto anotado.\nQuantas linhas devolve um `FULL JOIN` entre as duas, ligando pelo entreposto?",
            answer: 7,
            tolerance: 0,
            unit: "linhas",
            hints: [
              "Conte primeiro os pares, um por tambor que tem entreposto.",
              "São 5 pares. Quem ficou sozinho em cada lado? Some um de cada.",
            ],
            explain:
              "Cinco pares, mais Oeiras sem tambor, mais o tambor 4 sem entreposto. A fórmula vale sempre: pares, mais os sozinhos da esquerda, mais os sozinhos da direita. `JOIN` fica só com a primeira parcela, e `LEFT JOIN`, com as duas primeiras.",
          },
        },
      ],
    },
    {
      id: "a-condicao-no-lugar-errado",
      title: "A condição no lugar errado",
      covers: ["bd-juntar-tabelas--on-ou-where"],
      blocks: [
        {
          k: "texto",
          text: "Pedido novo: todos os apicultores, e ao lado de cada um as entregas de angico, se houver. A condição da florada pode ir em dois lugares, e o resultado muda:",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "No `ON`: escolhe quem serve de par",
          code: `SELECT a.id, a.nome, e.id AS entrega
FROM apicultor a
LEFT JOIN entrega e
  ON e.apicultor_id = a.id AND e.florada = 'angico'
ORDER BY a.id;`,
          output: ` id |    nome     | entrega
----+-------------+---------
  1 | Zefa        |       3
  2 | Nonato      |
  3 | Maria Alves |       4
  4 | Maria Alves |
  5 | Dito        |
(5 rows)`,
        },
        {
          k: "codigo",
          lang: "sql",
          title: "No `WHERE`: derruba linhas depois de juntar",
          code: `SELECT a.id, a.nome, e.id AS entrega
FROM apicultor a
LEFT JOIN entrega e ON e.apicultor_id = a.id
WHERE e.florada = 'angico'
ORDER BY a.id;`,
          output: ` id |    nome     | entrega
----+-------------+---------
  1 | Zefa        |       3
  3 | Maria Alves |       4
(2 rows)`,
        },
        {
          k: "texto",
          text: "Acompanhe Dito nas duas. Na primeira, nenhuma entrega de angico é dele, então ele entra sem par, com vazio. Na segunda, ele também entra com vazio, e aí o `WHERE` pergunta se vazio é igual a `angico`. A resposta é “não sei”, e a linha cai. O `LEFT JOIN` trabalhou à toa.",
        },
        {
          k: "texto",
          text: "A regra prática: condição sobre a tabela da direita vai no `ON`; condição sobre quem deve aparecer no relatório, como `a.municipio = 'Picos'`, vai no `WHERE`. A exceção é o `IS NULL` de propósito, para caçar quem ficou sem par.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "sql",
            id: "quem-nao-trouxe-angico",
            title: "Quem não trouxe angico",
            level: "pratica",
            prompt:
              "A cooperativa vai ligar para quem ainda não trouxe angico. Mostre `id` e `nome`, nesta ordem, dos apicultores sem nenhuma entrega de angico. Quem nunca entregou nada também entra. Cada apicultor aparece uma vez só.",
            setup: COOPERATIVA,
            starter:
              "SELECT a.id, a.nome\nFROM apicultor a\nLEFT JOIN entrega e ON e.apicultor_id = a.id\nWHERE e.florada <> 'angico';\n",
            solution:
              "SELECT a.id, a.nome\nFROM apicultor a\nLEFT JOIN entrega e\n  ON e.apicultor_id = a.id AND e.florada = 'angico'\nWHERE e.id IS NULL;\n",
            tests: [
              {
                name: "Nonato, a Maria Alves do Crato e Dito",
                hint: "Zefa trouxe marmeleiro e também angico: ela não pode aparecer. E Dito não tem entrega nenhuma.",
                rows: [
                  [2, "Nonato"],
                  [4, "Maria Alves"],
                  [5, "Dito"],
                ],
              },
              {
                name: "muda quando chega angico, e duas entregas de outra florada não repetem a pessoa",
                hint: "Procure quem ficou sem par, e não as entregas que são de outra florada.",
                stdin:
                  "INSERT INTO entrega VALUES (8, 5, 'angico', 10, '2026-03-13'), (9, 2, 'marmeleiro', 10, '2026-03-13'); INSERT INTO apicultor VALUES (6, 'Iraci', 'Oeiras')",
                rows: [
                  [2, "Nonato"],
                  [4, "Maria Alves"],
                  [6, "Iraci"],
                ],
              },
            ],
            hints: [
              "“Ter entrega de outra florada” é diferente de “não ter entrega de angico”. Zefa mostra a diferença.",
              "Deixe só o angico servir de par, no `ON`. Quem sobrar sem par é a resposta.",
              "`ON e.apicultor_id = a.id AND e.florada = 'angico'` e `WHERE e.id IS NULL`.",
            ],
            explain:
              "A partida acertava Nonato e errava o resto: trazia Zefa duas vezes, pelas entregas de marmeleiro, e perdia Dito. Perguntas com “nenhum” e “nunca” são sobre linhas que não existem, e o `LEFT JOIN` com `IS NULL` é um jeito de enxergá-las.",
          },
        },
      ],
    },
    {
      id: "a-chave-inteira",
      title: "A chave inteira",
      covers: ["bd-juntar-tabelas--chave-de-duas-colunas"],
      blocks: [
        {
          k: "texto",
          text: "Cada tambor tem um número pintado, e a pintura recomeça do 1 a cada safra, em cada entreposto. O “tambor 1” são vários. Quem reconhece um deles são três informações juntas: entreposto, safra e número. Alguém anotou que o 1 de Picos, safra 2026, está com a tampa amassada, e juntou a anotação só pelo número:",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "Um pedaço da chave",
          code: `SELECT t.entreposto, t.safra, t.numero, v.nota
FROM tambor t
JOIN avaria v ON v.numero = t.numero;`,
          output: ` entreposto | safra | numero |      nota
------------+-------+--------+----------------
 Picos      |  2025 |      1 | tampa amassada
 Picos      |  2026 |      1 | tampa amassada
 Crato      |  2026 |      1 | tampa amassada
(3 rows)`,
        },
        {
          k: "texto",
          text: "Uma anotação virou três avarias, e dois tambores bons vão para o conserto. Com as três colunas no `ON`, ligadas por `AND`, volta uma linha. Quando os nomes são iguais dos dois lados, há um jeito curto: `JOIN avaria v USING (entreposto, safra, numero)`. A pergunta que evita o erro é a do dedo, feita à tabela da qual você copia o dado: com esta condição, quantas linhas combinam? Se você espera uma e podem ser várias, falta coluna.",
        },
        {
          k: "texto",
          text: "Às vezes a coluna que falta não existe. Chega uma planilha de telefones só com o nome da pessoa, e há duas Maria Alves no cadastro. Juntar pelo nome dá a cada uma os telefones das duas, e nada na planilha permite separar. Aí o conserto não é na consulta: é perguntar de quem é cada telefone e anotar o `id`. Junção nenhuma cria a informação que ninguém registrou.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "que-condicao-falta",
            title: "Que condição falta?",
            level: "pratica",
            prompt:
              "Cada resultado saiu com linhas a mais. Ligue o que se vê na tela à condição que faltou no `ON`.",
            pairs: [
              {
                left: "O preço de março apareceu também nas entregas de abril",
                right: "`p.mes = e.mes`, ao lado da florada",
              },
              {
                left: "Zefa aparece como vizinha de si mesma",
                right: "`a.id < b.id`",
              },
              {
                left: "Toda entrega saiu uma vez para cada apicultor do cadastro",
                right: "`a.id = e.apicultor_id`",
              },
              {
                left: "A tampa amassada de Picos foi parar em tambores do Crato",
                right: "`v.entreposto = t.entreposto`, ao lado do número",
              },
            ],
            hints: [
              "Pergunte em cada caso: que informação diferenciaria a linha certa da linha intrusa?",
              "Um dos casos não tem condição nenhuma, e outro compara a tabela com ela mesma.",
            ],
            explain:
              "O sintoma aponta a coluna. Se o dado vazou de um mês para outro, falta o mês; se vazou de um lugar para outro, falta o lugar. Leia uma linha errada por inteiro antes de mexer na consulta: compare cada coluna com a do lado e veja qual não combina.",
          },
        },
      ],
    },
    {
      id: "a-tabela-com-ela-mesma",
      title: "A tabela com ela mesma",
      covers: ["bd-juntar-tabelas--consigo-mesma"],
      blocks: [
        {
          k: "texto",
          text: "Que apicultores são vizinhos, isto é, moram no mesmo município? As duas pontas do par estão na mesma tabela. Basta chamá-la duas vezes, com apelidos diferentes, como se fossem duas cópias:",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "Cada dupla uma vez",
          code: `SELECT a.nome, b.nome, a.municipio
FROM apicultor a
JOIN apicultor b
  ON b.municipio = a.municipio AND a.id < b.id;`,
          output: `    nome     |    nome     | municipio
-------------+-------------+-----------
 Zefa        | Maria Alves | Picos
 Maria Alves | Dito        | Crato
(2 rows)`,
        },
        {
          k: "texto",
          text: "Tire o `a.id < b.id` e voltam nove linhas: cada um é vizinho de si mesmo, e cada dupla aparece nos dois sentidos. Com `a.id <> b.id` saem os cinco “consigo mesmo” e sobram quatro, ainda em dobro. O `<` escolhe um sentido só. Funciona também com texto que não se repete: `a.nome < b.nome` deixa na frente o nome que vem antes no alfabeto. Com nome repetido o par some, porque nenhum dos dois é menor; se as duas Marias Alves morassem no mesmo município, só o `id` as mostraria.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "sql",
            id: "vizinhos-demais",
            title: "Vizinhos demais",
            level: "desafio",
            prompt:
              "Dois apiários na mesma estrada precisam ficar a pelo menos 3 km um do outro (regra inventada para esta aula). Liste os pares que estão perto demais, em três colunas:\n- o nome que vem antes na ordem alfabética;\n- o outro nome;\n- a distância entre os dois, em km, sem sinal negativo. `ABS(x)` tira o sinal de `x`.\nCada par aparece uma vez só, e não há dois apiários com o mesmo nome. Apiário sem estrada anotada fica de fora.",
            setup: ESTRADA,
            starter:
              "SELECT a.nome, b.nome, a.km - b.km\nFROM apiario a\nJOIN apiario b ON b.estrada = a.estrada;\n",
            solution:
              "SELECT a.nome, b.nome, ABS(a.km - b.km) AS distancia\nFROM apiario a\nJOIN apiario b\n  ON b.estrada = a.estrada\n AND a.nome < b.nome\nWHERE ABS(a.km - b.km) < 3;\n",
            tests: [
              {
                name: "Brejo e Serra, a 2,5 km, uma vez só",
                hint: "Sem comparar os dois lados, cada linha também casa consigo mesma, e cada par sai duas vezes.",
                rows: [["Brejo", "Serra", 2.5]],
              },
              {
                name: "três vizinhos dão três pares; 2,9 km é perto demais, e 3 km exatos não",
                hint: "“Pelo menos 3 km” aceita o 3. E quem decide o primeiro da dupla é o nome.",
                stdin:
                  "INSERT INTO apiario VALUES (7, 'Umbu', 'PB-2', 7.0), (8, 'Angico', 'PB-2', 6.0), (9, 'Zabelê', 'PB-2', 10.0), (10, 'Tanque', 'PB-3', 1.0), (11, 'Volta', 'PB-3', 3.9)",
                rows: [
                  ["Brejo", "Serra", 2.5],
                  ["Angico", "Umbu", 1],
                  ["Angico", "Várzea", 1],
                  ["Umbu", "Várzea", 2],
                  ["Tanque", "Volta", 2.9],
                ],
              },
            ],
            hints: [
              "Falta dizer qual dos dois fica na primeira coluna. A mesma condição elimina o par repetido.",
              "Acrescente `AND a.nome < b.nome` ao `ON`, e filtre a distância no `WHERE`.",
              "`WHERE ABS(a.km - b.km) < 3`. Os sem estrada já ficam de fora, porque vazio não é igual a vazio.",
            ],
            explain:
              "Furna e Curral ficam a 200 metros pelos números, mas ninguém sabe se estão na mesma estrada. O banco não inventou essa certeza: `NULL = NULL` não é verdadeiro. Se a regra fosse por ordem de cadastro, `a.id < b.id` também daria cada par uma vez, com outra pessoa na frente.",
          },
        },
      ],
    },
    {
      id: "todos-com-todos",
      title: "Todos com todos",
      covers: ["bd-juntar-tabelas--todas-as-combinacoes"],
      blocks: [
        {
          k: "texto",
          text: "E sem condição nenhuma? `CROSS JOIN` combina cada linha de um lado com todas do outro: 5 apicultores vezes 7 entregas, 35 linhas. Parece inútil, até a pergunta ser sobre o que não aconteceu. Quais apiários ficaram sem visita, e em que mês? A visita que faltou não está em tabela nenhuma. Você precisa montar a lista do que deveria existir e procurar os buracos:",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "A grade completa, menos o que aconteceu",
          code: `SELECT p.nome, m.nome AS mes
FROM apiario p
CROSS JOIN mes m
LEFT JOIN visita v ON v.apiario_id = p.id AND v.mes = m.nome
WHERE v.id IS NULL
ORDER BY p.nome, m.nome;`,
          output: `  nome  |    mes
--------+-----------
 Brejo  | março
 Lajedo | fevereiro
 Lajedo | março
(3 rows)`,
        },
        {
          k: "texto",
          text: "Leia por etapas. Três apiários vezes dois meses dão seis combinações. O `LEFT JOIN` procura a visita de cada uma e acha três. O `WHERE` guarda as três que ficaram sem par. Lajedo aparece nos dois meses, embora não exista uma única linha de visita com o nome dele.",
        },
        {
          k: "texto",
          text: "Por acidente, a mesma multiplicação nasce de `FROM apicultor, entrega` com a condição esquecida. O PostgreSQL recusa um `JOIN` sem `ON`; o SQLite desta página aceita e devolve as 35. Com tabelas de dez mil linhas, seriam cem milhões. Se o total for igual ao produto dos dois tamanhos, ou a consulta não terminar nunca, procure a condição que falta.",
        },
      ],
    },
    {
      id: "tres-tabelas-em-fila",
      title: "Três tabelas em fila",
      covers: ["bd-juntar-tabelas--tres-em-sequencia"],
      blocks: [
        {
          k: "texto",
          text: "As tabelas se juntam duas a duas, de cima para baixo. O resultado da primeira junção vira o lado esquerdo da segunda. Aqui, cada apicultor com suas entregas, e cada entrega com o laudo de umidade, quando o laboratório já o mandou:",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "Apicultor, entrega, laudo",
          code: `SELECT a.nome, e.id AS entrega, l.umidade
FROM apicultor a
LEFT JOIN entrega e ON e.apicultor_id = a.id
LEFT JOIN laudo l ON l.entrega_id = e.id
ORDER BY a.id, e.id;`,
          output: `    nome     | entrega | umidade
-------------+---------+---------
 Zefa        |       1 |    17.8
 Zefa        |       3 |
 Zefa        |       5 |
 Nonato      |       2 |    19.1
 Maria Alves |       4 |    18.4
 Maria Alves |       6 |
 Dito        |         |
(7 rows)`,
        },
        {
          k: "texto",
          text: "Repare em Dito: ele chega à segunda junção com `e.id` vazio, não acha laudo e segue vivo, porque ela também é `LEFT`. Troque só a última por `JOIN` e sobram três linhas. A segunda junção exige laudo, e isso derruba Dito e as três entregas sem análise. Um `LEFT JOIN` em cima não protege ninguém de um `JOIN` comum embaixo: se quem ficou vazio na primeira precisa aparecer, a segunda também tem de ser `LEFT`.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "todos-de-picos",
            title: "Todos de Picos, só que não",
            level: "pratica",
            prompt:
              "O pedido: todo apicultor de Picos, com as entregas de angico dele e o laudo de cada uma, quando houver. Quem não tem entrega ou não tem laudo aparece com vazio. Marque as duas linhas da consulta que fazem gente sumir.",
            lang: "sql",
            code: `SELECT a.nome, e.id, l.umidade
FROM apicultor a
LEFT JOIN entrega e ON e.apicultor_id = a.id
JOIN laudo l ON l.entrega_id = e.id
WHERE a.municipio = 'Picos'
  AND e.florada = 'angico'
ORDER BY a.nome, e.id;`,
            lines: [4, 6],
            hints: [
              "Siga um apicultor de Picos sem nenhuma entrega, linha por linha. Em que ponto ele cai?",
              "Condição sobre a tabela da esquerda pode ficar no `WHERE`. Sobre a da direita, não.",
            ],
            explain:
              "Na linha 4, um `JOIN` comum exige laudo, e quem chegou até ali com `e.id` vazio não tem como combinar: o primeiro `LEFT JOIN` é desfeito. A linha 6 faz a mesma coisa pelo filtro. O conserto é `LEFT JOIN laudo` e a florada no `ON` da entrega. O `a.municipio` está no lugar certo, porque define quem entra no relatório.",
          },
        },
      ],
    },
    {
      id: "contar-a-cada-passo",
      title: "Contar a cada passo",
      covers: ["bd-juntar-tabelas--conferir-o-total"],
      blocks: [
        {
          k: "texto",
          text: "Falta a folha de trás, em que Zefa tem 121 quilos. Alguém quis pôr no mesmo relatório as entregas e os apiários de que ela cuida, guardados na tabela `cuidado`. As três entregas dela encontraram os dois apiários dela:",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "Duas listas da mesma pessoa",
          code: `SELECT a.nome, e.id AS entrega, c.apiario_id, e.quilos
FROM apicultor a
JOIN entrega e ON e.apicultor_id = a.id
JOIN cuidado c ON c.apicultor_id = a.id
WHERE a.nome = 'Zefa';`,
          output: ` nome | entrega | apiario_id | quilos
------+---------+------------+--------
 Zefa |       5 |         11 |
 Zefa |       3 |         11 |   18.0
 Zefa |       1 |         11 |   42.5
 Zefa |       5 |         12 |
 Zefa |       3 |         12 |   18.0
 Zefa |       1 |         12 |   42.5
(6 rows)`,
        },
        {
          k: "texto",
          text: "Três vezes dois: seis linhas. Nada ali é mentira linha por linha, e a soma dos quilos dobra, de 60,5 para 121. Entregas e apiários são duas listas independentes, e ligá-las pela pessoa faz uma se repetir para cada item da outra. A saída é resumir cada lista antes de juntar, assunto da próxima aula. O que você já pode fazer é perceber.",
        },
        {
          k: "texto",
          text: "Junte uma tabela por vez e conte a cada passo. `SELECT count(*)` no lugar das colunas devolve só o número de linhas. Comece pela tabela que manda no relatório, aqui as sete entregas:",
        },
        {
          k: "tabela",
          caption: "O que o total está dizendo",
          head: ["O total…", "Quer dizer", "Procure"],
          rows: [
            [
              "Subiu",
              "Uma linha achou mais de um par",
              "A chave incompleta, ou uma lista onde você esperava um só",
            ],
            [
              "Caiu",
              "Linhas ficaram sem par ou foram filtradas",
              "`JOIN` comum, ou condição da direita no `WHERE`",
            ],
            [
              "Ficou igual, com `LEFT JOIN`",
              "Ninguém se multiplicou",
              "Quantas têm vazio no lado juntado: elas ficaram sem par",
            ],
          ],
        },
        {
          k: "texto",
          text: "A última linha engana. Com `LEFT JOIN` o total nunca cai, então ele continua 7 mesmo que nenhuma entrega tenha achado dono. Conte também as que voltaram sem par, com `WHERE a.id IS NULL`: aqui é uma, a entrega 7. Se fossem sete, a condição do `ON` estaria errada, e o total não teria dito nada.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            id: "tres-contagens-seguidas",
            title: "Três contagens seguidas",
            level: "pratica",
            prompt:
              "Use as sete entregas do começo da aula. A tabela `cuidado` tem três linhas: Zefa (1) cuida dos apiários 11 e 12, e Nonato (2), do 13. Escreva o número que cada consulta devolve, um por linha.",
            lang: "sql",
            code: `SELECT count(*) FROM entrega;
SELECT count(*) FROM entrega e
  JOIN apicultor a ON a.id = e.apicultor_id;
SELECT count(*) FROM entrega e
  LEFT JOIN cuidado c ON c.apicultor_id = e.apicultor_id;`,
            accept: ["7\n6\n10"],
            hints: [
              "Na segunda, uma entrega não tem dono. Na terceira, ninguém some: quem não tem par fica com vazio.",
              "Na terceira, cada uma das três entregas de Zefa encontra dois apiários. As outras quatro valem uma linha cada.",
            ],
            explain:
              "De 7 para 6, perda; de 7 para 10, multiplicação. As três linhas a mais são as entregas de Zefa contadas de novo. Se o relatório somasse quilos a partir da terceira consulta, o total estaria inflado, e nenhuma linha isolada pareceria errada.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "sete-viraram-nove",
            title: "Sete viraram nove",
            level: "pratica",
            prompt:
              "Você partiu das sete entregas e escreveu `LEFT JOIN laudo l ON l.entrega_id = e.id`. A contagem passou de 7 para 9, e você precisa somar os quilos. O que fazer primeiro?",
            options: [
              {
                text: "Procurar em `laudo` as entregas que têm mais de uma linha",
                correct: true,
                feedback:
                  "Só isso faz um `LEFT JOIN` crescer. Achadas as entregas, dá para perguntar se valem todos os laudos ou só o último.",
              },
              {
                text: "Trocar por `JOIN` comum, que só devolve as linhas com par",
                correct: false,
                feedback:
                  "As repetidas têm par, então continuam. E as entregas sem laudo sumiriam: agora há dois erros na conta.",
              },
              {
                text: "Pôr `DISTINCT` no começo, para eliminar as linhas a mais",
                correct: false,
                feedback:
                  "As linhas a mais diferem no laudo, e o `DISTINCT` não as une. Se unisse, você teria escondido a causa sem conhecê-la.",
              },
              {
                text: "Seguir em frente, pois o `LEFT JOIN` só acrescenta vazios",
                correct: false,
                feedback:
                  "O vazio entra no lugar do par que falta, sem criar linha extra. Total maior que o de partida é repetição.",
              },
            ],
            hints: [
              "Uma entrega sem laudo rende quantas linhas no `LEFT JOIN`? E uma com três?",
              "Descubra a causa antes de escolher o remédio.",
            ],
            explain:
              "Pode ser uma entrega com três laudos ou duas com dois. Nos dois casos é uma pergunta para quem conhece o laboratório: refizeram a análise, ou são análises diferentes? A resposta decide qual linha vale.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "lacunas",
    id: "diga-antes-de-rodar",
    title: "Diga antes de rodar",
    level: "desafio",
    prompt:
      "Duas tabelas pequenas e oito junções. Escreva quantas linhas cada consulta devolve, só com o dedo e a cabeça.\n- A colmeia 15 está sem apiário anotado, e Várzea não tem colmeia.\n- Conte os pares primeiro; depois veja quem aparece sozinho.\n- Nas duas do meio, repare onde está a condição da situação.",
    lang: "sql",
    template: `-- apiario: id, nome, entreposto
--   1 Serra Picos | 2 Brejo Picos | 3 Lajedo Picos | 4 Várzea Crato
-- colmeia: id, apiario_id, situacao
--   10, 1, ativa | 11, 1, ativa | 12, 1, vazia
--   13, 2, ativa | 14, 3, vazia | 15, sem apiário, ativa

SELECT * FROM apiario a JOIN colmeia c ON c.apiario_id = a.id;
-- linhas: {{1}}

SELECT * FROM apiario a LEFT JOIN colmeia c ON c.apiario_id = a.id;
-- linhas: {{2}}

SELECT * FROM apiario a FULL JOIN colmeia c ON c.apiario_id = a.id;
-- linhas: {{3}}

SELECT * FROM apiario a LEFT JOIN colmeia c
  ON c.apiario_id = a.id AND c.situacao = 'ativa';
-- linhas: {{4}}

SELECT * FROM apiario a LEFT JOIN colmeia c ON c.apiario_id = a.id
WHERE c.situacao = 'ativa';
-- linhas: {{5}}

SELECT * FROM colmeia c LEFT JOIN apiario a ON a.id = c.apiario_id;
-- linhas: {{6}}

SELECT * FROM apiario a JOIN apiario b
  ON b.entreposto = a.entreposto AND a.id < b.id;
-- linhas: {{7}}

SELECT * FROM apiario CROSS JOIN colmeia;
-- linhas: {{8}}`,
    blanks: [
      { accept: ["5"] },
      { accept: ["6"] },
      { accept: ["7"] },
      { accept: ["5"] },
      { accept: ["3"] },
      { accept: ["6"] },
      { accept: ["3"] },
      { accept: ["24"] },
    ],
    hints: [
      "Pares: Serra tem 3 colmeias, Brejo 1, Lajedo 1. Quem fica sozinho: Várzea de um lado, a colmeia 15 do outro.",
      "Na quarta, só as ativas servem de par: Serra com 2, Brejo com 1, e Lajedo e Várzea entram com vazio. Na quinta, o `WHERE` derruba os vazios.",
      "Na sétima, só Picos tem mais de um apiário: três deles formam três duplas. Na oitava, multiplique os tamanhos.",
    ],
    explain:
      "A quarta e a primeira dão 5 por motivos diferentes, e é por isso que o número sozinho não basta: saiba dizer quem são as linhas. Faça essa conta no papel antes de cada junção nova. Quando a previsão e o banco discordarem, um dos dois não entendeu os dados, e vale a pena descobrir qual.",
  },
  recap: [
    "Para cada linha de um lado, conte quantas do outro combinam: zero, uma ou várias. Daí sai o tamanho da junção.",
    "`JOIN` devolve só os pares. `LEFT JOIN` mantém quem está à esquerda e põe vazio onde não houve par.",
    "Condição sobre a tabela da direita vai no `ON`. No `WHERE`, ela derruba justamente quem o `LEFT JOIN` manteve.",
    "Junte pela chave inteira. Faltando uma coluna, um dado gruda em linhas que não são dele.",
    "Pares da mesma tabela pedem dois apelidos e um `<`, para cada dupla sair uma vez.",
    "Conte a cada tabela juntada. Subiu é repetição, caiu é perda, e igual ainda pede contar os vazios.",
  ],
};
