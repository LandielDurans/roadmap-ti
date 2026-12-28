import type { Lesson } from "@/domain/lesson";

const TABELA =
  "CREATE TABLE emprestimo (id INTEGER PRIMARY KEY, casa TEXT NOT NULL, ferramenta TEXT NOT NULL, saiu TEXT NOT NULL, prazo TEXT NOT NULL, voltou TEXT);";

/** Vista em 1º de abril de 2026. A Serra só tem um empréstimo, com prazo no dia 4. */
const TRES_CASAS = `${TABELA}
INSERT INTO emprestimo VALUES
  (1,'Barra','escada','2026-03-02','2026-03-09','2026-03-09'),(2,'Barra','furadeira','2026-03-05','2026-03-12','2026-03-10'),
  (3,'Barra','lixadeira','2026-03-10','2026-03-17','2026-03-19'),(4,'Barra','escada','2026-03-12','2026-03-19','2026-03-18'),
  (5,'Ilha','escada','2026-03-03','2026-03-10','2026-03-10'),(6,'Ilha','furadeira','2026-03-06','2026-03-13',NULL),
  (7,'Ilha','lixadeira','2026-03-11','2026-03-18',NULL),(8,'Ilha','trena','2026-03-16','2026-03-23','2026-03-21'),
  (9,'Ilha','escada','2026-03-25','2026-04-01',NULL),(10,'Serra','trena','2026-03-28','2026-04-04',NULL),
  (11,'Barra','trena','2026-03-30','2026-04-06','2026-03-31');`;

const PEDIDOS = `CREATE TABLE pedido (id INTEGER PRIMARY KEY, casa TEXT NOT NULL, ferramenta TEXT NOT NULL, situacao TEXT NOT NULL);
INSERT INTO pedido VALUES
  (1,'Barra','furadeira','atendido'),(2,'Barra','furadeira','recusado'),(3,'Barra','escada','atendido'),
  (4,'Barra','escada','cancelado'),(5,'Barra','trena','atendido'),(6,'Centro','furadeira','recusado'),
  (7,'Centro','furadeira','recusado'),(8,'Centro','escada','atendido'),(9,'Centro','trena','cancelado'),
  (10,'Ilha','furadeira','atendido'),(11,'Ilha','escada','atendido'),(12,'Ilha','furadeira','cancelado'),
  (13,'Ilha','furadeira','atendido'),(14,'Ilha','escada','atendido');`;

const EMPRESTIMOS = `${TABELA}
INSERT INTO emprestimo VALUES
  (1,'Centro','furadeira','2026-03-01','2026-03-08','2026-03-05'),(2,'Centro','furadeira','2026-03-02','2026-03-09','2026-03-12'),
  (3,'Barra','furadeira','2026-03-10','2026-03-17','2026-03-17'),(4,'Barra','escada','2026-03-03','2026-03-10','2026-03-04'),
  (5,'Centro','escada','2026-03-05','2026-03-12',NULL),(6,'Barra','escada','2026-03-11','2026-03-18','2026-03-20'),
  (7,'Mirante','escada','2026-03-12','2026-03-19','2026-03-15'),(8,'Mirante','betoneira','2026-03-01','2026-03-08','2026-03-16'),
  (9,'Mirante','betoneira','2026-03-20','2026-04-05',NULL),(10,'Barra','betoneira','2026-03-15','2026-03-22',NULL),
  (11,'Centro','serra','2026-03-02','2026-03-09','2026-03-22');`;

export const lesson: Lesson = {
  topicId: "an-fracao-em-sql",
  opening:
    "Quatro pessoas receberam a mesma tabela e a mesma pergunta: que parte dos empréstimos da Ilha atrasa? Ana respondeu 0%. Bento, 60%. Caio, 75%. Dora, 50%. Ninguém errou uma conta, e nenhuma consulta deu mensagem de erro. Cada uma respondeu a uma pergunta um pouco diferente, sem avisar. Qual delas você levaria para a reunião?",
  goal: "No fim você escreve a definição de uma taxa em duas frases, leva cada uma para o lugar certo da consulta, escapa da divisão que corta e entrega a taxa com as contagens do lado.",
  chapters: [
    {
      id: "duas-frases-antes-da-consulta",
      title: "Duas frases antes da consulta",
      covers: ["an-fracao-em-sql--em-portugues-primeiro"],
      blocks: [
        {
          k: "texto",
          text: "A Ilha emprestou cinco ferramentas em março. Duas voltaram dentro do prazo. Duas passaram do prazo e continuam na rua. A quinta vence hoje, 1º de abril, e também está fora. Os quatro números saem daí:",
        },
        {
          k: "tabela",
          caption: "Quatro definições, a mesma tabela",
          head: ["Quem", "Em cima", "Embaixo", "Taxa"],
          rows: [
            ["Ana", "Voltaram depois do prazo: 0", "Os que voltaram: 2", "0%"],
            ["Bento", "Voltaram tarde ou continuam fora: 3", "Todos os empréstimos: 5", "60%"],
            [
              "Caio",
              "Idem, contando como atraso quem devolveu no próprio dia: 3",
              "Os de prazo vencido: 4",
              "75%",
            ],
            ["Dora", "Voltaram tarde ou continuam fora: 2", "Os de prazo vencido: 4", "50%"],
          ],
        },
        {
          k: "texto",
          text: "Dora fez o que a rede combinou: devolver no dia não é atraso, e quem vence hoje ainda tem o dia para devolver. Antes de abrir o banco, ela escreveu duas frases. Em cima: “empréstimos que voltaram depois do prazo ou que ainda não voltaram”. Embaixo: “empréstimos cujo prazo já venceu”.",
        },
        {
          k: "texto",
          text: "Há um teste para o par de frases: todo mundo de cima tem de estar embaixo. No jeito de Bento, a ferramenta que vence hoje já conta como atrasada, e falta um dia para saber. Se alguém ficar em cima sem estar embaixo, um dia a taxa passa de 100%. E quando a segunda frase não sai, ainda não há o que calcular: volte a quem perguntou.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "quem-entra-embaixo",
            title: "Quem entra embaixo?",
            level: "aquecimento",
            prompt:
              "Hoje é 1º de abril de 2026. Marque os empréstimos que entram embaixo na definição de Dora: os de prazo já vencido.",
            lang: "texto",
            code: `prazo 10/03, voltou em 08/03
prazo 01/04, ainda fora
prazo 31/03, ainda fora
prazo 05/04, voltou em 30/03
prazo 20/03, voltou em 20/03
prazo 15/03, voltou em 22/03
prazo 08/04, ainda fora`,
            lines: [1, 3, 5, 6],
            hints: [
              "Para saber quem entra embaixo, olhe só o prazo. A volta decide quem vai em cima.",
              "Um empréstimo devolvido cedo, com prazo na semana que vem, já venceu?",
            ],
            explain:
              "São quatro embaixo e dois em cima, os de 31/03 e 15/03: 50%. O de 05/04 já voltou, e em dia. Contá-lo parece justo, mas os colegas dele que também vencem em abril e ainda estão fora ficariam de lado. Entrariam só os bons, e a taxa cairia sem ninguém melhorar.",
          },
        },
      ],
    },
    {
      id: "a-media-de-zeros-e-uns",
      title: "A média de zeros e uns",
      covers: ["an-fracao-em-sql--taxa-como-media"],
      blocks: [
        {
          k: "texto",
          text: "Troque de assunto por um momento: os pedidos que a rede recusou. Escreva 1 ao lado de cada pedido recusado e 0 ao lado dos outros. Com 1, 0, 0 e 0, a soma é 1, a contagem é 4 e a média é 0,25. A média de zeros e uns é a parte de uns. Em SQL, quem escreve o 1 e o 0 é o `CASE`:",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "Que parte dos pedidos foi recusada, por ferramenta",
          code: `SELECT ferramenta,
       ROUND(100 * AVG(
         CASE WHEN situacao = 'recusado' THEN 1.0 ELSE 0 END
       ), 1) AS taxa
FROM pedido
GROUP BY ferramenta
ORDER BY ferramenta;`,
          notes: [
            {
              from: 3,
              text: "Quando a situação é recusado, vale 1. Senão, vale 0. O `END` fecha o `CASE`.",
            },
          ],
          output: `ferramenta | taxa
-----------+-----
escada     | 0
furadeira  | 42.9
trena      | 0`,
        },
        {
          k: "texto",
          text: "`CASE` é o `SE` da planilha, escrito por extenso. Como a condição está dentro da conta, os pedidos atendidos continuam lá, valendo zero, e é isso que mantém o total de baixo inteiro. A mesma taxa sai de somar os uns e dividir pela contagem, com `SUM(CASE …)` sobre `COUNT(*)`. Use a forma que você conseguir ler em voz alta. Se a regra mudar, há um lugar só para mexer: entre o `WHEN` e o `THEN`. Ali cabem duas condições: com `OR` entre elas, basta uma ser verdade, como em `situacao = 'recusado' OR situacao = 'cancelado'`.",
        },
        {
          k: "texto",
          text: "Dê uma conferida à mão numa linha antes de seguir. A furadeira teve sete pedidos, três deles recusados: 3 dividido por 7 dá 0,4286, ou 42,9%. Se você não consegue refazer uma linha com lápis e a lista ao lado, a consulta ainda não está pronta para ninguém.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "sql",
            id: "recusa-sem-os-cancelados",
            title: "Recusa sem os cancelados",
            level: "pratica",
            prompt:
              "A direção quer a taxa de recusa por casa, com esta definição:\n- em cima, os pedidos com situação `recusado`;\n- embaixo, todos os pedidos, menos os que o próprio sócio cancelou, com situação `cancelado`.\nDevolva a casa e a taxa em porcentagem, com 1 casa decimal. Casa em que todos os pedidos foram cancelados não aparece. A ordem das linhas é livre.",
            setup: PEDIDOS,
            starter:
              "SELECT casa,\n       ROUND(100 * AVG(CASE WHEN situacao = 'recusado' THEN 1.0 ELSE 0 END), 1) AS taxa\nFROM pedido\nGROUP BY casa;\n",
            solution:
              "SELECT casa,\n       ROUND(100 * AVG(CASE WHEN situacao = 'recusado' THEN 1.0 ELSE 0 END), 1) AS taxa\nFROM pedido\nWHERE situacao <> 'cancelado'\nGROUP BY casa;\n",
            tests: [
              {
                name: "três casas",
                hint: "A Barra tem 5 pedidos, um deles cancelado. Sobram 4 embaixo, com 1 recusa.",
                rows: [
                  ["Barra", 25],
                  ["Centro", 66.7],
                  ["Ilha", 0],
                ],
              },
              {
                name: "mais recusas, e uma casa só com cancelados",
                hint: "A Serra só tem pedidos cancelados: ninguém fica embaixo, e ela não aparece. A Ilha passa a ter 1 recusa em 5.",
                stdin:
                  "INSERT INTO pedido VALUES (20,'Serra','trena','cancelado'),(21,'Serra','escada','cancelado'),(22,'Ilha','trena','recusado'),(23,'Barra','trena','recusado'),(24,'Barra','trena','cancelado')",
                rows: [
                  ["Barra", 40],
                  ["Centro", 66.7],
                  ["Ilha", 20],
                ],
              },
            ],
            hints: [
              "A conta já está pronta. Falta dizer quem não entra nem embaixo.",
              "Diferente de se escreve `<>`: `WHERE situacao <> 'cancelado'`.",
            ],
            explain:
              "O cancelado não é um pedido atendido. Se ele valesse zero e ficasse, faria a rede parecer melhor sempre que um sócio desistisse. A decisão de tirá-lo é de quem pediu o número, e vai escrita junto com ele.",
          },
        },
      ],
    },
    {
      id: "quem-o-where-deixou-de-fora",
      title: "Quem o WHERE deixou de fora",
      covers: ["an-fracao-em-sql--condicao-dentro-ou-fora"],
      blocks: [
        {
          k: "texto",
          text: "Você acabou de usar os dois lugares. `recusado` ficou dentro da conta, e `cancelado`, no `WHERE`. A regra é curta: o `WHERE` define o universo, que é a frase de baixo. O “sim” da pergunta vai dentro da conta. Troque os lugares e veja a taxa de recusa com `WHERE situacao = 'recusado'`:",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "Cem por cento de recusa",
          code: `SELECT ferramenta,
       ROUND(100 * AVG(
         CASE WHEN situacao = 'recusado' THEN 1.0 ELSE 0 END
       ), 1) AS taxa
FROM pedido
WHERE situacao = 'recusado'
GROUP BY ferramenta;`,
          output: `ferramenta | taxa
-----------+-----
furadeira  | 100`,
        },
        {
          k: "texto",
          text: "Sobraram só os recusados, e todos os recusados foram recusados. Esse erro se denuncia. O de Ana, não. Ela pôs `WHERE voltou IS NOT NULL`, para “limpar os vazios”, e com isso tirou das duas pontas justamente quem nunca devolveu. A Ilha, com duas ferramentas sumidas, ficou com 0% e o primeiro lugar.",
        },
        {
          k: "texto",
          text: "Só que a conta de Ana tem uso. Há quem meça “dos que voltaram, quantos voltaram tarde”, e mais adiante você vai fazer um indicador assim. O que não pode é ela andar sozinha nem sem nome. A coluna se chama, por exemplo, `atraso_entre_devolvidos`, e do lado vai outro número, com os vencidos que continuam fora. Nesta aula, quando se fala em taxa de atraso sem mais nada, embaixo estão os prazos vencidos.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "o-where-e-o-estrago",
            title: "O WHERE e o estrago",
            level: "pratica",
            prompt:
              "Todas estas consultas calculam a parte de atrasados, com a mesma condição de atraso dentro da conta: voltou depois do prazo ou não voltou. Só o `WHERE` muda. Ligue cada um ao que acontece com o número.",
            pairs: [
              {
                left: "`WHERE voltou > prazo`",
                right: "Todo grupo dá 100, porque só ficou quem atrasou",
              },
              {
                left: "`WHERE voltou IS NOT NULL`",
                right: "Quem sumiu com a ferramenta sai da conta, e a casa parece ótima",
              },
              {
                left: "Nenhum `WHERE`",
                right: "Quem pegou ontem já conta como atrasado, sem ter tido tempo",
              },
              {
                left: "`WHERE voltou IS NULL`",
                right: "Também dá 100, mas com os que ainda estão na rua",
              },
              {
                left: "`WHERE prazo < '2026-04-01'`",
                right: "Entram os vencidos até ontem, devolvidos ou não",
              },
            ],
            hints: [
              "Para cada um, pergunte: que linhas sobram? E delas, quantas cumprem a condição de atraso?",
              "Duas dão sempre 100. Numa delas ninguém voltou.",
            ],
            explain:
              "Leia o `WHERE` procurando quem ele deixou de fora, e não quem ele deixou entrar. Os que saem não aparecem em lugar nenhum do resultado, nem como aviso.",
          },
        },
      ],
    },
    {
      id: "a-divisao-que-corta",
      title: "A divisão que corta",
      covers: ["an-fracao-em-sql--divisao-de-inteiros"],
      blocks: [
        {
          k: "texto",
          text: "Refaça a taxa de recusa somando os uns, com `1` no lugar de `1.0`, e dividindo pela contagem:",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "Ninguém é recusado nesta rede",
          code: `SELECT ferramenta,
       SUM(CASE WHEN situacao = 'recusado' THEN 1 ELSE 0 END)
         / COUNT(*) AS taxa
FROM pedido
GROUP BY ferramenta
ORDER BY ferramenta;`,
          output: `ferramenta | taxa
-----------+-----
escada     | 0
furadeira  | 0
trena      | 0`,
        },
        {
          k: "texto",
          text: "Três recusas em sete pedidos deram zero. Quando os dois lados da divisão são inteiros, o SQLite devolve só a parte inteira: `7 / 2` dá 3, e `3 / 7` dá 0. O PostgreSQL faz igual. A planilha nunca fez isso, então nada prepara você para o susto. Multiplicar por 100 antes esconde o problema em vez de resolver, porque o resultado perde só as casas decimais e fica com cara de certo.",
        },
        {
          k: "texto",
          text: "O conserto é um ponto. Com um número decimal na conta, a divisão inteira não acontece: `100.0 * SUM(…) / COUNT(*)`. Ele tem de vir antes da divisão, porque depois o corte já foi feito. No BigQuery, `/` sempre devolve casas decimais. Uma consulta escrita lá pode passar anos certa e quebrar calada no dia em que mudar de banco.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            id: "onde-foi-parar-o-ponto",
            title: "Onde foi parar o ponto",
            level: "pratica",
            prompt:
              "Escreva a linha que o SQLite devolve, com os quatro valores separados por `|` e sem espaços. Use ponto decimal, e só quando houver casas para mostrar.",
            lang: "sql",
            code: `SELECT 3 / 12,
       1.0 * 3 / 12,
       100 * 5 / 12,
       ROUND(100.0 * 5 / 12, 1);`,
            accept: ["0|0.25|41|41.7"],
            hints: [
              "Na primeira e na terceira, todos os números são inteiros. Quantas vezes 12 cabe em 3? E em 500?",
              "Na segunda e na quarta há um ponto antes da divisão. 500 dividido por 12 é 41,666…",
            ],
            explain:
              "O 41 é o mais perigoso dos quatro. Um zero em todas as linhas chama atenção; um 41 no lugar de 41,7 passa pela reunião inteira. Se uma taxa em porcentagem nunca mostra casa decimal, procure o ponto que falta.",
          },
        },
      ],
    },
    {
      id: "a-casa-que-nao-aparece",
      title: "A casa que não aparece",
      covers: ["an-fracao-em-sql--ninguem-embaixo"],
      blocks: [
        {
          k: "texto",
          text: "A casa da Serra abriu há pouco e tem um empréstimo só, com prazo no dia 4. Na taxa de atraso por casa, hoje, ela não aparece: o `WHERE` deixou de fora a única linha dela, e sem linha não há grupo. O relatório sai com duas casas, sem nota nenhuma, e quem lê conclui que a Serra vai bem.",
        },
        {
          k: "texto",
          text: "Pergunte então só pela Serra, sem `GROUP BY`. Aí o resultado sempre tem uma linha, mesmo vazia, e o divisor é zero:",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "Dividir por ninguém",
          code: `SELECT COUNT(*) AS vencidos,
       100.0 * COUNT(*) FILTER (WHERE voltou IS NULL)
         / NULLIF(COUNT(*), 0) AS taxa
FROM emprestimo
WHERE casa = 'Serra' AND prazo < '2026-04-01';`,
          output: `vencidos | taxa
---------+-----
0        | NULL`,
        },
        {
          k: "texto",
          text: "`NULLIF(COUNT(*), 0)` devolve a contagem, a não ser que ela seja zero; nesse caso, devolve vazio, e dividir por vazio dá vazio. No SQLite, dividir por zero já daria vazio sem ele. No PostgreSQL, a consulta inteira pararia com erro. Com `NULLIF` ela funciona igual nos dois.",
        },
        {
          k: "texto",
          text: "Vazio quer dizer “não houve caso”. Zero por cento quer dizer “houve, e nenhum atrasou”. São notícias diferentes, então não transforme uma na outra com um `COALESCE(…, 0)`, a função que troca o vazio por outro valor. Para a Serra aparecer no relatório por casa, com o vazio à mostra, a consulta precisa partir de uma lista de casas. Esse é o assunto da próxima aula.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "o-que-dizer-da-serra",
            title: "O que dizer da Serra?",
            level: "pratica",
            prompt:
              "A consulta de atraso por casa devolveu duas linhas: Barra e Ilha. A rede tem também a Serra, com um empréstimo que vence dia 4. O que você escreve no relatório?",
            options: [
              {
                text: "“Serra: 0% de atraso”, já que nenhum empréstimo dela passou do prazo",
                correct: false,
                feedback:
                  "Zero por cento de nenhum caso. A Serra subiria ao primeiro lugar sem ter sido testada.",
              },
              {
                text: "“Serra: sem empréstimo vencido até 31/03”, na mesma tabela",
                correct: true,
                feedback: "Quem lê sabe que a casa existe e por que não há número.",
              },
              {
                text: "Nada, porque a consulta está certa e ela não faz parte do resultado",
                correct: false,
                feedback:
                  "A consulta está certa, e o leitor não vê a consulta. Ele vê uma casa a menos.",
              },
              {
                text: "“Serra: 100% de atraso”, porque o único empréstimo está fora",
                correct: false,
                feedback: "Está fora e dentro do prazo. Falta chegar o dia 4 para saber.",
              },
            ],
            hints: [
              "O que você sabe sobre atraso na Serra? E o que ainda não dá para saber?",
              "Quem lê a tabela precisa distinguir ausência de caso de bom desempenho.",
            ],
            explain:
              "Conte as linhas do resultado e compare com quantas casas a rede tem. É uma conferência de dois segundos que acha todo grupo sumido.",
          },
        },
      ],
    },
    {
      id: "o-prazo-de-hoje",
      title: "O prazo de hoje",
      covers: ["an-fracao-em-sql--prazo-de-hoje"],
      blocks: [
        {
          k: "texto",
          text: "Um sinal de igual a mais basta para estragar a conta de Dora, e ele pode entrar em dois lugares. Embaixo, `prazo < '2026-04-01'` pega o que venceu até ontem. Com `<=`, entra a escada que vence hoje: a Ilha passa de 2 em 4 para 3 em 5, de 50% para 60%, por uma pessoa que ainda tem a tarde inteira. Em cima, `voltou > prazo` é atraso. Com `>=`, devolver no último dia vira atraso, e a Ilha vai a 75%.",
        },
        {
          k: "texto",
          text: "Repare que a data está escrita na consulta. Existe `date('now')`, que devolve o dia de hoje, e é tentador. Mas quem rodar amanhã terá outro número, e ninguém vai conseguir refazer o que foi apresentado. Escreva a data de referência e ponha-a no título: “prazos vencidos até 31 de março”. No mês que vem, troque a data de propósito.",
        },
        {
          k: "pense",
          question:
            "Um colega roda a sua consulta em 20 de abril, sem mudar a data de referência, e acha 25% para a Ilha, e não 50%. A consulta está errada?",
          answer:
            "Provavelmente não. Uma das ferramentas que constavam como fora pode ter voltado em dia, em março, e só depois alguém anotou a volta. A data fixa segura quem entra embaixo, mas não impede que a tabela seja corrigida. Se o número foi apresentado, guarde também uma cópia do resultado e do dia em que você rodou.",
        },
      ],
    },
    {
      id: "a-taxa-nunca-anda-so",
      title: "A taxa nunca anda só",
      covers: ["an-fracao-em-sql--grupo-de-tres", "an-fracao-em-sql--contagem-junto"],
      blocks: [
        {
          k: "texto",
          text: "Três vencidos, um atraso: 33%. Mais um atraso, 67%. Numa casa com 300 vencidos, um atraso a mais quase não mexe no número. Pôr as duas lado a lado só com a porcentagem compara a sorte de uma com o hábito da outra. Por isso a consulta devolve os três números, e quem lê decide que peso dar:",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "A taxa com as duas contagens",
          code: `SELECT ferramenta,
       COUNT(*) FILTER (WHERE situacao = 'recusado') AS recusados,
       COUNT(*) AS pedidos,
       ROUND(100.0 * COUNT(*) FILTER (WHERE situacao = 'recusado')
         / COUNT(*), 1) AS taxa
FROM pedido
GROUP BY ferramenta
ORDER BY ferramenta;`,
          output: `ferramenta | recusados | pedidos | taxa
-----------+-----------+---------+-----
escada     | 0         | 5       | 0
furadeira  | 3         | 7       | 42.9
trena      | 0         | 2       | 0`,
        },
        {
          k: "texto",
          text: "A trena tem 0% em dois pedidos, e isso não prova nada. Você pode cortar os grupos pequenos com um `HAVING COUNT(*) >= 5`, desde que diga qual foi o corte e quais saíram. O 5 é escolha sua, e não uma lei.",
        },
        {
          k: "texto",
          text: "Arredonde por último. E, para a taxa da rede inteira, tire o `GROUP BY` e rode de novo. A média das taxas das casas dá outro número, porque trata uma casa de dois empréstimos como igual a uma de quarenta.",
        },
        {
          k: "texto",
          text: "O nome das colunas faz parte da resposta. `taxa` obriga quem lê a perguntar “de quê?”. `pct_recusados` e `pedidos` já dizem o que há em cima e embaixo, e continuam dizendo depois que a tabela for colada num e-mail, longe da consulta.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "a-taxa-da-rede",
            title: "A taxa da rede",
            level: "pratica",
            prompt:
              "A Barra teve 40 prazos vencidos e 2 atrasos: 5%. A Serra teve 2 prazos vencidos e 1 atraso: 50%. Qual é a taxa de atraso das duas juntas, em porcentagem, com uma casa decimal?",
            answer: 7.1,
            tolerance: 0.05,
            unit: "%",
            hints: [
              "Junte as pessoas, e não as porcentagens. Quantos em cima? Quantos embaixo?",
              "3 dividido por 42.",
            ],
            explain:
              "A média de 5% e 50% seria 27,5%, quase quatro vezes a taxa verdadeira, por causa de um único empréstimo da Serra. Quem recebe só as porcentagens não tem como refazer a conta. Quem recebe as contagens tem.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "sql",
            id: "a-conta-de-ana-completa",
            title: "A conta de Ana, completa",
            level: "pratica",
            prompt:
              "Ana quer manter a taxa entre os devolvidos, agora com o que faltava ao lado. Hoje é `2026-04-01`. Devolva uma linha por casa, inclusive a que não teve devolução, com quatro colunas nesta ordem:\n- a casa;\n- quantos empréstimos já voltaram;\n- dos que voltaram, a porcentagem que voltou depois do prazo, com 1 casa decimal, ou vazio se nenhum voltou;\n- quantos já venceram e continuam fora.\nA ordem das linhas é livre.",
            setup: TRES_CASAS,
            starter:
              "SELECT casa,\n       COUNT(*) AS devolvidos,\n       100 * COUNT(*) FILTER (WHERE voltou > prazo) / COUNT(*) AS atraso_entre_devolvidos\nFROM emprestimo\nWHERE voltou IS NOT NULL\nGROUP BY casa;\n",
            solution:
              "SELECT casa,\n       COUNT(voltou) AS devolvidos,\n       ROUND(100.0 * COUNT(*) FILTER (WHERE voltou > prazo)\n         / NULLIF(COUNT(voltou), 0), 1) AS atraso_entre_devolvidos,\n       COUNT(*) FILTER (WHERE voltou IS NULL AND prazo < '2026-04-01') AS vencidos_fora\nFROM emprestimo\nGROUP BY casa;\n",
            tests: [
              {
                name: "a Ilha tem 0% e duas ferramentas vencidas na rua",
                hint: "Se a Serra sumiu, o `WHERE` tirou a única linha dela. A escada da Ilha que vence hoje ainda não venceu.",
                rows: [
                  ["Barra", 5, 20, 0],
                  ["Ilha", 2, 0, 2],
                  ["Serra", 0, null, 0],
                ],
              },
              {
                name: "uma vencida na Serra e duas voltas tardias",
                hint: "A Serra continua sem devolução, com taxa vazia, e passa a ter uma vencida fora. Na Barra, 2 de 6 dá 33,3.",
                stdin:
                  "INSERT INTO emprestimo VALUES (20,'Serra','escada','2026-03-01','2026-03-08',NULL),(21,'Barra','escada','2026-03-20','2026-03-27','2026-04-01'),(22,'Ilha','escada','2026-03-20','2026-03-27','2026-03-30')",
                rows: [
                  ["Barra", 6, 33.3, 0],
                  ["Ilha", 3, 33.3, 2],
                  ["Serra", 0, null, 1],
                ],
              },
            ],
            hints: [
              "As três contas olham para universos diferentes, então nenhum deles cabe no `WHERE`. Cada condição vai para dentro da sua conta.",
              "Quantos voltaram é `COUNT(voltou)`. É também o divisor, protegido com `NULLIF(…, 0)`.",
              "A última coluna: `COUNT(*) FILTER (WHERE voltou IS NULL AND prazo < '2026-04-01')`.",
            ],
            explain:
              "Com as três contagens na mesma linha, o 0% da Ilha não engana mais ninguém: há duas ferramentas vencidas ao lado dele. É a diferença entre uma taxa que se defende sozinha e uma que precisa de alguém explicando.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "codigo",
    runtime: "sql",
    id: "quem-fica-embaixo",
    title: "Quem fica embaixo",
    level: "desafio",
    prompt:
      "Hoje é `2026-04-01`. Calcule a taxa de atraso por casa, com a definição da rede:\n- embaixo, os empréstimos cujo prazo já venceu; o que vence hoje ainda não venceu;\n- em cima, os que voltaram depois do prazo ou que ainda não voltaram; devolver no dia do prazo não é atraso.\nDevolva a casa e a taxa em porcentagem, com 1 casa decimal, em ordem de casa. Casa sem prazo vencido pode ficar de fora.",
    setup: EMPRESTIMOS,
    starter:
      "SELECT casa, 100 * SUM(voltou > prazo) / COUNT(*) AS taxa\nFROM emprestimo\nWHERE voltou IS NOT NULL\nGROUP BY casa;\n",
    solution:
      "SELECT casa,\n       ROUND(100.0 * SUM(CASE WHEN voltou IS NULL OR voltou > prazo THEN 1 ELSE 0 END)\n         / COUNT(*), 1) AS taxa\nFROM emprestimo\nWHERE prazo < '2026-04-01'\nGROUP BY casa\nORDER BY casa;\n",
    tests: [
      {
        name: "três casas, na ordem",
        hint: "O Centro tem 4 vencidos: um voltou em dia, dois voltaram tarde e um continua fora. O Mirante tem um empréstimo que só vence dia 5.",
        rows: [
          ["Barra", 50],
          ["Centro", 75],
          ["Mirante", 50],
        ],
        ordered: true,
      },
      {
        name: "a Ilha entra com casos de borda",
        hint: "Três vencidos na Ilha: um devolvido no dia do prazo, um no dia seguinte e um adiantado. Outro vence hoje, e outro só vence dia 5, embora já tenha voltado. Um em três dá 33,3.",
        stdin:
          "INSERT INTO emprestimo VALUES (30,'Ilha','pá','2026-03-01','2026-03-08','2026-03-08'),(31,'Ilha','pá','2026-03-02','2026-03-09','2026-03-10'),(32,'Ilha','pá','2026-03-25','2026-04-01',NULL),(33,'Ilha','pá','2026-03-02','2026-03-09','2026-03-03'),(34,'Ilha','pá','2026-03-25','2026-04-05','2026-03-30')",
        rows: [
          ["Barra", 50],
          ["Centro", 75],
          ["Ilha", 33.3],
          ["Mirante", 50],
        ],
        ordered: true,
      },
    ],
    hints: [
      "A consulta de partida é a de Ana, e tem mais um defeito: a divisão. Comece trocando o universo.",
      "`WHERE prazo < '2026-04-01'`. Dentro da conta, duas situações valem 1: voltou depois do prazo, ou não voltou.",
      "`CASE WHEN voltou IS NULL OR voltou > prazo THEN 1 ELSE 0 END`, somado, vezes `100.0`, dividido por `COUNT(*)`.",
    ],
    explain:
      "A condição do vazio precisa ser escrita. `voltou > prazo` com `voltou` vazio não dá nem sim nem não, e a linha cairia no `ELSE`, como se estivesse em dia. Ao entregar, junte as contagens: 50% na Barra são 2 de 4, e no Mirante, 1 de 2.",
  },
  recap: [
    "Escreva antes: quem está em cima e quem está embaixo. Todo de cima tem de estar embaixo.",
    "Taxa é a média de zeros e uns: a condição do “sim” vai no `CASE`, e o universo, no `WHERE`.",
    "Leia o `WHERE` procurando quem ele tirou. Taxa só entre devolvidos leva isso no nome e os vencidos fora ao lado.",
    "Ponha `100.0` antes da divisão, ou o banco corta as casas decimais.",
    "Vazio é “sem caso”, e zero por cento é “houve caso e nenhum atrasou”. Grupo sem linha nem aparece.",
    "Data de referência escrita, prazo de hoje de fora e contagens junto da taxa.",
  ],
};
