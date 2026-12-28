import type { Lesson } from "@/domain/lesson";

const LOTES = `CREATE TABLE lote (id INTEGER PRIMARY KEY, florada TEXT NOT NULL);
INSERT INTO lote VALUES (6, 'angico'), (7, 'marmeleiro'), (8, 'cipó-uva');`;

const GENTE_E_LUGAR =
  "INSERT INTO apicultor (id, nome) VALUES (1, 'Zefa'), (2, 'Nonato'); INSERT INTO apiario (id, nome) VALUES (1, 'Serra'), (2, 'Brejo');";

export const lesson: Lesson = {
  topicId: "bd-da-conversa-ao-modelo",
  opening:
    "O presidente da cooperativa foi claro: “cada apiário tem um responsável”. Você criou a coluna `responsavel_id` em `apiario`, preencheu quarenta linhas e entregou. Duas semanas depois, Nonato telefona: o pagamento do mel da Serra veio inteiro para Zefa, e metade é dele desde o ano passado. O presidente não mentiu. Ele contou a regra e esqueceu o caso que a contraria. Que pergunta, feita na primeira conversa, teria trazido Nonato à tona?",
  goal: "No fim você tira de uma conversa as coisas, as ligações e as medidas, pergunta pelo zero e pelo mais de um, cria a tabela da ligação e testa o desenho com uma linha estranha.",
  chapters: [
    {
      id: "a-conversa-anotada",
      title: "A conversa, anotada como foi dita",
      covers: ["bd-da-conversa-ao-modelo--ouvir-e-anotar", "bd-da-conversa-ao-modelo--separar"],
      blocks: [
        {
          k: "texto",
          text: "Modelar é decidir que tabelas existem, o que cada uma guarda e como se ligam. A matéria-prima é o que as pessoas contam sobre o trabalho. Peça um dia comum, do começo ao fim, e anote as frases inteiras, com as palavras de quem falou. Resumir na hora joga fora justamente o detalhe esquisito. Esta é a conversa da cooperativa:",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "Conversa com o presidente, frases numeradas",
          code: `1  Cada apiário tem um responsável, está tudo no caderno.
2  A gente chama o apiário pelo nome: Serra, Brejo, Furna.
3  A Zefa cuida do Brejo e da Serra.
4  Na Serra ela divide com o Nonato, metade do mel para cada um.
5  Isso começou em junho do ano passado.
6  Toda colmeia fica num apiário. A gente fala caixa, e às vezes muda ela de lugar.
7  A Furna está sem ninguém desde que seu Anísio parou.
8  Quando o mel chega, a gente pesa e anota o dia.
9  Eu queria uma tela com o mapa e umas bolinhas verdes.`,
        },
        {
          k: "texto",
          text: "Prefira perguntas sobre o que aconteceu. “Como funciona?” rende a regra limpa, do jeito que a pessoa gostaria que fosse. “Me conta a última vez que chegou mel” rende o dia da chuva, a balança quebrada e o vizinho que assinou por outro. Peça também para ver o papel que usam. As colunas riscadas e os recados na margem são exceções que já aconteceram. Gravar, só com autorização, e sem levar para casa dado pessoal de que o desenho não precisa.",
        },
        {
          k: "texto",
          text: "Duas anotações valem uma volta. Na frase 6, colmeia e caixa são a mesma coisa? Pergunte, escolha uma palavra e use só ela, porque dois nomes acabam virando duas colunas. A frase 9 é um desejo de tela. Guarde-a para outra hora: telas mudam, e o fato de que a Serra tem dois cuidadores continua lá.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "a-frase-que-desmente",
            title: "A frase que desmente",
            level: "aquecimento",
            prompt:
              "A frase 1 diz que cada apiário tem um responsável, isto é, sempre alguém e uma pessoa só. Marque as duas frases da conversa que contrariam isso.",
            lang: "texto",
            code: `Cada apiário tem um responsável, está tudo no caderno.
A gente chama o apiário pelo nome: Serra, Brejo, Furna.
A Zefa cuida do Brejo e da Serra.
Na Serra ela divide com o Nonato, metade do mel para cada um.
Isso começou em junho do ano passado.
Toda colmeia fica num apiário. A gente fala caixa, e às vezes muda ela de lugar.
A Furna está sem ninguém desde que seu Anísio parou.
Quando o mel chega, a gente pesa e anota o dia.
Eu queria uma tela com o mapa e umas bolinhas verdes.`,
            lines: [4, 7],
            hints: [
              "A regra tem duas partes: “sempre alguém” e “uma pessoa só”. Procure uma frase contra cada parte.",
              "A frase 3 fala de uma pessoa com dois apiários. Isso contraria a frase 1?",
            ],
            explain:
              "A 4 mostra um apiário com duas pessoas, e a 7, um sem nenhuma. A 3 não desmente nada: ela olha pelo lado da pessoa, e a regra falava do lado do apiário. A mesma pessoa que declarou a regra contou as duas exceções, três frases depois, sem perceber.",
          },
        },
        {
          k: "texto",
          text: "Agora separe o que foi dito em quatro montes:",
        },
        {
          k: "tabela",
          caption: "Os quatro montes e o que costumam virar",
          head: ["Monte", "Como reconhecer", "Na conversa", "Costuma virar"],
          rows: [
            ["Coisa", "Existe e tem identidade", "apicultor, apiário, colmeia", "tabela"],
            [
              "Acontecimento",
              "Tem data e não se repete igual",
              "a chegada do mel",
              "tabela com data",
            ],
            ["Ligação", "Une duas coisas", "quem cuida de qual apiário", "coluna ou tabela"],
            ["Medida", "Descreve outra coisa", "peso, metade do mel", "coluna"],
          ],
        },
        {
          k: "texto",
          text: "Na dúvida entre coisa e medida, tente contar uma história sobre ela. A Serra tem nome, colmeias, gente que entra e sai: é coisa. Os 40 quilos não têm história, só dizem algo sobre uma entrega. O que você anotou e não coube em monte nenhum vira pergunta, e não palpite.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "em-que-monte-cai",
            title: "Em que monte cai?",
            level: "aquecimento",
            prompt:
              "Outras frases da mesma conversa. Ligue cada uma ao monte da palavra em destaque, que está entre aspas.",
            pairs: [
              {
                left: "“Tambor” tem número pintado e passa meses no depósito",
                right: "Coisa, com identidade própria",
              },
              {
                left: "O mel deu “18,2 de umidade”",
                right: "Medida, que só descreve",
              },
              {
                left: "Na terça houve “inspeção” na Serra, e acharam formiga",
                right: "Acontecimento, preso a uma data",
              },
              {
                left: "Seu Dito é “sócio” do entreposto do Crato",
                right: "Ligação entre duas pontas",
              },
            ],
            hints: [
              "Pergunte de cada uma: isso pode acontecer de novo semana que vem, e seria outra?",
              "Ser sócio não existe sozinho. Precisa de alguém e de um lugar.",
            ],
            explain:
              "A inspeção engana, porque parece uma informação sobre a Serra. Se fosse coluna do apiário, a da semana que vem apagaria a desta. Tudo que você pode querer contar, listar ou comparar por data pede uma linha para cada vez.",
          },
        },
      ],
    },
    {
      id: "nenhum-e-mais-de-um",
      title: "Pode nenhum? Pode mais de um?",
      covers: ["bd-da-conversa-ao-modelo--pode-nenhum-pode-mais"],
      blocks: [
        {
          k: "texto",
          text: "Estas são as perguntas que teriam trazido Nonato. Para cada ligação, faça as duas dos dois lados, quatro ao todo. Um apiário pode ficar sem ninguém? Pode ter mais de uma pessoa? Uma pessoa pode não cuidar de nenhum apiário? Pode cuidar de mais de um? “Normalmente não” quer dizer sim. Peça um exemplo: “já aconteceu alguma vez?”.",
        },
        {
          k: "tabela",
          caption: "O que as respostas decidem",
          head: ["Mais de um…", "Exemplo", "Desenho"],
          rows: [
            [
              "de um lado só",
              "um apiário tem muitas colmeias; a colmeia, um apiário",
              "coluna no lado dos muitos: `colmeia.apiario_id`",
            ],
            [
              "dos dois lados",
              "um apiário, várias pessoas; uma pessoa, vários apiários",
              "tabela só para a ligação",
            ],
          ],
        },
        {
          k: "texto",
          text: "O “mais de um” diz onde a referência mora. O “nenhum” diz se ela pode ficar vazia. Toda colmeia está num apiário, então `apiario_id` é `NOT NULL`. Se houvesse colmeia guardada no galpão, sem lugar, a coluna aceitaria vazio, e o vazio teria um significado combinado: ainda não foi instalada.",
        },
        {
          k: "texto",
          text: "Falta o “nenhum” do outro lado. Um apiário pode existir sem colmeia, e a coluna em `colmeia` já permite isso: basta ninguém apontar para ele. Se a regra fosse “todo apiário tem ao menos uma”, a referência não a garantiria, porque ela só vigia quem aponta. Essa parte vira uma consulta de conferência, daquelas que devem voltar vazias. Anote-a junto do desenho para não se perder.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "onde-mora-a-seta",
            title: "Onde mora a seta?",
            level: "pratica",
            prompt:
              "“Cada tambor sai de um lote só. Um lote grande enche vários tambores, e um lote recém-colhido ainda não encheu nenhum.” Onde guardar essa ligação?",
            options: [
              {
                text: "Em `tambor.lote_id`, obrigatória",
                correct: true,
                feedback:
                  "O lado dos muitos é o tambor, e cada um cita o seu lote. O lote novo apenas ainda não é citado por ninguém.",
              },
              {
                text: "Em `lote.tambor_id`, que aceita vazio enquanto não houver tambor",
                correct: false,
                feedback: "Cabe um tambor por lote. O segundo não teria onde ser anotado.",
              },
              {
                text: "Em `lote.tambores`, um texto com os números separados por vírgula",
                correct: false,
                feedback:
                  "O banco não consegue conferir se os números existem, e achar o lote do tambor 12 vira busca em pedaço de texto.",
              },
              {
                text: "Numa tabela `lote_tambor`, com um par de números por linha",
                correct: false,
                feedback:
                  "Serve quando um tambor mistura lotes. Aqui ela aceitaria um tambor em dois lotes, que a conversa diz não existir.",
              },
            ],
            hints: [
              "Qual dos dois lados tem, no máximo, um do outro?",
              "A coluna vai na tabela em que cada linha cita uma só.",
            ],
            explain:
              "Vale repetir a pergunta com malícia: “nunca misturaram dois lotes no mesmo tambor?”. Se a resposta for sim, a última opção passa a ser a certa. O desenho segue o que acontece, e quem sabe o que acontece é quem enche o tambor.",
          },
        },
      ],
    },
    {
      id: "a-ligacao-que-tem-dado",
      title: "A ligação que tem o que contar",
      covers: ["bd-da-conversa-ao-modelo--ligacao-com-dado"],
      blocks: [
        {
          k: "texto",
          text: "Metade do mel da Serra é de Nonato. Onde se escreve esse 50? Em `apicultor`, valeria para todos os apiários dele. Em `apiario`, valeria para todos os cuidadores. O número só faz sentido para a dupla, e por isso mora na linha da dupla. A data de início também:",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "Uma linha por pessoa em cada apiário",
          code: `cuidado
apiario_id | apicultor_id | parte | desde
11 (Serra) | 1 (Zefa)     | 50    | 2025-06-01
11 (Serra) | 2 (Nonato)   | 50    | 2025-06-01
12 (Brejo) | 1 (Zefa)     | 100   | 2024-02-10`,
        },
        {
          k: "texto",
          text: "Que coluna identifica a linha? Nenhuma sozinha: a Serra aparece duas vezes, e Zefa também. A chave é o par, escrito numa linha à parte dentro do `CREATE TABLE`: `PRIMARY KEY (apiario_id, apicultor_id)`. Cada coluna pode se repetir; as duas juntas, não. E a Furna, sem ninguém? Ela existe em `apiario` e não aparece aqui. Ninguém precisou inventar um responsável chamado “nenhum”.",
        },
        {
          k: "texto",
          text: "Repare que a tabela da ligação responde perguntas que a coluna `responsavel_id` nem deixava fazer. Quantos cuidam de cada apiário, e as partes fecham?",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "Cuidadores e partes por apiário",
          code: `SELECT p.nome, count(c.apicultor_id) AS cuidadores, sum(c.parte) AS partes
FROM apiario p
LEFT JOIN cuidado c ON c.apiario_id = p.id
GROUP BY p.id, p.nome
ORDER BY p.id;`,
          output: ` nome  | cuidadores | partes
-------+------------+--------
 Serra |          2 |    100
 Brejo |          1 |    100
 Furna |          0 |
(3 rows)`,
        },
        {
          k: "codigo",
          lang: "texto",
          title: "O que o PostgreSQL recusa com essa tabela",
          code: `-- Zefa na Serra pela segunda vez
ERROR:  duplicate key value violates unique constraint "cuidado_pkey"
DETAIL:  Key (apiario_id, apicultor_id)=(11, 1) already exists.

-- um apicultor 9, que não está no cadastro
ERROR:  insert or update on table "cuidado" violates foreign key constraint "cuidado_apicultor_id_fkey"
DETAIL:  Key (apicultor_id)=(9) is not present in table "apicultor".`,
        },
        {
          k: "texto",
          text: "A chave em par faz uma promessa: a mesma dupla só existe uma vez. Se Nonato sair e voltar daqui a dois anos, e o histórico importar, `desde` precisa entrar na chave. Pergunte antes, porque é mais uma coisa que ninguém conta sem ser perguntado. Um detalhe do banco: no PostgreSQL, coluna de chave primária já é obrigatória. O SQLite desta página aceita vazio nela, e por isso você vai escrever `NOT NULL`.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "sql",
            id: "da-conversa-as-tabelas",
            title: "Da conversa às tabelas",
            level: "pratica",
            prompt:
              "Anotação: “Cada apiário tem um nome. Quem cuida dele pode ser uma pessoa ou várias, e cada uma fica com uma parte do mel, em por cento. A mesma pessoa cuida de mais de um apiário. Quando alguém entra para cuidar, a gente anota a data.” Crie as tabelas:\n- `apicultor`: `id`, `nome`;\n- `apiario`: `id`, `nome`;\n- `cuidado`: `apiario_id`, `apicultor_id`, `parte`, `desde`.\nNenhuma coluna fica vazia. Ninguém aparece duas vezes no mesmo apiário, nem com outra data. `cuidado` só aponta para gente e apiário que existem.",
            setup: "",
            starter:
              "CREATE TABLE apicultor (id INTEGER PRIMARY KEY, nome TEXT NOT NULL);\nCREATE TABLE apiario (id INTEGER PRIMARY KEY, nome TEXT NOT NULL);\nCREATE TABLE cuidado (\n  apiario_id INTEGER PRIMARY KEY,\n  apicultor_id INTEGER,\n  parte INTEGER,\n  desde DATE\n);\n",
            solution:
              "CREATE TABLE apicultor (id INTEGER PRIMARY KEY, nome TEXT NOT NULL);\nCREATE TABLE apiario (id INTEGER PRIMARY KEY, nome TEXT NOT NULL);\nCREATE TABLE cuidado (\n  apiario_id INTEGER NOT NULL REFERENCES apiario(id),\n  apicultor_id INTEGER NOT NULL REFERENCES apicultor(id),\n  parte INTEGER NOT NULL,\n  desde DATE NOT NULL,\n  PRIMARY KEY (apiario_id, apicultor_id)\n);\n",
            tests: [
              {
                name: "um apiário com duas pessoas e uma pessoa em dois apiários",
                hint: "A chave de `cuidado` é o par, não uma das pontas.",
                expr: `${GENTE_E_LUGAR} INSERT INTO cuidado (apiario_id, apicultor_id, parte, desde) VALUES (1, 1, 60, '2026-01-10'), (1, 2, 40, '2026-01-10'), (2, 1, 100, '2026-02-01'); SELECT COUNT(*) FROM cuidado`,
                rows: [[3]],
              },
              {
                name: "a mesma pessoa não entra duas vezes no mesmo apiário",
                hint: "O que precisa ser único é a dupla. Se a data estiver na chave, a repetição passa.",
                expr: `${GENTE_E_LUGAR} INSERT INTO cuidado (apiario_id, apicultor_id, parte, desde) VALUES (1, 1, 60, '2026-01-10'); INSERT OR IGNORE INTO cuidado (apiario_id, apicultor_id, parte, desde) VALUES (1, 1, 30, '2026-05-01'); SELECT COUNT(*) FROM cuidado`,
                rows: [[1]],
              },
              {
                name: "os dois lados apontam para tabelas que existem",
                hint: "`REFERENCES apiario(id)` numa coluna, `REFERENCES apicultor(id)` na outra.",
                expr: 'SELECT lower("table"), lower("from") FROM pragma_foreign_key_list(\'cuidado\')',
                rows: [
                  ["apiario", "apiario_id"],
                  ["apicultor", "apicultor_id"],
                ],
              },
              {
                name: "nada fica em branco, em nenhuma das três tabelas",
                hint: "Aqui a chave em par não torna as colunas obrigatórias sozinha. Escreva `NOT NULL` em cada uma.",
                expr: `${GENTE_E_LUGAR} INSERT OR IGNORE INTO apicultor (id, nome) VALUES (3, NULL); INSERT OR IGNORE INTO apiario (id, nome) VALUES (3, NULL); INSERT OR IGNORE INTO cuidado (apiario_id, apicultor_id, parte, desde) VALUES (NULL, 1, 5, '2026-01-10'), (1, NULL, 5, '2026-01-10'), (1, 1, NULL, '2026-01-10'), (2, 2, 5, NULL); SELECT (SELECT COUNT(*) FROM apicultor), (SELECT COUNT(*) FROM apiario), (SELECT COUNT(*) FROM cuidado)`,
                rows: [[2, 2, 0]],
              },
            ],
            hints: [
              "A partida usa `apiario_id` sozinho como chave. Quantas pessoas cabem na Serra assim?",
              "Tire o `PRIMARY KEY` da coluna e escreva, no fim, `PRIMARY KEY (apiario_id, apicultor_id)`.",
              "Cada ponta leva `NOT NULL REFERENCES tabela(id)`.",
            ],
            explain:
              "O que ainda passa: partes que somam 130, ou uma parte de 900 por cento. O desenho guarda os fatos certos no lugar certo, e a faixa de valores é regra para um tópico adiante. Um `id` próprio em `cuidado` também serve, desde que o par continue sendo único.",
          },
        },
      ],
    },
    {
      id: "a-linha-estranha",
      title: "A linha estranha",
      covers: ["bd-da-conversa-ao-modelo--linhas-de-exemplo"],
      blocks: [
        {
          k: "texto",
          text: "Desenho sem dado sempre parece bom. Antes de criar qualquer coisa, escreva três linhas inventadas por tabela, numa planilha ou no papel, e faça uma delas ser estranha de verdade: a Furna sem ninguém, a pessoa sem telefone, o tambor vazio. Tente encaixá-la sem trapacear.",
        },
        {
          k: "comparacao",
          left: {
            title: "Coube com jeitinho",
            verdict: "evite",
            text: "O lote 7 foi colhido em dois dias. Na coluna `colhido_em` vai o primeiro, e em `observacao` alguém escreve “parte no dia 3”. Nenhuma consulta por data vai achar a segunda metade.",
          },
          right: {
            title: "Mudou o desenho",
            verdict: "prefira",
            text: "Se um lote pode ter mais de um dia, o dia não é medida do lote. É um acontecimento, e cada um ganha uma linha em `colheita`, com o lote, o dia e os quilos.",
          },
        },
        {
          k: "texto",
          text: "Três sinais avisam que não coube: “ver observação”, a mesma coisa cadastrada duas vezes para ter duas datas, e um valor que mente para passar, como o dia 31 de dezembro para quem não sabe o dia. Cada um deles aponta uma coluna, uma tabela ou uma pergunta que faltou. Descobrir isso com nove linhas de brinquedo custa apagar um risco no papel.",
        },
        {
          k: "texto",
          text: "Faça a linha estranha a partir do que já ouviu, e não da imaginação. As exceções da conversa são o melhor material: Nonato com metade, a Furna vazia, a caixa que às vezes muda de lugar. Essa última, aliás, não cabe no desenho atual. `colmeia.apiario_id` guarda só o lugar de hoje. Se alguém quiser saber de onde ela veio, falta uma tabela de mudanças, com data.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "sql",
            id: "o-lote-de-dois-dias",
            title: "O lote de dois dias",
            level: "pratica",
            prompt:
              "A tabela `lote` já existe, com `id` e `florada`. Crie `colheita`, com `lote_id`, `dia` e `quilos`, todas obrigatórias:\n- um lote pode ter colheita em vários dias, e vários lotes podem ser colhidos no mesmo dia;\n- cada lote tem no máximo uma linha por dia;\n- só vale lote que existe.\nDepois grave as duas colheitas do lote 7: 30 quilos em 2026-03-02 e 22 quilos em 2026-03-03.",
            setup: LOTES,
            starter:
              "CREATE TABLE colheita (\n  lote_id INTEGER PRIMARY KEY,\n  dia DATE,\n  quilos REAL\n);\n\nINSERT INTO colheita (lote_id, dia, quilos) VALUES (7, '2026-03-02', 30);\n",
            solution:
              "CREATE TABLE colheita (\n  lote_id INTEGER NOT NULL REFERENCES lote(id),\n  dia DATE NOT NULL,\n  quilos REAL NOT NULL,\n  PRIMARY KEY (lote_id, dia)\n);\n\nINSERT INTO colheita (lote_id, dia, quilos) VALUES\n  (7, '2026-03-02', 30),\n  (7, '2026-03-03', 22);\n",
            tests: [
              {
                name: "o lote 7 tem duas colheitas, 52 quilos ao todo",
                hint: "Com `lote_id` sozinho como chave, o segundo dia não entra.",
                expr: "SELECT lote_id, dia, quilos FROM colheita",
                rows: [
                  [7, "2026-03-02", 30],
                  [7, "2026-03-03", 22],
                ],
              },
              {
                name: "outro lote pode ser colhido no mesmo dia; o mesmo lote, não",
                hint: "O que não se repete é o lote junto com o dia.",
                expr: "INSERT INTO colheita (lote_id, dia, quilos) VALUES (8, '2026-03-02', 11); INSERT OR IGNORE INTO colheita (lote_id, dia, quilos) VALUES (7, '2026-03-02', 5); SELECT COUNT(*) FROM colheita",
                rows: [[3]],
              },
              {
                name: "nenhuma das três colunas fica vazia",
                hint: "`NOT NULL` nas três, inclusive nas que estão na chave.",
                expr: "INSERT OR IGNORE INTO colheita (lote_id, dia, quilos) VALUES (NULL, '2026-04-01', 5), (6, NULL, 5), (6, '2026-04-01', NULL); SELECT COUNT(*) FROM colheita",
                rows: [[2]],
              },
              {
                name: "a colheita aponta para um lote que existe",
                hint: "Falta o `REFERENCES`.",
                expr: 'SELECT lower("table"), lower("from") FROM pragma_foreign_key_list(\'colheita\')',
                rows: [["lote", "lote_id"]],
              },
            ],
            hints: [
              "Faça a pergunta do “mais de um” dos dois lados: um lote tem vários dias, um dia tem vários lotes.",
              "A chave é o par: `PRIMARY KEY (lote_id, dia)`.",
            ],
            explain:
              "Os quilos também mudaram de lugar. Eram do lote e passaram a ser de cada dia, e o total do lote virou uma soma. Se você deixasse o total também em `lote`, haveria dois números para a mesma coisa, e um dia eles discordariam.",
          },
        },
      ],
    },
    {
      id: "caixas-linhas-e-pontas",
      title: "Caixas, linhas e pontas",
      covers: ["bd-da-conversa-ao-modelo--diagrama"],
      blocks: [
        {
          k: "texto",
          text: "O diagrama mostra o desenho inteiro de uma vez. Uma caixa por tabela, uma linha por ligação e, em cada ponta, a resposta às duas perguntas. Mermaid é uma notação em texto puro que muitas ferramentas transformam em desenho, e por ser texto entra no Git ao lado do `CREATE TABLE`:",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "O modelo da cooperativa em Mermaid",
          code: `erDiagram
  apiario   ||--o{ colmeia : tem
  apiario   ||--o{ cuidado : recebe
  apicultor ||--o{ cuidado : assume`,
          notes: [
            { from: 1, text: "Diz que tipo de diagrama vem a seguir." },
            {
              from: 2,
              text: "Cada colmeia está em exatamente um apiário, e um apiário tem zero ou mais colmeias.",
            },
            { from: 4, text: "O texto depois dos dois-pontos é o verbo da ligação." },
          ],
        },
        {
          k: "diagrama",
          caption:
            "O mesmo modelo desenhado. A ligação entre apicultor e apiário passa por `cuidado`, que guarda a parte e a data.",
          diagram: {
            type: "fluxo",
            direction: "horizontal",
            nodes: [
              { id: "apicultor", label: "apicultor", hint: "id, nome" },
              { id: "cuidado", label: "cuidado", hint: "parte, desde", accent: true },
              { id: "apiario", label: "apiario", hint: "id, nome" },
              { id: "colmeia", label: "colmeia", hint: "id, apiario_id" },
            ],
            edges: [
              { from: "apicultor", to: "cuidado", label: "1 para 0 ou mais" },
              { from: "apiario", to: "cuidado", label: "1 para 0 ou mais" },
              { from: "apiario", to: "colmeia", label: "1 para 0 ou mais" },
            ],
          },
        },
        {
          k: "texto",
          text: "Cada ponta tem dois sinais. O `o` lembra um zero e quer dizer que pode não haver; a barra `|` quer dizer um. A chave aberta `{` é o “muitos”, e fica voltada para a tabela que se repete. Assim, `||` é exatamente um, `o|` é zero ou um, `o{` é zero ou mais e `|{` é um ou mais. No lado esquerdo os mesmos sinais aparecem espelhados: `|o`, `}o`, `}|`.",
        },
        {
          k: "texto",
          text: "Cuidado com uma promessa: o desenho aceita qualquer coisa. Escrever `apiario ||--|{ cuidado` afirma que todo apiário tem ao menos um cuidador, e as tabelas de cima não garantem isso. A Furna está aí para provar.",
        },
        {
          k: "texto",
          text: "Mantenha o diagrama pequeno. Quatro ou cinco caixas por assunto se leem de uma olhada; sessenta numa folha viram papel de parede. Se ele e as tabelas discordarem, valem as tabelas, porque são elas que recusam. Por isso, mude os dois no mesmo dia, ou o desenho vira uma mentira bem apresentada.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "leia-as-pontas",
            title: "Leia as pontas",
            level: "pratica",
            prompt: "Ligue cada linha do diagrama à frase que ela afirma. A e B são duas tabelas.",
            pairs: [
              {
                left: "`A ||--o{ B`",
                right: "Cada B tem um A; um A pode estar sem B nenhum ou ter muitos",
              },
              {
                left: "`A ||--|{ B`",
                right: "Cada B tem um A; todo A tem pelo menos um B",
              },
              {
                left: "`A |o--o{ B`",
                right: "Um B pode ficar sem A; um A pode ter muitos B",
              },
              {
                left: "`A ||--o| B`",
                right: "Cada B tem um A; um A tem no máximo um B",
              },
            ],
            hints: [
              "A ponta que encosta em A conta quantos A existem para cada B.",
              "Procure o `o`: onde ele aparece, pode não haver nenhum.",
            ],
            explain:
              "É fácil ler com os lados trocados. A marca ao lado de A responde à pergunta feita por B: “quantos A eu tenho?”. Na tabela, `|o` do lado de A vira uma referência que aceita vazio em B.",
          },
        },
      ],
    },
    {
      id: "o-que-ele-nao-responde",
      title: "O que ele responde, lido em voz alta",
      covers: [
        "bd-da-conversa-ao-modelo--o-que-responde",
        "bd-da-conversa-ao-modelo--ler-em-voz-alta",
      ],
      blocks: [
        {
          k: "texto",
          text: "Peça ao dono umas dez perguntas que ele quer fazer ao sistema e aponte, em cada uma, de que tabelas sai a resposta. As que não têm de onde sair são a parte útil:",
        },
        {
          k: "tabela",
          caption: "Três perguntas e as tabelas de agora",
          head: ["Pergunta", "Sai de", "Responde?"],
          rows: [
            ["Quantos por cento da Serra são de Nonato?", "`cuidado`", "Sim"],
            ["Que apiários estão sem ninguém?", "`apiario` e `cuidado`", "Sim"],
            [
              "Quem cuidava da Furna há dois anos?",
              "nenhuma",
              "Não: quando a pessoa sai, a linha some",
            ],
          ],
        },
        {
          k: "texto",
          text: "Diga isso com todas as letras: “do jeito que está, não vamos saber quem cuidava antes”. O dono pode dar de ombros ou dar um pulo. Os dois resultados são bons, porque a decisão foi dele e foi agora. Descobrir na hora de um processo na justiça seria tarde: dado que ninguém guardou não se recupera com consulta.",
        },
        {
          k: "texto",
          text: "Por fim, volte a quem contou e leia o desenho como frases, sem mostrar caixa nenhuma: “um apicultor pode cuidar de vários apiários; um apiário pode ter mais de um cuidador, cada um com a sua parte; pode também não ter nenhum”. Pare em cada ponto e espere. É nesse silêncio que aparece o “não é bem assim, tem o caso do meu cunhado”. Quem nunca viu um diagrama corrige uma frase errada na hora.",
        },
        {
          k: "texto",
          text: "Saia dessa leitura com três listas curtas: o que foi confirmado, o que mudou e o que ficou sem resposta, com o nome de quem vai responder. Dúvida sem dono costuma ser resolvida por quem escreve o `CREATE TABLE`, às onze da noite, no palpite.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "texto",
            id: "as-perguntas-que-faltam",
            title: "As perguntas que faltam",
            level: "pratica",
            prompt:
              "Você anotou: “O mel de cada entrega vai para um tambor.” Antes de desenhar, escreva as perguntas que levaria de volta ao depósito, em linguagem de quem trabalha lá. Cubra:\n- o lado da entrega, perguntando se ela pode se espalhar;\n- o lado da entrega, perguntando se ela pode ficar de fora;\n- o lado do tambor, perguntando sobre a mistura.",
            starter: "Quantos tambores existem no depósito?",
            rules: [
              {
                name: "Pergunta se uma entrega pode ocupar mais de um tambor",
                must: [
                  "entrega[^.?\\n]{0,40}quantos\\s+tambores[^.?\\n]*\\?|quantos\\s+tambores[^.?\\n]{0,40}entrega[^.?\\n]*\\?|(mais de um|mais que um|mais|dois ou tr[êe]s|dois ou mais|dois|2|v[áa]rios|outros?|segundo|diferentes)\\s+tambor[^.?\\n]*\\?|tambores\\s+(diferentes|separados)[^.?\\n]*\\?|maior\\s+(do\\s+)?que\\s+(o|um)\\s+tambor[^.?\\n]*\\?|tambor[^.?\\n]*\\sem\\s+(outro|dois|mais|v[áa]rios)[^.?\\n]*\\?|(divid|reparti|separa|espalh|sobra|cab|cou)[^.?\\n]*\\?",
                ],
                fix: "Pergunte o que acontece quando a entrega não cabe num tambor só.",
              },
              {
                name: "Pergunta se uma entrega pode não ir para tambor nenhum",
                must: [
                  "(nenhum|sem\\s+(ir|entrar|passar|tambor|ser)|n[ãa]o\\s+(v[áa]|vai|ir|entr|pass|cheg|foi|for|é|seja|caib|us)|de fora|fora d[oe]|direto|devolv|recusad|em (balde|pote|garraf)|em outro lugar|espera|nunca\\s+(chega|vai|entra|passa)|de lado|volt(a|ou|ar)\\s)[^.?\\n]*\\?|tod[ao]\\s+(o\\s+|a\\s+)?(mel|entrega|carga)[^.?\\n]{0,30}\\s(vai|entra|passa|acaba)[^.?\\n]{0,30}tambor[^.?\\n]{0,60}\\?",
                ],
                fix: "Pergunte se há mel que chega e não entra em tambor: devolvido, vendido direto, esperando.",
              },
              {
                name: "Pergunta se um tambor junta mel de várias entregas",
                must: [
                  "tambor[^.?\\n]*(mais de uma|v[áa]ri[ao]s|duas|dois|outr[ao]s?|divers|mistur|junt|diferentes?)[^.?\\n]*\\?|tambor[^.?\\n]{0,50}\\s(s[óo]|somente|apenas|uma [úu]nica|um [úu]nico)\\s[^.?\\n]{0,20}(pessoa|entrega|carga|apicultor|dono)[^.?\\n]{0,40}\\?|tambor[^.?\\n]{0,50}(pessoa|entrega|carga|apicultor|dono)\\s+(s[óo]|[úu]nic[ao]|apenas)(?!\\p{L})[^.?\\n]{0,40}\\?|de\\s+quant[ao]s\\s+(pessoas|entregas|cargas|apicultores|donos)[^.?\\n]{0,60}tambor[^.?\\n]{0,40}\\?|(mistur|junt)[^.?\\n]*(tambor|entrega|mel|carga)[^.?\\n]*\\?|(mais de uma|v[áa]ri[ao]s|duas|dois|outr[ao]s?|divers[ao]s)[^.?\\n]{0,60}mesmo\\s+tambor[^.?\\n]{0,60}\\?|tambor[^.?\\n]{0,60}quant[ao]s\\s+(pessoas|entregas|cargas|apicultores|donos)[^.?\\n]{0,60}\\?",
                ],
                fix: "Olhe pelo outro lado: de quantas entregas pode vir o mel de um tambor?",
              },
            ],
            model:
              "Quando a entrega é grande, o mel de uma pessoa pode ir para mais de um tambor?\nJá aconteceu de um mel chegar e não ir para tambor nenhum, por exemplo porque foi devolvido?\nNo mesmo tambor pode ter mel de várias entregas, de pessoas diferentes?",
            hints: [
              "São as duas perguntas desta aula, “pode nenhum?” e “pode mais de um?”, com as palavras do depósito.",
              "“Já aconteceu de…” costuma render mais que “pode…”.",
            ],
            explain:
              "A plataforma procura as três perguntas, e não o jeito de fazê-las. Se a resposta à primeira e à terceira for sim, a ligação entre entrega e tambor pede tabela própria, com os quilos de cada par. A frase anotada, sozinha, teria virado uma coluna.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "lacunas",
    id: "a-horta-do-bairro",
    title: "A horta do bairro",
    level: "desafio",
    prompt:
      "Outra conversa: “Tem canteiro sem ninguém e tem canteiro que três vizinhos dividem. Dona Lia está em dois. Quem entra num canteiro assume uma tarefa ali: regar, adubar. Toda colheita é de um canteiro, a gente anota o dia. Canteiro novo passa meses sem colheita nenhuma.”\nComplete o diagrama e as tabelas:\n- as lacunas 1 e 2 são a ponta do lado direito, com dois sinais cada uma;\n- toda referência se chama como a tabela apontada, seguida de `_id`;\n- a mesma pessoa não aparece duas vezes no mesmo canteiro.",
    lang: "sql",
    template: `-- erDiagram
--   canteiro ||--{{1}} colheita : rende
--   canteiro ||--{{2}} partilha : tem
--   vizinho  ||--o{ partilha : participa

CREATE TABLE canteiro (id int PRIMARY KEY, numero int NOT NULL);
CREATE TABLE vizinho (id int PRIMARY KEY, nome text NOT NULL);

CREATE TABLE partilha (
  canteiro_id int NOT NULL REFERENCES {{3}}(id),
  vizinho_id int NOT NULL REFERENCES vizinho(id),
  {{4}} text NOT NULL,
  PRIMARY KEY ({{5}})
);

CREATE TABLE colheita (
  id int PRIMARY KEY,
  {{6}} int {{7}} REFERENCES canteiro(id),
  dia date NOT NULL
);`,
    blanks: [
      { accept: ["o{"], ignoreCase: true },
      { accept: ["o{"], ignoreCase: true },
      { accept: ["canteiro"], ignoreCase: true },
      { accept: ["tarefa"], ignoreCase: true },
      {
        accept: [
          "canteiro_id, vizinho_id",
          "canteiro_id,vizinho_id",
          "vizinho_id, canteiro_id",
          "vizinho_id,canteiro_id",
        ],
        ignoreCase: true,
      },
      { accept: ["canteiro_id"], ignoreCase: true },
      { accept: ["NOT NULL"], ignoreCase: true },
    ],
    hints: [
      "Um canteiro novo tem zero colheitas, e um abandonado tem zero vizinhos. Que sinal quer dizer zero?",
      "A quarta lacuna é o dado que só existe para a dupla: o que aquela pessoa faz naquele canteiro.",
      "“Toda colheita é de um canteiro” diz duas coisas: qual é a coluna e que ela não pode faltar.",
    ],
    explain:
      "A tarefa ficou na partilha, porque Dona Lia pode regar num canteiro e adubar no outro. E o modelo já nasce com perguntas a fazer: uma pessoa pode ter duas tarefas no mesmo canteiro? Quem estava ali no ano passado? Se a resposta mudar a chave, ainda é só um risco no papel.",
  },
  recap: [
    "Anote frases inteiras de quem faz o trabalho. A exceção costuma vir umas frases depois da regra.",
    "Separe coisa, acontecimento, ligação e medida. Coisa e acontecimento viram tabela; medida vira coluna.",
    "Para cada ligação, pergunte dos dois lados: pode nenhum? Pode mais de um?",
    "Mais de um dos dois lados pede tabela própria, com o par como chave e o que só existe para a dupla.",
    "Teste com uma linha estranha. “Ver observação” é sinal de que o desenho não a aceitou.",
    "Leia o modelo em voz alta, e diga também o que ele não responde.",
  ],
};
