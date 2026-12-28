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

const TAMBORES = `CREATE TABLE tambor (id INTEGER PRIMARY KEY, uf TEXT NOT NULL, municipio TEXT NOT NULL, apicultor_id INTEGER NOT NULL, quilos REAL NOT NULL, umidade REAL);
INSERT INTO tambor VALUES
  (1, 'PB', 'Santa Rita', 1, 280, 18.0), (2, 'PB', 'Santa Rita', 1, 300, NULL), (3, 'PB', 'Santa Rita', 2, 290, 20.0),
  (4, 'MA', 'Santa Rita', 7, 250, 19.0), (5, 'PI', 'Picos', 3, 310, 17.0), (6, 'PI', 'Picos', 4, 305, NULL),
  (7, 'PI', 'Picos', 5, 295, NULL), (8, 'CE', 'Crato', 6, 280, 18.5), (9, 'CE', 'Crato', 6, 285, 18.5);`;

const APIARIOS = `CREATE TABLE apiario (id INT PRIMARY KEY, nome TEXT NOT NULL);
CREATE TABLE colheita (id INT PRIMARY KEY, apiario_id INT NOT NULL REFERENCES apiario(id), quilos INT);
CREATE TABLE inspecao (id INT PRIMARY KEY, apiario_id INT NOT NULL REFERENCES apiario(id), minutos INT NOT NULL);
INSERT INTO apiario VALUES (3, 'Lajedo'), (1, 'Serra'), (4, 'Várzea'), (2, 'Brejo');
INSERT INTO colheita VALUES (1, 1, 20), (2, 1, 20), (3, 1, 30), (4, 2, 15), (5, 4, 12);
INSERT INTO inspecao VALUES (1, 1, 40), (2, 1, 40), (3, 2, 25), (4, 3, 10);`;

export const lesson: Lesson = {
  topicId: "bd-resumir-em-grupos",
  opening:
    "Três pessoas calcularam a média de quilos por entrega de Zefa em março. Uma achou 30,25. Outra, 20,17. A terceira achou o mesmo 30,25, só que a planilha dela diz que Maria Alves entregou 45 quilos, e nenhuma Maria Alves entregou isso. As três consultas rodaram, e nenhuma mostra as linhas que somou. Qual número você leva para a reunião, e o que precisa estar escrito ao lado dele?",
  goal: "No fim você declara o que é uma linha do resumo antes de escrevê-lo, escolhe a contagem e a média que respondem à pergunta e soma duas listas sem inflar nenhuma.",
  chapters: [
    {
      id: "uma-linha-por-que",
      title: "Uma linha por quê?",
      covers: ["bd-resumir-em-grupos--o-grao"],
      blocks: [
        {
          k: "texto",
          text: "Os dados são os da aula anterior: cinco apicultores e sete entregas de março. Convém ter as entregas à vista, porque você vai conferir várias contas à mão:",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "entrega",
          code: `id | apicultor_id    | florada    | quilos | entregue_em
1  | 1 (Zefa)        | marmeleiro | 42.5   | 2026-03-02
2  | 2 (Nonato)      | cipó-uva   | 30     | 2026-03-02
3  | 1 (Zefa)        | angico     | 18     | 2026-03-09
4  | 3 (Maria Alves) | angico     | 25     | 2026-03-09
5  | 1 (Zefa)        | marmeleiro | vazio  | 2026-03-11
6  | 4 (Maria Alves) | cipó-uva   | 20     | 2026-03-11
7  | vazio           | angico     | 12     | 2026-03-12`,
        },
        {
          k: "texto",
          text: "Pense em pilhas de papel. `GROUP BY florada` põe cada entrega na pilha da sua florada, e cada pilha vira uma linha. O que se pode dizer de uma pilha inteira é o nome dela e contas sobre o que há dentro: quantas folhas, a soma, a maior.",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "Uma linha por florada",
          code: `SELECT florada, count(*) AS entregas, sum(quilos) AS quilos
FROM entrega
GROUP BY florada
ORDER BY florada;`,
          output: `  florada   | entregas | quilos
------------+----------+--------
 angico     |        3 |   55.0
 cipó-uva   |        2 |   50.0
 marmeleiro |        2 |   42.5
(3 rows)`,
        },
        {
          k: "texto",
          text: "Confira uma pilha à mão antes de confiar nas outras. Angico são as entregas 3, 4 e 7: 18 mais 25 mais 12 dá 55. Escolha sempre a menor pilha que tenha algo estranho dentro, um vazio ou uma linha sem dono, porque é nela que a consulta e a sua intenção se separam.",
        },
        {
          k: "texto",
          text: "O que uma linha representa se chama grão. Mude as palavras depois do “por” e o resumo é outro:",
        },
        {
          k: "tabela",
          caption: "As mesmas sete entregas, em quatro grãos",
          head: ["Uma linha por…", "`GROUP BY`", "Linhas"],
          rows: [
            ["florada", "`florada`", "3"],
            ["florada e dia", "`florada, entregue_em`", "6"],
            ["apicultor", "`apicultor_id`", "5: quatro pessoas e a pilha dos sem dono"],
            ["o mês inteiro", "nenhum", "1"],
          ],
        },
        {
          k: "texto",
          text: "Dois detalhes. O vazio forma uma pilha própria: a entrega 7 não some, aparece numa linha sem nome. E, sem `GROUP BY`, a tabela toda é uma pilha só. Escreva a frase “uma linha por…” como comentário, acima da consulta. Quem revisar vai comparar a frase com o resultado.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "repetiu-a-florada",
            title: "Repetiu a florada",
            level: "aquecimento",
            prompt:
              "Pediram o total de quilos por florada. A consulta termina em `GROUP BY florada, entregue_em`, e o angico aparece em duas linhas, uma com 43 e outra com 12. O que está acontecendo?",
            options: [
              {
                text: "O grão ficou menor que o pedido: é uma linha por florada e dia",
                correct: true,
                feedback:
                  "Houve angico em dois dias, então são duas pilhas. Tire `entregue_em` do `GROUP BY` e do `SELECT`, e volta uma linha com 55.",
              },
              {
                text: "Há nomes de florada escritos de dois jeitos na mesma tabela",
                correct: false,
                feedback:
                  "É uma causa possível em outra tabela, e aí o `SELECT DISTINCT florada` mostraria os dois. Aqui a data no `GROUP BY` já explica.",
              },
              {
                text: "Falta um `DISTINCT` depois do `SELECT`, para juntar as linhas",
                correct: false,
                feedback:
                  "As linhas têm totais diferentes, então o `DISTINCT` não tira nenhuma. E ele não soma: só elimina cópias.",
              },
              {
                text: "O `sum` soma de dia em dia quando existe coluna de data",
                correct: false,
                feedback:
                  "O `sum` soma o que está na pilha e não sabe de datas. Quem dividiu por dia foi o `GROUP BY`.",
              },
            ],
            hints: [
              "Leia o `GROUP BY` em voz alta, começando com “uma linha por”.",
              "Em quantos dias houve entrega de angico?",
            ],
            explain:
              "43 e 12 são números corretos para outra pergunta. Quando uma categoria aparece repetida no resumo, há coluna a mais no `GROUP BY`, ou texto escrito de dois jeitos.",
          },
        },
      ],
    },
    {
      id: "contar-o-que",
      title: "Contar o quê?",
      covers: ["bd-resumir-em-grupos--tres-contagens"],
      blocks: [
        {
          k: "texto",
          text: "“Quantos?” tem três respostas nesta tabela, e as três estão certas:",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "Sete, seis e quatro",
          code: `SELECT count(*) AS linhas,
       count(quilos) AS pesadas,
       count(DISTINCT apicultor_id) AS pessoas
FROM entrega;`,
          notes: [
            { from: 1, text: "Conta linhas, com vazio ou sem." },
            { from: 2, text: "Conta as linhas em que `quilos` está preenchido." },
            {
              from: 3,
              text: "Conta valores diferentes. O vazio não é um valor, então fica de fora.",
            },
          ],
          output: ` linhas | pesadas | pessoas
--------+---------+---------
      7 |       6 |       4
(1 row)`,
        },
        {
          k: "texto",
          text: "A diferença morde quando há um `LEFT JOIN` antes. Dito nunca entregou, e a junção o mantém com uma linha de vazios. Para `count(*)`, é uma linha como as outras: o relatório diria que ele fez uma entrega. Conte uma coluna do lado que pode faltar, de preferência a chave, que só é vazia quando não houve par.",
        },
        {
          k: "texto",
          text: "Há um zero que nem o `LEFT JOIN` desta consulta mostraria. Se a cooperativa também compra mel de aroeira e ninguém trouxe em março, o resumo por florada não tem linha de aroeira com zero. A linha simplesmente não existe, porque não se faz pilha sem folha. Para ela aparecer, a lista de floradas precisa vir de outra tabela, à esquerda da junção, como a lista de apicultores vem aqui.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "sql",
            id: "quem-entregou-zero",
            title: "Quem entregou zero",
            level: "pratica",
            prompt:
              "Uma linha por apicultor, todos eles, em três colunas nesta ordem: `id`, `nome` e quantas entregas fez. Quem não entregou aparece com 0. Entrega ainda sem peso conta como entrega. Há duas pessoas chamadas Maria Alves.",
            setup: COOPERATIVA,
            starter:
              "SELECT a.id, a.nome, count(*) AS entregas\nFROM apicultor a\nLEFT JOIN entrega e ON e.apicultor_id = a.id\nGROUP BY a.nome;\n",
            solution:
              "SELECT a.id, a.nome, count(e.id) AS entregas\nFROM apicultor a\nLEFT JOIN entrega e ON e.apicultor_id = a.id\nGROUP BY a.id, a.nome;\n",
            tests: [
              {
                name: "cinco pessoas, e Dito com zero",
                hint: "`count(*)` conta também a linha de vazios de Dito. E cada Maria tem o seu `id`.",
                rows: [
                  [1, "Zefa", 3],
                  [2, "Nonato", 1],
                  [3, "Maria Alves", 1],
                  [4, "Maria Alves", 1],
                  [5, "Dito", 0],
                ],
              },
              {
                name: "duas pessoas novas e uma entrega sem peso mudam a contagem",
                hint: "A entrega sem peso também conta: use a coluna que nunca é vazia numa entrega de verdade.",
                stdin:
                  "INSERT INTO apicultor VALUES (6, 'Dito', 'Picos'), (7, 'Iraci', 'Oeiras'); INSERT INTO entrega VALUES (8, 5, 'angico', NULL, '2026-03-13'), (9, 5, 'angico', 10, '2026-03-13')",
                rows: [
                  [1, "Zefa", 3],
                  [2, "Nonato", 1],
                  [3, "Maria Alves", 1],
                  [4, "Maria Alves", 1],
                  [5, "Dito", 2],
                  [6, "Dito", 0],
                  [7, "Iraci", 0],
                ],
              },
            ],
            hints: [
              "São dois consertos: o que se conta e como se agrupa.",
              "`count(e.id)` ignora a linha em que não houve par. `GROUP BY a.id, a.nome` separa as duas Marias.",
            ],
            explain:
              "Com `count(e.quilos)` o primeiro erro voltaria por outra porta: Zefa teria duas entregas, porque a terceira ainda não foi pesada. O que entra nos parênteses define o que está sendo contado.",
          },
        },
      ],
    },
    {
      id: "a-media-de-quem",
      title: "A média de quem?",
      covers: ["bd-resumir-em-grupos--media-e-vazio"],
      blocks: [
        {
          k: "texto",
          text: "Zefa tem três entregas, uma sem peso. Daí vêm os dois números da abertura:",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "Mesma pessoa, dois divisores",
          code: `SELECT round(avg(quilos), 2) AS media,
       round(sum(quilos) / count(*), 2) AS por_linha
FROM entrega
WHERE apicultor_id = 1;`,
          output: ` media | por_linha
-------+-----------
 30.25 |     20.17
(1 row)`,
        },
        {
          k: "texto",
          text: "`avg` soma 60,5 e divide por 2, as entregas com peso. A outra conta divide por 3. A primeira responde “quanto pesa, em média, uma entrega pesada?”. A segunda trata a que falta pesar como se tivesse vindo vazia, e ninguém disse isso. `sum`, `min` e `max` também passam por cima do vazio. O que falta, nos quatro casos, é o aviso: ponha `count(*) - count(quilos)` ao lado, com o nome de `sem_peso`.",
        },
        {
          k: "texto",
          text: "Quando não sobra nenhum valor para somar, `sum` devolve vazio, e não zero. É o caso de Dito. Se zero for mesmo o sentido, `coalesce(sum(quilos), 0)` faz a troca. Para um total de quilos entregues, zero está certo. Para uma média, não: a média de nada não é zero.",
        },
        {
          k: "texto",
          text: "Outra armadilha é tirar média de médias. Por florada, elas são estas:",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "Três médias com pesos diferentes",
          code: `SELECT florada, round(avg(quilos), 2) AS media, count(quilos) AS pesadas
FROM entrega
GROUP BY florada
ORDER BY florada;`,
          output: `  florada   | media | pesadas
------------+-------+---------
 angico     | 18.33 |       3
 cipó-uva   | 25.00 |       2
 marmeleiro | 42.50 |       1
(3 rows)`,
        },
        {
          k: "texto",
          text: "Somar as três e dividir por três dá 28,61. A média das seis entregas pesadas é 24,58. A conta de cima dá à única entrega de marmeleiro o mesmo peso das três de angico. Se alguém vai resumir o seu resumo depois, entregue a soma e a contagem, e não só a média: com as duas dá para refazer qualquer total.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "a-umidade-do-lote",
            title: "A umidade do lote",
            level: "aquecimento",
            prompt:
              "Um lote tem cinco potes, e o laboratório mediu a umidade de três: 18, 20 e 19. Dois ainda estão vazios na tabela. Que número `avg(umidade)` devolve para esse lote?",
            answer: 19,
            tolerance: 0.01,
            unit: "%",
            hints: [
              "O vazio não entra na soma. E no divisor?",
              "57 dividido pelo número de potes medidos.",
            ],
            explain:
              "Dividir por cinco daria 11,4%, uma umidade que nenhum pote tem e que faria o lote parecer mais seco do que é. Já o 19 está certo e pede companhia: três de cinco medidos.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "texto",
            id: "a-nota-embaixo-da-tabela",
            title: "A nota embaixo da tabela",
            level: "pratica",
            prompt:
              "O relatório tem uma linha por apicultor e mostra a média de quilos por entrega, feita com `avg(quilos)`. A de Zefa é 30,25. Ela fez três entregas, e uma ainda não foi pesada. Escreva a nota que vai embaixo da tabela, para quem não sabe SQL, dizendo:\n- o que cada linha representa;\n- que entregas entram na média;\n- quantas entregas de Zefa ficaram de fora, e de quantas.",
            starter: "Média calculada pelo sistema.",
            rules: [
              {
                name: "Diz o que cada linha representa",
                must: [
                  "linha[^.;]{0,40}(apicultor|pessoa|produtor)|(apicultor|pessoa|produtor)[^.;]{0,30}(por|em cada) linha",
                ],
                fix: "Comece por “cada linha é um apicultor”.",
              },
              {
                name: "Diz que só entram as entregas com peso",
                must: [
                  "(s[óo]|somente|apenas|exclusivamente)\\s[^.;]{0,50}(pes)|(m[ée]dia|entra|conta|consider|usa|inclu)\\p{L}*[^.;]{0,50}\\s(j[áa]\\s+pesad|que\\s+(j[áa]\\s+)?((foram|est[ãa]o)\\s+pesad|t[êe]m\\s+peso|passaram\\s+pela\\s+balan)|com\\s+peso(?!s))|(sem peso|falt\\p{L}*\\s+pesar|(pendentes?\\s+de|aguardando|esperando)\\s+(a\\s+)?(peso|pesagem|balan[çc]a)|n[ãa]o\\s+(foi|foram|est[ãa]o?|t[êe]m|passou|passaram)[^.;]{0,20}(pes|balan)\\p{L}*|n[ãa]o pesad\\p{L}*)[^.;]{0,40}(n[ãa]o\\s+(entr|cont|s[ãa]o|faz)|fora|ignor|exclu)|(n[ãa]o\\s+(entr|consider|cont|inclu|us)|desconsider|ignor|exclu|descart|deix)[^.;]{0,50}(sem peso|pesad|falt\\p{L}*\\s+pesar)",
                ],
                fix: "Diga em palavras o que o `avg` faz: a entrega sem peso não entra na conta.",
              },
              {
                name: "Diz quantas ficaram de fora, e de quantas",
                must: [
                  "(?<![\\p{L}\\d])(uma|1)(?![\\p{L}\\d,.])[^.;]{0,40}(?<![\\p{L}\\d])(tr[êe]s|3)(?![\\p{L}\\d,])|(?<![\\p{L}\\d])(tr[êe]s|3)(?![\\p{L}\\d,])[^.;]{0,60}(?<![\\p{L}\\d])(uma|1)(?![\\p{L}\\d,])",
                ],
                fix: "Dê os dois números juntos: uma de três.",
              },
            ],
            model:
              "Cada linha é um apicultor, com as entregas de março. A média considera só as entregas já pesadas. No caso de Zefa, uma das três ainda espera a balança e não entrou na conta; o número pode mudar quando ela for pesada.",
            hints: [
              "Imagine que a pessoa vai comparar Zefa com Nonato usando só esta tabela. O que ela precisa saber?",
              "Três frases bastam. Troque os nomes de função por palavras comuns.",
            ],
            explain:
              "A plataforma confere se as três informações estão na nota, e não o estilo. Com elas, quem lê sabe que o 30,25 saiu de duas entregas e que ainda pode mudar. Sem elas, um número provisório vira definitivo na primeira reunião.",
          },
        },
      ],
    },
    {
      id: "antes-ou-depois-de-empilhar",
      title: "Antes ou depois de empilhar",
      covers: ["bd-resumir-em-grupos--antes-e-depois-do-grupo"],
      blocks: [
        {
          k: "texto",
          text: "Há dois momentos para cortar. `WHERE` escolhe as folhas antes de elas irem para as pilhas. `HAVING` olha as pilhas prontas e descarta algumas. O mesmo número em lugares diferentes responde a perguntas diferentes:",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "Só entregas de 20 quilos ou mais entram na soma",
          code: `SELECT florada, sum(quilos) AS quilos
FROM entrega
WHERE quilos >= 20
GROUP BY florada
ORDER BY florada;`,
          output: `  florada   | quilos
------------+--------
 angico     |   25.0
 cipó-uva   |   50.0
 marmeleiro |   42.5
(3 rows)`,
        },
        {
          k: "codigo",
          lang: "sql",
          title: "Tudo entra na soma, e só saem as floradas com 50 ou mais",
          code: `SELECT florada, sum(quilos) AS quilos
FROM entrega
GROUP BY florada
HAVING sum(quilos) >= 50
ORDER BY florada;`,
          output: ` florada  | quilos
----------+--------
 angico   |   55.0
 cipó-uva |   50.0
(2 rows)`,
        },
        {
          k: "texto",
          text: "O angico caiu de 55 para 25 na primeira, porque as entregas de 18 e 12 nem entraram. Tentar `WHERE sum(quilos) >= 50` dá erro: `aggregate functions are not allowed in WHERE`. Naquele momento as pilhas ainda não existem. O teste para decidir é uma pergunta: dá para responder olhando uma linha só da tabela? Se dá, é `WHERE`. Se preciso ver o grupo inteiro, é `HAVING`.",
        },
        {
          k: "texto",
          text: "Os dois cabem na mesma consulta. “Das entregas a partir do dia 9, que floradas chegaram ao menos duas vezes?” tem um corte de cada tipo: `WHERE entregue_em >= '2026-03-09'` e, depois do agrupamento, `HAVING count(*) >= 2`. Só o angico passa. Cipó-uva e marmeleiro também têm duas entregas no mês, mas uma de cada foi no dia 2 e já não estava na pilha quando o `HAVING` contou.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "folha-ou-pilha",
            title: "Folha ou pilha?",
            level: "pratica",
            prompt:
              "Cada pedido vai virar um resumo por apicultor. Ligue o pedido à condição que o cumpre.",
            pairs: [
              {
                left: "Somar apenas o que chegou a partir do dia 9",
                right: "`WHERE entregue_em >= '2026-03-09'`",
              },
              {
                left: "Mostrar quem, no mês inteiro, passou de 50",
                right: "`HAVING sum(quilos) > 50`",
              },
              {
                left: "Mostrar quem trouxe mais de um tipo de mel",
                right: "`HAVING count(DISTINCT florada) > 1`",
              },
              {
                left: "Desconsiderar cargas de 50 quilos ou menos",
                right: "`WHERE quilos > 50`",
              },
            ],
            hints: [
              "“Passou de 50 no mês” precisa da soma. “Cargas de 50 ou menos” se decide carga por carga.",
              "Saber se alguém trouxe mais de um tipo exige olhar todas as entregas da pessoa.",
            ],
            explain:
              "Os dois pedidos com 50 usam o mesmo número e palavras parecidas. Quando alguém pedir “só os acima de 50”, pergunte: acima de 50 por entrega ou no total? A resposta decide em que lado do `GROUP BY` a condição vai.",
          },
        },
      ],
    },
    {
      id: "o-nome-da-pilha",
      title: "O nome da pilha",
      covers: ["bd-resumir-em-grupos--nomes-iguais", "bd-resumir-em-grupos--coluna-fora-do-grupo"],
      blocks: [
        {
          k: "texto",
          text: "De onde saíram os 45 quilos de Maria Alves? De `GROUP BY a.nome`. São duas pessoas, uma de Picos com 25 e uma do Crato com 20, e a pilha recebeu as duas:",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "Agrupar pelo nome funde pessoas",
          code: `SELECT a.nome, count(*) AS entregas, sum(e.quilos) AS quilos
FROM apicultor a
JOIN entrega e ON e.apicultor_id = a.id
GROUP BY a.nome
ORDER BY a.nome;`,
          output: `    nome     | entregas | quilos
-------------+----------+--------
 Maria Alves |        2 |   45.0
 Nonato      |        1 |   30.0
 Zefa        |        3 |   60.5
(3 rows)`,
        },
        {
          k: "texto",
          text: "Agrupe por aquilo que identifica, `a.id`, e leve o nome junto para exibir. A saída passa a ter quatro linhas, com as duas Marias separadas. Vale para cidade também: existe mais de um município com o mesmo nome, em estados diferentes, e a pilha certa é por estado e município.",
        },
        {
          k: "texto",
          text: 'Isso puxa outra regra. No `SELECT` só cabe o que tem um valor único por pilha. A data não tem: na pilha do angico há duas. Peça `SELECT florada, entregue_em, sum(quilos) … GROUP BY florada`, e o PostgreSQL recusa: `column "entrega.entregue_em" must appear in the GROUP BY clause or be used in an aggregate function`. O SQLite desta página aceita e mostra a data de uma linha qualquer da pilha, sem avisar. Se você quer a primeira data, diga: `min(entregue_em)`.',
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "a-coluna-sem-pilha",
            title: "A coluna sem pilha",
            level: "pratica",
            prompt:
              "O PostgreSQL recusa esta consulta. Ele aceita `a.nome` sem estar no `GROUP BY`, porque a chave `a.id` determina um nome só. Marque a linha que ele não aceita.",
            lang: "sql",
            code: `SELECT a.id,
       a.nome,
       e.entregue_em,
       count(*) AS entregas,
       sum(e.quilos) AS quilos
FROM apicultor a
JOIN entrega e ON e.apicultor_id = a.id
GROUP BY a.id;`,
            lines: [3],
            hints: [
              "Pegue a pilha de Zefa e responda cada coluna com um valor só. Em qual você trava?",
              "Zefa entregou nos dias 2, 9 e 11.",
            ],
            explain:
              "Três datas não cabem numa linha. O conserto depende da pergunta: `max(e.entregue_em)` se interessa a última entrega, ou a data no `GROUP BY` se o grão for uma linha por pessoa e dia. Copiar a coluna para o `GROUP BY` só para calar o erro muda o grão sem ninguém ter pedido.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "sql",
            id: "uma-linha-por-municipio",
            title: "Uma linha por município",
            level: "desafio",
            prompt:
              "A tabela `tambor` tem `id`, `uf`, `municipio`, `apicultor_id`, `quilos` e `umidade`. Uma linha por município, em cinco colunas nesta ordem:\n- `uf`;\n- `municipio`;\n- quantos apicultores diferentes entregaram;\n- o total de quilos;\n- quantos tambores ainda estão sem umidade medida.\nSó entram municípios com dois apicultores ou mais. Existem municípios de mesmo nome em estados diferentes.",
            setup: TAMBORES,
            starter:
              "SELECT uf, municipio, COUNT(*), SUM(quilos), COUNT(umidade)\nFROM tambor\nGROUP BY municipio;\n",
            solution:
              "SELECT uf, municipio,\n       COUNT(DISTINCT apicultor_id) AS apicultores,\n       SUM(quilos) AS quilos,\n       COUNT(*) - COUNT(umidade) AS sem_medida\nFROM tambor\nGROUP BY uf, municipio\nHAVING COUNT(DISTINCT apicultor_id) >= 2;\n",
            tests: [
              {
                name: "Santa Rita da Paraíba e Picos",
                hint: "Um apicultor pode entregar vários tambores: conte pessoas, não linhas.",
                rows: [
                  ["PB", "Santa Rita", 2, 870, 1],
                  ["PI", "Picos", 3, 910, 2],
                ],
              },
              {
                name: "o Santa Rita de outro estado entra sozinho, e dois tambores de 310 quilos somam 620",
                hint: "A pilha é por estado e município, juntos. E peso repetido é outro tambor: não o descarte.",
                stdin:
                  "INSERT INTO tambor VALUES (10, 'MA', 'Santa Rita', 8, 260, 18), (11, 'PI', 'Picos', 3, 310, 17)",
                rows: [
                  ["PB", "Santa Rita", 2, 870, 1],
                  ["PI", "Picos", 3, 1220, 2],
                  ["MA", "Santa Rita", 2, 510, 0],
                ],
              },
            ],
            hints: [
              "A partida tem quatro problemas: o grão, quem se conta, o que se conta na última coluna e o corte que falta.",
              "Sem medida é o total de linhas menos as medidas: `COUNT(*) - COUNT(umidade)`.",
              "O corte depende do grupo: `HAVING COUNT(DISTINCT apicultor_id) >= 2`.",
            ],
            explain:
              "Crato ficou de fora com dois tambores, porque são da mesma pessoa. E o Santa Rita do Maranhão nunca se mistura com o da Paraíba. No PostgreSQL, a partida nem rodaria: `uf` está solta. Aqui o SQLite escolheria um estado por você.",
          },
        },
      ],
    },
    {
      id: "varias-contas-de-uma-vez",
      title: "Várias contas de uma vez",
      covers: ["bd-resumir-em-grupos--varias-contas", "bd-resumir-em-grupos--subtotais"],
      blocks: [
        {
          k: "texto",
          text: "Quantas entregas, quantas sem peso e quantos quilos nas cargas de 25 ou mais, tudo por florada. São três contas com três recortes, e um `WHERE` valeria para todas ao mesmo tempo. `FILTER` põe o recorte dentro de uma conta só:",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "Cada conta com o seu recorte",
          code: `SELECT florada,
       count(*) AS entregas,
       count(*) FILTER (WHERE quilos IS NULL) AS sem_peso,
       sum(quilos) FILTER (WHERE quilos >= 25) AS das_grandes
FROM entrega
GROUP BY florada
ORDER BY florada;`,
          output: `  florada   | entregas | sem_peso | das_grandes
------------+----------+----------+-------------
 angico     |        3 |        0 |        25.0
 cipó-uva   |        2 |        0 |        30.0
 marmeleiro |        2 |        1 |        42.5
(3 rows)`,
        },
        {
          k: "texto",
          text: "E a linha de total no pé da tabela? `GROUP BY ROLLUP (florada)` devolve as três floradas e mais uma linha com tudo. Nela a coluna `florada` vem vazia, e um vazio também poderia ser uma entrega sem florada anotada. `grouping(florada)` desfaz a dúvida: vale 1 na linha de total e 0 nas outras.",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "Com o total no pé",
          code: `SELECT florada, sum(quilos) AS quilos, grouping(florada) AS e_total
FROM entrega
GROUP BY ROLLUP (florada)
ORDER BY e_total, florada;`,
          output: `  florada   | quilos | e_total
------------+--------+---------
 angico     |   55.0 |       0
 cipó-uva   |   50.0 |       0
 marmeleiro |   42.5 |       0
            |  147.5 |       1
(4 rows)`,
        },
        {
          k: "texto",
          text: "Com duas colunas, `ROLLUP (a.municipio, e.florada)`, vêm o detalhe, um subtotal por município e o total geral. Em banco que não tem `FILTER`, `sum(CASE WHEN quilos IS NULL THEN 1 ELSE 0 END)` conta o mesmo que `sem_peso`. O SQLite tem `FILTER` e não tem `ROLLUP`, e por isso o próximo exercício é de completar. Cuidado ao exportar: quem somar a coluna inteira na planilha conta tudo duas vezes, uma pelas linhas e outra pelo total.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "o-total-no-pe",
            title: "O total no pé",
            level: "pratica",
            prompt:
              "Complete o resumo por município, com total geral. `sem_peso` conta só as entregas ainda não pesadas, e `e_total` vale 1 na linha do total.",
            lang: "sql",
            template: `SELECT a.municipio,
       count(*) AS entregas,
       count(*) {{1}} (WHERE e.quilos IS NULL) AS sem_peso,
       sum(e.quilos) AS quilos,
       {{2}}(a.municipio) AS e_total
FROM entrega e
JOIN apicultor a ON a.id = e.apicultor_id
GROUP BY {{3}} (a.municipio);`,
            blanks: [
              { accept: ["FILTER"], ignoreCase: true },
              { accept: ["grouping"], ignoreCase: true },
              { accept: ["ROLLUP"], ignoreCase: true },
            ],
            hints: [
              "Uma palavra recorta uma conta só, outra acrescenta a linha de total, e a terceira diz qual linha é essa.",
              "O recorte é `FILTER`. A linha de total vem de `ROLLUP`.",
            ],
            explain:
              "No PostgreSQL, isso devolve Crato com 20 quilos, Oeiras com 30, Picos com 85,5 e o total com 135,5. O resumo por florada deu 147,5. Os 12 quilos de diferença são a entrega 7: sem dono, ela não tem município, e o `JOIN` a descartou. Dois totais que deviam bater e não batem são o melhor ponto de partida para achar linha perdida.",
          },
        },
      ],
    },
    {
      id: "resumir-antes-de-juntar",
      title: "Resumir antes de juntar",
      covers: ["bd-resumir-em-grupos--resumir-antes-de-juntar"],
      blocks: [
        {
          k: "texto",
          text: "A aula anterior deixou uma conta aberta: os 60,5 quilos de Zefa viram 121 quando as entregas se juntam aos dois apiários de que ela cuida. O remédio é mudar a ordem. Primeiro cada lista vira um resumo com uma linha por apicultor. Depois os resumos se juntam, um para um, e nada se repete.",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "Dois resumos no mesmo grão",
          code: `WITH pesos AS (
  SELECT apicultor_id, sum(quilos) AS quilos
  FROM entrega
  GROUP BY apicultor_id
), cuidados AS (
  SELECT apicultor_id, count(*) AS apiarios
  FROM cuidado
  GROUP BY apicultor_id
)
SELECT a.id, a.nome, p.quilos, coalesce(c.apiarios, 0) AS apiarios
FROM apicultor a
LEFT JOIN pesos p ON p.apicultor_id = a.id
LEFT JOIN cuidados c ON c.apicultor_id = a.id
ORDER BY a.id;`,
          notes: [
            {
              from: 1,
              text: "`WITH nome AS (…)` dá nome a um resultado, para usá-lo como tabela logo abaixo. A próxima aula aprofunda.",
            },
            { from: 5, text: "O segundo resumo, separado por vírgula." },
            {
              from: 10,
              text: "Quem não tem linha no resumo volta com vazio. Aqui, zero apiários é verdade.",
            },
          ],
          output: ` id |    nome     | quilos | apiarios
----+-------------+--------+----------
  1 | Zefa        |   60.5 |        2
  2 | Nonato      |   30.0 |        1
  3 | Maria Alves |   25.0 |        0
  4 | Maria Alves |   20.0 |        0
  5 | Dito        |        |        0
(5 rows)`,
        },
        {
          k: "texto",
          text: "Repare no que cada `LEFT JOIN` encontra: no máximo uma linha, porque o `GROUP BY` garantiu uma por `apicultor_id`. É a conta do dedo da aula anterior, agora a seu favor. E repare no vazio de Dito em `quilos`: ficou assim de propósito, para mostrar a diferença. Ele não tem linha em `pesos`, e o `coalesce` só foi usado na coluna de apiários.",
        },
        {
          k: "texto",
          text: "Para conferir, some a coluna de quilos do resumo e compare com `SELECT sum(quilos) FROM entrega`. Aqui dá 135,5 contra 147,5, e a diferença tem nome: a entrega 7, sem dono. Se o resumo der mais que a tabela, houve repetição. Diferença explicada pode ir para a nota; diferença sem explicação segura o relatório.",
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "O `DISTINCT` que parece resolver",
          text: "Diante do 121, há quem troque por `sum(DISTINCT quilos)`, e no caso de Zefa sai 60,5. Só que o `DISTINCT` compara valores e não sabe o que é uma entrega. Imagine três cargas, de 20, 20 e 30 quilos, e dois apiários. O certo é 70, a junção soma 140, e o `DISTINCT` dá 50, porque os dois 20 viram um. O conserto passa no teste e quebra no mês em que duas cargas empatarem.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "sql",
            id: "cada-lista-no-seu-grao",
            title: "Cada lista no seu grão",
            level: "desafio",
            prompt:
              "As tabelas são `apiario` (`id`, `nome`), `colheita` (`id`, `apiario_id`, `quilos`) e `inspecao` (`id`, `apiario_id`, `minutos`). Devolva uma linha por apiário, todos eles, em quatro colunas nesta ordem: `id`, `nome`, total de quilos colhidos e total de minutos de inspeção. Onde não houver nada para somar, mostre 0.",
            setup: APIARIOS,
            starter:
              "SELECT p.id, p.nome, SUM(c.quilos), SUM(i.minutos)\nFROM apiario p\nJOIN colheita c ON c.apiario_id = p.id\nJOIN inspecao i ON i.apiario_id = p.id\nGROUP BY p.id, p.nome;\n",
            solution:
              "WITH mel AS (\n  SELECT apiario_id, SUM(quilos) AS quilos\n  FROM colheita\n  GROUP BY apiario_id\n), tempo AS (\n  SELECT apiario_id, SUM(minutos) AS minutos\n  FROM inspecao\n  GROUP BY apiario_id\n)\nSELECT p.id, p.nome,\n       COALESCE(mel.quilos, 0) AS quilos,\n       COALESCE(tempo.minutos, 0) AS minutos\nFROM apiario p\nLEFT JOIN mel ON mel.apiario_id = p.id\nLEFT JOIN tempo ON tempo.apiario_id = p.id;\n",
            tests: [
              {
                name: "Serra tem 70 quilos e 80 minutos; Lajedo e Várzea aparecem com um zero",
                hint: "Três colheitas vezes duas inspeções são seis linhas. Some cada lista antes de juntá-las.",
                rows: [
                  [1, "Serra", 70, 80],
                  [2, "Brejo", 15, 25],
                  [3, "Lajedo", 0, 10],
                  [4, "Várzea", 12, 0],
                ],
              },
              {
                name: "com um segundo Serra, uma colheita sem peso e mais inspeções",
                hint: "Agrupe pelo `id`, e troque por 0 a soma que sair vazia.",
                stdin:
                  "INSERT INTO apiario VALUES (5, 'Serra'), (6, 'Furna'); INSERT INTO colheita VALUES (6, 5, NULL), (7, 2, 15); INSERT INTO inspecao VALUES (5, 5, 30), (6, 2, 25), (7, 2, 5)",
                rows: [
                  [1, "Serra", 70, 80],
                  [2, "Brejo", 30, 55],
                  [3, "Lajedo", 0, 10],
                  [4, "Várzea", 12, 0],
                  [5, "Serra", 0, 30],
                  [6, "Furna", 0, 0],
                ],
              },
            ],
            hints: [
              "Escreva primeiro só o resumo da colheita, com uma linha por `apiario_id`, e rode. Depois faça o da inspeção.",
              "Dê nome aos dois com `WITH` e junte cada um ao `apiario` com `LEFT JOIN`.",
              "`COALESCE(mel.quilos, 0)` cobre os dois casos: apiário sem linha no resumo e soma que saiu vazia.",
            ],
            explain:
              "Na partida, Serra aparecia com 140 quilos e 240 minutos: o mel dobrou e o tempo triplicou, cada lista repetida pelo tamanho da outra. E dois apiários sumiam. Cada resumo tem agora uma linha por apiário, então a junção não tem o que repetir.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "prever",
    id: "o-resumo-linha-por-linha",
    title: "O resumo, linha por linha",
    level: "desafio",
    prompt:
      "Escreva o que as duas consultas devolvem, uma linha por linha do resultado e as colunas separadas por `|`, sem espaços. São seis linhas ao todo. A primeira começa por `1|Serra|`.",
    lang: "sql",
    code: `-- apiario:  id, nome
--   1 Serra | 2 Brejo | 3 Lajedo | 4 Serra
-- colheita: id, apiario_id, quilos
--   1, 1, 10    | 2, 1, vazio | 3, 2, 20
--   4, 4, 30    | 5, 4, 10    | 6, sem apiário, 50

SELECT p.id, p.nome, count(*), count(c.id), count(c.quilos),
       coalesce(sum(c.quilos), 0)
FROM apiario p
LEFT JOIN colheita c ON c.apiario_id = p.id
GROUP BY p.id, p.nome
ORDER BY p.id;

SELECT p.nome, sum(c.quilos)
FROM apiario p
JOIN colheita c ON c.apiario_id = p.id
WHERE c.quilos < 30
GROUP BY p.nome
HAVING sum(c.quilos) >= 20
ORDER BY p.nome;`,
    accept: [
      "1|Serra|2|2|1|10\n2|Brejo|1|1|1|20\n3|Lajedo|1|0|0|0\n4|Serra|2|2|2|40\nBrejo|20\nSerra|20",
      "1|Serra|2|2|1|10\n2|Brejo|1|1|1|20\n3|Lajedo|1|0|0|0\n4|Serra|2|2|2|40\n\nBrejo|20\nSerra|20",
    ],
    hints: [
      "Desenhe a junção antes do resumo: Lajedo tem uma linha só de vazios. A colheita 6 não entra em nenhuma das duas.",
      "Na primeira, os dois Serra ficam separados. Na segunda, o `GROUP BY` é pelo nome.",
      "Na segunda, o `WHERE` tira a colheita de 30 e a vazia antes de somar. Sobram 10 e 10 para Serra, de apiários diferentes.",
    ],
    explain:
      "Lajedo mostra as três contagens discordando: uma linha, zero colheitas, zero pesos. O 20 de Serra na segunda consulta é o mais traiçoeiro: soma dois apiários que só têm o nome em comum, e passa no `HAVING` por causa disso. Com `GROUP BY p.id`, nenhum dos dois chegaria a 20.",
  },
  recap: [
    "Antes do `GROUP BY`, complete a frase “uma linha por…”. As palavras que vierem são as colunas dele.",
    "`count(*)` conta linhas, `count(coluna)` conta preenchidos, `count(DISTINCT coluna)` conta diferentes. Depois de um `LEFT JOIN`, conte a chave do outro lado.",
    "`avg` divide só pelos preenchidos. Mostre ao lado quantos ficaram de fora.",
    "`WHERE` corta linhas antes de agrupar; `HAVING` corta grupos prontos.",
    "Agrupe pelo identificador. Nome repetido funde pessoas e cidades diferentes.",
    "Duas listas da mesma pessoa: resuma cada uma e só então junte. `sum(DISTINCT …)` erra quando dois valores empatam.",
  ],
};
