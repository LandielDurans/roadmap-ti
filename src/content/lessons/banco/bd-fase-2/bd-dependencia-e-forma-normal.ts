import type { Lesson } from "@/domain/lesson";

const BRUTA = `CREATE TABLE entrega_bruta (recibo INTEGER PRIMARY KEY, cadastro TEXT NOT NULL, nome TEXT NOT NULL, municipio TEXT, quilos INTEGER NOT NULL);
INSERT INTO entrega_bruta VALUES
  (101, 'A-7', 'Maria Alves', 'Picos', 40), (102, 'A-9', 'Maria Alves', 'Crato', 22),
  (103, 'A-7', 'Maria Alves', 'Picos', 40), (104, 'B-1', 'Raimundo', NULL, 31);`;

const COLHEITAS = `CREATE TABLE colheita_bruta (id INT PRIMARY KEY, colmeia TEXT NOT NULL, apiario TEXT NOT NULL, quilos INT NOT NULL);
INSERT INTO colheita_bruta VALUES
  (1, 'C-01', 'Serra', 12), (2, 'C-02', 'Serra', 9), (3, 'C-01', 'Serra', 7),
  (4, 'C-03', 'Brejo', 14), (5, 'C-02', 'Brejo', 11), (6, 'C-02', 'Serra', 8);`;

export const lesson: Lesson = {
  topicId: "bd-dependencia-e-forma-normal",
  opening:
    "A carta para Zefa voltou do correio: endereço em Picos, e ela mora em Oeiras desde fevereiro. O escritório jura que corrigiu. Corrigiu mesmo, na linha da última entrega. As outras duas continuam dizendo Picos, e a etiqueta saiu de uma delas. Ninguém digitou nada errado. A tabela é que guarda o mesmo fato três vezes e aceita três respostas. Como saber, olhando uma tabela, que ela vai fazer isso com você?",
  goal: "No fim você escreve em frases o que determina o quê, reconhece os três estragos do fato repetido, separa a tabela com SQL e prova que juntar de volta devolve as mesmas linhas.",
  chapters: [
    {
      id: "se-sei-isto-sei-aquilo",
      title: "Se sei isto, sei aquilo",
      covers: ["bd-dependencia-e-forma-normal--dependencia-em-frase"],
      blocks: [
        {
          k: "texto",
          text: "Esta é a ficha que a cooperativa usava. Cada linha é uma entrega, e tudo o que se sabia no balcão foi parar nela:",
        },
        {
          k: "tabela",
          caption: "ficha: uma linha por entrega",
          head: ["entrega", "apicultor", "nome", "municipio", "entreposto", "quilos"],
          rows: [
            ["1", "1", "Zefa", "Picos", "Picos", "42,5"],
            ["2", "2", "Nonato", "Oeiras", "Picos", "30"],
            ["3", "1", "Zefa", "Picos", "Picos", "18"],
            ["4", "3", "Maria Alves", "Picos", "Picos", "25"],
            ["5", "4", "Maria Alves", "Crato", "Crato", "20"],
            ["6", "1", "Zefa", "Oeiras", "Picos", "12"],
          ],
        },
        {
          k: "texto",
          text: "O método começa longe do banco, com frases de uma forma só: “se eu sei isto, sei aquilo”. Sabendo o número da entrega, sei quem trouxe e quantos quilos. Sabendo o número do apicultor, sei o nome, o município e o entreposto dele. Cada frase dessas é uma dependência funcional: um valor determina o outro. O lado que determina se chama determinante.",
        },
        {
          k: "texto",
          text: "Teste sempre a frase ao contrário, porque ela costuma cair. Sabendo o município, sei quem é? Não, em Picos moram várias pessoas. Sabendo o nome, sei o município? Também não: há duas Maria Alves. E repare de onde vem a resposta. Ela vem do trabalho, de como a cooperativa cadastra gente, e não das seis linhas que por acaso estão na tela.",
        },
        {
          k: "texto",
          text: "O determinante também pode ser uma dupla. Sabendo só o apiário, não sei a parte do mel, porque cada cuidador tem a sua. Sabendo só o apicultor, também não. Sabendo os dois, sei. Quando você precisar de duas colunas para completar a frase, já descobriu a chave de uma tabela de ligação.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "texto",
            id: "as-frases-do-laudo",
            title: "As frases do laudo",
            level: "pratica",
            prompt:
              "O laboratório mandou uma planilha com as colunas número do laudo, lote, florada, laboratório, cidade e umidade. Cada laudo analisa um lote. Um lote vem de uma florada só. Cada laboratório fica numa cidade, e o mesmo lote pode ter vários laudos. Escreva as dependências no formato “sabendo isto, sei aquilo”, dizendo:\n- o que o laudo determina;\n- de onde vem a florada;\n- de onde vem a cidade.",
            starter: "Sabendo a florada, sei o lote.",
            rules: [
              {
                name: "Diz o que o laudo determina",
                must: [
                  "laudo[^.;\\n]{0,40}(?<!n[ãa]o\\s(me\\s)?)(sei|sab|conhe[çc]|determin|descubr|descob|defin|tenho|diz|me d[áa]|(?<!\\p{L})dá(?!\\p{L})|->|=>|→)\\s*[^.;\\n]{0,60}(umidade|lote|laborat)|(umidade|lote|laborat[óo]rio)[^.;\\n]{0,40}(?<!n[ãa]o\\s)(depende|vem|sai|determinad)[^.;\\n]{0,30}laudo",
                ],
                fix: "Escreva uma frase que comece pelo número do laudo e chegue ao que é só dele, como a umidade.",
              },
              {
                name: "Liga a florada ao lote, no sentido certo",
                must: [
                  "lote[^.;\\n]{0,40}(?<!n[ãa]o\\s(me\\s)?)(sei|sab|conhe[çc]|determin|descubr|descob|defin|tenho|diz|me d[áa]|(?<!\\p{L})dá(?!\\p{L})|->|=>|→)\\s*[^.;\\n]{0,40}florada|florada[^.;\\n]{0,40}(?<!n[ãa]o\\s)(depende|vem|sai|determinad)[^.;\\n]{0,30}lote",
                ],
                fix: "Um lote tem uma florada só, e a mesma florada aparece em muitos lotes. Qual dos dois vem primeiro na frase?",
              },
              {
                name: "Liga a cidade ao laboratório, no sentido certo",
                must: [
                  "laborat[óo]rio[^.;\\n]{0,40}(?<!n[ãa]o\\s(me\\s)?)(sei|sab|conhe[çc]|determin|descubr|descob|defin|tenho|diz|me d[áa]|(?<!\\p{L})dá(?!\\p{L})|->|=>|→)\\s*[^.;\\n]{0,40}cidade|cidade[^.;\\n]{0,40}(?<!n[ãa]o\\s)(depende|vem|sai|determinad)[^.;\\n]{0,30}laborat",
                ],
                fix: "A cidade é um fato sobre quem? Comece a frase por ele.",
              },
            ],
            model:
              "Sabendo o número do laudo, sei o lote, o laboratório e a umidade.\nSabendo o lote, sei a florada.\nSabendo o laboratório, sei a cidade.",
            hints: [
              "São três frases, e cada uma começa por uma coluna diferente.",
              "O ponto de partida está ao contrário: a florada “angico” serve a dezenas de lotes.",
            ],
            explain:
              "Três determinantes, três assuntos: o laudo, o lote e o laboratório. Você acaba de ver as tabelas antes de pensar em tabela. A plataforma confere a direção das três frases, e não a escrita.",
          },
        },
      ],
    },
    {
      id: "um-fato-tres-estragos",
      title: "Um fato repetido, três estragos",
      covers: ["bd-dependencia-e-forma-normal--tres-estragos"],
      blocks: [
        {
          k: "texto",
          text: "O número do apicultor determina o município, e a ficha tem uma linha por entrega. Junte as duas coisas e o resultado é previsível: o município de Zefa aparece tantas vezes quantas ela entregou. Daí saem três estragos, sempre os mesmos.",
        },
        {
          k: "lista",
          items: [
            "Corrigir pela metade: mudam uma linha das três, e Zefa passa a morar em dois lugares.",
            "Não ter onde gravar: Dito se cadastrou ontem e ainda não entregou. A ficha pede número de entrega, e ele não tem nenhum.",
            "Apagar junto: a única entrega da Maria do Crato era engano. Apagada a linha 5, some também que ela existe.",
          ],
        },
        {
          k: "texto",
          text: "Nenhum deles é falta de cuidado de quem digita. Um funcionário impecável ainda erra ao corrigir trinta linhas se a trigésima primeira entrar enquanto ele trabalha. E inventar uma entrega de 0 quilo para caber o Dito resolve hoje e estraga a contagem de amanhã.",
        },
        {
          k: "texto",
          text: "Repare ainda no que a ficha não faz: avisar. Zefa em dois municípios não viola regra nenhuma do banco, e a tabela segue aceitando linhas. O estrago aparece longe dali, na carta devolvida ou no total por município que ninguém consegue fechar.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "de-onde-vem-o-estrago",
            title: "De onde vem o estrago?",
            level: "aquecimento",
            prompt:
              "Uma escola guarda tudo em `matricula (aluno, turma, sala, professor)`. Ligue cada queixa ao que aconteceu.",
            pairs: [
              {
                left: "Metade da 7ª B aparece na sala 4, e a outra metade, na 9",
                right: "Mudaram um fato em algumas linhas e esqueceram as demais",
              },
              {
                left: "A 8ª C já tem docente contratado, e não há como registrar isso",
                right: "Falta alguém matriculado para a linha existir",
              },
              {
                left: "O último estudante saiu, e ninguém sabe mais quem lecionava ali",
                right: "Um `DELETE` levou embora dois fatos",
              },
              {
                left: "Bia estuda na 7ª B e na oficina de música, com duas linhas",
                right: "Nenhum estrago: são dois acontecimentos",
              },
            ],
            hints: [
              "O assunto da linha é a matrícula. Sala e professor são fatos sobre quem?",
              "Uma das queixas nem é queixa. Repetir o nome do aluno que tem duas matrículas faz mal?",
            ],
            explain:
              "Sala e professor dependem da turma, que não é o assunto da linha. Já Bia aparece duas vezes porque se matriculou duas vezes. Repetir a referência é normal. O problema é repetir o que ela determina.",
          },
        },
      ],
    },
    {
      id: "o-que-os-dados-dizem",
      title: "O que os dados podem dizer",
      covers: ["bd-dependencia-e-forma-normal--achar-nos-dados"],
      blocks: [
        {
          k: "texto",
          text: "Numa tabela herdada, a frase pode ser testada. Se o apicultor determina o município, então cada número de apicultor aparece com um município só. Conte os diferentes e peça quem tem mais de um:",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "Quem desmente a frase",
          code: `SELECT apicultor, count(DISTINCT municipio) AS municipios
FROM ficha
GROUP BY apicultor
HAVING count(DISTINCT municipio) > 1;`,
          output: ` apicultor | municipios
-----------+------------
         1 |          2
(1 row)`,
        },
        {
          k: "texto",
          text: "Veio Zefa. Há duas leituras, e só uma conversa decide entre elas. Ou a frase é verdadeira e o dado está sujo, como aqui, ou a frase é falsa e a cooperativa precisa saber onde cada pessoa morava em cada entrega. No segundo caso, separar apagaria história.",
        },
        {
          k: "texto",
          text: "O resultado vazio engana mais. “Município determina entreposto” passa no teste com estas seis linhas: Picos, Oeiras e Crato aparecem cada um com um entreposto só. Talvez seja regra, talvez coincidência de seis linhas. Os dados sabem desmentir uma frase, mas não sabem confirmá-la. E cuidado com o vazio, que o `count(DISTINCT …)` não conta: quem tem um município anotado e outro em branco passa por certo.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "sql",
            id: "colmeia-em-dois-lugares",
            title: "Colmeia em dois lugares",
            level: "pratica",
            prompt:
              "Dizem que cada colmeia fica sempre no mesmo apiário. Teste a frase em `colheita_bruta (id, colmeia, apiario, quilos)`. Devolva duas colunas, só para as colmeias que a desmentem:\n- `colmeia`;\n- em quantos apiários diferentes ela aparece.",
            setup: COLHEITAS,
            starter: "SELECT colmeia, count(*)\nFROM colheita_bruta\nGROUP BY colmeia;\n",
            solution:
              "SELECT colmeia, count(DISTINCT apiario) AS apiarios\nFROM colheita_bruta\nGROUP BY colmeia\nHAVING count(DISTINCT apiario) > 1;\n",
            tests: [
              {
                name: "só a C-02 desmente, com dois apiários",
                hint: "A C-01 tem duas colheitas no mesmo apiário, e isso não contraria a frase.",
                rows: [["C-02", 2]],
              },
              {
                name: "conta apiários diferentes, e não colheitas",
                hint: "`count(DISTINCT apiario)` conta cada apiário uma vez.",
                stdin:
                  "INSERT INTO colheita_bruta VALUES (7, 'C-03', 'Furna', 3), (8, 'C-03', 'Serra', 5), (9, 'C-01', 'Serra', 4)",
                rows: [
                  ["C-02", 2],
                  ["C-03", 3],
                ],
              },
              {
                name: "nenhuma linha quando ninguém desmente",
                hint: "Quem só aparece num apiário fica de fora.",
                stdin: "DELETE FROM colheita_bruta WHERE id = 5",
                rows: [],
              },
            ],
            hints: [
              "O determinante vai no `GROUP BY`. O determinado vai no `count(DISTINCT …)`.",
              "O filtro sobre o grupo é o `HAVING`.",
            ],
            explain:
              "Na vida real, a C-02 foi levada para o Brejo num mês e voltou. A frase “cada colmeia fica num apiário” era falsa, e a tabela certa guarda onde a colmeia estava em cada colheita. A consulta não resolveu nada: ela mostrou o que perguntar.",
          },
        },
      ],
    },
    {
      id: "da-primeira-a-terceira",
      title: "Da primeira à terceira forma",
      covers: ["bd-dependencia-e-forma-normal--primeira-segunda-terceira"],
      blocks: [
        {
          k: "texto",
          text: "Com as frases na mão, as formas normais são só três perguntas, uma mais exigente que a outra. A tabela passa de uma forma à seguinte quando responde bem.",
        },
        {
          k: "tabela",
          caption: "Uma pergunta por forma",
          head: ["Forma", "Pergunte", "Reprova", "Conserto"],
          rows: [
            [
              "Primeira",
              "Cada célula tem um valor?",
              "`floradas` com “angico, marmeleiro”",
              "Uma linha por florada, em outra tabela",
            ],
            [
              "Segunda",
              "Alguma coluna depende de um pedaço da chave?",
              "Nome do apicultor em `cuidado`, cuja chave é a dupla",
              "O nome vai para `apicultor`",
            ],
            [
              "Terceira",
              "Alguma coluna depende de outra que não é chave?",
              "Município em `entrega`, que depende de quem entregou",
              "O município vai para `apicultor`",
            ],
          ],
        },
        {
          k: "texto",
          text: "A segunda só preocupa quem tem chave de mais de uma coluna; com chave simples não há pedaço. A terceira pega o caso da ficha: a entrega leva ao apicultor, e o apicultor leva ao município. O município chega à entrega de carona. Dá para guardar as três numa frase: cada coluna fala da chave, da chave inteira e de mais nada.",
        },
        {
          k: "texto",
          text: "A primeira forma parece implicância até a primeira busca. Com “angico, marmeleiro” numa célula, achar quem maneja angico vira `LIKE '%angico%'`, que também traz “angico-branco”. Contar floradas por pessoa vira conta de vírgulas. E o banco não tem como recusar “anjico”, porque para ele a célula inteira é um texto qualquer. Já um endereço numa coluna só costuma estar bem, se ninguém precisar pesquisar pela rua.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "as-colunas-de-carona",
            title: "As colunas de carona",
            level: "pratica",
            prompt:
              "Um lote pode ser analisado por vários laboratórios, uma vez em cada. Marque as duas colunas que moram na tabela errada: uma depende de um pedaço da chave, a outra depende de coluna que não é chave.",
            lang: "sql",
            code: `CREATE TABLE analise (
  lote_id int NOT NULL,
  laboratorio_id int NOT NULL,
  florada_do_lote text NOT NULL,
  umidade numeric(4,1) NOT NULL,
  analisado_em date NOT NULL,
  tecnico_id int NOT NULL,
  telefone_do_tecnico text,
  PRIMARY KEY (lote_id, laboratorio_id)
);`,
            lines: [4, 8],
            hints: [
              "Para cada coluna, diga: preciso do lote e do laboratório para saber isto?",
              "Se o técnico trocar de telefone, quantas linhas mudam?",
            ],
            explain:
              "Basta o lote para saber a florada: é um pedaço da chave, e fere a segunda forma. O telefone depende do técnico, que não é chave aqui, e fere a terceira. Umidade, data e técnico precisam da dupla inteira, e estão em casa.",
          },
        },
      ],
    },
    {
      id: "dois-casos-que-escapam",
      title: "Dois casos que escapam",
      covers: ["bd-dependencia-e-forma-normal--bcnf", "bd-dependencia-e-forma-normal--duas-listas"],
      blocks: [
        {
          k: "texto",
          text: "Há uma tabela de plantão: em cada entreposto, um técnico por dia. Cada técnico trabalha sempre no mesmo entreposto. A chave é `(entreposto, dia)`.",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "Passa na terceira forma e ainda repete",
          code: `plantao
entreposto | dia     | tecnico
Picos      | segunda | Lia
Picos      | terça   | Lia
Picos      | quarta  | Iraci
Crato      | segunda | Davi`,
        },
        {
          k: "texto",
          text: "“Lia é de Picos” aparece duas vezes, então os três estragos voltam. A terceira forma não reclama porque o entreposto faz parte da chave. Quem reclama é uma versão mais rígida, a de Boyce e Codd, conhecida pela sigla BCNF: todo determinante tem de ser chave. `tecnico` determina `entreposto` e não é chave desta tabela.",
        },
        {
          k: "texto",
          text: "Separar em `tecnico (nome, entreposto)` e `escala (tecnico, dia)` acaba com a repetição e cobra um preço. A regra “um técnico por dia em cada entreposto” agora envolve duas tabelas, e nenhum `UNIQUE` sozinho a garante. Antes o banco vigiava essa regra. Em casos assim, ficar na terceira forma pode ser a decisão certa, desde que alguém a tenha tomado.",
        },
        {
          k: "texto",
          text: "O outro caso aparece quando se juntam duas listas que nada têm a ver uma com a outra: os telefones de Zefa e as floradas que ela maneja. Numa tabela só, a linha “telefone 1, angico” parece dizer que aquele telefone é do angico. Para não dizer isso, gravam-se todas as combinações. Dois telefones e três floradas viram seis linhas para cinco fatos. A quarta forma normal manda o óbvio: duas listas, duas tabelas.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "uma-florada-a-mais",
            title: "Uma florada a mais",
            level: "aquecimento",
            prompt:
              "A tabela guarda todas as combinações de telefone e florada de uma pessoa. Hoje ela tem 3 telefones e 4 floradas. Começa a manejar mais uma florada. Quantas linhas é preciso inserir para a tabela continuar completa?",
            answer: 3,
            tolerance: 0,
            unit: "linhas",
            hints: [
              "Antes eram 3 × 4. Depois serão 3 × 5.",
              "A florada nova precisa aparecer uma vez com cada telefone.",
            ],
            explain:
              "Três linhas para um fato, e quem inserir só uma deixa a tabela mentindo. Com duas tabelas seriam 3 telefones e 5 floradas, 8 linhas no lugar de 15, e a novidade custaria um `INSERT`.",
          },
        },
      ],
    },
    {
      id: "separar-com-sql",
      title: "Separar, com SQL",
      covers: ["bd-dependencia-e-forma-normal--separar-com-sql"],
      blocks: [
        {
          k: "texto",
          text: "Volte à ficha. O fato que está fora de casa é tudo o que o apicultor determina. Ele ganha a própria tabela, com uma linha por apicultor. É o trabalho do `DISTINCT`: das linhas repetidas, fica uma. Em seguida vem a chave, e é ela que fiscaliza a sua frase:",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "A tabela do fato, e a frase posta à prova",
          code: `CREATE TABLE pessoa AS
SELECT DISTINCT apicultor AS id, nome, municipio, entreposto
FROM ficha;

ALTER TABLE pessoa ADD PRIMARY KEY (id);`,
          output: `SELECT 5
ERROR:  could not create unique index "pessoa_pkey"
DETAIL:  Key (id)=(1) is duplicated.`,
        },
        {
          k: "texto",
          text: "Cinco linhas para quatro pessoas. Zefa saiu duas vezes, uma em cada município, e a chave barrou. É a melhor hora para descobrir. Não escolha um dos dois no palpite, nem mande o banco ficar com `min(municipio)`: pergunte, corrija a ficha e repita. Com as três linhas dela em Oeiras, saem quatro pessoas e a chave entra. A outra tabela fica com o que sobra:",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "A tabela dos acontecimentos",
          code: `CREATE TABLE entrega AS
SELECT entrega AS id, apicultor AS apicultor_id, quilos
FROM ficha;`,
          notes: [
            { from: 2, text: "Sem `DISTINCT`: duas entregas iguais são duas entregas." },
            { from: 2, text: "O número do apicultor fica, para ligar as duas." },
          ],
          output: `SELECT 6`,
        },
        {
          k: "texto",
          text: "`CREATE TABLE … AS` copia dados e tipos, e mais nada. Chave, `NOT NULL` e `REFERENCES` você acrescenta depois, ou então cria as tabelas completas primeiro e as enche com `INSERT … SELECT`. E a ficha antiga continua lá. Só pense em apagá-la depois da prova que vem agora, com cópia guardada.",
        },
      ],
    },
    {
      id: "a-prova-da-volta",
      title: "A prova da volta, e a hora de parar",
      covers: [
        "bd-dependencia-e-forma-normal--provar-a-volta",
        "bd-dependencia-e-forma-normal--quando-parar",
      ],
      blocks: [
        {
          k: "texto",
          text: "Separação boa é a que se desfaz. Primeiro refaça a ficha com uma junção, na mesma ordem de colunas. Uma visão, criada com `CREATE VIEW`, guarda essa consulta com um nome:",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "A ficha, refeita a partir das duas",
          code: `CREATE VIEW volta AS
SELECT e.id, p.id AS apicultor, p.nome, p.municipio, p.entreposto, e.quilos
FROM entrega e
JOIN pessoa p ON p.id = e.apicultor_id;`,
        },
        {
          k: "texto",
          text: "Agora compare nos dois sentidos. O que está na ficha e não na volta se perdeu; o que está na volta e não na ficha foi inventado:",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "Nada perdido, nada inventado",
          code: `SELECT (SELECT count(*) FROM ficha) AS antes,
       (SELECT count(*) FROM volta) AS depois,
       (SELECT count(*) FROM (SELECT * FROM ficha EXCEPT SELECT * FROM volta) x) AS perdidas,
       (SELECT count(*) FROM (SELECT * FROM volta EXCEPT SELECT * FROM ficha) y) AS inventadas;`,
          output: ` antes | depois | perdidas | inventadas
-------+--------+----------+------------
     6 |      6 |        0 |          0
(1 row)`,
        },
        {
          k: "texto",
          text: "Agora o erro. Alguém deixou em `entrega` o município, no lugar do número do apicultor, e juntou por ele. Voltam 10 linhas, 4 inventadas. A entrega 2, de Nonato, passa a ser também de Zefa, já que os dois moram em Oeiras. Nenhuma linha se perdeu, e ainda assim a informação se perdeu: não há mais como saber quem trouxe. A regra é que a coluna comum seja chave de um dos lados.",
        },
        {
          k: "texto",
          text: "Por que as contagens, se há o `EXCEPT`? Porque o `EXCEPT` junta linhas idênticas antes de comparar. Se a ficha não tivesse o número da entrega e dois recibos iguais virassem um, ele não veria diferença. A contagem vê. Uma prova cobre o ponto cego da outra.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            id: "a-juncao-que-inventa",
            title: "A junção que inventa",
            level: "pratica",
            prompt:
              "Quatro recibos foram separados das pessoas deixando só o município como ligação. Que número a consulta devolve?",
            lang: "sql",
            code: `CREATE TABLE chegada (recibo int, municipio text);
CREATE TABLE gente (nome text, municipio text);
INSERT INTO chegada VALUES
  (1, 'Picos'), (2, 'Picos'), (3, 'Crato'), (4, 'Picos');
INSERT INTO gente VALUES
  ('Zefa', 'Picos'), ('Rui', 'Picos'), ('Dito', 'Crato'), ('Ana', 'Oeiras');

SELECT count(*) FROM chegada JOIN gente USING (municipio);`,
            accept: ["7"],
            hints: [
              "Cada recibo de Picos casa com todas as pessoas de Picos.",
              "Faça município por município: recibos vezes pessoas, e some.",
            ],
            explain:
              "Três recibos vezes duas pessoas em Picos, mais um do Crato: sete linhas para quatro recibos. Ana não aparece, porque ninguém de Oeiras entregou. Contar já denuncia aqui, mas a contagem pode bater por acaso, e por isso a prova usa também o `EXCEPT`.",
          },
        },
        {
          k: "texto",
          text: "Volte aos três estragos e tente repeti-los nas tabelas novas. Zefa muda de cidade: um `UPDATE`, uma linha, e não há segunda versão para discordar. Dito entra em `pessoa` no dia em que se cadastra, com zero entregas. A entrega errada da Maria do Crato é apagada, e a Maria continua onde estava. Se um dos três ainda acontecer, sobrou uma frase sem tabela própria.",
        },
        {
          k: "texto",
          text: "E quando parar? Quando cada tabela couber numa frase, “uma linha por…”, e corrigir um fato mexer numa linha só. Dali em diante, separar mais só dá trabalho de juntar. Repetir de propósito, para uma tela abrir mais rápido, existe e tem nome: desnormalizar. É decisão para depois de medir, e com alguém responsável por manter as cópias iguais.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "o-valor-que-parece-repetido",
            title: "O valor que parece repetido",
            level: "pratica",
            prompt:
              "`florada` guarda o valor de hoje do quilo de cada mel. A coluna `entrega.valor_do_quilo` guarda, em cada entrega, o valor combinado no dia. Um colega quer apagar a coluna de `entrega`, porque “é repetição”. O que responder?",
            options: [
              {
                text: "Ela fica: o que foi combinado em março não muda quando a tabela muda em abril",
                correct: true,
                feedback:
                  "São dois fatos diferentes que às vezes têm o mesmo número. Sem a coluna, um pagamento antigo seria recalculado com o valor novo.",
              },
              {
                text: "Ela sai: a florada determina o valor, e a coluna fere a terceira forma normal",
                correct: false,
                feedback:
                  "A florada determina o valor de hoje. O da entrega depende também do dia, e quem o determina é a própria entrega.",
              },
              {
                text: "Ela fica, porque ler de uma tabela só é mais rápido do que juntar as duas",
                correct: false,
                feedback:
                  "Seria um argumento para uma cópia, medido e combinado. Aqui nem cópia é: apagar perderia informação.",
              },
              {
                text: "Ela sai, desde que o valor em `florada` seja corrigido todos os dias",
                correct: false,
                feedback:
                  "Corrigir todo dia é justamente o que apaga o valor antigo. Março ficaria com o número de abril.",
              },
            ],
            hints: [
              "Imagine que o valor do angico sobe amanhã. O recibo de ontem muda?",
              "Pergunte de cada número: ele é verdade sempre, ou foi verdade naquele dia?",
            ],
            explain:
              "É o teste para toda repetição suspeita: se o original mudar, esta cópia deve mudar junto? Se deve, é repetição, e ela tem de sair. Se não deve, é registro de um momento, e ela fica.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "codigo",
    runtime: "sql",
    id: "separar-sem-perder",
    title: "Separar sem perder",
    level: "desafio",
    prompt:
      "A tabela `entrega_bruta (recibo, cadastro, nome, municipio, quilos)` repete nome e município de quem entregou. Separe em duas, já com os dados:\n- `apicultor`: `cadastro` (chave primária), `nome`, `municipio`;\n- `entrega`: `recibo` (chave primária), `cadastro` (aponta para `apicultor`), `quilos`.\nCada pessoa aparece uma vez em `apicultor`, e juntar as duas tabelas devolve exatamente a original. Leia os dados de `entrega_bruta`, sem copiá-los à mão: o teste acrescenta linhas. A original fica como está, porque a conferência a usa.",
    setup: BRUTA,
    starter:
      "CREATE TABLE apicultor (cadastro TEXT PRIMARY KEY, nome TEXT, municipio TEXT);\nCREATE TABLE entrega (recibo INTEGER PRIMARY KEY, cadastro TEXT REFERENCES apicultor(cadastro), quilos INTEGER);\n",
    solution:
      "CREATE TABLE apicultor (\n  cadastro TEXT PRIMARY KEY,\n  nome TEXT NOT NULL,\n  municipio TEXT\n);\nCREATE TABLE entrega (\n  recibo INTEGER PRIMARY KEY,\n  cadastro TEXT NOT NULL REFERENCES apicultor(cadastro),\n  quilos INTEGER NOT NULL\n);\nINSERT INTO apicultor (cadastro, nome, municipio)\nSELECT DISTINCT cadastro, nome, municipio FROM entrega_bruta;\nINSERT INTO entrega (recibo, cadastro, quilos)\nSELECT recibo, cadastro, quilos FROM entrega_bruta;\n",
    tests: [
      {
        name: "três pessoas: as duas Maria Alves são gente diferente",
        hint: "Quem identifica a pessoa é o cadastro, não o nome.",
        expr: "SELECT cadastro, nome, municipio FROM apicultor",
        rows: [
          ["A-7", "Maria Alves", "Picos"],
          ["A-9", "Maria Alves", "Crato"],
          ["B-1", "Raimundo", null],
        ],
      },
      {
        name: "juntar de volta devolve a original, sem linha a mais nem a menos",
        hint: "Os recibos 101 e 103 têm o mesmo dono e o mesmo peso, e são duas entregas.",
        stdin:
          "INSERT INTO entrega_bruta VALUES (105, 'C-4', 'Iraci', 'Picos', 12), (106, 'C-4', 'Iraci', 'Picos', 12), (107, 'B-1', 'Raimundo', NULL, 9)",
        expr: "WITH volta AS (SELECT e.recibo, e.cadastro, a.nome, a.municipio, e.quilos FROM entrega e JOIN apicultor a ON a.cadastro = e.cadastro) SELECT (SELECT COUNT(*) FROM volta), (SELECT COUNT(*) FROM (SELECT * FROM entrega_bruta EXCEPT SELECT * FROM volta)), (SELECT COUNT(*) FROM (SELECT * FROM volta EXCEPT SELECT * FROM entrega_bruta)), (SELECT COUNT(*) FROM apicultor)",
        rows: [[7, 0, 0, 4]],
      },
      {
        name: "`entrega` tem só as três colunas, com `recibo` de chave, e aponta para `apicultor`",
        hint: "Nome e município saem de `entrega`. O `cadastro` fica, com `REFERENCES`.",
        expr: "SELECT (SELECT COUNT(*) FROM pragma_table_info('entrega')), (SELECT lower(\"table\") FROM pragma_foreign_key_list('entrega')), (SELECT COUNT(*) FROM pragma_table_info('entrega') WHERE lower(name) IN ('recibo', 'cadastro', 'quilos')), (SELECT lower(GROUP_CONCAT(name)) FROM pragma_table_info('entrega') WHERE pk > 0)",
        rows: [[3, "apicultor", 3, "recibo"]],
      },
      {
        name: "`apicultor` tem só as três colunas, com `cadastro` de chave primária",
        hint: "Sem a chave, o banco deixaria gravar a mesma pessoa de novo. E os quilos são da entrega, não da pessoa.",
        expr: "SELECT (SELECT lower(GROUP_CONCAT(name)) FROM pragma_table_info('apicultor') WHERE pk > 0), (SELECT COUNT(*) FROM pragma_table_info('apicultor'))",
        rows: [["cadastro", 3]],
      },
    ],
    hints: [
      "As tabelas da partida servem. Falta enchê-las, e a ordem importa: primeiro quem é apontado.",
      "`INSERT INTO apicultor SELECT DISTINCT cadastro, nome, municipio FROM entrega_bruta;`",
      "Na segunda carga, nada de `DISTINCT`.",
    ],
    explain:
      "A prova que o teste fez é a mesma da aula, com três linhas a mais que você não tinha visto. Repare no Raimundo sem município: ele atravessou a separação com o vazio intacto. Agora o vazio dele mora numa linha só, e será preenchido uma vez.",
  },
  recap: [
    "Escreva as frases “se sei isto, sei aquilo” a partir do trabalho, e teste cada uma também ao contrário.",
    "Fato repetido traz três estragos: corrigir pela metade, não ter onde gravar e apagar junto.",
    "Os dados desmentem uma dependência. Confirmar, só quem conhece a regra.",
    "Cada coluna fala da chave, da chave inteira e de mais nada.",
    "`DISTINCT` na tabela do fato, nunca na dos acontecimentos. A chave primária confere a sua frase.",
    "Prove a volta com `EXCEPT` nos dois sentidos, e pare quando corrigir um fato mexer numa linha só.",
  ],
};
