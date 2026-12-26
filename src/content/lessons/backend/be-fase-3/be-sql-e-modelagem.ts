import type { Lesson } from "@/domain/lesson";

/** Oficina: um cliente tem ordens; uma ordem tem itens e pode ter vários pagamentos. */
const TABELAS = `CREATE TABLE cliente (
  id INTEGER PRIMARY KEY,
  nome TEXT NOT NULL
);
CREATE TABLE ordem (
  id INTEGER PRIMARY KEY,
  cliente_id INTEGER NOT NULL REFERENCES cliente(id),
  aberta_em TEXT NOT NULL,
  status TEXT NOT NULL
);
CREATE TABLE item (
  id INTEGER PRIMARY KEY,
  ordem_id INTEGER NOT NULL REFERENCES ordem(id),
  descricao TEXT NOT NULL,
  valor INTEGER NOT NULL
);
`;
const DADOS = `INSERT INTO cliente VALUES (1, 'Ana'), (2, 'Bruno'), (3, 'Carla');
INSERT INTO ordem VALUES
  (10, 1, '2026-03-02', 'concluida'),
  (11, 1, '2026-03-20', 'cancelada'),
  (12, 2, '2026-03-21', 'aberta'),
  (13, 1, '2026-04-05', 'concluida');
INSERT INTO item VALUES
  (100, 10, 'Corrente', 90),
  (101, 10, 'Mão de obra', 60),
  (102, 11, 'Pneu', 120),
  (103, 12, 'Freio', 80),
  (104, 13, 'Lavagem', 30);
`;

export const lesson: Lesson = {
  topicId: "be-sql-e-modelagem",
  opening:
    "O relatório da oficina diz que a Ana gastou 300. O caixa mostra 150. Nenhum erro apareceu, a consulta rodou em milissegundos e o número parece bom. O que aconteceu é que ela pagou em duas vezes, a consulta juntou os itens com os pagamentos, e cada item foi somado duas vezes.",
  goal: "No fim você escreve uma tabela que recusa dado errado, monta consultas com junção, grupo e janela e confere, com outra consulta, se o total bate com o caixa.",
  chapters: [
    {
      id: "cada-fato-em-um-lugar",
      title: "Cada fato em um lugar",
      covers: ["be-sql-e-modelagem--modelo-relacional", "be-sql-e-modelagem--normalizacao"],
      blocks: [
        {
          k: "texto",
          text: "Imagine a oficina numa planilha só: cada linha tem o nome da cliente, o telefone, a peça e o preço. A Ana trouxe a bicicleta quatro vezes, então o telefone dela está em quatro linhas. Ela troca de número, alguém corrige três. Agora o sistema tem duas verdades e nenhuma forma de saber qual vale.",
        },
        {
          k: "texto",
          text: "O modelo relacional resolve isso dividindo os assuntos. Uma tabela guarda um tipo de coisa, uma linha é uma coisa daquele tipo, e a chave primária é o que identifica a linha para sempre. Quando uma ordem de serviço precisa dizer de quem é, ela guarda só o `id` do cliente. Essa coluna é uma chave estrangeira: um valor que precisa existir na outra tabela.",
        },
        {
          k: "diagrama",
          caption: "Um cliente tem muitas ordens, e uma ordem tem muitos itens",
          diagram: {
            type: "fluxo",
            direction: "horizontal",
            nodes: [
              { id: "cliente", label: "cliente", hint: "id, nome" },
              { id: "ordem", label: "ordem", hint: "id, cliente_id, status", accent: true },
              { id: "item", label: "item", hint: "id, ordem_id, valor" },
            ],
            edges: [
              { from: "cliente", to: "ordem", label: "1 para muitos" },
              { from: "ordem", to: "item", label: "1 para muitos" },
            ],
          },
        },
        {
          k: "texto",
          text: "Em um para muitos, a chave estrangeira fica do lado dos muitos. Em um para um, ela fica em qualquer um dos lados, com `UNIQUE`. E quando os dois lados têm muitos, como mecânicos que atendem várias ordens e ordens com vários mecânicos, nenhuma das duas tabelas comporta a ligação. Nasce uma terceira, `ordem_mecanico`, em que cada linha é um par.",
        },
        {
          k: "texto",
          text: "Normalizar é aplicar uma pergunta a cada coluna: este valor depende da chave, da chave inteira e só da chave? Se a cidade depende do cliente, ela não mora na ordem. Existe repetição de propósito, e o preço é o melhor exemplo: o preço de hoje pertence ao produto, e o preço cobrado pertence ao item vendido. São dois fatos, que só por coincidência começam iguais.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "coluna-no-lugar-errado",
            kind: "achar-linha",
            level: "aquecimento",
            title: "A coluna que vai divergir",
            prompt:
              "Nesta tabela há uma coluna que repete um fato de outra tabela e um dia vai ficar diferente dele. Marque a linha.",
            lang: "sql",
            code: "CREATE TABLE ordem (\n  id INTEGER PRIMARY KEY,\n  cliente_id INTEGER NOT NULL REFERENCES cliente(id),\n  cliente_telefone TEXT NOT NULL,\n  aberta_em DATE NOT NULL,\n  valor_cobrado NUMERIC(10, 2) NOT NULL\n);",
            lines: [4],
            hints: [
              "Para cada coluna, pergunte: se este valor mudar no mundo real, quantas linhas eu preciso corrigir?",
              "Uma delas depende do cliente, não da ordem. O `cliente_id` já leva até ela.",
            ],
            explain:
              "O telefone é um fato sobre o cliente. Com o `cliente_id` na ordem, uma junção sempre encontra o número atual. O `valor_cobrado` fica: ele registra o que foi combinado naquele dia e não deve mudar quando a tabela de preços mudar.",
          },
        },
      ],
    },
    {
      id: "o-banco-recusa",
      title: "O banco recusa dado errado",
      covers: ["be-sql-e-modelagem--restricoes", "be-sql-e-modelagem--tipos-de-dados"],
      blocks: [
        {
          k: "texto",
          text: "A aplicação confere se o valor é positivo antes de salvar. Ótimo, até alguém rodar um script de correção direto no banco, ou até duas requisições chegarem juntas. Restrição é a regra escrita no próprio banco: ela vale para qualquer programa, em qualquer momento, inclusive para o código que ainda não existe.",
        },
        {
          k: "tabela",
          caption: "O que cada restrição impede",
          head: ["Restrição", "Impede"],
          rows: [
            ["`NOT NULL`", "Linha sem um dado que sempre deveria existir"],
            ["`UNIQUE`", "Dois registros com o mesmo valor, como dois clientes com o mesmo e-mail"],
            ["`CHECK (valor > 0)`", "Valor fora da regra"],
            ["`REFERENCES cliente(id)`", "Ordem de um cliente que não existe"],
          ],
        },
        {
          k: "texto",
          text: "A chave estrangeira também decide o que acontece na exclusão. Sem dizer nada, o banco recusa apagar um cliente que tem ordens. Com `ON DELETE CASCADE`, apaga as ordens junto. A segunda opção é prática para itens de uma ordem e perigosa para o histórico de um cliente. Escolha tabela por tabela.",
        },
        {
          k: "pense",
          question:
            "O código faz `SELECT` para ver se o e-mail existe e só insere se não achar nada. Dois cadastros iguais chegam no mesmo instante. O que acontece?",
          answer:
            "Os dois consultam, os dois não acham nada, os dois inserem. A consulta anterior melhora a mensagem de erro, mas quem garante a regra é o `UNIQUE`: um dos `INSERT` falha, e a aplicação trata essa falha.",
        },
        {
          k: "texto",
          text: "O tipo da coluna é outra defesa. No PostgreSQL, dinheiro é `numeric`, porque `real` e `double precision` guardam frações aproximadas e os centavos se perdem na soma. Um instante, como a hora do pagamento, é `timestamptz`. Uma data de calendário, como o aniversário, é `date` e não tem fuso. Texto é `text`, verdadeiro ou falso é `boolean`, e a chave que o banco numera sozinho é `bigint GENERATED ALWAYS AS IDENTITY`. Quando o identificador nasce fora do banco, use `uuid`.",
        },
        {
          k: "aviso",
          tone: "na-pratica",
          title: "O banco desta página",
          text: "Os exercícios rodam SQLite no seu navegador. O SQL é quase o mesmo, mas ele é bem mais frouxo com tipos e não tem `numeric`, `timestamptz` nem `IDENTITY`. Aqui, a chave numérica é `INTEGER PRIMARY KEY` e as datas são texto no formato `2026-03-20`. No último capítulo você sobe um PostgreSQL de verdade.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "pagamento-que-se-defende",
            kind: "codigo",
            runtime: "sql",
            level: "pratica",
            title: "Um pagamento que se defende",
            prompt:
              "Complete a tabela `pagamento` com restrições, para o banco cumprir estas regras:\n- toda linha tem ordem e valor;\n- a ordem existe na tabela `ordem`;\n- o valor é maior que zero;\n- o código do comprovante (`comprovante`) é opcional, mas dois pagamentos nunca têm o mesmo.",
            setup: TABELAS + DADOS,
            starter:
              "CREATE TABLE pagamento (\n  id INTEGER PRIMARY KEY,\n  ordem_id INTEGER,\n  valor INTEGER,\n  comprovante TEXT\n);\n",
            solution:
              "CREATE TABLE pagamento (\n  id INTEGER PRIMARY KEY,\n  ordem_id INTEGER NOT NULL REFERENCES ordem(id),\n  valor INTEGER NOT NULL CHECK (valor > 0),\n  comprovante TEXT UNIQUE\n);\n",
            tests: [
              {
                name: "aceita pagamentos corretos, com e sem comprovante",
                hint: "Alguma restrição está forte demais. `comprovante` pode ficar vazio.",
                expr: "INSERT INTO pagamento (ordem_id, valor, comprovante) VALUES (10, 100, 'A1'), (10, 50, NULL), (12, 80, NULL); SELECT count(*) FROM pagamento",
                rows: [[3]],
              },
              {
                name: "aceita o menor valor permitido, 1",
                hint: "Maior que zero inclui o 1.",
                expr: "INSERT OR IGNORE INTO pagamento (ordem_id, valor) VALUES (10, 1); SELECT count(*) FROM pagamento",
                rows: [[1]],
              },
              {
                name: "recusa valor zero ou negativo",
                hint: "Uma regra sobre o valor da própria linha é `CHECK`.",
                expr: "INSERT OR IGNORE INTO pagamento (ordem_id, valor) VALUES (10, 0), (10, -5); SELECT count(*) FROM pagamento",
                rows: [[0]],
              },
              {
                name: "recusa linha sem ordem ou sem valor",
                hint: "`CHECK` deixa passar `NULL`. Quem obriga a preencher é `NOT NULL`.",
                expr: "INSERT OR IGNORE INTO pagamento (ordem_id, valor) VALUES (NULL, 10), (10, NULL); SELECT count(*) FROM pagamento",
                rows: [[0]],
              },
              {
                name: "recusa comprovante repetido",
                expr: "INSERT OR IGNORE INTO pagamento (ordem_id, valor, comprovante) VALUES (10, 10, 'A1'), (12, 20, 'A1'); SELECT count(*) FROM pagamento",
                rows: [[1]],
              },
              {
                name: "`ordem_id` aponta para o `id` de `ordem`",
                hint: "É a palavra `REFERENCES`, com a tabela e a coluna que identifica a ordem.",
                expr: `SELECT "table", "from", coalesce("to", 'id') FROM pragma_foreign_key_list('pagamento')`,
                rows: [["ordem", "ordem_id", "id"]],
              },
            ],
            hints: [
              "São quatro regras e quatro palavras da tabela lá em cima. Cada uma vai no fim da linha da coluna.",
              "`valor` precisa de duas: uma para existir e outra para ser positivo.",
              "`ordem_id INTEGER NOT NULL REFERENCES ordem(id)` e `valor INTEGER NOT NULL CHECK (valor > 0)`.",
            ],
            explain:
              "`CHECK` só reprova o que é falso, e `NULL > 0` é desconhecido. Por isso o valor precisa também de `NOT NULL`. Já `UNIQUE` aceita vários `NULL`, porque dois desconhecidos não são iguais: é o comportamento certo para um campo opcional.",
          },
        },
      ],
    },
    {
      id: "juntar-sem-errar",
      title: "Juntar sem perder nem multiplicar",
      covers: ["be-sql-e-modelagem--juncoes"],
      blocks: [
        {
          k: "texto",
          text: "Uma junção forma pares: para cada linha da esquerda, procura na direita as linhas em que a condição do `ON` é verdadeira. O `INNER JOIN` devolve só os pares formados. O `LEFT JOIN` devolve também as linhas da esquerda que ficaram sem par, com `NULL` nas colunas da direita. Ele existe para responder perguntas sobre ausência, como qual cliente ainda não abriu ordem.",
        },
        {
          k: "comparacao",
          left: {
            title: "Filtro no `WHERE`",
            verdict: "evite",
            text: "A Carla não tem ordem, então `status` dela é `NULL`. O `WHERE` descarta a linha e o `LEFT` virou `INNER`.",
            code: {
              lang: "sql",
              code: "SELECT c.nome, o.id\nFROM cliente c\nLEFT JOIN ordem o ON o.cliente_id = c.id\nWHERE o.status = 'concluida'",
            },
          },
          right: {
            title: "Filtro no `ON`",
            verdict: "prefira",
            text: "A condição decide quais ordens formam par. Quem ficou sem par continua no resultado.",
            code: {
              lang: "sql",
              code: "SELECT c.nome, o.id\nFROM cliente c\nLEFT JOIN ordem o ON o.cliente_id = c.id\n  AND o.status = 'concluida'",
            },
          },
        },
        {
          k: "texto",
          text: "Agora o caso da abertura. A ordem 10 tem dois itens, de 90 e 60. Ela também tem dois pagamentos. Se você junta `ordem` com `item` e com `pagamento` na mesma consulta, cada item encontra cada pagamento: são quatro linhas, e a soma dos itens dá 300 em vez de 150. Toda junção com o lado dos muitos multiplica linhas, e duas junções dessas na mesma consulta multiplicam uma pela outra.",
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "`DISTINCT` não conserta soma",
          text: "`SUM(DISTINCT valor)` parece resolver, mas apaga também dois itens diferentes que custam o mesmo. O conserto é resumir cada lado antes de juntar, ou fazer uma soma por vez. Para conferir, conte as linhas da consulta sem o `GROUP BY` e compare com o que você esperava.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "todos-os-clientes",
            kind: "codigo",
            runtime: "sql",
            level: "pratica",
            title: "Ninguém some do relatório",
            prompt:
              "Liste todos os clientes com a quantidade de ordens concluídas de cada um, em duas colunas: `nome` e `concluidas`. Quem não tem nenhuma aparece com 0. Ordene por nome.",
            setup: TABELAS + DADOS,
            starter:
              "SELECT c.nome, COUNT(*) AS concluidas\nFROM cliente c\nJOIN ordem o ON o.cliente_id = c.id\nWHERE o.status = 'concluida'\nGROUP BY c.id\nORDER BY c.nome;\n",
            solution:
              "SELECT c.nome, COUNT(o.id) AS concluidas\nFROM cliente c\nLEFT JOIN ordem o ON o.cliente_id = c.id\n  AND o.status = 'concluida'\nGROUP BY c.id\nORDER BY c.nome;\n",
            tests: [
              {
                name: "Ana, Bruno e Carla aparecem, com 2, 0 e 0",
                hint: "Se alguém sumiu, veja o tipo da junção e onde está o filtro. Se apareceu 1 onde devia ser 0, veja o que o `COUNT` conta.",
                rows: [
                  ["Ana", 2],
                  ["Bruno", 0],
                  ["Carla", 0],
                ],
                ordered: true,
              },
              {
                name: "continua certo com clientes novos, um deles com nome repetido",
                hint: "Dois clientes chamados Bruno são duas linhas: agrupe pelo `id`. E a ordem é a do nome, não a do cadastro.",
                stdin:
                  "INSERT INTO cliente VALUES (4, 'Alice'), (5, 'Bruno'); INSERT INTO ordem VALUES (14, 3, '2026-04-09', 'concluida')",
                rows: [
                  ["Alice", 0],
                  ["Ana", 2],
                  ["Bruno", 0],
                  ["Bruno", 0],
                  ["Carla", 1],
                ],
                ordered: true,
              },
            ],
            hints: [
              "Para manter quem não tem par, a junção precisa ser `LEFT`.",
              "O filtro do `status` faz parte da condição de junção, não do `WHERE`.",
              "`COUNT(*)` conta a linha mesmo quando a ordem é `NULL`. Conte `o.id`.",
            ],
            explain:
              "Foram três mudanças, e cada uma sozinha ainda daria número errado. A linha da Carla existe no resultado com a ordem vazia: `COUNT(*)` contaria 1, e `COUNT(o.id)` ignora o `NULL` e dá 0.",
          },
        },
      ],
    },
    {
      id: "grupos-e-nulos",
      title: "Resumir grupos e lidar com o desconhecido",
      covers: ["be-sql-e-modelagem--agregacao", "be-sql-e-modelagem--nulos"],
      blocks: [
        {
          k: "texto",
          text: "`GROUP BY` junta linhas com o mesmo valor e devolve uma linha por grupo. Para entender o que pode ir em cada cláusula, guarde a ordem em que o banco avalia a consulta, que não é a ordem em que você escreve.",
        },
        {
          k: "lista",
          ordered: true,
          items: [
            "`FROM` e `JOIN`: monta as linhas.",
            "`WHERE`: descarta linhas, uma a uma. Ainda não existe grupo.",
            "`GROUP BY`: forma os grupos.",
            "`HAVING`: descarta grupos. Aqui `SUM` e `COUNT` já existem.",
            "`SELECT`: calcula as colunas e dá os apelidos.",
            "`ORDER BY` e `LIMIT`: ordena e corta.",
          ],
        },
        {
          k: "texto",
          text: "É por isso que `WHERE SUM(valor) > 100` dá erro e `HAVING SUM(valor) > 100` funciona. Para contar partes de um grupo na mesma linha, use `FILTER`: `COUNT(*) FILTER (WHERE status = 'aberta')` conta só as abertas, ao lado do total.",
        },
        {
          k: "texto",
          text: "`NULL` quer dizer desconhecido. Perguntar se um desconhecido é igual a 5 tem uma terceira resposta: não sei. Como o `WHERE` só deixa passar o que é verdadeiro, `status = NULL` nunca devolve nada, e o certo é `status IS NULL`. Para trocar o desconhecido por um valor na hora de mostrar, use `COALESCE(desconto, 0)`.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "not-in-com-nulo",
            kind: "numero",
            level: "pratica",
            title: "A lista com um buraco",
            prompt:
              "A tabela `mecanico` tem os ids 1, 2, 3 e 4. A coluna `mecanico_id` da tabela `ordem` tem três linhas: 1, 2 e `NULL`. Quantas linhas devolve `SELECT id FROM mecanico WHERE id NOT IN (SELECT mecanico_id FROM ordem)`?",
            answer: 0,
            tolerance: 0,
            unit: "linhas",
            hints: [
              "Escreva a condição para o mecânico 3: ele precisa ser diferente de 1, de 2 e de `NULL`.",
              '`3 <> NULL` não é verdadeiro nem falso. O que o `WHERE` faz com "não sei"?',
            ],
            explain:
              "Para o mecânico 3, a condição é verdadeiro e verdadeiro e desconhecido, que resulta em desconhecido. Ninguém passa. Um único `NULL` na lista zera o relatório sem erro nenhum. Prefira `NOT EXISTS (SELECT 1 FROM ordem o WHERE o.mecanico_id = m.id)`, que não tem essa armadilha.",
          },
        },
      ],
    },
    {
      id: "etapas-e-janelas",
      title: "Etapas com nome e janelas",
      covers: ["be-sql-e-modelagem--subconsultas-e-ctes", "be-sql-e-modelagem--funcoes-de-janela"],
      blocks: [
        {
          k: "texto",
          text: "Pergunta grande se resolve em etapas. `WITH nome AS (…)` dá nome a uma consulta, e a seguinte a usa como se fosse uma tabela. É o jeito de resumir cada lado antes de juntar, que faltou no relatório da Ana. `WITH RECURSIVE` vai além: a etapa se refere a ela mesma e percorre hierarquias, como uma peça feita de peças. Quando você só quer saber se existe alguma linha, `EXISTS (SELECT 1 …)` responde sem multiplicar nada.",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "O relatório certo: cada soma na sua etapa",
          code: "WITH cobrado AS (\n  SELECT ordem_id, SUM(valor) AS total\n  FROM item\n  GROUP BY ordem_id\n), pago AS (\n  SELECT ordem_id, SUM(valor) AS total\n  FROM pagamento\n  GROUP BY ordem_id\n)\nSELECT c.ordem_id, c.total AS cobrado, COALESCE(p.total, 0) AS pago\nFROM cobrado c\nLEFT JOIN pago p ON p.ordem_id = c.ordem_id;",
          notes: [
            { from: 1, to: 4, text: "Uma linha por ordem, com a soma dos itens." },
            { from: 5, to: 9, text: "Uma linha por ordem, com a soma dos pagamentos." },
            {
              from: 12,
              text: "Um lado tem uma linha por ordem e o outro também: nada se multiplica.",
            },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "ordens-que-nao-fecham",
            kind: "codigo",
            runtime: "sql",
            level: "pratica",
            title: "Quais ordens não fecham?",
            prompt:
              "Todo fim de mês a oficina compara cada ordem com o caixa. Os pagamentos estão na tabela `pagamento`, nas colunas `ordem_id` e `valor`. Liste as ordens em que a soma dos pagamentos é diferente da soma dos itens, em três colunas: `ordem_id`, `cobrado` e `pago`.\n- Toda ordem tem um item ou mais, e pode ter nenhum, um ou vários pagamentos.\n- Ordem sem pagamento aparece com `pago` igual a 0.\n- Comece pelo maior `ordem_id`.\nA consulta do ponto de partida acusa uma ordem que está certa e esquece outra que está errada.",
            setup: `${TABELAS}CREATE TABLE pagamento (
  id INTEGER PRIMARY KEY,
  ordem_id INTEGER NOT NULL REFERENCES ordem(id),
  valor INTEGER NOT NULL CHECK (valor > 0)
);
${DADOS}INSERT INTO ordem VALUES (14, 3, '2026-04-08', 'concluida');
INSERT INTO item VALUES (105, 14, 'Câmara de ar', 25), (106, 14, 'Montagem', 35);
INSERT INTO pagamento VALUES
  (1, 10, 100),
  (2, 10, 50),
  (3, 11, 120),
  (4, 13, 10),
  (5, 13, 15),
  (6, 14, 60);
`,
            starter:
              "SELECT i.ordem_id, SUM(i.valor) AS cobrado, SUM(p.valor) AS pago\nFROM item i\nJOIN pagamento p ON p.ordem_id = i.ordem_id\nGROUP BY i.ordem_id\nHAVING SUM(i.valor) <> SUM(p.valor)\nORDER BY i.ordem_id DESC;\n",
            solution:
              "WITH cobrado AS (\n  SELECT ordem_id, SUM(valor) AS total\n  FROM item\n  GROUP BY ordem_id\n), pago AS (\n  SELECT ordem_id, SUM(valor) AS total\n  FROM pagamento\n  GROUP BY ordem_id\n)\nSELECT c.ordem_id, c.total AS cobrado, COALESCE(p.total, 0) AS pago\nFROM cobrado c\nLEFT JOIN pago p ON p.ordem_id = c.ordem_id\nWHERE c.total <> COALESCE(p.total, 0)\nORDER BY c.ordem_id DESC;\n",
            tests: [
              {
                name: "aparecem só as ordens que não fecham, com o cobrado e o pago certos",
                hint: "Se a 14 apareceu com 120, um pagamento foi somado uma vez para cada item. Se a 12 sumiu, veja o tipo da junção e o que a comparação faz com `NULL`.",
                rows: [
                  [13, 30, 25],
                  [12, 80, 0],
                ],
                ordered: true,
              },
              {
                name: "dois itens do mesmo preço contam os dois, e quem pagou a mais também aparece",
                hint: "`SUM(DISTINCT valor)` apaga valores iguais. E diferente vale para os dois lados: a mais e a menos.",
                stdin:
                  "INSERT INTO ordem VALUES (15, 2, '2026-04-10', 'aberta'); INSERT INTO item VALUES (107, 15, 'Pastilha', 40), (108, 15, 'Pastilha', 40); INSERT INTO pagamento VALUES (7, 15, 50), (8, 15, 50)",
                rows: [
                  [15, 80, 100],
                  [13, 30, 25],
                  [12, 80, 0],
                ],
                ordered: true,
              },
            ],
            hints: [
              "Faça uma etapa para a soma dos itens e outra para a soma dos pagamentos. Cada uma sai com uma linha por ordem.",
              "Parta da etapa dos itens com `LEFT JOIN`, para a ordem sem pagamento continuar na lista.",
              "`NULL` não é diferente de 80, é desconhecido. Compare com `COALESCE(p.total, 0)`.",
            ],
            explain:
              "A junção direta multiplicava: a ordem 14, com dois itens e um pagamento de 60, saía com 120 pagos. Esta consulta é a prova que faltou na abertura. Se ela volta vazia, o que foi cobrado e o que entrou no caixa batem, ordem por ordem.",
          },
        },
        {
          k: "texto",
          text: "`GROUP BY` engole as linhas. Às vezes você quer o resumo e as linhas: a ordem e a posição dela entre as ordens do mesmo cliente. Isso é função de janela. `OVER (PARTITION BY cliente_id ORDER BY aberta_em)` descreve o conjunto de linhas que cada linha enxerga. `ROW_NUMBER()` numera, `RANK()` dá a mesma posição aos empates, `LAG(valor)` olha a linha anterior e `SUM(valor)` com `ORDER BY` vira soma acumulada.",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "Dias entre uma ordem e a anterior do mesmo cliente",
          code: "SELECT cliente_id, aberta_em,\n  LAG(aberta_em) OVER (\n    PARTITION BY cliente_id ORDER BY aberta_em\n  ) AS anterior\nFROM ordem;",
          notes: [
            {
              from: 2,
              to: 4,
              text: "Para a primeira ordem de cada cliente não há anterior, e o resultado é `NULL`.",
            },
          ],
        },
        {
          k: "texto",
          text: "Uma janela é calculada depois do `WHERE` e do `GROUP BY`, então não dá para filtrar por ela na mesma consulta. Para ficar só com a primeira de cada grupo, numere em uma etapa e filtre na seguinte.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "ultima-ordem",
            kind: "codigo",
            runtime: "sql",
            level: "pratica",
            title: "A última ordem de cada cliente",
            prompt:
              "Devolva a ordem mais recente de cada cliente que tem ordem, em três colunas: `cliente_id`, `id` da ordem e `aberta_em`. Ordene por `cliente_id`. A numeração já está pronta na etapa `numerada`: falta corrigir a janela e filtrar.",
            setup: TABELAS + DADOS,
            starter:
              "WITH numerada AS (\n  SELECT cliente_id, id, aberta_em,\n    ROW_NUMBER() OVER (ORDER BY aberta_em) AS posicao\n  FROM ordem\n)\nSELECT cliente_id, id, aberta_em\nFROM numerada\nORDER BY cliente_id;\n",
            solution:
              "WITH numerada AS (\n  SELECT cliente_id, id, aberta_em,\n    ROW_NUMBER() OVER (PARTITION BY cliente_id ORDER BY aberta_em DESC) AS posicao\n  FROM ordem\n)\nSELECT cliente_id, id, aberta_em\nFROM numerada\nWHERE posicao = 1\nORDER BY cliente_id;\n",
            tests: [
              {
                name: "uma linha por cliente, com a data mais recente",
                hint: "A contagem precisa recomeçar em cada cliente e partir da data mais nova.",
                rows: [
                  [1, 13, "2026-04-05"],
                  [2, 12, "2026-03-21"],
                ],
                ordered: true,
              },
              {
                name: "continua certo quando chegam ordens novas",
                stdin:
                  "INSERT INTO ordem VALUES (14, 3, '2026-04-10', 'aberta'), (15, 2, '2026-04-11', 'aberta'), (16, 2, '2026-01-02', 'concluida')",
                rows: [
                  [1, 13, "2026-04-05"],
                  [2, 15, "2026-04-11"],
                  [3, 14, "2026-04-10"],
                ],
                ordered: true,
              },
            ],
            hints: [
              "`PARTITION BY` diz em que grupo a contagem recomeça.",
              "Com `ORDER BY aberta_em DESC`, a mais recente recebe o número 1.",
              "Depois é só `WHERE posicao = 1` na consulta de fora.",
            ],
            explain:
              "Numerar por grupo e filtrar na etapa seguinte resolve pedidos como o maior, o último ou os três primeiros de cada grupo. Trocando `= 1` por `<= 3`, você tem os três últimos sem mudar mais nada.",
          },
        },
      ],
    },
    {
      id: "na-sua-maquina",
      title: "Leve para a sua máquina",
      covers: ["be-sql-e-modelagem--postgresql-em-conteiner"],
      blocks: [
        {
          k: "texto",
          text: "O SQLite desta página ensina a linguagem. No trabalho você vai encontrar PostgreSQL, com tipos rígidos, usuários e acesso simultâneo. Com o Docker instalado, ele sobe em um comando, isolado do resto do computador.",
        },
        {
          k: "terminal",
          title: "PostgreSQL em contêiner",
          lines: [
            {
              cmd: "docker run --name pg -e POSTGRES_PASSWORD=dev -p 127.0.0.1:5432:5432 -v pgdados:/var/lib/postgresql -d postgres",
            },
            { cmd: "docker logs pg" },
            { cmd: "docker exec -it pg psql -U postgres" },
          ],
        },
        {
          k: "texto",
          text: "`-p 127.0.0.1:5432:5432` abre a porta só para o seu computador, não para a rede do café. `-v pgdados:…` guarda os dados num volume, fora do contêiner: `docker rm -f pg` apaga o contêiner e os dados continuam lá para o próximo. Se a imagem for da versão 17 ou anterior, monte o volume em `/var/lib/postgresql/data`. Quando algo não subir, a resposta costuma estar no `docker logs pg`.",
        },
        {
          k: "texto",
          text: "Dentro do `psql`, `\\d` lista as tabelas, `\\d ordem` mostra as colunas com as restrições e `\\q` sai. Recrie as três tabelas da oficina com os tipos do PostgreSQL e gere volume: `INSERT INTO cliente (nome) SELECT 'Cliente ' || n FROM generate_series(1, 50000) AS n`. Com cinquenta mil linhas você começa a sentir a diferença entre uma consulta boa e uma ruim.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "tipos-da-oficina",
            kind: "associar",
            level: "aquecimento",
            title: "O tipo de cada dado",
            prompt:
              "Você está recriando a oficina no PostgreSQL. Ligue cada dado ao tipo que evita problema no futuro.",
            pairs: [
              { left: "Valor cobrado por um item", right: "`numeric(10, 2)`" },
              { left: "Momento em que o pagamento caiu", right: "`timestamptz`" },
              { left: "Aniversário do cliente", right: "`date`" },
              {
                left: "Chave que o banco numera sozinho",
                right: "`bigint GENERATED ALWAYS AS IDENTITY`",
              },
              { left: "Identificador gerado no celular, sem internet", right: "`uuid`" },
            ],
            hints: [
              "Separe instante de data: um acontece no mesmo momento no mundo inteiro, o outro é um dia no calendário.",
              "Quem gera a chave? O banco pode numerar. O celular sem internet precisa de um valor que não se repita em lugar nenhum.",
            ],
            explain:
              "Tipo errado cobra depois: centavos que somem com ponto flutuante, aniversário que muda de dia por causa do fuso, chave repetida quando dois celulares sincronizam. Trocar o tipo de uma coluna cheia é bem mais caro que acertar agora.",
          },
        },
      ],
    },
  ],
  challenge: {
    id: "relatorio-da-oficina",
    kind: "codigo",
    runtime: "sql",
    level: "desafio",
    title: "O relatório que fecha com o caixa",
    prompt:
      "Monte uma linha por cliente e mês em que ele pagou algo, com quatro colunas:\n- `nome`: o nome do cliente;\n- `mes`: o ano e o mês do pagamento, como `2026-03`;\n- `recebido`: a soma dos pagamentos daquele mês;\n- `acumulado`: tudo o que o cliente pagou até aquele mês, com ele incluído.\nPagamento de ordem cancelada não conta. Ordene por `nome` e, dentro do nome, por `mes`. A função `substr(texto, 1, 7)` devolve os sete primeiros caracteres.",
    setup: `${TABELAS}CREATE TABLE pagamento (
  id INTEGER PRIMARY KEY,
  ordem_id INTEGER NOT NULL REFERENCES ordem(id),
  pago_em TEXT NOT NULL,
  valor INTEGER NOT NULL CHECK (valor > 0)
);
${DADOS}INSERT INTO pagamento VALUES
  (1, 10, '2026-03-02', 100),
  (2, 10, '2026-04-01', 50),
  (3, 11, '2026-03-20', 120),
  (4, 12, '2026-03-28', 80),
  (5, 13, '2026-04-06', 30);
`,
    starter:
      "WITH por_mes AS (\n  -- uma linha por cliente e mês, com a soma recebida\n  SELECT o.cliente_id, substr(p.pago_em, 1, 7) AS mes, p.valor AS recebido\n  FROM pagamento p\n  JOIN ordem o ON o.id = p.ordem_id\n)\nSELECT c.nome, m.mes, m.recebido, m.recebido AS acumulado\nFROM por_mes m\nJOIN cliente c ON c.id = m.cliente_id\nORDER BY c.nome, m.mes;\n",
    solution:
      "WITH por_mes AS (\n  SELECT o.cliente_id, substr(p.pago_em, 1, 7) AS mes, SUM(p.valor) AS recebido\n  FROM pagamento p\n  JOIN ordem o ON o.id = p.ordem_id\n  WHERE o.status <> 'cancelada'\n  GROUP BY o.cliente_id, substr(p.pago_em, 1, 7)\n)\nSELECT c.nome, m.mes, m.recebido,\n  SUM(m.recebido) OVER (PARTITION BY m.cliente_id ORDER BY m.mes) AS acumulado\nFROM por_mes m\nJOIN cliente c ON c.id = m.cliente_id\nORDER BY c.nome, m.mes;\n",
    tests: [
      {
        name: "Ana: 100 em março e 80 em abril, com 180 acumulado",
        hint: "Se apareceram duas linhas de abril para a Ana, falta agrupar. Se março deu 220, a ordem cancelada entrou.",
        rows: [
          ["Ana", "2026-03", 100, 100],
          ["Ana", "2026-04", 80, 180],
          ["Bruno", "2026-03", 80, 80],
        ],
        ordered: true,
      },
      {
        name: "o acumulado não mistura clientes e atravessa os meses",
        stdin:
          "INSERT INTO cliente VALUES (4, 'Alice'); INSERT INTO ordem VALUES (14, 3, '2026-02-01', 'aberta'), (15, 4, '2026-04-01', 'aberta'); INSERT INTO pagamento VALUES (6, 14, '2026-02-10', 25), (7, 14, '2026-05-10', 40), (8, 12, '2026-05-02', 20), (9, 12, '2026-05-30', 5), (10, 15, '2026-04-01', 9)",
        hint: "O acumulado é uma soma com janela: uma partição por cliente, em ordem de mês. No resultado, as linhas saem pelo nome.",
        rows: [
          ["Alice", "2026-04", 9, 9],
          ["Ana", "2026-03", 100, 100],
          ["Ana", "2026-04", 80, 180],
          ["Bruno", "2026-03", 80, 80],
          ["Bruno", "2026-05", 25, 105],
          ["Carla", "2026-02", 25, 25],
          ["Carla", "2026-05", 40, 65],
        ],
        ordered: true,
      },
      {
        name: "dois clientes com o mesmo nome não se misturam",
        stdin:
          "INSERT INTO cliente VALUES (9, 'Bruno'); INSERT INTO ordem VALUES (15, 9, '2026-06-01', 'aberta'); INSERT INTO pagamento VALUES (10, 15, '2026-06-01', 7)",
        hint: "Quem identifica o cliente é o `id`. Agrupe e particione por ele, não pelo nome.",
        rows: [
          ["Ana", "2026-03", 100, 100],
          ["Ana", "2026-04", 80, 180],
          ["Bruno", "2026-03", 80, 80],
          ["Bruno", "2026-06", 7, 7],
        ],
        ordered: true,
      },
    ],
    hints: [
      "Resolva a etapa `por_mes` primeiro e execute só ela: precisa sair uma linha por cliente e mês.",
      "Nela faltam o filtro da ordem cancelada, a soma e o `GROUP BY` com cliente e mês.",
      "Fora dela, o acumulado é `SUM(m.recebido) OVER (PARTITION BY m.cliente_id ORDER BY m.mes)`.",
    ],
    explain:
      "Você resumiu antes de juntar e só depois acumulou, então cada pagamento foi contado uma vez. Para provar no trabalho, faça uma segunda conta independente: `SELECT SUM(valor)` dos pagamentos válidos precisa dar o mesmo que a soma da coluna `recebido`. Relatório que não tem essa prova é palpite.",
  },
  recap: [
    "Cada fato mora em um lugar. A chave estrangeira leva até ele.",
    "Restrição no banco vale para qualquer programa e resiste a duas requisições no mesmo instante.",
    "Filtro da tabela da direita vai no `ON`, senão o `LEFT JOIN` perde quem ficou sem par.",
    "Junção com muitos multiplica linhas: resuma cada lado em uma etapa antes de somar.",
    "`NULL` é desconhecido: use `IS NULL`, `COALESCE` e `NOT EXISTS` no lugar de `NOT IN`.",
    "Janela resume sem engolir as linhas, e o filtro sobre ela fica na etapa seguinte.",
  ],
};
