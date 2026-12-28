import type { Lesson } from "@/domain/lesson";

const RECEBIMENTO = `CREATE TABLE recebimento (
  id INT PRIMARY KEY,
  apicultor TEXT NOT NULL,
  florada TEXT NOT NULL,
  quilos NUMERIC(6,1) NOT NULL,
  umidade NUMERIC(3,1),
  recebido_em DATE NOT NULL,
  pago BOOLEAN NOT NULL
);
INSERT INTO recebimento (id, apicultor, florada, quilos, umidade, recebido_em, pago) VALUES
  (1, 'Zefa', 'marmeleiro', 42.5, 18.2, '2026-03-02', true),
  (2, 'Nonato', 'cipó-uva', 30, NULL, '2026-03-02', false);`;

export const lesson: Lesson = {
  topicId: "bd-primeira-tabela",
  opening:
    "O caderno do balcão de Picos tem uma página em que se lê: “30/2, angico, uns 18, pago”. Trinta de fevereiro não existe, “uns 18” não se soma, e o nome de quem entregou não está lá. Quem escreveu lembrava de tudo na hora e não lembra mais. Você foi chamado para passar o caderno para um banco. O que dá para combinar antes, para que a próxima linha torta seja recusada enquanto a pessoa ainda está na frente do balcão?",
  goal: "No fim você diz numa frase o que é cada linha, escolhe o tipo e as regras de cada coluna, cria a tabela, grava linhas nela e entende a mensagem quando o banco recusa.",
  chapters: [
    {
      id: "a-frase-antes-do-comando",
      title: "A frase antes do comando",
      covers: ["bd-primeira-tabela--o-que-e-uma-linha", "bd-primeira-tabela--nomes"],
      blocks: [
        {
          k: "codigo",
          lang: "texto",
          title: "Uma página do caderno (dados inventados)",
          code: `2/3   Zefa      marmeleiro  42,5    18,2%  pago
2/3   Nonato    cipó-uva    30
9/3   M. Alves  angico      uns 25
30/2            angico      uns 18         pago`,
        },
        {
          k: "texto",
          text: "Antes de escolher colunas, termine a frase “cada linha desta tabela é…”. Aqui: cada linha é um recebimento, o mel de uma florada que um apicultor deixou no balcão num dia. A frase é um filtro. Quilos? Pertence ao recebimento, entra. Telefone do apicultor? Fala da pessoa, e a pessoa volta outras vezes: fica em outra tabela.",
        },
        {
          k: "texto",
          text: "Se a frase só fecha com um “ou”, há duas tabelas querendo morar na mesma grade. “Um recebimento ou um pagamento” é o caso clássico: metade das colunas ficaria vazia em metade das linhas, e somar uma coluna misturaria mel que entrou com dinheiro que saiu.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "termine-a-frase",
            title: "Termine a frase",
            level: "aquecimento",
            prompt:
              "Outro caderno da cooperativa anota as visitas aos apiários: dia, apiário, quem foi, quantas colmeias abriu e se havia praga. Numa semana, a mesma pessoa visita vários apiários, e um apiário recebe mais de uma visita. Qual frase serve para a tabela?",
            options: [
              {
                text: "Cada linha é uma ida de alguém a um apiário num dia",
                correct: true,
                feedback:
                  "Todas as cinco informações respondem sobre essa ida. A pessoa e o apiário se repetem em outras linhas, e isso está certo: são outras idas.",
              },
              {
                text: "Cada linha é um apiário, com as visitas que recebeu",
                correct: false,
                feedback:
                  "O apiário recebe várias visitas. Onde entraria o dia da segunda? Você acabaria criando `dia1`, `dia2`, `dia3`.",
              },
              {
                text: "Cada linha é uma pessoa e os apiários que ela viu",
                correct: false,
                feedback:
                  "Uma célula teria de guardar uma lista de apiários, e as colmeias abertas em cada um ficariam sem lugar.",
              },
              {
                text: "Cada linha é uma visita ou uma praga encontrada",
                correct: false,
                feedback:
                  "O “ou” denuncia duas tabelas. Se for preciso detalhar as pragas, elas ganham uma tabela própria, que aponta para a visita.",
              },
            ],
            hints: [
              "Pegue as cinco informações, uma por uma, e veja se cada uma cabe uma única vez na linha proposta.",
              "O que se repete e o que muda quando a mesma pessoa volta ao mesmo apiário no dia seguinte?",
            ],
            explain:
              "O teste que vale para qualquer caderno: escreva dois casos reais parecidos e veja se viram duas linhas inteiras, sem coluna numerada e sem lista dentro de uma célula.",
          },
        },
        {
          k: "texto",
          text: "Com a frase pronta, dê nomes. O nome da coluna é a pergunta que ela faz, então precisa ser entendido por quem não estava na sala: `recebido_em` diz mais que `data`. Escreva em minúsculas, sem acento, sem espaço, com `_` entre as palavras. Com espaço ou sinal, como em `praga?`, o banco exige aspas duplas em volta do nome toda vez, e alguém vai esquecer. Maiúscula o PostgreSQL troca por minúscula sem avisar. Acento ele aceita, mas obriga todo mundo a digitar o nome igual. No nome da tabela, escolha singular ou plural e não misture; esta área usa o singular.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "nomes-que-dao-trabalho",
            title: "Nomes que dão trabalho",
            level: "aquecimento",
            prompt:
              "Alguém propôs estes nomes de coluna para a tabela de visitas. Marque os que precisariam de aspas no banco ou que obrigam a perguntar a quem criou o que querem dizer.",
            lang: "texto",
            code: `apiario
Data da Visita
visitado_por
info2
colmeias_abertas
praga?
tem_praga`,
            lines: [2, 4, 6],
            hints: [
              "Dois têm um sinal ou um espaço que o SQL não aceita solto num nome.",
              "O terceiro o banco aceita. Quem não aceita é a pessoa que chegar no mês que vem.",
            ],
            explain:
              "`info2` é o pior deles, porque nenhum programa reclama. `colmeias_abertas` é comprido e bom: diz o que se conta. Trocar um nome depois é possível, mas toda consulta escrita com o nome velho para de funcionar.",
          },
        },
      ],
    },
    {
      id: "o-que-cabe-em-cada-coluna",
      title: "O que cabe em cada coluna",
      covers: ["bd-primeira-tabela--tipos"],
      blocks: [
        {
          k: "texto",
          text: "Toda coluna tem um tipo, e o tipo é a primeira regra: ele diz que valores cabem ali e o que dá para fazer com eles. Com cinco tipos você passa o caderno inteiro:",
        },
        {
          k: "tabela",
          caption: "Os tipos desta aula, com os nomes do PostgreSQL",
          head: ["Tipo", "Guarda", "Como se escreve"],
          rows: [
            ["`text`", "Palavras e frases", "`'Maria Alves'`"],
            ["`int`", "Número inteiro", "`12`"],
            [
              "`numeric(6,1)`",
              "Número exato: 6 algarismos no total, 1 depois da vírgula",
              "`42.5`",
            ],
            ["`date`", "Um dia do calendário", "`'2026-03-02'`"],
            ["`boolean`", "Sim ou não", "`true` ou `false`"],
          ],
        },
        {
          k: "texto",
          text: "Dois costumes brasileiros atrapalham aqui. A parte decimal usa ponto, porque no SQL a vírgula separa valores: `42,5` viraria dois números, 42 e 5. E o dia se escreve ano, mês, dia, para ninguém discutir se `03/02` é março ou fevereiro. Texto e data levam aspas simples; número não.",
        },
        {
          k: "texto",
          text: "Em `numeric(6,1)`, o segundo número é uma promessa sobre as casas. Grave `42.56` e o PostgreSQL guarda 42.6, arredondando sem avisar. Grave 100000 e ele recusa, porque só há cinco lugares antes da vírgula. Escolha as casas que a balança mostra, e não menos.",
        },
        {
          k: "pense",
          question:
            "Telefone é feito de algarismos. Por que ele vai numa coluna `text`, e não `int`?",
          answer:
            "Porque ninguém soma telefones, e o número perderia pedaços: `0800` viraria 800, e o traço nem entraria. O mesmo vale para CEP e CPF. A pergunta que separa os dois é: faz sentido fazer conta com isto?",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "o-tipo-do-que-se-anota",
            title: "O tipo do que se anota",
            level: "aquecimento",
            prompt: "Ligue cada informação da cooperativa à coluna que serve para guardá-la.",
            pairs: [
              { left: "Peso de um tambor, de 0,0 a 350,0 quilos", right: "`numeric(4,1)`" },
              { left: "Quantas colmeias há no apiário", right: "`int`" },
              { left: "Número pintado, como `007-A`", right: "`text`" },
              { left: "Quando o laudo ficou pronto", right: "`date`" },
              { left: "Se o tambor já foi lacrado", right: "`boolean`" },
            ],
            hints: [
              "Comece pela pergunta: dá para fazer conta com isto? Se sim, há casa decimal?",
              "O nome engana num dos casos: tem “número” no texto, tem uma letra no valor e tem zeros na frente.",
            ],
            explain:
              "`numeric(4,1)` vai até 999,9: três algarismos antes da vírgula e um depois. Se um dia aparecer um tambor de mil quilos, o banco recusa, e a recusa conta que a regra envelheceu.",
          },
        },
      ],
    },
    {
      id: "vazio-nao-e-zero",
      title: "Vazio não é zero",
      covers: ["bd-primeira-tabela--vazio-e-zero"],
      blocks: [
        {
          k: "texto",
          text: "Na segunda linha do caderno falta a umidade, que é quanta água há no mel, em por cento. O mel chegou, foi pesado, e a medida ficou para depois. O SQL tem um sinal para isso: `NULL`, o valor vazio. Ele quer dizer “não sei” ou “ainda não existe”.",
        },
        {
          k: "tabela",
          caption: "Três coisas que parecem a mesma",
          head: ["Valor", "O que afirma", "Exemplo"],
          rows: [
            ["`NULL`", "Não se sabe", "Ninguém mediu a umidade"],
            ["`0`", "Mediram, e deu zero", "O tambor voltou sem nada dentro"],
            [
              "`''`",
              "Um texto que existe e não tem letras",
              "Observação aberta e deixada em branco",
            ],
          ],
        },
        {
          k: "texto",
          text: "A diferença aparece na primeira conta. O banco calcula a média só com o que está preenchido. Um `NULL` fica de fora; um zero entra e puxa o resultado para baixo. Quem grava `0` “para o sistema aceitar” inventa uma medição.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "o-zero-que-ninguem-mediu",
            title: "O zero que ninguém mediu",
            level: "pratica",
            prompt:
              "Cinco recebimentos. Três tiveram a umidade medida: 18, 20 e 19. Nos outros dois, o digitador gravou `0` porque a medida ainda não tinha saído. Que umidade média o relatório vai mostrar?",
            answer: 11.4,
            tolerance: 0.05,
            unit: "%",
            hints: [
              "O relatório não sabe que dois zeros são de mentira. Ele conta os cinco.",
              "Some 18 + 20 + 19 + 0 + 0 e divida por 5.",
            ],
            explain:
              "Com `NULL` nos dois, a média seria 19, sobre três medidas. O 11,4 não descreve nenhum mel da cooperativa, e ninguém percebe pela cara. Pior: desaparece a lista do que falta medir, porque os dois recebimentos parecem medidos.",
          },
        },
      ],
    },
    {
      id: "criar-e-gravar",
      title: "Criar a tabela e gravar nela",
      covers: [
        "bd-primeira-tabela--criar",
        "bd-primeira-tabela--chave-e-obrigatorio",
        "bd-primeira-tabela--gravar",
      ],
      blocks: [
        {
          k: "texto",
          text: "Agora as decisões viram comando. Leia uma linha por vez: nome da coluna, tipo, regra.",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "A tabela do caderno",
          code: `CREATE TABLE recebimento (
  id int PRIMARY KEY,
  apicultor text NOT NULL,
  florada text NOT NULL,
  quilos numeric(6,1) NOT NULL,
  umidade numeric(3,1),
  recebido_em date NOT NULL,
  pago boolean NOT NULL
);`,
          notes: [
            {
              from: 1,
              text: "Cria uma tabela vazia com este nome. As colunas vão entre parênteses, separadas por vírgula.",
            },
            {
              from: 2,
              text: "A chave primária: o número que aponta uma linha só. Não repete e não fica vazio.",
            },
            { from: 3, text: "`NOT NULL` torna a coluna obrigatória." },
            { from: 6, text: "Sem `NOT NULL`: aceita vazio, porque a medida chega depois." },
            { from: 8, text: "A última coluna não leva vírgula. O `);` encerra o comando." },
          ],
        },
        {
          k: "texto",
          text: "A chave primária faz o papel do número impresso no recibo. O nome do apicultor não serviria: Zefa volta toda semana, e há duas Maria Alves. Para decidir o `NOT NULL`, pergunte se a informação sempre existe no instante de gravar. Se existe, exija. Se às vezes demora, deixe aberta, senão alguém inventa um valor para passar.",
        },
        {
          k: "texto",
          text: "Uma vírgula fora do lugar basta para o banco não entender o comando. O PostgreSQL mostra a linha e põe um `^` embaixo do ponto em que se perdeu. Leia também o que vem logo antes dele, porque é ali que costuma estar o defeito:",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "Vírgula sobrando",
          code: "CREATE TABLE visita (\n  id int PRIMARY KEY,\n  apiario text NOT NULL,\n);",
          output: 'ERROR:  syntax error at or near ")"\nLINE 4: );\n        ^',
        },
        {
          k: "codigo",
          lang: "sql",
          title: "Vírgula faltando",
          code: "CREATE TABLE visita (\n  id int PRIMARY KEY\n  apiario text NOT NULL\n);",
          output:
            'ERROR:  syntax error at or near "apiario"\nLINE 3:   apiario text NOT NULL\n          ^',
        },
        {
          k: "texto",
          text: "No primeiro, sobrou vírgula depois da última coluna, e o banco esperava mais uma. No segundo, faltou vírgula no fim da linha 2, e a palavra apontada é a primeira que não fez sentido. `syntax error` quer dizer que a frase nem foi entendida; nada foi criado.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "as-regras-da-visita",
            title: "As regras da visita",
            level: "pratica",
            prompt:
              "Complete a tabela de visitas com os tipos e regras desta aula. Siga o comentário de cada linha (o que vem depois de `--` é ignorado pelo banco).",
            lang: "sql",
            template: `CREATE TABLE visita (
  id int {{1}}, -- aponta uma visita só
  apiario text {{2}}, -- sempre se sabe
  visitado_em {{3}} NOT NULL, -- o dia
  colmeias_abertas {{4}} NOT NULL, -- contagem
  mel_retirado {{5}}, -- quilos, até 999.9
  tem_praga {{6}} -- sim, não ou ainda não se sabe
);`,
            blanks: [
              {
                accept: ["PRIMARY KEY", "PRIMARY KEY NOT NULL", "NOT NULL PRIMARY KEY"],
                ignoreCase: true,
              },
              { accept: ["NOT NULL"], ignoreCase: true },
              { accept: ["date"], ignoreCase: true },
              { accept: ["int", "integer"], ignoreCase: true },
              { accept: ["numeric(4,1)", "decimal(4,1)"], ignoreCase: true },
              { accept: ["boolean", "bool"], ignoreCase: true },
            ],
            hints: [
              "As duas primeiras são regras, e as outras quatro são tipos.",
              "Em `numeric`, o primeiro número conta todos os algarismos: 999.9 tem quatro, com um depois do ponto.",
            ],
            explain:
              "`tem_praga` ficou sem `NOT NULL` de propósito: um `boolean` que aceita vazio tem três respostas, sim, não e não sei. Se a cooperativa decidir que a visita só termina com essa resposta, a regra muda, e muda aqui.",
          },
        },
        {
          k: "texto",
          text: "Gravar é o verbo `INSERT`. A primeira lista diz as colunas, a segunda traz os valores na mesma ordem, e cada par de parênteses depois de `VALUES` é uma linha:",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "Duas linhas de uma vez, e a tabela depois",
          code: `INSERT INTO recebimento
  (id, apicultor, florada, quilos, umidade, recebido_em, pago)
VALUES
  (1, 'Zefa', 'marmeleiro', 42.5, 18.2, '2026-03-02', true),
  (2, 'Nonato', 'cipó-uva', 30, NULL, '2026-03-02', false);

SELECT * FROM recebimento;`,
          notes: [
            { from: 5, text: "`NULL` sem aspas. Com aspas seria um texto de quatro letras." },
            { from: 7, text: "Mostra a tabela inteira. Perguntar direito é o próximo tópico." },
          ],
          output: ` id | apicultor |  florada   | quilos | umidade | recebido_em | pago
----+-----------+------------+--------+---------+-------------+------
  1 | Zefa      | marmeleiro |   42.5 |    18.2 | 2026-03-02  | t
  2 | Nonato    | cipó-uva   |   30.0 |         | 2026-03-02  | f
(2 rows)`,
        },
        {
          k: "texto",
          text: "Essa é a resposta do PostgreSQL 19. O 30 virou `30.0` por causa do tipo, `t` e `f` são verdadeiro e falso, e o espaço em branco na umidade de Nonato é o `NULL`. Escreva sempre a lista de colunas no `INSERT`: sem ela, os valores são casados pela posição. Se a tabela for refeita com as colunas em outra ordem, o comando é recusado ou troca um valor pelo outro. E uma coluna nova fica vazia no PostgreSQL, sem ninguém avisar.",
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "Aspas simples, aspas duplas e o Olho d'Água",
          text: "Texto vai entre aspas simples. Aspas duplas servem para nomes de tabela e coluna: `VALUES (2, \"Serra\")` faz o banco procurar uma coluna chamada Serra e responder `column \"Serra\" does not exist`. Se o próprio texto tem um apóstrofo, escreva-o duas vezes: `'Olho d''Água'` é gravado como Olho d'Água.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "sql",
            id: "dois-recebimentos-de-segunda",
            title: "Dois recebimentos de segunda-feira",
            level: "pratica",
            prompt:
              "A tabela `recebimento` já existe, com os recebimentos 1 e 2. Grave mais dois, ambos do dia 9 de março de 2026:\n- 3: Maria Alves, angico, 25 quilos, umidade 20,6, ainda não pago;\n- 4: Zefa, angico, 18 quilos, umidade que ninguém mediu, já pago.",
            setup: RECEBIMENTO,
            starter: `INSERT INTO recebimento
  (id, apicultor, florada, quilos, umidade, recebido_em, pago)
VALUES
  (4, 'Zefa', 'angico', 18, 0, '2026-03-09', true);
`,
            solution: `INSERT INTO recebimento
  (id, apicultor, florada, quilos, umidade, recebido_em, pago)
VALUES
  (3, 'Maria Alves', 'angico', 25, 20.6, '2026-03-09', false),
  (4, 'Zefa', 'angico', 18, NULL, '2026-03-09', true);
`,
            tests: [
              {
                name: "o recebimento 3 está inteiro: quem, florada, quilos, umidade, dia e pagamento",
                hint: "Decimal com ponto, dia como `'2026-03-09'`, e `false` para o que não foi pago.",
                expr: "SELECT * FROM recebimento WHERE id = 3",
                rows: [[3, "Maria Alves", "angico", 25, 20.6, "2026-03-09", 0]],
              },
              {
                name: "o 4 está gravado, e a umidade dele ficou vazia",
                hint: "Ninguém mediu. Zero seria uma medida, e `''` seria um texto.",
                expr: "SELECT * FROM recebimento WHERE id = 4",
                rows: [[4, "Zefa", "angico", 18, null, "2026-03-09", 1]],
              },
              {
                name: "a tabela tem quatro linhas, e as duas antigas não mudaram",
                expr: "SELECT COUNT(*), (SELECT group_concat(apicultor || quilos || pago) FROM (SELECT * FROM recebimento WHERE id IN (1, 2) ORDER BY id)) FROM recebimento",
                rows: [[4, "Zefa42.51,Nonato300"]],
              },
            ],
            hints: [
              "Falta uma linha inteira, e um dos valores da linha que já está ali é mentira.",
              "Cada recebimento é um par de parênteses, com vírgula entre os dois. O vazio se escreve `NULL`, sem aspas.",
            ],
            explain:
              "Dava para gravar o 4 sem citar `umidade` na lista de colunas: o que não é citado fica `NULL`, se a coluna aceitar. No banco desta página, `true` e `false` aparecem como 1 e 0, porque o SQLite não tem um tipo separado para sim e não.",
          },
        },
      ],
    },
    {
      id: "ler-a-recusa",
      title: "Ler a recusa em vez de temê-la",
      covers: ["bd-primeira-tabela--ler-a-recusa"],
      blocks: [
        {
          k: "texto",
          text: "A mensagem vem em inglês e parece uma bronca. Ela é um endereço: diz a regra quebrada e onde. Estas são respostas reais do PostgreSQL 19, com a tabela acima. Procure sempre duas coisas: a regra e o nome entre aspas.",
        },
        {
          k: "tabela",
          caption: "Quatro recusas, palavra por palavra",
          head: ["O que se tentou", "Resposta do PostgreSQL", "Em português"],
          rows: [
            [
              "Outro recebimento com `id` 1",
              '`duplicate key value violates unique constraint "recebimento_pkey"`',
              "Valor de chave repetido. `pkey` é a chave primária da tabela",
            ],
            [
              "Gravar sem o nome",
              '`null value in column "apicultor" of relation "recebimento" violates not-null constraint`',
              "Vazio na coluna `apicultor`, que é obrigatória",
            ],
            [
              "Quilos `'42,5'`",
              '`invalid input syntax for type numeric: "42,5"`',
              "Isto não se lê como número. Culpa da vírgula",
            ],
            [
              "Dia `'2026-02-30'`",
              '`date/time field value out of range: "2026-02-30"`',
              "Esse dia não existe no calendário",
            ],
          ],
        },
        {
          k: "texto",
          text: "O comando recusado não grava nada, e isso vale para o comando inteiro. Se um `INSERT` traz três linhas e a última tem data impossível, as duas primeiras também ficam de fora. Parece severo e poupa trabalho: você corrige e roda o mesmo comando, sem caçar o que entrou.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            id: "quem-ficou-gravado",
            title: "Quem ficou gravado?",
            level: "pratica",
            prompt:
              "Os quatro `INSERT` são enviados ao PostgreSQL um depois do outro, e os seguintes rodam mesmo que um seja recusado. A última linha mostra o `id` de cada linha da tabela. Escreva os números que aparecem, um por linha, do menor para o maior.",
            lang: "sql",
            code: `CREATE TABLE recebimento (
  id int PRIMARY KEY,
  apicultor text NOT NULL,
  quilos numeric(6,1)
);
INSERT INTO recebimento (id, apicultor, quilos)
  VALUES (1, 'Zefa', 42.5);
INSERT INTO recebimento (id, apicultor, quilos)
  VALUES (2, 'Nonato', 30), (1, 'Dito', 12);
INSERT INTO recebimento (id, apicultor, quilos)
  VALUES (3, NULL, 18);
INSERT INTO recebimento (id, apicultor, quilos)
  VALUES (4, 'Iraci', 0);
SELECT id FROM recebimento;`,
            accept: ["1\n4"],
            hints: [
              "Confira cada linha contra três regras: o `id` já existe? O nome está preenchido? O peso é número?",
              "O segundo comando traz duas linhas, e uma delas é boa. Ela não entra sozinha.",
            ],
            explain:
              "Nonato perdeu a vaga por causa de Dito, que repetiu o `id` 1 no mesmo comando. A linha 3 caiu pelo nome vazio. O zero de Iraci passou: é um número, e nenhuma regra desta tabela diz que o peso precisa ser maior que zero.",
          },
        },
        {
          k: "texto",
          text: "Há também o erro que não gera mensagem. Se a balança marcou 42,5 e alguém digitou `425`, o número é válido, cabe na coluna e entra. O tipo e o `NOT NULL` seguram o que não faz sentido em caso nenhum; o que faz sentido e está errado se pega comparando a tabela com o papel. Por isso o último passo de quem passa um caderno a limpo é ler as linhas gravadas, com a página ao lado.",
        },
        {
          k: "texto",
          text: "Uma diferença para você não se enganar com esta página. O banco dos exercícios é o SQLite, que confere a chave e o `NOT NULL`, mas por padrão não confere o tipo:",
        },
        {
          k: "comparacao",
          left: {
            title: "SQLite, o desta página",
            verdict: "neutro",
            text: "Aceita `'42,5'` numa coluna de quilos e guarda como texto. Na hora de somar, lê só até a vírgula e conta 42. Aceita também 30 de fevereiro.",
          },
          right: {
            title: "PostgreSQL",
            verdict: "neutro",
            text: "Recusa os dois na gravação, com as mensagens da tabela acima. O erro aparece no dia em que aconteceu.",
          },
        },
        {
          k: "aviso",
          tone: "dica",
          title: "Deixar o SQLite rigoroso",
          text: "Termine o `CREATE TABLE` com `) STRICT;` e ele passa a recusar: `cannot store TEXT value in REAL column recebimento.quilos`. Nesse modo só valem alguns tipos, entre eles `int`, `real` (número com casas) e `text`. Não há `date` nem `boolean`: o dia vai como texto, e sim ou não vai como 1 ou 0.",
        },
      ],
    },
    {
      id: "o-rascunho-que-se-joga-fora",
      title: "O rascunho que se joga fora",
      covers: ["bd-primeira-tabela--rascunho"],
      blocks: [
        {
          k: "texto",
          text: 'Ninguém acerta o desenho na primeira vez. Você grava dez linhas e descobre que esqueceu a florada. Rodar o `CREATE TABLE` corrigido não adianta: o banco responde `relation "recebimento" already exists`, porque a tabela velha continua lá. Enquanto ela só tem dado de teste, o caminho curto é apagar e refazer:',
        },
        {
          k: "codigo",
          lang: "sql",
          title: "Só em tabela de rascunho sua",
          code: "DROP TABLE recebimento;",
          notes: [
            {
              from: 1,
              text: "Remove a tabela e todas as linhas, sem perguntar e sem volta. Leia o nome duas vezes antes de executar.",
            },
          ],
        },
        {
          k: "texto",
          text: "Apagar só é barato se refazer for barato. Por isso guarde o `CREATE TABLE` e os `INSERT` num arquivo de texto, como `caderno.sql`, e mude o arquivo, nunca só a tela. O arquivo vira a memória do desenho: quem o lê sabe que tabela existe e com que regras. Numa tabela com dado de verdade nada disso se aplica. Lá se muda a tabela sem apagá-la, com comandos que esta área ensina mais adiante.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "ordenar",
            id: "faltou-a-florada",
            title: "Faltou a florada",
            level: "aquecimento",
            prompt:
              "Uma tabela sua foi criada sem a coluna `florada`, e tudo está no arquivo `caderno.sql`. Ponha em ordem o jeito de refazer sem perder o roteiro. Comece pela pergunta que decide se este caminho serve: posso apagar?",
            items: [
              "Conferir que a tabela só tem dado de teste",
              "Corrigir o `CREATE TABLE` e os `INSERT` no arquivo",
              "Apagar a tabela com `DROP TABLE`",
              "Executar o `CREATE TABLE` corrigido",
              "Executar os `INSERT` corrigidos",
              "Olhar as linhas gravadas",
            ],
            hints: [
              "O que não tem volta vem depois do que garante a volta.",
              "Antes de apagar, duas coisas: saber que pode, e ter o arquivo certo na mão.",
            ],
            explain:
              "Com o arquivo pronto antes do `DROP`, a tabela fica fora do ar por um instante e nada depende da sua memória. Na ordem contrária, uma interrupção deixa você sem tabela e com um roteiro que recria o erro.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "codigo",
    runtime: "sql",
    id: "caderno-vira-tabela",
    title: "O caderno vira tabela",
    level: "desafio",
    prompt:
      "Outro caderno: cada linha é uma colheita, o mel que um apicultor tirou num dia. Crie a tabela `colheita` com as colunas `id`, `apicultor`, `florada`, `quilos` e `colhida_em`, nesta ordem:\n- `id` é a chave primária;\n- nenhuma das outras pode ficar vazia;\n- `quilos` é número e aceita casa decimal.\nDepois grave as três linhas do caderno:\n- 1, Zefa, angico, 42.5, 2026-03-02\n- 2, Nonato, marmeleiro, 30, 2026-03-02\n- 3, Zefa, angico, 18, 2026-03-09",
    starter:
      "CREATE TABLE colheita (\n  id int,\n  apicultor text\n);\nINSERT INTO colheita (id, apicultor)\nVALUES (1, 'Zefa');\n",
    solution:
      "CREATE TABLE colheita (\n  id int PRIMARY KEY,\n  apicultor text NOT NULL,\n  florada text NOT NULL,\n  quilos numeric(6,1) NOT NULL,\n  colhida_em date NOT NULL\n);\nINSERT INTO colheita (id, apicultor, florada, quilos, colhida_em)\nVALUES\n  (1, 'Zefa', 'angico', 42.5, '2026-03-02'),\n  (2, 'Nonato', 'marmeleiro', 30, '2026-03-02'),\n  (3, 'Zefa', 'angico', 18, '2026-03-09');\n",
    tests: [
      {
        name: "as três linhas do caderno, com as colunas na ordem pedida",
        hint: "Confira a ordem das colunas no `CREATE TABLE` e o dia escrito como ano, mês e dia, entre aspas simples.",
        expr: "SELECT * FROM colheita",
        rows: [
          [1, "Zefa", "angico", 42.5, "2026-03-02"],
          [2, "Nonato", "marmeleiro", 30, "2026-03-02"],
          [3, "Zefa", "angico", 18, "2026-03-09"],
        ],
      },
      {
        name: "os quilos são número: dá para somar",
        hint: "Número não leva aspas, e a parte decimal usa ponto.",
        expr: "SELECT COUNT(*) FROM colheita WHERE typeof(quilos) IN ('integer', 'real')",
        rows: [[3]],
      },
      {
        name: "a coluna `quilos` foi criada para aceitar casa decimal",
        hint: "`int` guarda só inteiros, e `numeric(6)`, sem as casas, também. No PostgreSQL, 42.5 viraria 43 nos dois.",
        expr: "SELECT COUNT(*) FROM pragma_table_info('colheita') WHERE lower(name) = 'quilos' AND type NOT LIKE 'int%' AND type NOT LIKE '%int' AND NOT (type LIKE '%(%' AND type NOT LIKE 'float%' AND (type NOT LIKE '%,%' OR replace(type, ' ', '') LIKE '%,0)'))",
        rows: [[1]],
      },
      {
        name: "`id` repetido é recusado",
        hint: "Quem garante isso é `PRIMARY KEY`.",
        expr: "INSERT OR IGNORE INTO colheita VALUES (2, 'Iraci', 'angico', 5, '2026-03-10'); SELECT COUNT(*) FROM colheita",
        rows: [[3]],
      },
      {
        name: "a chave primária da tabela é o `id`",
        hint: "`UNIQUE` só barra o repetido, e aceita vazio. Quem aponta a linha é `PRIMARY KEY`.",
        expr: "SELECT lower(group_concat(name)) FROM pragma_table_info('colheita') WHERE pk > 0",
        rows: [["id"]],
      },
      {
        name: "linha com coluna vazia é recusada, seja qual for a coluna",
        hint: "`NOT NULL` vai em cada coluna obrigatória.",
        expr: "INSERT OR IGNORE INTO colheita (id, apicultor, florada, quilos, colhida_em) VALUES (11, NULL, 'a', 1, '2026-03-10'), (12, 'a', NULL, 1, '2026-03-10'), (13, 'a', 'b', NULL, '2026-03-10'), (14, 'a', 'b', 1, NULL); SELECT COUNT(*) FROM colheita",
        rows: [[3]],
      },
      {
        name: "uma colheita nova e completa entra",
        expr: "INSERT INTO colheita (id, apicultor, florada, quilos, colhida_em) VALUES (4, 'Iraci', 'angico', 7.5, '2026-03-11'); SELECT COUNT(*) FROM colheita",
        rows: [[4]],
      },
    ],
    hints: [
      "Comece pelo `CREATE TABLE`: cinco linhas, cada uma com nome, tipo e regra. Só a primeira leva `PRIMARY KEY`.",
      "No `INSERT`, liste as cinco colunas e escreva três pares de parênteses, separados por vírgula.",
      "`quilos numeric(6,1) NOT NULL` e `colhida_em date NOT NULL`. As linhas ficam como `(1, 'Zefa', 'angico', 42.5, '2026-03-02')`.",
    ],
    explain:
      "A tabela agora defende o caderno: sem nome, sem peso ou com número repetido, a linha não entra. Falta defender o que o tipo não vê, como um peso negativo. Existe regra para isso, e ela vem na fase de modelagem. Rode o mesmo comando no PostgreSQL quando tiver o seu: ele funciona igual, e ainda recusa a vírgula no peso.",
  },
  recap: [
    "Termine a frase “cada linha é…” antes do comando. Se ela pedir um “ou”, são duas tabelas.",
    "O tipo é a primeira regra da coluna. Decimal com ponto, dia como ano-mês-dia, texto e data entre aspas simples.",
    "`NULL` é não saber; zero é uma medida. Zero no lugar do vazio estraga a média e esconde o que falta medir.",
    "`PRIMARY KEY` aponta uma linha só. `NOT NULL` vai no que sempre existe na hora de gravar.",
    "Na recusa, procure a regra e o nome entre aspas. O comando recusado não grava nenhuma das suas linhas.",
    "`DROP TABLE` não pergunta e não tem volta: só em rascunho, com o roteiro guardado em arquivo.",
  ],
};
