import type { Lesson } from "@/domain/lesson";

/** Bilheteria de um teatro: cada ingresso é de uma sessão, de um comprador e de um assento. */
const BILHETERIA = `CREATE TABLE comprador (
  id INTEGER PRIMARY KEY,
  email TEXT NOT NULL
);
CREATE TABLE ingresso (
  id INTEGER PRIMARY KEY,
  sessao_id INTEGER NOT NULL,
  comprador_id INTEGER NOT NULL REFERENCES comprador(id),
  assento TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('reservado', 'pago', 'cancelado')),
  criado_em TEXT NOT NULL
);
INSERT INTO comprador VALUES (1, 'ana@exemplo.com'), (2, 'rui@exemplo.com');
INSERT INTO ingresso VALUES
  (1, 7, 1, 'F12', 'pago', '2026-03-10 19:58'),
  (2, 7, 2, 'F13', 'cancelado', '2026-03-10 20:00'),
  (3, 7, 1, 'F14', 'reservado', '2026-03-10 20:00');
`;

/** Conta índices com exatamente estas colunas, na ordem pedida, que não sejam únicos nem parciais. */
const indiceCom = (...sets: string[]) =>
  `SELECT count(*) FROM pragma_index_list('ingresso') i WHERE i."unique" = 0 AND i.partial = 0 AND (SELECT group_concat(name, ',') FROM (SELECT name FROM pragma_index_info(i.name) ORDER BY seqno)) IN (${sets.map((s) => `'${s}'`).join(", ")})`;

export const lesson: Lesson = {
  topicId: "be-postgresql-na-pratica",
  opening:
    "Estreia no teatro, bilheteria aberta às 20h. Às 20h02 a tela de meus ingressos leva quarenta vezes mais que de manhã, e alguém já criou três índices no palpite. Às 20h05 chegam duas pessoas para o assento F12, as duas com ingresso pago. O código passou em todos os testes. O que o banco estava fazendo, e o que ele nunca prometeu fazer?",
  goal: "No fim você cria o índice certo para uma busca, usa um índice para impedir venda dupla, lê um plano de execução e acha onde o tempo foi gasto, prevê o que uma transação enxerga, vende o último lugar de três formas seguras e troca `OFFSET` por paginação por chave.",
  chapters: [
    {
      id: "uma-lista-em-ordem",
      title: "Um índice é uma lista em ordem",
      covers: ["be-postgresql-na-pratica--indices-b-tree"],
      blocks: [
        {
          k: "texto",
          text: "Sem índice, achar os ingressos de uma pessoa é ler a tabela inteira e descartar o que não serve. Um índice B-tree, o tipo padrão, guarda os valores de uma ou mais colunas em ordem, cada um com o endereço da linha. O banco desce por poucos blocos até o primeiro valor que interessa e segue lendo em sequência. Por isso ele serve a três coisas: igualdade, intervalo e ordenação.",
        },
        {
          k: "texto",
          text: "Com duas colunas, a ordem delas decide tudo. Num índice em `(comprador_id, criado_em)`, as compras da mesma pessoa ficam juntas e, dentro delas, por data. A busca por uma pessoa a partir de um dia vira um trecho contínuo. Na ordem inversa, as compras de todo mundo se misturam por data.",
        },
        {
          k: "tabela",
          caption: "Um pedaço do índice em `(comprador_id, criado_em)`",
          head: ["comprador_id", "criado_em", "Endereço"],
          rows: [
            ["4209", "2026-01-30", "bloco 8120"],
            ["4210", "2025-10-04", "bloco 6871"],
            ["4210", "2025-12-19", "bloco 9002"],
            ["4210", "2026-01-22", "bloco 9950"],
            ["4211", "2025-02-11", "bloco 1204"],
          ],
        },
        {
          k: "texto",
          text: "A regra prática: primeiro as colunas comparadas com `=`, depois a do intervalo ou da ordenação. O mesmo índice atende também quem filtra só pela primeira coluna. Quem filtra só pela segunda ganha pouco. As versões recentes do PostgreSQL até conseguem saltar de um valor a outro da primeira coluna, mas isso só compensa quando ela tem poucos valores diferentes.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "dois-indices-tres-telas",
            kind: "codigo",
            runtime: "sql",
            level: "aquecimento",
            title: "Três telas, dois índices",
            prompt:
              "Estas são as buscas da bilheteria na tabela `ingresso`:\n- Histórico: `WHERE comprador_id = ? ORDER BY criado_em DESC`\n- Total de compras: `WHERE comprador_id = ?`\n- Mapa da sala: `WHERE sessao_id = ? AND status = ?`\nCrie dois índices comuns, e só dois, que atendam às três. Cada um leva só as colunas que aparecem na busca. O ponto de partida criou um por coluna.",
            setup: BILHETERIA,
            starter:
              "CREATE INDEX ingresso_1 ON ingresso (comprador_id);\nCREATE INDEX ingresso_2 ON ingresso (criado_em);\nCREATE INDEX ingresso_3 ON ingresso (sessao_id);\nCREATE INDEX ingresso_4 ON ingresso (status);\n",
            solution:
              "CREATE INDEX ingresso_historico ON ingresso (comprador_id, criado_em);\nCREATE INDEX ingresso_mapa ON ingresso (sessao_id, status);\n",
            tests: [
              {
                name: "um índice atende ao histórico já em ordem de data",
                hint: "Primeiro a coluna da igualdade, depois a da ordenação. O índice pode ser lido de trás para a frente.",
                expr: indiceCom("comprador_id,criado_em"),
                rows: [[1]],
              },
              {
                name: "um índice atende ao mapa da sala",
                hint: "As duas colunas são comparadas com `=`. Um índice só, com as duas.",
                expr: indiceCom("sessao_id,status", "status,sessao_id"),
                rows: [[1]],
              },
              {
                name: "não sobra índice",
                hint: "O total de compras filtra só por `comprador_id`. Algum dos dois já começa por essa coluna?",
                expr: "SELECT count(*) FROM pragma_index_list('ingresso')",
                rows: [[2]],
              },
            ],
            hints: [
              "Um índice aceita várias colunas entre parênteses, separadas por vírgula.",
              "Histórico e total de compras começam pela mesma coluna, então dividem um índice.",
              "`CREATE INDEX ingresso_historico ON ingresso (comprador_id, criado_em);` é o primeiro. O segundo segue a mesma ideia.",
            ],
            explain:
              "Quatro índices de uma coluna davam mais trabalho ao banco e serviam pior: o do histórico achava as compras e ainda precisava ordenar. No mapa da sala, as duas ordens servem, porque as duas colunas são comparadas com igualdade. A preferida é a que começa pela coluna que outras telas também filtram sozinha.",
          },
        },
      ],
    },
    {
      id: "indices-sob-medida",
      title: "Índices sob medida, e o preço deles",
      covers: [
        "be-postgresql-na-pratica--indices-especializados",
        "be-postgresql-na-pratica--custo-dos-indices",
      ],
      blocks: [
        {
          k: "texto",
          text: "Nem todo índice cobre a tabela toda. Você pode indexar só algumas linhas, o resultado de uma função ou o conteúdo de um JSON. Cada variação responde a um tipo de busca:",
        },
        {
          k: "tabela",
          caption: "Variações que valem conhecer",
          head: ["Tipo", "Exemplo", "Para quê"],
          rows: [
            [
              "Parcial",
              "`(criado_em) WHERE status = 'reservado'`",
              "Fila de poucas linhas dentro de uma tabela enorme",
            ],
            ["De expressão", "`(lower(email))`", "Busca que não diferencia maiúsculas"],
            ["Único", "`UNIQUE (email)`", "Proibir repetição, além de acelerar"],
            [
              "Que cobre a consulta",
              "`(sessao_id) INCLUDE (assento)`",
              "Responder pelo índice, quase sem visitar a tabela",
            ],
            [
              "GIN",
              "`USING gin (dados jsonb_path_ops)`",
              '`dados @> \'{"tipo":"estorno"}\'` em `jsonb`; também busca textual',
            ],
          ],
        },
        {
          k: "texto",
          text: "As três primeiras se combinam, e daí sai uma ferramenta que pouca gente usa: o índice único parcial. Ele proíbe repetição só entre as linhas que você escolher. É a resposta para metade do problema da abertura, e funciona mesmo que o código esteja errado.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "um-assento-uma-venda",
            kind: "codigo",
            runtime: "sql",
            level: "pratica",
            title: "Um assento, uma venda",
            prompt:
              "Escreva dois índices que façam o banco recusar estes casos:\n1. Dois compradores com o mesmo e-mail, mesmo que um tenha digitado em maiúsculas.\n2. Dois ingressos que valem para o mesmo assento da mesma sessão. Vale o `reservado` e o `pago`. O `cancelado` libera o assento, e pode haver vários cancelados para o mesmo lugar.",
            setup: BILHETERIA,
            starter:
              "CREATE UNIQUE INDEX comprador_email ON comprador (email);\nCREATE INDEX ingresso_assento ON ingresso (sessao_id, assento);\n",
            solution:
              "CREATE UNIQUE INDEX comprador_email ON comprador (lower(email));\nCREATE UNIQUE INDEX ingresso_assento ON ingresso (sessao_id, assento)\nWHERE status <> 'cancelado';\n",
            tests: [
              {
                name: "e-mail igual com outras maiúsculas é recusado",
                hint: "O índice compara o que está guardado. Guarde nele a versão em minúsculas.",
                expr: "INSERT OR IGNORE INTO comprador (email) VALUES ('ANA@exemplo.com'), ('Ana@Exemplo.com'); SELECT count(*) FROM comprador",
                rows: [[2]],
              },
              {
                name: "e-mails diferentes entram",
                expr: "INSERT OR IGNORE INTO comprador (email) VALUES ('bia@exemplo.com'), ('Caio@exemplo.com'); SELECT count(*) FROM comprador",
                rows: [[4]],
              },
              {
                name: "assento pago não se vende de novo",
                hint: "A repetição proibida é a do par sessão e assento. O índice precisa ser único.",
                expr: "INSERT OR IGNORE INTO ingresso (sessao_id, comprador_id, assento, status, criado_em) VALUES (7, 2, 'F12', 'pago', '2026-03-10 20:01'), (7, 2, 'F12', 'reservado', '2026-03-10 20:01'); SELECT count(*) FROM ingresso WHERE assento = 'F12'",
                rows: [[1]],
              },
              {
                name: "reserva também segura o lugar",
                hint: "`reservado` e `pago` valem igual. Só o `cancelado` fica de fora.",
                expr: "INSERT OR IGNORE INTO ingresso (sessao_id, comprador_id, assento, status, criado_em) VALUES (7, 2, 'F14', 'pago', '2026-03-10 20:01'); SELECT count(*) FROM ingresso WHERE assento = 'F14'",
                rows: [[1]],
              },
              {
                name: "lugar cancelado volta à venda, uma vez só",
                hint: "O índice precisa de um `WHERE` que deixe de fora os cancelados.",
                expr: "INSERT OR IGNORE INTO ingresso (sessao_id, comprador_id, assento, status, criado_em) VALUES (7, 1, 'F13', 'pago', '2026-03-10 20:01'), (7, 2, 'F13', 'pago', '2026-03-10 20:02'); SELECT status, count(*) FROM ingresso WHERE assento = 'F13' GROUP BY status",
                rows: [
                  ["cancelado", 1],
                  ["pago", 1],
                ],
              },
              {
                name: "o mesmo lugar pode ser cancelado várias vezes",
                expr: "INSERT OR IGNORE INTO ingresso (sessao_id, comprador_id, assento, status, criado_em) VALUES (7, 1, 'F13', 'cancelado', '2026-03-10 20:01'), (7, 2, 'F13', 'cancelado', '2026-03-10 20:02'); SELECT count(*) FROM ingresso WHERE assento = 'F13'",
                rows: [[3]],
              },
              {
                name: "outra sessão e outro assento continuam livres",
                hint: "A regra é sobre o par. Sozinhos, a sessão e o assento se repetem.",
                expr: "INSERT OR IGNORE INTO ingresso (sessao_id, comprador_id, assento, status, criado_em) VALUES (8, 2, 'F12', 'pago', '2026-03-10 20:01'), (7, 2, 'F15', 'pago', '2026-03-10 20:01'); SELECT count(*) FROM ingresso",
                rows: [[5]],
              },
            ],
            hints: [
              "O primeiro índice guarda uma expressão no lugar da coluna: a função que passa tudo para minúsculas.",
              "O segundo precisa da palavra `UNIQUE` e de um filtro no fim, igual ao de uma consulta.",
              "`CREATE UNIQUE INDEX ingresso_assento ON ingresso (sessao_id, assento) WHERE status <> 'cancelado';`",
            ],
            explain:
              "Os mesmos dois comandos rodam no PostgreSQL. Com eles, a segunda venda do F12 falha com `duplicate key value violates unique constraint`, mesmo que duas requisições passem juntas pela conferência do código. A aplicação trata esse erro e mostra que o lugar acabou de ser vendido.",
          },
        },
        {
          k: "texto",
          text: "Índice se paga na escrita: cada `INSERT` grava também em todos eles, e um `UPDATE` pode ter de gravar. Num teste no PostgreSQL 17, inserir 300 mil ingressos levou 0,9 s numa tabela sem índice e mais de 8 s na mesma tabela com seis. Eles também disputam memória com os dados.",
        },
        {
          k: "aviso",
          tone: "na-pratica",
          title: "Faxina de índices",
          text: "A visão `pg_stat_user_indexes` conta em `idx_scan` quantas vezes cada índice foi usado desde que a contagem começou. Zero por um mês inteiro, incluindo o fechamento, é candidato a sair. Poupe os únicos: eles valem pela regra. E confira o contrário: `REFERENCES` não cria índice na coluna que aponta. Sem ele, apagar um comprador varre a tabela de ingressos.",
        },
      ],
    },
    {
      id: "o-plano-conta",
      title: "O plano conta o que aconteceu",
      covers: ["be-postgresql-na-pratica--explain"],
      blocks: [
        {
          k: "texto",
          text: "`EXPLAIN` mostra como o banco pretende executar a consulta. `EXPLAIN (ANALYZE, BUFFERS)` executa de verdade e mostra o que aconteceu. Esta é a tela lenta da abertura, numa tabela com um milhão de ingressos, antes de qualquer índice:",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "Ingressos do comprador 4210 desde outubro (PostgreSQL 17, saída real)",
          code: `Sort  (cost=25052.04..25052.05 rows=4 width=19) (actual time=120.110..120.112 rows=4 loops=1)
  Sort Key: criado_em DESC
  Sort Method: quicksort  Memory: 25kB
  Buffers: shared hit=7402 read=2650
  ->  Seq Scan on ingresso  (cost=0.00..25052.00 rows=4 width=19) (actual time=4.330..120.073 rows=4 loops=1)
        Filter: ((criado_em >= '2025-10-01 00:00:00+00'::timestamp with time zone) AND (comprador_id = 4210))
        Rows Removed by Filter: 999996
        Buffers: shared hit=7402 read=2650
Execution Time: 120.159 ms`,
          notes: [
            {
              from: 1,
              text: "O primeiro parêntese é a previsão. O segundo é o que ocorreu, com o tempo em milissegundos.",
            },
            {
              from: 5,
              text: "Leia de dentro para fora: o nó mais recuado roda primeiro. Aqui, a leitura da tabela inteira.",
            },
            { from: 7, text: "Leu um milhão, aproveitou quatro. O tempo está todo neste nó." },
            {
              from: 8,
              text: "Blocos de 8 kB: `hit` já estava na memória do banco, `read` veio de fora dela.",
            },
          ],
        },
        {
          k: "texto",
          text: "Com o índice em `(comprador_id, criado_em)`, o plano virou um `Index Scan Backward`, que leu 11 blocos em vez de 10.052. O `Sort` sumiu, porque o índice já estava em ordem. A execução caiu de 120 ms para menos de 2 ms.",
        },
        {
          k: "lista",
          items: [
            "`Seq Scan` lê a tabela inteira. É o certo quando a consulta quer boa parte dela.",
            "`Index Scan` vai linha a linha pelo índice. `Index Only Scan` responde só com o índice.",
            "`Bitmap Heap Scan` anota no índice quais blocos interessam e depois os lê em ordem. Aparece quando são muitas linhas para um e poucas para o outro.",
            "`Nested Loop` repete o lado de dentro para cada linha de fora, bom com poucas linhas. `Hash Join` monta uma tabela na memória, bom com muitas. `Merge Join` casa dois lados já ordenados.",
            "`Sort Method: external merge  Disk` diz que a ordenação não coube na memória reservada, `work_mem`, e foi para o disco.",
          ],
        },
        {
          k: "texto",
          text: "Compare sempre o `rows` previsto com o real. O banco escolhe o caminho pela previsão, e ela vem de uma amostra que o `ANALYZE` colhe. Se a previsão erra por dez vezes ou mais, a escolha pode sair errada: rode `ANALYZE ingresso` e veja se muda. O outro detalhe é `loops`. Quando um nó roda várias vezes, os números dele são a média de cada vez. Multiplique.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "multiplique-pelas-voltas",
            kind: "numero",
            level: "pratica",
            title: "Multiplique pelas voltas",
            prompt:
              "Ingressos pagos de doze sessões, com o plano real abreviado:\n- `Nested Loop (actual time=0.214..11.226 rows=2894 loops=1)`\n- dentro dele, `Index Only Scan on sessao (actual rows=12 loops=1)`\n- e também `Bitmap Heap Scan on ingresso (actual rows=241 loops=12)`, com `Filter: (status = 'pago')` e `Rows Removed by Filter: 9`\nAo todo, quantas linhas de `ingresso` o banco leu, contando as que o filtro jogou fora?",
            answer: 3000,
            tolerance: 0,
            unit: "linhas",
            hints: [
              "Numa volta, o nó leu as linhas que entregou e as que removeu.",
              "`loops=12`: o que você calculou aconteceu doze vezes.",
            ],
            explain:
              "São 250 linhas por volta, doze vezes. Quem lê só `rows=241` acha que o nó é barato. Repare que 241 vezes 12 dá 2.892, e o total foi 2.894: a média vem arredondada. Num `Nested Loop` lento, o vilão costuma ser um nó de 1 ms com `loops=50000`.",
          },
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "`ANALYZE` executa mesmo",
          text: "`EXPLAIN ANALYZE DELETE` apaga as linhas. Para medir um comando que altera, rode dentro de `BEGIN` e termine com `ROLLBACK`.",
        },
      ],
    },
    {
      id: "o-indice-parado",
      title: "Quando o índice fica parado",
      covers: ["be-postgresql-na-pratica--consultas-que-nao-usam-indice"],
      blocks: [
        {
          k: "texto",
          text: "O índice existe e o plano continua com `Seq Scan`. Às vezes o banco está certo: a tabela é pequena, ou o filtro devolve quase tudo. Buscar os ingressos pagos, 97% da tabela, pelo índice faria mais voltas que ler direto.",
        },
        {
          k: "texto",
          text: "Nas outras vezes, a culpa é da consulta. O índice guarda o valor da coluna como ele é. Se você aplica uma função ou uma conta na coluna, o banco teria de calcular linha por linha, e aí já leu tudo. O mesmo vale para `LIKE '%silva'`: numa lista em ordem alfabética, não há por onde começar quando falta o começo. E comparar um `bigint` com um valor decimal converte a coluna, que é outra função escondida.",
        },
        {
          k: "comparacao",
          left: {
            title: "Conta na coluna",
            verdict: "evite",
            text: "O índice em `criado_em` não sabe o dia. Todas as linhas passam pela função.",
            code: {
              lang: "sql",
              code: "SELECT count(*) FROM ingresso\nWHERE date_trunc('day', criado_em)\n    = '2026-01-01';",
            },
          },
          right: {
            title: "Intervalo na coluna pura",
            verdict: "prefira",
            text: "Um trecho contínuo do índice, com o fim aberto para não perder o último segundo.",
            code: {
              lang: "sql",
              code: "SELECT count(*) FROM ingresso\nWHERE criado_em >= '2026-01-01'\n  AND criado_em <  '2026-01-02';",
            },
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "filtros-que-dispensam-o-indice",
            kind: "achar-linha",
            level: "pratica",
            title: "Quem dispensa o índice",
            prompt:
              "A primeira linha mostra os únicos índices das duas tabelas, que são grandes. Cada linha seguinte é o filtro de uma consulta que devolve poucas linhas. `comprador_id` é `bigint` e `criado_em` é `timestamptz`. Marque os filtros que não conseguem usar índice nenhum.",
            lang: "sql",
            code: "-- ingresso (comprador_id), ingresso (criado_em), comprador (lower(email))\nWHERE comprador_id IN (4210, 77)\nWHERE criado_em >= now() - interval '7 days'\nWHERE criado_em + interval '7 days' >= now()\nWHERE lower(email) = 'ana@exemplo.com'\nWHERE email = 'ana@exemplo.com'\nWHERE comprador_id = 4210.0",
            lines: [4, 6, 7],
            hints: [
              "Em cada filtro, olhe só o lado da coluna. Ela está pura, do jeito que foi indexada?",
              "Um dos índices guarda o e-mail já em minúsculas. Que filtro compara exatamente isso?",
              "São três. Uma é uma conta na coluna, outra compara o e-mail sem a função, e a terceira mistura tipos.",
            ],
            explain:
              "Conferido no PostgreSQL 17: essas três viraram `Seq Scan`. As linhas 3 e 4 pedem a mesma coisa, e só muda o lado em que a conta foi feita. Na 6, o índice de expressão só serve a quem escreve a mesma expressão. Na 7, o plano mostra `(comprador_id)::numeric`. Em Java, isso acontece quando você passa um `BigDecimal` onde cabia um `long`.",
          },
        },
      ],
    },
    {
      id: "cada-uma-com-a-sua-foto",
      title: "Cada transação com a sua foto",
      covers: [
        "be-postgresql-na-pratica--transacoes-e-mvcc",
        "be-postgresql-na-pratica--isolamento",
      ],
      blocks: [
        {
          k: "texto",
          text: "Uma transação, de `BEGIN` a `COMMIT`, vale inteira ou não vale. O PostgreSQL permite muitas ao mesmo tempo com um truque chamado MVCC: um `UPDATE` não troca a linha no lugar, grava uma versão nova ao lado da antiga. Quem lê vê a versão que valia para a sua foto do banco. Assim, leitura não bloqueia escrita, nem o contrário.",
        },
        {
          k: "texto",
          text: "As versões que ninguém mais enxerga são lixo, e quem limpa é o `VACUUM`, que roda sozinho. Ele só não pode apagar o que uma transação aberta ainda pode ver. Uma transação que gravou algo, ou que guarda uma foto fixa, e ficou esquecida aberta segura a faxina do banco inteiro:",
        },
        {
          k: "terminal",
          title: "200 mil linhas alteradas com outra transação aberta, e depois que ela fechou",
          lines: [
            { cmd: "VACUUM (VERBOSE) evento;" },
            { out: "tuples: 0 removed, 400000 remain, 200000 are dead but not yet removable" },
            { cmd: "VACUUM (VERBOSE) evento;" },
            { out: "tuples: 200000 removed, 200000 remain, 0 are dead but not yet removable" },
          ],
        },
        {
          k: "texto",
          text: "O nível de isolamento diz quando a foto é tirada. No padrão, `READ COMMITTED`, cada comando tira uma nova: dois `SELECT` iguais na mesma transação podem dar respostas diferentes. Em `REPEATABLE READ`, a foto é tirada no primeiro comando e vale até o fim.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-mesma-pergunta-tres-vezes",
            kind: "prever",
            level: "pratica",
            title: "A mesma pergunta, três vezes",
            prompt:
              "Duas sessões, A e B, falam com o mesmo banco, na ordem das linhas. A sessão 2 do teatro começa com 40 lugares. Que números os três `SELECT` da A devolvem? Um por linha.",
            lang: "sql",
            code: "A: BEGIN ISOLATION LEVEL REPEATABLE READ;\nA: SELECT lugares FROM sessao WHERE id = 2;\nB: UPDATE sessao SET lugares = 39 WHERE id = 2;  -- confirmado na hora\nA: SELECT lugares FROM sessao WHERE id = 2;\nA: COMMIT;\nA: SELECT lugares FROM sessao WHERE id = 2;",
            accept: ["40\n40\n39", "40 40 39", "40, 40, 39", "40,40,39"],
            hints: [
              "Neste nível, quando a foto da A é tirada, e até quando ela vale?",
              "Depois do `COMMIT`, o último `SELECT` é uma transação nova, com foto nova.",
            ],
            explain:
              "Com o padrão, `READ COMMITTED`, o segundo `SELECT` já daria 39. A foto fixa serve bem a relatórios que fazem várias consultas e precisam que os totais combinem entre si.",
          },
        },
        {
          k: "texto",
          text: "Foto fixa tem um preço: se a A tentar alterar uma linha que mudou depois da foto, o banco responde `could not serialize access due to concurrent update` e a transação morre. Isso é proteção. O caso que ela evita é a atualização perdida: as duas leem 40, as duas calculam 39, e uma venda some.",
        },
        {
          k: "texto",
          text: "Resta um caso mais fino, a escrita enviesada. Dois técnicos estão de plantão, e a regra exige pelo menos um. Cada um confere que há dois e tira o próprio nome. Alteraram linhas diferentes, então `REPEATABLE READ` deixa passar, e o plantão fica vazio. Só `SERIALIZABLE` recusa a segunda. Nos dois níveis, quem usa assume uma obrigação: ao receber o erro `40001`, repetir a transação inteira, desde a primeira leitura.",
        },
      ],
    },
    {
      id: "o-ultimo-lugar",
      title: "O último lugar",
      covers: ["be-postgresql-na-pratica--travas"],
      blocks: [
        {
          k: "texto",
          text: "O banco usa `READ COMMITTED` se você não disser nada, e nele a venda dupla acontece: as duas transações leem 1 lugar, as duas decidem na aplicação e as duas gravam 0. Não precisa mudar o nível de isolamento para resolver. Há três saídas.",
        },
        {
          k: "lista",
          ordered: true,
          items: [
            "Atualização condicional: a decisão vai para dentro do `UPDATE`. A segunda espera a primeira confirmar, confere a condição de novo, na linha já alterada, e responde `UPDATE 0`. A aplicação olha essa contagem.",
            "Trava pessimista: `SELECT … FOR UPDATE` reserva a linha até o fim da transação. Quem vem depois espera. Serve quando há contas a fazer entre ler e gravar.",
            "Trava otimista: ninguém espera. Cada linha tem um número de versão, e o `UPDATE` só vale se ele ainda for o que você leu. Mudou nenhuma linha? Alguém passou na frente.",
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "tres-formas-de-vender",
            kind: "lacunas",
            level: "pratica",
            title: "Três formas de vender o último",
            prompt:
              "Complete as três versões da venda de um lugar da sessão 7. Na terceira, a aplicação leu a linha antes e recebeu `lugares` 12 e `versao` 5.",
            lang: "sql",
            template:
              "-- 1. condicional\nUPDATE sessao SET lugares = lugares - 1\nWHERE id = 7 AND {{1}};\n\n-- 2. pessimista\nBEGIN;\nSELECT lugares FROM sessao WHERE id = 7 {{2}};\n-- a aplicação confere se há lugar\nUPDATE sessao SET lugares = lugares - 1 WHERE id = 7;\nCOMMIT;\n\n-- 3. otimista\nUPDATE sessao SET lugares = 11, versao = {{3}}\nWHERE id = 7 AND {{4}};",
            blanks: [
              {
                accept: [
                  "lugares > 0",
                  "lugares >= 1",
                  "0 < lugares",
                  "1 <= lugares",
                  "lugares - 1 >= 0",
                  "lugares <> 0",
                  "lugares != 0",
                  "(lugares > 0)",
                ],
                ignoreCase: true,
              },
              { accept: ["FOR UPDATE", "FOR NO KEY UPDATE"], ignoreCase: true },
              { accept: ["versao + 1", "6", "1 + versao", "5 + 1"], ignoreCase: true },
              { accept: ["versao = 5", "5 = versao"], ignoreCase: true },
            ],
            hints: [
              "Na primeira, escreva a condição que faria você vender: ainda há lugar.",
              "Na segunda, são duas palavras no fim do `SELECT` que avisam que você vai alterar.",
              "Na terceira, a versão sobe um e a condição exige a versão que você leu.",
            ],
            explain:
              "Na 1 e na 3, a resposta está na quantidade de linhas alteradas: 1 vendeu, 0 não vendeu. Esquecer de conferir esse número traz o defeito de volta, calado. Na 3, o 11 veio da aplicação, e é seguro porque a versão garante que o 12 ainda valia.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-ficha-aberta",
            kind: "quiz",
            level: "pratica",
            title: "A ficha aberta na hora do almoço",
            prompt:
              "Produtoras editam a ficha do espetáculo num formulário. Uma abre a ficha, sai para almoçar e salva uma hora depois. É raro duas mexerem na mesma ficha, mas já aconteceu de uma apagar o texto da outra. O que você faz?",
            options: [
              {
                text: "Guardo a versão junto com o formulário e, ao salvar, só gravo se ela ainda for a mesma.",
                correct: true,
                feedback:
                  "Ninguém fica preso, e a segunda a salvar é avisada. Disputa rara e espera humana pedem trava otimista.",
              },
              {
                text: "Abro a transação com `FOR UPDATE` ao carregar o formulário e confirmo quando ela salvar.",
                correct: false,
                feedback:
                  "A trava dura o almoço. A colega espera, uma conexão fica presa e o `VACUUM` não limpa. Transação nunca atravessa a espera por uma pessoa.",
              },
              {
                text: "Subo o isolamento para `SERIALIZABLE`, e o próprio banco recusa a gravação atrasada.",
                correct: false,
                feedback:
                  "Carregar e salvar são duas transações separadas. O isolamento protege dentro de uma delas, e o almoço acontece entre as duas.",
              },
              {
                text: "Leio a ficha de novo logo antes do `UPDATE`, para ter certeza de que estou com a mais nova.",
                correct: false,
                feedback:
                  "Ler de novo não compara com o que ela viu ao abrir. O texto da colega continua sendo apagado.",
              },
            ],
            hints: [
              "Quanto tempo a trava ficaria presa em cada opção?",
              "Descubra quem percebe que a ficha mudou entre abrir e salvar.",
            ],
            explain:
              "Se a disputa é rara ou há uma pessoa no meio, use versão. Se é frequente e curta, como o último lugar da estreia, a trava otimista faria quase todos repetirem: prefira a atualização condicional ou `FOR UPDATE`.",
          },
        },
        {
          k: "texto",
          text: "Duas notas sobre travas de linha. Se uma transação trava a sessão 1 e depois a 2, e outra faz o contrário, o PostgreSQL percebe e cancela uma com `deadlock detected`. Trave sempre na mesma ordem, por exemplo pelo `id`, e repita quem foi cancelada. E, para distribuir tarefas entre vários processos, `SELECT … ORDER BY id LIMIT 1 FOR UPDATE SKIP LOCKED` pula as linhas que já têm dono: o primeiro processo pega a 1, o segundo pega a 2, sem fila.",
        },
      ],
    },
    {
      id: "a-pagina-distante",
      title: "A página vinte e cinco mil",
      covers: ["be-postgresql-na-pratica--paginacao-e-diagnostico"],
      blocks: [
        {
          k: "texto",
          text: "`OFFSET 500000 LIMIT 20` não pula. O banco lê 500.020 linhas, em ordem, e joga fora as primeiras 500 mil. No nosso milhão de ingressos isso leva 185 ms com o índice certo, contra 0,04 ms da primeira página. E há um defeito que nem depende do tamanho: se alguém compra enquanto você passa de página, tudo escorrega uma posição, e um ingresso aparece duas vezes.",
        },
        {
          k: "texto",
          text: "A paginação por chave guarda o último item visto e pede o que vem depois dele. A comparação usa as mesmas colunas da ordenação, com o `id` para desempatar: `WHERE (criado_em, id) < (…, …)`. O banco compara a data e, só se empatar, o `id`. O índice leva direto ao ponto, em qualquer profundidade. O preço é não haver salto para a página 300, só próxima e anterior.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-proxima-pagina",
            kind: "codigo",
            runtime: "sql",
            level: "pratica",
            title: "A próxima página, sem repetir",
            prompt:
              "O histórico mostra três ingressos por vez, do mais novo para o mais antigo. Quando duas compras têm a mesma data, a de maior `id` vem primeiro. A primeira página terminou no ingresso de `id` 6, criado em `2026-03-10 20:00`.\nEscreva a consulta da segunda página, com as colunas `id` e `criado_em`. Ela não pode repetir nem pular ingresso, mesmo que alguém compre entre uma página e outra.",
            setup: `CREATE TABLE ingresso (id INTEGER PRIMARY KEY, criado_em TEXT NOT NULL);
INSERT INTO ingresso VALUES
  (1, '2026-03-10 19:40'),
  (2, '2026-03-10 20:00'),
  (3, '2026-03-10 19:55'),
  (4, '2026-03-10 20:00'),
  (5, '2026-03-10 19:10'),
  (6, '2026-03-10 20:00'),
  (7, '2026-03-10 20:03'),
  (8, '2026-03-10 20:01');
`,
            starter:
              "SELECT id, criado_em\nFROM ingresso\nORDER BY criado_em DESC\nLIMIT 3 OFFSET 3;\n",
            solution:
              "SELECT id, criado_em\nFROM ingresso\nWHERE (criado_em, id) < ('2026-03-10 20:00', 6)\nORDER BY criado_em DESC, id DESC\nLIMIT 3;\n",
            tests: [
              {
                name: "a segunda página são os ingressos 4, 2 e 3",
                hint: "Três têm a mesma data. Sem o `id` na ordenação e no filtro, o banco decide sozinho quem vem antes.",
                rows: [
                  [4, "2026-03-10 20:00"],
                  [2, "2026-03-10 20:00"],
                  [3, "2026-03-10 19:55"],
                ],
                ordered: true,
              },
              {
                name: "compras novas não empurram a página",
                hint: "O `OFFSET` conta posições, e elas mudaram. Filtre a partir do último ingresso visto, com o `id` no empate de data.",
                stdin:
                  "INSERT INTO ingresso VALUES (9, '2026-03-10 20:04'), (10, '2026-03-10 20:05'), (12, '2026-03-10 20:00')",
                rows: [
                  [4, "2026-03-10 20:00"],
                  [2, "2026-03-10 20:00"],
                  [3, "2026-03-10 19:55"],
                ],
                ordered: true,
              },
              {
                name: "um `id` alto com data antiga também entra",
                hint: "Compare o par, e não cada coluna sozinha: uma data mais antiga vale com qualquer `id`.",
                stdin: "INSERT INTO ingresso VALUES (11, '2026-03-10 19:58')",
                rows: [
                  [4, "2026-03-10 20:00"],
                  [2, "2026-03-10 20:00"],
                  [11, "2026-03-10 19:58"],
                ],
                ordered: true,
              },
            ],
            hints: [
              "Tire o `OFFSET`. O ponto de partida agora é o último item da página anterior.",
              "A ordenação precisa das duas colunas, `criado_em DESC, id DESC`, e o filtro também.",
              "`WHERE (criado_em, id) < ('2026-03-10 20:00', 6)` compara o par de uma vez.",
            ],
            explain:
              "Escrito por extenso, o filtro seria `criado_em < X OR (criado_em = X AND id < 6)`. As duas formas estão certas, e a do par o PostgreSQL usa direto como condição do índice em `(criado_em, id)`. A tela recebe os dois valores do último item e os manda de volta no pedido seguinte.",
          },
        },
        {
          k: "texto",
          text: "Falta saber que consulta otimizar. A extensão `pg_stat_statements`, que entra em `shared_preload_libraries` e pede reinício do servidor, soma quantas vezes cada consulta rodou e quanto tempo gastou. Ordene por `total_exec_time`: uma de 3 ms chamada um milhão de vezes pesa mais que a de 2 s chamada uma vez por dia. Para o que está acontecendo agora, `pg_stat_activity` lista as sessões. Uma em `idle in transaction` há dez minutos é um `BEGIN` esquecido. Se ela alterou alguma linha, está segurando a trava e a faxina.",
        },
      ],
    },
  ],
  challenge: {
    id: "o-relatorio-de-dezembro",
    kind: "achar-linha",
    level: "desafio",
    title: "O relatório de dezembro",
    prompt:
      "A consulta lista os ingressos de dezembro, do mais novo para o mais antigo, e já existe um índice em `(criado_em, id)`. Este é o plano real de uma página distante. Marque as quatro linhas que provam cada diagnóstico:\n- a condição que impede o uso do índice;\n- o nó mais interno em que a previsão de linhas passou longe da realidade;\n- o nó que entregou dezenas de milhares de linhas para a página mostrar 20;\n- a ordenação que não coube na memória.",
    lang: "texto",
    code: `Limit  (cost=25371.69..25371.70 rows=1 width=24) (actual time=416.654..416.659 rows=20 loops=1)
  ->  Sort  (cost=25359.19..25371.69 rows=5000 width=24) (actual time=402.871..414.272 rows=60020 loops=1)
        Sort Key: criado_em DESC, id DESC
        Sort Method: external merge  Disk: 2976kB
        ->  Seq Scan on ingresso  (cost=0.00..25052.00 rows=5000 width=24) (actual time=0.012..362.827 rows=76526 loops=1)
              Filter: (date_trunc('month'::text, criado_em) = '2025-12-01 00:00:00+00'::timestamp with time zone)
              Rows Removed by Filter: 923474
Planning Time: 0.274 ms
Execution Time: 417.228 ms`,
    lines: [2, 4, 5, 6],
    hints: [
      "Comece pelo nó mais recuado. Compare o `rows` do primeiro parêntese com o do segundo.",
      "A condição está na linha que começa com `Filter`. Onde aparece uma quantidade em `Disk`?",
      "60.020 é 60.000 mais 20. Que nó devolveu isso para o `Limit`?",
    ],
    explain:
      "Um defeito puxa o outro. A função na coluna esconde o índice e estraga a estimativa: 5.000 previstas, 76.526 reais. Sem índice, é preciso ordenar, e o `OFFSET` obriga a ordenar 60.020 linhas. Com `criado_em >= '2025-12-01'` e o par do último item visto, a mesma página saiu em 0,1 ms, só com o índice que já existia. Nenhum índice novo, nenhum ajuste de memória. No seu computador, repita com um milhão de linhas de `generate_series` e guarde os dois planos.",
  },
  recap: [
    "No índice composto, primeiro as colunas da igualdade, depois a do intervalo ou da ordenação. O índice atende também quem filtra só pelas primeiras.",
    "Índice único parcial é regra de negócio que o banco cumpre sozinho, inclusive com duas requisições juntas.",
    "No plano, leia de dentro para fora, compare o previsto com o real e multiplique por `loops`.",
    "Coluna dentro de função, de conta ou de conversão não usa o índice comum. Deixe a coluna pura e mexa no outro lado.",
    "Ler, decidir na aplicação e gravar perde venda no isolamento padrão. Use condição no `UPDATE`, `FOR UPDATE` ou versão, e confira quantas linhas mudaram.",
    "Pagine a partir do último item visto, com o `id` no desempate.",
  ],
};
