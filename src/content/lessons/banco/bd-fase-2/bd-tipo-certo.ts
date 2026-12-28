import type { Lesson } from "@/domain/lesson";

const PARTILHA = `CREATE TABLE pagamento (id INTEGER PRIMARY KEY, total_centavos INTEGER NOT NULL, partes INTEGER NOT NULL);
CREATE TABLE cota (pagamento_id INTEGER NOT NULL REFERENCES pagamento(id), ordem INTEGER NOT NULL, apicultor TEXT NOT NULL, PRIMARY KEY (pagamento_id, ordem));
INSERT INTO pagamento VALUES (1, 10000, 3), (2, 900, 2);
INSERT INTO cota VALUES (1, 1, 'Zefa'), (1, 2, 'Nonato'), (1, 3, 'Iraci'), (2, 1, 'Zefa'), (2, 2, 'Raimundo');`;

/**
 * Grava uma linha certa e as erradas, e conta as que valem. O `OR IGNORE` pula o que fere o `CHECK`,
 * mas não o que fere referência: por isso a conferência fica desligada e se pergunta depois quem a fere.
 */
const soEntraOCerto = (erradas: string) =>
  `PRAGMA foreign_keys = OFF; INSERT OR IGNORE INTO tambor (id, situacao) VALUES (1, 'cheio'), ${erradas}; SELECT COUNT(*) FROM tambor WHERE rowid NOT IN (SELECT rowid FROM pragma_foreign_key_check('tambor'))`;

export const lesson: Lesson = {
  topicId: "bd-tipo-certo",
  opening:
    "Quarta, 22h30, Dito descarrega dois tambores em Picos e a balança grava a pesagem. Na manhã seguinte o relatório de quarta não tem nada dele. Está tudo no de quinta. O programa que grava roda num servidor em outro fuso, onde já passava da meia-noite, e a coluna guardou aquele relógio sem dizer de onde era. O defeito tem o tamanho de duas letras no `CREATE TABLE`. Que letras são essas?",
  goal: "No fim você escolhe o tipo de cada coluna pelo valor errado que ele barra, divide dinheiro sem perder centavo, separa instante de dia de calendário e decide como guardar uma lista de opções.",
  chapters: [
    {
      id: "o-erro-que-ele-barra",
      title: "Escolha pelo erro que ele barra",
      covers: ["bd-tipo-certo--primeira-regra", "bd-tipo-certo--unidade-no-nome"],
      blocks: [
        {
          k: "texto",
          text: "Um tipo faz três coisas: decide o que entra, como se compara e que conta é possível. Por isso a pergunta útil diante de cada coluna é: que valor errado eu quero que o banco recuse sozinho, às dez da noite, sem ninguém olhando? No PostgreSQL, `int` recusa conversa e `date` conhece o calendário:",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "Duas recusas que você ganha de graça",
          code: `INSERT INTO prova (colmeias) VALUES ('uns 40');
INSERT INTO prova (colhido_em) VALUES ('2026-02-30');`,
          output: `ERROR:  invalid input syntax for type integer: "uns 40"
ERROR:  date/time field value out of range: "2026-02-30"`,
        },
        {
          k: "texto",
          text: "Guardar tudo como `text` aceita os dois e empurra a conferência para cada consulta futura. O SQLite desta página é mais permissivo que o PostgreSQL. Numa tabela comum, ele guarda `'uns 40'` numa coluna `INT` e aceita 30 de fevereiro. Os exercícios que rodam aqui não mostram essas recusas; no laboratório, mostram.",
        },
        {
          k: "texto",
          text: "Uma coisa nenhum tipo sabe: se 40 é quilo, saca ou litro. Quem diz é o nome da coluna. `peso` convida cada um a digitar na unidade da sua balança. `quilos` não deixa dúvida, e `centavos` também não. Quando o nome ficaria comprido, o PostgreSQL guarda a explicação junto da tabela: `COMMENT ON COLUMN cuidado.parte IS 'por cento do mel'`.",
        },
        {
          k: "texto",
          text: "O tipo também muda a conversa com quem usa os dados. Uma coluna `date` responde sozinha quantos dias se passaram, ordena por calendário e entra num filtro de período. O mesmo dia escrito como `'11/03/2026'` num texto não faz nada disso, e o vizinho que digita o mês primeiro grava um dia que existe e está errado.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "quanto-e-quarenta",
            title: "Quanto é quarenta?",
            level: "aquecimento",
            prompt:
              "Um programa novo vai gravar nesta tabela, e quem o escreve só tem o `CREATE TABLE` para ler. Marque as duas colunas em que ele não tem como saber a unidade do número.",
            lang: "sql",
            code: `CREATE TABLE secagem (
  id int GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  lote_id int NOT NULL REFERENCES lote(id),
  comecou_em timestamptz NOT NULL,
  tempo int NOT NULL,
  temperatura_celsius numeric(4,1) NOT NULL,
  umidade_por_cento numeric(4,1) NOT NULL,
  carga numeric(6,1) NOT NULL,
  bandejas int NOT NULL
);`,
            lines: [5, 8],
            hints: [
              "Leia cada número em voz alta com o nome da coluna: “tempo 40”. Quarenta o quê?",
              "Contagem não precisa de unidade: 12 bandejas são 12 bandejas.",
            ],
            explain:
              "`tempo` pode ser minuto ou hora, e `carga` pode ser quilo ou grama. `minutos` e `carga_quilos` resolvem. O tipo está certo nas duas, e o defeito passaria por todas as recusas do banco.",
          },
        },
      ],
    },
    {
      id: "exato-ou-aproximado",
      title: "Exato ou aproximado",
      covers: ["bd-tipo-certo--exato-ou-aproximado"],
      blocks: [
        {
          k: "texto",
          text: "Para número com vírgula há duas famílias. `numeric` guarda em decimal, como você escreve no papel, e é exato. `real` e `double precision` (que também atende por `float8`) guardam em binário, e nele um décimo não tem fim, assim como um terço não tem fim em decimal. O banco corta em algum ponto. A diferença é minúscula, até você somar:",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "Mil pesagens de 0,1 quilo",
          code: `CREATE TABLE soma (v real, n numeric(6,1));
INSERT INTO soma SELECT 0.1, 0.1 FROM generate_series(1, 1000);
SELECT sum(v) AS aproximado, sum(n) AS exato FROM soma;`,
          output: ` aproximado | exato
------------+-------
   99.99905 | 100.0
(1 row)`,
        },
        {
          k: "texto",
          text: "O aproximado tem o seu lugar. A temperatura que um sensor mede a cada segundo já vem com erro maior que esse, e a conta em binário é rápida. Para o que se soma, se confere e se paga, use o exato.",
        },
        {
          k: "texto",
          text: "Em `numeric(p,s)`, `p` é o total de algarismos e `s`, quantos ficam depois da vírgula. `numeric(6,1)` tem cinco antes e um depois: vai até 99999,9. O que passa disso é recusado, com `numeric field overflow`. Já a casa que sobra é arredondada sem aviso nenhum, e 42,55 entra como 42,6. Se os centésimos importam, a coluna precisa ter lugar para eles. Sem os parênteses, `numeric` guarda as casas que vierem.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "o-maior-que-cabe",
            title: "O maior que cabe",
            level: "aquecimento",
            prompt:
              "A umidade do mel vai numa coluna `numeric(5,2)`. Qual é o maior número que cabe nela?",
            answer: 999.99,
            tolerance: 0,
            unit: "%",
            hints: [
              "O 5 conta todos os algarismos, inclusive os que vêm depois da vírgula.",
              "Dois ficam depois da vírgula. Quantos sobram para antes?",
            ],
            explain:
              "Três antes e dois depois: 999,99. É uma confusão comum ler `(5,2)` como “cinco antes e dois depois”. Para umidade sobra espaço, já que ela não passa de 100. O tipo aceita 800, e recusar isso é tarefa de uma regra.",
          },
        },
        {
          k: "texto",
          text: "As duas famílias também arredondam diferente quando o número está bem no meio. Em `numeric`, `round(2.5)` dá 3: o meio sobe. Em `double precision`, dá 2: o meio vai para o par mais próximo. O mesmo relatório, calculado nos dois tipos, discorda sem que nenhum esteja quebrado.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            id: "a-mesma-conta-em-dois-tipos",
            title: "A mesma conta em dois tipos",
            level: "pratica",
            prompt:
              "As quatro consultas rodam no PostgreSQL, em que `f` quer dizer falso e `t`, verdadeiro. Escreva as quatro respostas, uma por linha. O 0,8 em binário não coincide com a soma das outras duas parcelas.",
            lang: "sql",
            code: `SELECT 0.7::numeric + 0.1::numeric = 0.8::numeric;
SELECT 0.7::float8 + 0.1::float8 = 0.8::float8;
SELECT round(4.5::numeric);
SELECT round(4.5::float8);`,
            accept: ["t\nf\n5\n4"],
            hints: [
              "Uma família faz a conta como no papel. Qual?",
              "O 4,5 está entre 4 e 5. Um tipo sobe, o outro procura o par.",
            ],
            explain:
              "Nunca compare aproximado com `=`. Se tiver de comparar, use uma folga: `abs(a - b) < 0.0001`. E não misture os dois na mesma conta: basta um lado em `float8` para o PostgreSQL levar tudo ao aproximado.",
          },
        },
      ],
    },
    {
      id: "o-centavo-tem-dono",
      title: "O centavo tem dono",
      covers: ["bd-tipo-certo--dinheiro"],
      blocks: [
        {
          k: "texto",
          text: "Para dinheiro restam duas escolhas boas: centavos inteiros, em `int` ou `bigint`, ou `numeric` com duas casas. Ponto flutuante, nunca. Só que o tipo exato não resolve a divisão. Cem reais para três dá 33,33 para cada, e 33,33 vezes três dá 99,99. O centavo que falta não é erro de conta. É uma decisão que ninguém tomou.",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "A parte de cada um e o que sobra",
          code: `WITH p AS (SELECT 10000 AS total, 3 AS partes)
SELECT total / partes AS cada, total % partes AS sobra
FROM p;`,
          notes: [
            {
              from: 2,
              text: "Inteiro dividido por inteiro descarta a fração; `%` devolve o resto.",
            },
          ],
          output: ` cada | sobra
------+-------
 3333 |     1
(1 row)`,
        },
        {
          k: "texto",
          text: "A regra usual distribui a sobra de um em um: as primeiras `total % partes` pessoas recebem um centavo a mais. A sobra é sempre menor que o número de partes, então nunca falta gente para recebê-la. O que precisa ser combinado é a ordem. Pode ser a do cadastro, a do recibo, a que for, desde que esteja escrita e dê sempre o mesmo resultado. Se cada execução sortear, o segundo recibo não bate com o primeiro.",
        },
        {
          k: "texto",
          text: "Entre `int` e `bigint`, faça a conta do maior total. Em centavos, um `int` acaba pouco depois de 21 milhões de reais. Para o frete de uma viagem sobra; para o acumulado de uma cooperativa em dez anos, talvez não. O PostgreSQL tem ainda um tipo `money`, e é melhor deixá-lo quieto: o símbolo e as casas dele dependem de uma configuração do servidor, e não do que está gravado.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "sql",
            id: "centavo-que-nao-some",
            title: "O centavo que não some",
            level: "pratica",
            prompt:
              "Cada `pagamento` (`id`, `total_centavos`, `partes`) é dividido igualmente entre as linhas dele em `cota` (`pagamento_id`, `ordem`, `apicultor`). Tudo em centavos inteiros. Quando a divisão não é exata, os centavos que sobram vão um a um para as primeiras cotas, na sequência da coluna `ordem`, que começa em 1. Devolva três colunas:\n- `pagamento_id`;\n- `ordem`;\n- os centavos daquela cota.\nA soma das cotas tem de dar o total.",
            setup: PARTILHA,
            starter:
              "SELECT c.pagamento_id, c.ordem, ROUND(p.total_centavos * 1.0 / p.partes) AS centavos\nFROM cota c\nJOIN pagamento p ON p.id = c.pagamento_id;\n",
            solution:
              "SELECT c.pagamento_id, c.ordem,\n       p.total_centavos / p.partes\n         + CASE WHEN c.ordem <= p.total_centavos % p.partes THEN 1 ELSE 0 END AS centavos\nFROM cota c\nJOIN pagamento p ON p.id = c.pagamento_id;\n",
            tests: [
              {
                name: "10.000 centavos em três: 3.334, 3.333 e 3.333",
                hint: "`/` entre inteiros dá a parte de cada um; `%` dá o que sobrou.",
                rows: [
                  [1, 1, 3334],
                  [1, 2, 3333],
                  [1, 3, 3333],
                  [2, 1, 450],
                  [2, 2, 450],
                ],
              },
              {
                name: "sobra de dois centavos vai para as duas primeiras, e total menor que as partes também fecha",
                hint: "Compare `ordem` com a sobra: quem tem ordem até ela recebe um a mais.",
                stdin:
                  "DELETE FROM cota; DELETE FROM pagamento; INSERT INTO pagamento VALUES (5, 11, 3), (6, 2, 3); INSERT INTO cota VALUES (5, 1, 'a'), (5, 2, 'b'), (5, 3, 'c'), (6, 1, 'a'), (6, 2, 'b'), (6, 3, 'c')",
                rows: [
                  [5, 1, 4],
                  [5, 2, 4],
                  [5, 3, 3],
                  [6, 1, 1],
                  [6, 2, 1],
                  [6, 3, 0],
                ],
              },
            ],
            hints: [
              "Rode a partida e some as três cotas do pagamento 1. Quanto dá?",
              "A base é `p.total_centavos / p.partes`. A sobra é `p.total_centavos % p.partes`.",
              "`CASE WHEN c.ordem <= sobra THEN 1 ELSE 0 END` entrega um centavo às primeiras.",
            ],
            explain:
              "Dois centavos para três pessoas é o caso que derruba as fórmulas espertas: alguém recebe zero, e a soma ainda fecha. Em uma base real, confira com a consulta que compara a soma das cotas com o total de cada pagamento, e que deve voltar vazia.",
          },
        },
      ],
    },
    {
      id: "que-horas-eram-onde",
      title: "Que horas eram, e onde",
      covers: ["bd-tipo-certo--instante-data-duracao"],
      blocks: [
        {
          k: "texto",
          text: "Agora as duas letras da abertura: `tz`. `timestamptz` guarda um instante, um ponto na linha do tempo igual para o mundo todo, e o mostra no fuso de quem consulta. `timestamp`, sem o `tz`, guarda o desenho de um relógio de parede, sem dizer de que parede. Duas máquinas gravaram a mesma pesagem, a de Dito, no mesmo momento:",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "A mesma pesagem, vista de uma sessão no fuso de São Paulo",
          code: ` servidor |      sem_fuso       |        com_fuso
----------+---------------------+------------------------
 Picos    | 2026-03-11 22:30:00 | 2026-03-11 22:30:00-03
 nuvem    | 2026-03-12 01:30:00 | 2026-03-11 22:30:00-03
(2 rows)`,
          notes: [{ from: 4, text: "A máquina da nuvem estava em UTC, três horas à frente." }],
        },
        {
          k: "texto",
          text: "Na coluna sem fuso há dois dias diferentes para o mesmo fato, e nada na linha permite descobrir qual está certo. Pior: escreva `'2026-03-11 08:00-03'` para uma coluna `timestamp` e o PostgreSQL joga o `-03` fora sem reclamar. O `timestamptz`, apesar do nome, também não guarda o fuso de quem gravou. Ele converte e guarda o instante, em 8 bytes, o mesmo tamanho do outro.",
        },
        {
          k: "tabela",
          caption: "Três perguntas sobre tempo, três tipos",
          head: ["Pergunta", "Tipo", "Exemplo"],
          rows: [
            ["Quando aconteceu?", "`timestamptz`", "a pesagem, o pagamento"],
            ["Que dia está no papel?", "`date`", "nascimento, vencimento do laudo"],
            ["Quanto durou?", "`interval`", "a espera na fila: `02:30:00`"],
          ],
        },
        {
          k: "texto",
          text: "O dia de calendário não tem hora nem fuso, e é bom que não tenha. Quem nasceu em 5 de maio nasceu em 5 de maio em qualquer lugar. Guardado como instante à meia-noite, viraria dia 4 numa sessão mais a oeste. As contas também mudam de tipo: `date` menos `date` dá um número inteiro de dias; instante menos instante dá um `interval`.",
        },
        {
          k: "texto",
          text: "Mês não tem tamanho fixo, e o `interval` sabe disso. Em 31 de janeiro, somar `interval '1 month'` dá 28 de fevereiro em 2026. Somar 30 dias daria 2 de março. Se o contrato diz “todo mês”, escreva mês; se diz “30 dias”, escreva dias. O banco obedece às duas frases, e elas pagam em dias diferentes.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "o-relatorio-de-quarta",
            title: "O relatório de quarta",
            level: "pratica",
            prompt:
              "`pesado_em` já é `timestamptz`. O relatório agrupa por `pesado_em::date` e roda num servidor cuja sessão está em UTC. A pesagem de quarta às 22h30 em Picos ainda aparece na quinta. O que falta?",
            options: [
              {
                text: "Dizer em que fuso se conta o dia: `(pesado_em AT TIME ZONE 'America/Fortaleza')::date`",
                correct: true,
                feedback:
                  "O instante está certo. “Que dia era” depende do lugar, e agora a consulta diz qual, sem depender da sessão.",
              },
              {
                text: "Trocar a coluna para `timestamp`, para que o banco pare de converter o horário gravado",
                correct: false,
                feedback:
                  "Volta ao defeito da abertura: a coluna passaria a guardar o relógio de cada servidor.",
              },
              {
                text: "Somar três horas na gravação, já que o servidor está à frente do horário de Picos",
                correct: false,
                feedback:
                  "Grava um instante falso. Quem ler por outro caminho recebe a pesagem em hora errada.",
              },
              {
                text: "Guardar o dia numa coluna de texto, no formato em que o relatório é impresso",
                correct: false,
                feedback:
                  "Texto aceita 30 de fevereiro e ordena mal. E alguém ainda teria de decidir o dia, no fuso certo.",
              },
            ],
            hints: [
              "O instante gravado está certo ou errado?",
              "Converter para `date` pergunta “que dia era?”. Que dia era onde?",
            ],
            explain:
              "Picos segue o horário de Fortaleza. Escreva o fuso pelo nome do lugar, e não por `-03`, porque países mudam as regras de horário de verão e o nome acompanha. Se o dia do balcão valer como documento, guarde-o também numa coluna `date`.",
          },
        },
      ],
    },
    {
      id: "texto-e-opcoes",
      title: "Texto livre e lista fechada",
      covers: ["bd-tipo-certo--texto", "bd-tipo-certo--lista-de-opcoes"],
      blocks: [
        {
          k: "texto",
          text: "Para texto, comece por `text`. `varchar(n)` é o mesmo texto com um limite, e no PostgreSQL ele não ocupa menos nem anda mais rápido. O limite serve quando é regra do mundo, como a sigla de duas letras do estado. Posto por hábito, vira problema de alguém: numa coluna `varchar(5)`, gravar Raimundo devolve `value too long for type character varying(5)`. Troque o 5 por 50 e o nome barrado será o de uma pessoa com sete sobrenomes.",
        },
        {
          k: "texto",
          text: "Texto também se compara letra por letra. `'Zefa '`, com um espaço no fim, é diferente de `'Zefa'`, e na tela os dois são iguais. Limpe na entrada, com `trim`, que tira os espaços das pontas.",
        },
        {
          k: "texto",
          text: "Situação do tambor não é texto livre. Se a coluna aceita qualquer coisa, em um mês há `vendido`, `Vendido` e `vend.`, e cada relatório conta um deles. Três desenhos fecham a lista:",
        },
        {
          k: "tabela",
          caption: "Três formas de fechar a lista",
          head: ["Forma", "Vai bem quando", "O que custa"],
          rows: [
            [
              "`CHECK (situacao IN (…))`",
              "poucas opções, que mudam raramente",
              "opção nova pede `ALTER TABLE`",
            ],
            [
              "Tipo enumerado, `CREATE TYPE … AS ENUM`",
              "a sequência importa: ordena como foi declarada",
              "aceita opção nova, mas não remove uma antiga",
            ],
            [
              "Tabela de opções, com `REFERENCES`",
              "as pessoas criam opções, ou cada uma tem dados próprios",
              "mais uma tabela, e às vezes uma junção",
            ],
          ],
        },
        {
          k: "texto",
          text: '`CHECK` é uma condição escrita na tabela, ao lado da coluna: o banco a testa a cada gravação e recusa a linha em que ela dá falso. As três formas respondem à grafia errada com uma recusa. O tipo enumerado diz `invalid input value for enum situacao: "Paga"`, porque maiúscula conta. Tirar uma opção dele não tem comando: o PostgreSQL responde `dropping an enum value is not implemented`. Na dúvida, pergunte quem vai criar a próxima opção. Se for você, o `CHECK` basta. Se for o pessoal do depósito, numa tela, é tabela.',
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "sql",
            id: "sem-vend-ponto",
            title: "Sem “vend.”",
            level: "pratica",
            prompt:
              "Crie a tabela `tambor`, com `id` como chave primária e `situacao` obrigatória. A coluna só pode aceitar três valores, com esta grafia: `cheio`, `analisado` e `vendido`. Você escolhe a forma:\n- um `CHECK` na coluna;\n- ou uma tabela de opções, já preenchida, com `REFERENCES`.\nO tipo enumerado existe só no PostgreSQL, e não roda aqui.",
            setup: "",
            starter:
              "CREATE TABLE tambor (\n  id INT PRIMARY KEY,\n  situacao VARCHAR(9) NOT NULL\n);\n",
            solution:
              "CREATE TABLE tambor (\n  id INT PRIMARY KEY,\n  situacao TEXT NOT NULL CHECK (situacao IN ('cheio', 'analisado', 'vendido'))\n);\n",
            tests: [
              {
                name: "as três situações entram, e podem se repetir",
                hint: "Confira a grafia das três. E `situacao` não é única: muitos tambores estão cheios.",
                expr: "INSERT INTO tambor (id, situacao) VALUES (1, 'cheio'), (2, 'analisado'), (3, 'vendido'), (4, 'cheio'); SELECT id, situacao FROM tambor",
                rows: [
                  [1, "cheio"],
                  [2, "analisado"],
                  [3, "vendido"],
                  [4, "cheio"],
                ],
              },
              {
                name: "outra grafia é recusada",
                hint: "`VARCHAR(9)` limita o tamanho. Quem limita os valores é o `CHECK` ou a referência.",
                expr: soEntraOCerto("(2, 'Vendido'), (3, 'CHEIO')"),
                rows: [[1]],
              },
              {
                name: "abreviação é recusada",
                hint: "A lista é fechada: só os três valores.",
                expr: soEntraOCerto("(2, 'vend.'), (3, ''), (4, 'vazio')"),
                rows: [[1]],
              },
              {
                name: "situação em branco é recusada",
                hint: "O `CHECK` deixa o vazio passar. Falta `NOT NULL`.",
                expr: soEntraOCerto("(2, NULL)"),
                rows: [[1]],
              },
              {
                name: "a chave primária é o `id`",
                hint: "`id INT PRIMARY KEY`, como na partida.",
                expr: "SELECT lower(group_concat(name)) FROM pragma_table_info('tambor') WHERE pk > 0",
                rows: [["id"]],
              },
            ],
            hints: [
              "A lista vai entre parênteses, cada valor entre aspas simples.",
              "`CHECK (situacao IN ('cheio', 'analisado', 'vendido'))`, ao lado do `NOT NULL`.",
            ],
            explain:
              "O `VARCHAR(9)` da partida até parece uma proteção, porque nenhum valor certo passa de nove letras. `Vendido` e `vend.` também não passam. Sobre o vazio: uma regra que dá desconhecido não recusa, e o motivo é a mesma lógica de três valores que você viu no `WHERE`.",
          },
        },
      ],
    },
    {
      id: "um-nome-para-a-medida",
      title: "Um nome para a medida, e o preço de trocar",
      covers: ["bd-tipo-certo--dominio", "bd-tipo-certo--tamanho-e-troca"],
      blocks: [
        {
          k: "texto",
          text: "Peso em quilos aparece em entrega, tambor, colheita e venda. Escrever `numeric(6,1)` quatro vezes, com a mesma regra ao lado, é pedir que uma delas saia diferente. Um domínio dá um nome ao par, e daí em diante ele se usa como qualquer tipo:",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "Tipo e regra com um nome só",
          code: `CREATE DOMAIN peso_kg AS numeric(6,1) CHECK (VALUE > 0);
CREATE TABLE tambor (id int, quilos peso_kg);
INSERT INTO tambor VALUES (1, -3);`,
          output: `CREATE DOMAIN
CREATE TABLE
ERROR:  value for domain peso_kg violates check constraint "peso_kg_check"`,
        },
        {
          k: "texto",
          text: "O domínio deixa entrar vazio, então `NOT NULL` continua na tabela, coluna por coluna. E se a regra vale para uma tabela só, um `CHECK` ali é mais fácil de achar. O SQLite não tem domínios: lá, a regra se repete.",
        },
        {
          k: "texto",
          text: "Tipo também é tamanho. `pg_column_size` conta: `int` ocupa 4 bytes, `date` 4, `bigint` 8, `timestamptz` 8 e `uuid` 16. O mesmo UUID guardado em coluna de texto ocupa 37. Em cem linhas ninguém nota. Em milhões, e repetido em cada índice, nota-se.",
        },
        {
          k: "texto",
          text: "E errar agora sai mais caro depois. Trocar texto por número exige que todo valor antigo se converta, e o PostgreSQL só tenta se você disser como, com `USING`. Em `USING peso::numeric`, basta um “42,5” com vírgula para ele parar em `invalid input syntax for type numeric`. Com `USING replace(peso, ',', '.')::numeric`, esse valor passa. Mas a tabela pode ser reescrita inteira, com todo mundo esperando do lado de fora. Como fazer isso com o sistema no ar é assunto de outra fase.",
        },
        {
          k: "texto",
          text: "Se você herdou uma coluna ruim, meça antes de trocar: quantos valores não se convertem, e quais são. Cada um deles é uma pergunta para alguém, e nenhum deve virar zero nem vazio só para o comando passar.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "cada-dado-no-seu-tipo",
            title: "Cada dado no seu tipo",
            level: "pratica",
            prompt:
              "Ligue cada dado da cooperativa ao tipo que barra mais erro sem barrar o que é legítimo.",
            pairs: [
              {
                left: "O momento em que a balança registrou o tambor",
                right: "`timestamptz`",
              },
              {
                left: "O aniversário de quem se associa",
                right: "`date`",
              },
              {
                left: "Leituras de um sensor de temperatura, dez por segundo",
                right: "`real`",
              },
              {
                left: "O frete combinado com o motorista",
                right: "`bigint`, contando centavos",
              },
              {
                left: "As observações que o ajudante escreve no recibo",
                right: "`text`",
              },
            ],
            hints: [
              "Dois são sobre tempo, e só um deles depende do lugar em que você está.",
              "Um dos números já chega com erro de medição. O outro alguém vai conferir no recibo.",
            ],
            explain:
              "Para o frete, `numeric(10,2)` também serviria, e `real` não. Para o sensor, a pergunta é se alguém vai somar e cobrar por aquilo. Se um dia a resposta mudar, o tipo muda junto.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "lacunas",
    id: "a-ficha-da-balanca",
    title: "A ficha da balança",
    level: "desafio",
    prompt:
      "Complete as tabelas no PostgreSQL. Do combinado com a cooperativa:\n- o peso, em quilos, vai até 99999,9, com uma casa, e aparece em várias tabelas;\n- a pesagem é gravada por máquinas em fusos diferentes, e o que importa é o momento;\n- a colheita só tem o dia anotado no papel;\n- o frete é somado e pago, e a unidade aparece no nome da coluna, que é de um tipo inteiro;\n- a espera é quanto tempo o carro ficou na fila;\n- a situação só aceita três valores.",
    lang: "sql",
    template: `CREATE DOMAIN peso_kg AS {{1}} CHECK ({{2}} > 0);

CREATE TABLE pesagem (
  id int GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  pesado_em {{3}} NOT NULL,
  colhido_em {{4}} NOT NULL,
  quilos {{5}} NOT NULL,
  frete_{{6}} int NOT NULL,
  espera {{7}},
  situacao text NOT NULL
    CHECK (situacao {{8}} ('cheio', 'analisado', 'vendido'))
);`,
    blanks: [
      {
        accept: ["numeric(6,1)", "numeric(6, 1)", "decimal(6,1)", "decimal(6, 1)"],
        ignoreCase: true,
      },
      { accept: ["VALUE"], ignoreCase: true },
      { accept: ["timestamptz", "timestamp with time zone"], ignoreCase: true },
      { accept: ["date"], ignoreCase: true },
      { accept: ["peso_kg"], ignoreCase: true },
      { accept: ["centavos", "em_centavos"], ignoreCase: true },
      { accept: ["interval"], ignoreCase: true },
      { accept: ["IN"], ignoreCase: true },
    ],
    hints: [
      "99999,9 tem quantos algarismos ao todo? E quantos depois da vírgula?",
      "Há três colunas de tempo, e cada uma responde a uma pergunta: quando foi, que dia está no papel, quanto durou.",
      "O domínio criado na primeira linha serve para alguma coluna lá embaixo.",
    ],
    explain:
      "Cada lacuna barra um erro que já aconteceu nesta aula: o quilo negativo, a pesagem que mudou de dia, o frete que ninguém sabia se era em reais, o “vend.”. O que a tabela ainda aceita: colheita depois da pesagem, e um peso de 90 toneladas. Essas são regras, e não tipos, e o próximo tópico é sobre elas.",
  },
  recap: [
    "Escolha o tipo perguntando que valor errado ele deve recusar.",
    "Exato para o que se soma e se paga; aproximado para medida que já nasce com erro.",
    "Divida centavos inteiros, e dê a sobra às primeiras cotas, numa ordem combinada.",
    "`timestamptz` para o momento, `date` para o dia do papel, `interval` para a duração.",
    "`text` por padrão, limite só quando for regra, e lista fechada para situação.",
    "A unidade mora no nome da coluna, e trocar o tipo depois custa caro.",
  ],
};
