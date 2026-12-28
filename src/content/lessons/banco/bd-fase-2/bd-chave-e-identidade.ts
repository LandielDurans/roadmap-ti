import type { Lesson } from "@/domain/lesson";

const DOIS_CADASTROS = `CREATE TABLE apicultor (id INT PRIMARY KEY, nome TEXT NOT NULL);
CREATE TABLE entrega (id INT PRIMARY KEY, apicultor_id INT NOT NULL REFERENCES apicultor(id), quilos REAL NOT NULL);
CREATE TABLE cuidado (
  apiario_id INT NOT NULL,
  apicultor_id INT NOT NULL REFERENCES apicultor(id),
  parte INT NOT NULL,
  PRIMARY KEY (apiario_id, apicultor_id)
);
CREATE TABLE fusao (antigo INT PRIMARY KEY, novo INT NOT NULL);
INSERT INTO apicultor VALUES (1, 'Zefa'), (2, 'Nonato'), (6, 'Josefa');
INSERT INTO entrega VALUES (1, 1, 42.5), (2, 2, 30), (3, 6, 18), (4, 6, 25);
INSERT INTO cuidado VALUES (11, 1, 50), (11, 6, 30), (11, 2, 20), (12, 6, 100);`;

export const lesson: Lesson = {
  topicId: "bd-chave-e-identidade",
  opening:
    "O comprador fechou 42 tambores, porque o sistema mostrava 42. O caminhão encosta em Picos e o depósito tem 41. Ninguém roubou nada. Em março, dois ajudantes anotaram o mesmo tambor, um de manhã e outro à tarde, e o banco gravou os dois lançamentos: o de número 87 e o de número 92. Para ele são linhas diferentes, já que os números são diferentes. Como o banco poderia saber que era o mesmo tambor?",
  goal: "No fim você declara o que aponta para a linha e o que identifica a coisa, escolhe entre número e UUID sabendo o custo, e funde dois cadastros da mesma pessoa sem soltar nenhuma entrega.",
  chapters: [
    {
      id: "apontar-e-reconhecer",
      title: "Apontar é uma coisa, reconhecer é outra",
      covers: ["bd-chave-e-identidade--duas-perguntas", "bd-chave-e-identidade--so-o-id-nao-basta"],
      blocks: [
        {
          k: "texto",
          text: "Há duas perguntas escondidas na palavra “chave”. A primeira é do banco: como eu aponto para esta linha? Quem responde é a chave primária, e um número sem significado serve muito bem. A segunda é das pessoas: como sabemos que é o mesmo tambor? No depósito, a resposta está pintada na tampa: o entreposto, a safra e o número.",
        },
        {
          k: "texto",
          text: "Quem só responde à primeira ganha o tambor 87 e o 92. O `id` não protege de repetição nenhuma, porque o banco inventa um novo a cada gravação. A segunda resposta também precisa ser declarada, com `UNIQUE`: uma restrição que recusa a linha se aquela combinação já existir.",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "As duas respostas na mesma tabela",
          code: `CREATE TABLE tambor (
  id         int GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  entreposto text NOT NULL,
  safra      int NOT NULL,
  numero     int NOT NULL,
  quilos     numeric(6,1),
  CONSTRAINT tambor_rotulo_unico UNIQUE (entreposto, safra, numero)
);`,
          notes: [
            { from: 2, text: "Como o banco aponta: ele mesmo numera." },
            { from: 7, text: "Como as pessoas reconhecem. O nome da regra aparece na recusa." },
          ],
        },
        {
          k: "texto",
          text: "E se a tabela já existe, com meses de lançamentos? Tente criar a regra e o PostgreSQL confere tudo o que está gravado. Havendo um par repetido, ele recusa a regra e diz qual é:",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "A regra que chega atrasada",
          code: `ALTER TABLE tambor
ADD CONSTRAINT tambor_rotulo_unico UNIQUE (entreposto, safra, numero);`,
          output: `ERROR:  could not create unique index "tambor_rotulo_unico"
DETAIL:  Key (entreposto, safra, numero)=(Picos, 2026, 1) is duplicated.`,
        },
        {
          k: "texto",
          text: "A mensagem mostra só um caso, e pode haver trinta. Liste todos antes, com o `GROUP BY` pelas três colunas e `HAVING count(*) > 1`. Depois leve a lista ao depósito. As duas linhas podem ser o mesmo tambor anotado duas vezes, ou dois tambores em que alguém pintou o número errado. Pela tela, os dois casos são iguais, e apagar a linha errada some com mel de verdade.",
        },
        {
          k: "texto",
          text: "Resolvidas as repetidas, a regra é criada e passa a valer para sempre, inclusive para quem grava por outra tela ou por um programa que você não conhece. Uma conferência na tela de cadastro não dá essa garantia. Dois ajudantes que apertam o botão no mesmo segundo consultam, não encontram nada, e gravam os dois.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "a-chave-com-furo",
            title: "A chave com furo",
            level: "aquecimento",
            prompt:
              "Os laudos são numerados por laboratório, e a contagem recomeça a cada ano. A regra `UNIQUE` está certa, mas dois laudos idênticos, sem o ano, entraram na tabela. O movimento do laudo também aponta para vários laudos ao mesmo tempo. Marque a linha que abriu cada furo.",
            lang: "sql",
            code: `CREATE TABLE laudo (
  id int GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  laboratorio text NOT NULL,
  ano int,
  numero int NOT NULL,
  UNIQUE (laboratorio, ano, numero)
);
CREATE TABLE envio_laudo (
  id int GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  laudo_numero int NOT NULL,
  enviado_em date NOT NULL
);`,
            lines: [4, 10],
            hints: [
              "No primeiro furo, compare as três colunas da regra. Qual delas aceita faltar?",
              "No segundo, pergunte: o número 15 é de qual laboratório, e de que ano?",
            ],
            explain:
              "Para o `UNIQUE`, vazio não é igual a vazio, e a linha sem ano escapa da comparação. O conserto é `ano int NOT NULL`. Já o envio guardou o número que se lê no papel, quando devia guardar `laudo_id`, com `REFERENCES laudo(id)`.",
          },
        },
      ],
    },
    {
      id: "um-em-cada-safra",
      title: "O tambor 1 de cada safra",
      covers: [
        "bd-chave-e-identidade--chave-composta",
        "bd-chave-e-identidade--numero-que-recomeca",
      ],
      blocks: [
        {
          k: "texto",
          text: "Uma chave composta é a que precisa de mais de uma coluna. Nenhuma das três do tambor identifica nada sozinha: há muitos tambores em Picos, muitos em 2026, e todo entreposto tem o seu número 1. Só o trio aponta para um objeto. Para escolher as colunas, complete a frase com quem trabalha lá: “não pode haver dois com o mesmo…”.",
        },
        {
          k: "comparacao",
          left: {
            title: "Colunas de menos",
            verdict: "evite",
            text: "`UNIQUE (entreposto, numero)` funciona o ano inteiro. Em janeiro a pintura recomeça em 1, e o banco recusa um tambor legítimo.",
          },
          right: {
            title: "Colunas demais",
            verdict: "evite",
            text: "`UNIQUE (entreposto, safra, numero, quilos)` deixa entrar o mesmo tambor outra vez, basta que a segunda pesagem dê 100 gramas de diferença.",
          },
        },
        {
          k: "texto",
          text: "Teste a regra pelos dois lados: um `INSERT` que deve entrar e um que deve ser recusado. E ponha `NOT NULL` em cada parte. No padrão do PostgreSQL, e também no SQLite desta página, duas linhas com a safra vazia não contam como repetidas.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            id: "quais-tambores-entraram",
            title: "Quais tambores entraram?",
            level: "pratica",
            prompt:
              "Os sete comandos rodam um de cada vez. Quando um é recusado, os outros continuam. Escreva as etiquetas que a consulta final mostra, uma por linha.",
            lang: "sql",
            code: `CREATE TABLE tambor (
  etiqueta text PRIMARY KEY,
  entreposto text, safra int, numero int,
  UNIQUE (entreposto, safra, numero)
);
INSERT INTO tambor VALUES ('a', 'Picos', 2026, 1);
INSERT INTO tambor VALUES ('b', 'Picos', 2026, 1);
INSERT INTO tambor VALUES ('c', 'Picos', 2025, 1);
INSERT INTO tambor VALUES ('d', 'Crato', 2026, 1);
INSERT INTO tambor VALUES ('e', 'Picos', NULL, 1);
INSERT INTO tambor VALUES ('f', 'Picos', NULL, 1);
INSERT INTO tambor VALUES ('g', 'Crato', 2026, 1);

SELECT etiqueta FROM tambor ORDER BY etiqueta;`,
            accept: ["a\nc\nd\ne\nf"],
            hints: [
              "Compare o trio inteiro. Basta uma coluna diferente para a linha entrar.",
              "O `e` e o `f` têm a safra vazia. Vazio é igual a vazio?",
            ],
            explain:
              "Só `b` e `g` repetem um trio completo. O `f` é o perigoso: para uma pessoa ele é igual ao `e`, e a regra deixou passar. Com `safra int NOT NULL`, nem o `e` entraria, e alguém teria de descobrir a safra antes de gravar.",
          },
        },
        {
          k: "texto",
          text: "Quem anota um movimento também sofre com número que recomeça. “Saiu o tambor 1” gravado como `numero = 1` casa, na junção, com o tambor 1 de todas as safras e de todos os entrepostos. A referência leva o `id`, ou então as três colunas. O `id` tem uma vantagem extra: se descobrirem que o número foi pintado errado, corrige-se uma linha em `tambor`, e o histórico inteiro continua preso ao tambor certo.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "sql",
            id: "o-numero-que-recomeca",
            title: "O número que recomeça",
            level: "pratica",
            prompt:
              "O número pintado no tambor recomeça em 1 a cada safra, em cada entreposto. Hoje a tabela usa só esse número como chave, e o tambor 1 da safra nova é recusado. Recrie as duas tabelas:\n- `tambor`: `id` como chave primária e as colunas obrigatórias `entreposto`, `safra` e `numero`;\n- `movimento`: `id` como chave primária e `tambor_id`, obrigatório, apontando para o `id` do tambor.\nO banco deve recusar número repetido na mesma safra do mesmo entreposto, e só nesse caso.",
            setup: "",
            starter:
              "CREATE TABLE tambor (\n  numero INTEGER PRIMARY KEY,\n  entreposto TEXT NOT NULL,\n  safra INTEGER NOT NULL\n);\nCREATE TABLE movimento (\n  id INTEGER PRIMARY KEY,\n  tambor_id INTEGER NOT NULL REFERENCES tambor(numero)\n);\n",
            solution:
              "CREATE TABLE tambor (\n  id INTEGER PRIMARY KEY,\n  entreposto TEXT NOT NULL,\n  safra INTEGER NOT NULL,\n  numero INTEGER NOT NULL,\n  UNIQUE (entreposto, safra, numero)\n);\nCREATE TABLE movimento (\n  id INTEGER PRIMARY KEY,\n  tambor_id INTEGER NOT NULL REFERENCES tambor(id)\n);\n",
            tests: [
              {
                name: "o número 1 volta em outra safra e em outro entreposto",
                hint: "Se `numero` for único sozinho, o segundo tambor 1 não entra.",
                expr: "INSERT INTO tambor (id, entreposto, safra, numero) VALUES (10, 'Picos', 2025, 1), (11, 'Picos', 2026, 1), (12, 'Crato', 2026, 1), (13, 'Picos', 2026, 2); SELECT COUNT(*) FROM tambor",
                rows: [[4]],
              },
              {
                name: "o mesmo trio é recusado, e nenhuma das três partes fica vazia",
                hint: "Chave primária no `id` não impede o repetido de verdade: falta dizer que combinação é única.",
                expr: "INSERT INTO tambor (id, entreposto, safra, numero) VALUES (10, 'Picos', 2026, 1); INSERT OR IGNORE INTO tambor (id, entreposto, safra, numero) VALUES (11, 'Picos', 2026, 1), (12, NULL, 2026, 5), (13, 'Picos', NULL, 5), (14, 'Picos', 2026, NULL); SELECT COUNT(*) FROM tambor",
                rows: [[1]],
              },
              {
                name: "corrigir o número pintado não solta os movimentos",
                hint: "O movimento guarda o `id`, que não muda. E um tambor pode ter vários movimentos.",
                expr: "INSERT INTO tambor (id, entreposto, safra, numero) VALUES (10, 'Picos', 2026, 1); INSERT INTO movimento (id, tambor_id) VALUES (1, 10), (2, 10); UPDATE tambor SET numero = 7 WHERE id = 10; SELECT t.numero FROM movimento m JOIN tambor t ON t.id = m.tambor_id",
                rows: [[7], [7]],
              },
              {
                name: "a chave primária das duas tabelas é o `id`",
                hint: "O trio é `UNIQUE`. Quem aponta a linha é `id`, com `PRIMARY KEY`, em `tambor` e em `movimento`.",
                expr: "SELECT (SELECT lower(group_concat(name)) FROM pragma_table_info('tambor') WHERE pk > 0), (SELECT lower(group_concat(name)) FROM pragma_table_info('movimento') WHERE pk > 0)",
                rows: [["id", "id"]],
              },
              {
                name: "movimento aponta para o `id` do tambor",
                hint: "`tambor_id INTEGER NOT NULL REFERENCES tambor(id)`.",
                expr: 'SELECT lower("table"), lower("from"), lower(COALESCE("to", \'id\')) FROM pragma_foreign_key_list(\'movimento\')',
                rows: [["tambor", "tambor_id", "id"]],
              },
              {
                name: "o movimento sempre diz de que tambor é",
                hint: "Falta `NOT NULL` em `tambor_id`.",
                expr: "INSERT OR IGNORE INTO movimento (id, tambor_id) VALUES (1, NULL); SELECT COUNT(*) FROM movimento",
                rows: [[0]],
              },
            ],
            hints: [
              "Complete: não pode haver dois tambores com o mesmo… e o mesmo… e o mesmo…",
              "A regra vai numa linha própria: `UNIQUE (entreposto, safra, numero)`.",
              "Em `movimento`, troque `tambor(numero)` por `tambor(id)`.",
            ],
            explain:
              "A chave antiga funcionou por uma safra inteira, e é isso que a torna traiçoeira: o defeito tem data marcada para aparecer. No PostgreSQL você escreveria `id int GENERATED ALWAYS AS IDENTITY PRIMARY KEY`, forma que o SQLite desta página não conhece.",
          },
        },
      ],
    },
    {
      id: "deixar-o-banco-numerar",
      title: "Deixar o banco numerar",
      covers: ["bd-chave-e-identidade--numero-sequencial", "bd-chave-e-identidade--o-que-revela"],
      blocks: [
        {
          k: "texto",
          text: "`GENERATED ALWAYS AS IDENTITY` entrega a numeração ao PostgreSQL. Você grava sem citar o `id`, e ele põe o próximo. O `ALWAYS` ainda recusa quem tenta escolher um número à mão, coisa que mais tarde bateria com um gerado:",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "O número é dele",
          code: `INSERT INTO tambor (id, entreposto, safra, numero)
VALUES (50, 'Picos', 2026, 9);`,
          output: `ERROR:  cannot insert a non-DEFAULT value into column "id"
DETAIL:  Column "id" is an identity column defined as GENERATED ALWAYS.
HINT:  Use OVERRIDING SYSTEM VALUE to override.`,
        },
        {
          k: "texto",
          text: "Para saber que número saiu, peça na mesma frase: `INSERT … RETURNING id`. Só não confunda essa fila de números com uma contagem. O PostgreSQL entrega o próximo e segue em frente, sem esperar para ver se a gravação vai dar certo. Se esperasse, duas pessoas gravando ao mesmo tempo ficariam em fila. Número entregue não volta.",
        },
        {
          k: "texto",
          text: "Os números também acabam. Um `int` vai até 2.147.483.647, folga enorme para tambores. Uma tabela que recebe leituras de sensor a cada segundo, de milhares de colmeias, chega lá. Nesses casos comece com `bigint`, que gasta 8 bytes no lugar de 4, porque trocar o tipo da chave com o sistema cheio é um trabalho que ninguém quer.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            id: "o-recibo-que-pulou",
            title: "O recibo que pulou",
            level: "pratica",
            prompt:
              "No PostgreSQL, a tabela `recibo` está vazia e o próximo número é 1. O segundo comando é recusado, porque `quilos` não aceita vazio. Escreva o que a consulta final devolve, um número por linha.",
            lang: "sql",
            code: `-- id int GENERATED ALWAYS AS IDENTITY, quilos numeric(6,1) NOT NULL
INSERT INTO recibo (quilos) VALUES (18);
INSERT INTO recibo (quilos) VALUES (NULL);   -- recusado
BEGIN;
INSERT INTO recibo (quilos) VALUES (25);
ROLLBACK;
INSERT INTO recibo (quilos) VALUES (30);
INSERT INTO recibo (quilos) VALUES (12);

SELECT id FROM recibo ORDER BY id;`,
            accept: ["1\n4\n5"],
            hints: [
              "O número é entregue antes de o banco conferir a linha.",
              "O `ROLLBACK` desfaz a gravação. Ele devolve o número à fila?",
            ],
            explain:
              "O 2 foi gasto na linha recusada, e o 3, na desfeita. Se um contador exigir recibos sem buraco, o `id` não atende: é outra coluna, com uma regra que controla a fila. E “temos 5 recibos porque o último é o 5” já nasce errado.",
          },
        },
        {
          k: "texto",
          text: "Número em sequência também fala com quem está de fora. Um concorrente vende um tambor à cooperativa em março e recebe o recibo 120. Vende outro em abril e recebe o 180. Ele acaba de estimar quantos recibos saíram no intervalo. E se o endereço da página termina em `/recibo/180`, a curiosidade de digitar 179 é grande.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "digitaram-o-179",
            title: "Digitaram o 179",
            level: "pratica",
            prompt:
              "Um apicultor trocou o 180 por 179 no endereço e leu o recibo de outra pessoa. O que conserta o problema?",
            options: [
              {
                text: "Conferir, a cada pedido, se aquele recibo é de quem está pedindo",
                correct: true,
                feedback:
                  "O defeito é que o sistema entregou sem perguntar de quem era. Com a conferência, o 179 responde “não encontrado” para ele.",
              },
              {
                text: "Trocar o número por um identificador aleatório e comprido no endereço",
                correct: false,
                feedback:
                  "Fica difícil adivinhar, e continua aberto a quem receber o link encaminhado, achar no histórico ou ler num registro.",
              },
              {
                text: "Começar a numeração em 48000 para que ninguém saiba quantos existem",
                correct: false,
                feedback: "Quem tem o 48180 ainda chega ao 48179 tirando um.",
              },
              {
                text: "Tirar o número da tela e deixá-lo só no endereço da página, em cinza",
                correct: false,
                feedback: "O endereço continua editável, e foi por ele que o vizinho entrou.",
              },
            ],
            hints: [
              "Separe duas coisas: adivinhar o número e poder ver o que ele aponta.",
              "Imagine que o identificador vazou. Qual opção ainda protege?",
            ],
            explain:
              "Identificador difícil reduz a curiosidade e esconde a contagem, e pode valer a pena por isso. Quem barra é a regra de acesso, que tem uma fase só para ela mais adiante.",
          },
        },
      ],
    },
    {
      id: "nascer-sem-perguntar",
      title: "Nascer sem perguntar ao banco",
      covers: ["bd-chave-e-identidade--uuid"],
      blocks: [
        {
          k: "texto",
          text: "O ajudante anota entregas no apiário, sem sinal, e descarrega tudo à noite. Se o telefone dele numerar a partir de 1, e o do colega também, os números se atropelam na chegada. Falta um identificador que cada aparelho possa criar sozinho, sem combinar com ninguém.",
        },
        {
          k: "texto",
          text: "Esse é o UUID, um número de 128 bits escrito com 32 letras e algarismos em cinco grupos. A versão 4 é quase toda sorteada, e o espaço é tão grande que a chance de dois iguais, na prática, se despreza. A versão 7 começa pelo instante em que nasceu e completa com sorteio. O PostgreSQL gera as duas, a segunda desde a versão 18:",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "Três de cada, gerados em seguida",
          code: `gen_random_uuid()
9df49a04-d59d-421e-a92c-9bf977bd81ff
9ea35607-e555-46c1-8c85-424f0f360377
60bb45aa-6df6-40cd-9809-12fc6c3dbc44

uuidv7()
01a2bde0-ef2b-78c9-8d4f-76d65bd1c98e
01a2bde0-ef2b-78da-a19c-dc228dd132cd
01a2bde0-ef2b-78de-a732-8914a60e989d`,
          notes: [
            { from: 2, text: "Nenhuma relação entre um e o seguinte." },
            { from: 7, text: "O começo é o relógio: os três nasceram juntos e já saem em ordem." },
          ],
        },
        {
          k: "tabela",
          caption: "O que se paga por cada um",
          head: ["O que pesa", "`int`", "UUID 4", "UUID 7"],
          rows: [
            ["Tamanho", "4 bytes (`bigint`: 8)", "16 bytes", "16 bytes"],
            ["Quem gera", "o banco", "qualquer um", "qualquer um"],
            ["Conta quantos há", "sim", "não", "não"],
            ["Diz quando nasceu", "só a ordem", "não", "sim, até o milissegundo"],
            ["Ditar ao telefone", "fácil", "ninguém merece", "ninguém merece"],
          ],
        },
        {
          k: "texto",
          text: "Aqueles 16 bytes se repetem em cada tabela que aponta para a linha. E o relógio do 7 é legível: `uuid_extract_timestamp` devolve o instante. Para um tambor, tanto faz. Para o cadastro de um paciente, a hora em que ele chegou pode ser informação demais. Sem um motivo como o do telefone sem sinal, o número simples resolve. E o UUID também só aponta: o tambor lançado duas vezes ganha dois UUIDs, e o `UNIQUE` continua necessário.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "o-peso-das-referencias",
            title: "O peso das referências",
            level: "pratica",
            prompt:
              "A tabela `entrega` tem 2 milhões de linhas e três referências: `apicultor_id`, `lote_id` e `tambor_id`. Hoje as três são `int`. Se as três virarem UUID, quantos megabytes a mais os valores ocupam? Conte 1 MB como 1 milhão de bytes e deixe os índices de fora.",
            answer: 72,
            tolerance: 0,
            unit: "MB",
            hints: [
              "Quantos bytes a mais tem cada valor? São 16 no lugar de 4.",
              "Multiplique pelas três colunas e depois pelos 2 milhões de linhas.",
            ],
            explain:
              "São 12 bytes a mais, vezes 3 colunas, vezes 2 milhões. Cabe em qualquer disco de hoje, e ainda assim cada índice sobre essas colunas também engorda, e o que não cabe na memória é lido do disco. O custo raramente proíbe o UUID. Ele pede um motivo.",
          },
        },
      ],
    },
    {
      id: "a-chave-que-vem-do-mundo",
      title: "A chave que vem do mundo",
      covers: ["bd-chave-e-identidade--chave-do-mundo"],
      blocks: [
        {
          k: "texto",
          text: "Se a pessoa já tem um documento, por que inventar outro número? Porque o do mundo não obedece a você. O telefone troca de dono. A placa muda. O documento é digitado com um algarismo trocado, ou a pessoa ainda não o tem. Quando ele é a chave primária, todas as tabelas que apontam para a pessoa carregam uma cópia, e consertar um algarismo esbarra em cada uma:",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "Corrigir um documento que é chave primária",
          code: `UPDATE pessoa SET cpf = 'doc-9' WHERE cpf = 'doc-1';`,
          output: `ERROR:  update or delete on table "pessoa" violates foreign key constraint "venda_cpf_fkey" on table "venda"
DETAIL:  Key (cpf)=(doc-1) is still referenced from table "venda".`,
        },
        {
          k: "texto",
          text: "Há ainda o lado da privacidade: um dado pessoal acaba espalhado por tabelas de venda, laudo e movimento, onde ninguém precisava dele. Guarde o documento numa coluna só, com `UNIQUE`, na tabela da pessoa. Se ele puder faltar, deixe que aceite vazio, e a mesma regra que era furo no tambor aqui ajuda, porque vários vazios convivem. O resto do banco aponta pelo `id`.",
        },
        {
          k: "texto",
          text: "O e-mail merece a mesma desconfiança, mesmo parecendo feito para isso. Duas pessoas da mesma casa dividem um. Alguém troca de provedor. E `Zefa@exemplo.com` e `zefa@exemplo.com` são textos diferentes para o `UNIQUE`, embora ninguém os trate como dois endereços. Se ele tiver de ser único, guarde sempre em minúsculas.",
        },
        {
          k: "texto",
          text: "Existe uma exceção honesta: lista curta, estável e mantida por outro. A sigla do estado cabe como chave de uma tabela `uf`. Ela não muda, todo mundo a lê sem junção, e são 27 linhas.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "que-chave-para-cada-caso",
            title: "Que chave para cada caso?",
            level: "pratica",
            prompt: "Ligue cada situação à saída que combina com ela.",
            pairs: [
              {
                left: "Pesagens anotadas em três celulares sem sinal, juntadas à noite",
                right: "UUID gerado em cada aparelho",
              },
              {
                left: "Estados do Brasil, para preencher o endereço",
                right: "A própria sigla como chave primária",
              },
              {
                left: "Sócio com documento, que às vezes só chega um mês depois",
                right: "Número interno, e a coluna opcional com `UNIQUE`",
              },
              {
                left: "Quem cuida de qual apiário, uma vez só por dupla",
                right: "As duas referências juntas, sem inventar outra coluna",
              },
            ],
            hints: [
              "Em dois dos casos, o que identifica pode faltar ou nascer longe do banco. Em quais?",
              "A dupla já é a chave.",
            ],
            explain:
              "Repare no que decide: onde o registro nasce, se o valor muda, se pode faltar. Preferência pessoal quase não entra. E nos quatro casos cabe a segunda pergunta da aula: o que impede a mesma coisa de entrar duas vezes?",
          },
        },
      ],
    },
    {
      id: "zefa-e-josefa",
      title: "Zefa e Josefa",
      covers: ["bd-chave-e-identidade--fundir-cadastros"],
      blocks: [
        {
          k: "texto",
          text: "No entreposto do Crato, Zefa disse o nome inteiro, Josefa, e ganhou um cadastro novo, o 6. Já tinha o 1. Nenhuma regra foi quebrada: as duas linhas têm nomes e números diferentes. Para descobrir, foi preciso alguém que conhecesse as duas e soubesse que eram uma. Antes de mexer, confirme com a pessoa: nome parecido, ou até igual, não prova nada.",
        },
        {
          k: "texto",
          text: 'Apagar o 6 logo de saída é recusado, com `Key (id)=(6) is still referenced from table "entrega"`. Ainda bem. A ordem é primeiro levar tudo do 6 para o 1, e só depois apagar. Tudo dentro de uma transação, com a conferência antes do `COMMIT`:',
        },
        {
          k: "codigo",
          lang: "sql",
          title: "A fusão numa tabela",
          code: `BEGIN;
UPDATE entrega SET apicultor_id = 1 WHERE apicultor_id = 6;
INSERT INTO fusao (antigo, novo, quando) VALUES (6, 1, '2026-04-02');
DELETE FROM apicultor WHERE id = 6;

SELECT apicultor_id, count(*) AS entregas, sum(quilos) AS quilos
FROM entrega GROUP BY apicultor_id ORDER BY apicultor_id;
COMMIT;`,
          notes: [
            { from: 3, text: "Quem chegar com um recibo antigo, no nome do 6, ainda será achado." },
            {
              from: 6,
              text: "Compare com o que você anotou antes: 1 entrega do cadastro 1 mais 2 do cadastro 6.",
            },
          ],
          output: ` apicultor_id | entregas | quilos
--------------+----------+--------
            1 |        3 |   85.5
            2 |        1 |   30.0
(2 rows)`,
        },
        {
          k: "texto",
          text: "Agora `cuidado`, em que a chave é a dupla. Se Zefa e Josefa apareciam no mesmo apiário, trocar 6 por 1 criaria duas linhas iguais, e o banco recusa: `Key (apiario_id, apicultor_id)=(11, 1) already exists`. As duas partes pertencem à mesma pessoa. Some-as numa linha só, apague a que sobrou e então troque o resto. Pular esse caso e apagar a linha do 6 tiraria de Zefa um pedaço do mel.",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "Somar uma linha na outra, no apiário 11",
          code: `UPDATE cuidado
SET parte = parte + (SELECT c.parte FROM cuidado c
                     WHERE c.apiario_id = 11 AND c.apicultor_id = 6)
WHERE apiario_id = 11 AND apicultor_id = 1
RETURNING apiario_id, apicultor_id, parte;`,
          notes: [
            {
              from: 2,
              to: 3,
              text: "O valor novo pode vir de uma consulta entre parênteses, desde que ela devolva uma linha só. Aqui a dupla é a chave, e garante isso.",
            },
            {
              from: 4,
              text: "Sem este filtro, as outras linhas receberiam a soma também.",
            },
          ],
          output: ` apiario_id | apicultor_id | parte
------------+--------------+-------
         11 |            1 |    80
(1 row)`,
        },
        {
          k: "texto",
          text: "Para valer em qualquer apiário, a consulta de dentro olha a linha que está sendo mudada: `c.apiario_id = cuidado.apiario_id`. É a mesma ligação entre dentro e fora que você escreveu com `EXISTS`.",
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "Fundir não tem desfazer fácil",
          text: "Depois do `COMMIT`, as entregas do 1 e as do 6 ficam misturadas. Se a confirmação estava errada, separar exige saber quais linhas vieram de quem. Guarde uma cópia delas antes de começar.",
        },
        {
          k: "texto",
          text: "Falta o destino da linha antiga. A tabela `fusao` guarda uma linha por cadastro extinto: de 6 para 1, e o dia. Sem ela, um recibo impresso no ano passado com o número 6 vira um mistério, e quem perguntar por Josefa ouvirá que ela nunca existiu.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "ordenar",
            id: "fundir-sem-soltar",
            title: "Fundir sem soltar",
            level: "aquecimento",
            prompt:
              "Ponha em ordem a fusão do cadastro 6 no 1. As entregas são trocadas antes dos cuidados.",
            items: [
              "Confirmar com a pessoa que os dois cadastros são dela",
              "Anotar entregas, quilos e partes de cada cadastro",
              "Com tudo anotado, abrir a transação com `BEGIN`",
              "Passar as entregas do 6 para o 1",
              "Somar as partes nos apiários em que os dois aparecem, e apagar ali a linha do 6",
              "Passar para o 1 os cuidados que ainda restam no 6",
              "Apagar o cadastro 6, que já não é citado por ninguém",
              "Comparar com o que foi anotado e só então gravar com `COMMIT`",
            ],
            hints: [
              "O que se faz fora do banco vem primeiro.",
              "Ninguém pode ser apagado enquanto alguma linha o cita.",
            ],
            explain:
              "A conferência fica dentro da transação de propósito. Se a soma não bater, um `ROLLBACK` devolve tudo ao começo. Depois do `COMMIT`, a mesma diferença vira um dia de trabalho.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "codigo",
    runtime: "sql",
    id: "josefa-virou-zefa",
    title: "Josefa virou Zefa",
    level: "desafio",
    prompt:
      "Confirmado: o cadastro 6 (Josefa) e o 1 (Zefa) são a mesma pessoa, e fica o 1. Há registros em `entrega (id, apicultor_id, quilos)` e em `cuidado (apiario_id, apicultor_id, parte)`. Escreva a fusão, numa transação, de modo que no fim:\n- toda entrega do 6 seja do 1;\n- no apiário em que os dois apareciam, reste uma linha do 1 com a soma das partes;\n- nos outros, a linha do 6 passe para o 1 com a mesma parte;\n- `fusao (antigo, novo)` guarde que o 6 virou 1;\n- o cadastro 6 não exista mais, e os outros cadastros fiquem como estavam.\nO teste acrescenta outros apiários e entregas: não conte com os números de agora.",
    setup: DOIS_CADASTROS,
    starter:
      "BEGIN;\nUPDATE entrega SET apicultor_id = 1 WHERE apicultor_id = 6;\nUPDATE cuidado SET apicultor_id = 1 WHERE apicultor_id = 6;\nDELETE FROM apicultor WHERE id = 6;\nCOMMIT;\n",
    solution:
      "BEGIN;\nUPDATE entrega SET apicultor_id = 1 WHERE apicultor_id = 6;\n\nUPDATE cuidado\nSET parte = parte + (SELECT c.parte FROM cuidado c\n                     WHERE c.apicultor_id = 6 AND c.apiario_id = cuidado.apiario_id)\nWHERE apicultor_id = 1\n  AND apiario_id IN (SELECT apiario_id FROM cuidado WHERE apicultor_id = 6);\n\nDELETE FROM cuidado\nWHERE apicultor_id = 6\n  AND apiario_id IN (SELECT apiario_id FROM cuidado WHERE apicultor_id = 1);\n\nUPDATE cuidado SET apicultor_id = 1 WHERE apicultor_id = 6;\n\nINSERT INTO fusao (antigo, novo) VALUES (6, 1);\nDELETE FROM apicultor WHERE id = 6;\nCOMMIT;\n",
    tests: [
      {
        name: "as entregas do 6 são do 1, e nenhuma se perdeu",
        hint: "Só `apicultor_id` muda. Quilos e quantidade ficam iguais.",
        expr: "SELECT id, apicultor_id, quilos FROM entrega",
        rows: [
          [1, 1, 42.5],
          [2, 2, 30],
          [3, 1, 18],
          [4, 1, 25],
        ],
      },
      {
        name: "no apiário dos dois as partes se somam, e no outro a linha muda de dono",
        hint: "No 11 os dois aparecem: 50 e 30 são da mesma pessoa. Some antes de trocar.",
        expr: "SELECT apiario_id, apicultor_id, parte FROM cuidado",
        rows: [
          [11, 1, 80],
          [11, 2, 20],
          [12, 1, 100],
        ],
      },
      {
        name: "funciona com outros apiários e outras entregas",
        hint: "Use condições sobre `apicultor_id` 6 e 1, sem citar o apiário 11 nem o valor 80.",
        stdin:
          "INSERT INTO apicultor VALUES (7, 'Dito'); INSERT INTO entrega VALUES (9, 6, 7), (10, 7, 3); INSERT INTO cuidado VALUES (14, 1, 40), (14, 6, 60), (15, 6, 10), (15, 7, 90), (16, 1, 25)",
        expr: "SELECT 'cuidado', apiario_id, apicultor_id, parte FROM cuidado UNION ALL SELECT 'entrega', id, apicultor_id, quilos FROM entrega WHERE id > 4",
        rows: [
          ["cuidado", 11, 1, 80],
          ["cuidado", 11, 2, 20],
          ["cuidado", 12, 1, 100],
          ["cuidado", 14, 1, 100],
          ["cuidado", 15, 1, 10],
          ["cuidado", 15, 7, 90],
          ["cuidado", 16, 1, 25],
          ["entrega", 9, 1, 7],
          ["entrega", 10, 7, 3],
        ],
      },
      {
        name: "o cadastro 6 saiu, e o registro diz em que ele virou",
        hint: "Uma linha em `fusao`, com o antigo e o novo, e o `DELETE` por último.",
        expr: "SELECT (SELECT group_concat(id || ' ' || nome, ', ') FROM (SELECT * FROM apicultor ORDER BY id)), (SELECT group_concat(antigo || '>' || novo) FROM fusao)",
        rows: [["1 Zefa, 2 Nonato", "6>1"]],
      },
      {
        name: "a fusão ficou confirmada",
        hint: "Abriu com `BEGIN`? Falta encerrar com `COMMIT`. Sem ele, nada fica gravado.",
        expr: "BEGIN; COMMIT; SELECT COUNT(*) FROM apicultor",
        rows: [[2]],
      },
    ],
    hints: [
      "Rode a partida e leia a recusa. Em que apiário a troca criaria uma dupla repetida?",
      "Para somar: `UPDATE cuidado SET parte = parte + (…)` nas linhas do 1 cujo apiário também tem o 6.",
      "Depois da soma, apague a linha do 6 só nos apiários em que o 1 aparece. O que restar do 6 pode ser trocado.",
    ],
    explain:
      "A chave em par trabalhou a seu favor: sem ela, a partida teria rodado, e o apiário 11 ficaria com duas linhas de Zefa. Numa base real há mais tabelas apontando para `apicultor`. O `\\d apicultor` do `psql` lista todas, sob `Referenced by`, e é por essa lista que se começa.",
  },
  recap: [
    "A chave primária diz como o banco aponta. O `UNIQUE` diz como as pessoas reconhecem. Declare as duas.",
    "Só com `id`, a mesma coisa entra quantas vezes for digitada.",
    "Número que recomeça pede o ano ou a safra na chave, e `NOT NULL` em cada parte.",
    "O número gerado pula. Ele não é contagem nem numeração de documento.",
    "UUID serve a quem precisa nascer longe do banco. Difícil de adivinhar não é permissão.",
    "Para fundir cadastros: confirme, anote, mova tudo, registre qual virou qual e só então apague.",
  ],
};
