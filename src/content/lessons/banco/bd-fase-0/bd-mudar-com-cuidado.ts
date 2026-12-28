import type { Lesson } from "@/domain/lesson";

const LEITURAS = `CREATE TABLE leitura_balanca (id INTEGER PRIMARY KEY, balanca TEXT NOT NULL, dia TEXT NOT NULL, quilos NUMERIC NOT NULL);
INSERT INTO leitura_balanca VALUES
  (1, 'B1', '2026-04-10', 24), (2, 'B2', '2026-04-10', 25500), (3, 'B2', '2026-04-10', 31000),
  (4, 'B2', '2026-04-11', 28), (5, 'B1', '2026-04-10', 1200), (6, 'B2', '2026-04-10', 26);`;

const ENTREGAS = `CREATE TABLE entrega (
  id INTEGER PRIMARY KEY,
  apicultor TEXT NOT NULL,
  florada TEXT NOT NULL,
  quilos NUMERIC(6,1) NOT NULL,
  cancelado_em DATE
);
INSERT INTO entrega VALUES
  (1, 'Zefa', 'marmeleiro', 42.5, NULL),
  (2, 'TESTE', 'angico', 1, NULL),
  (3, 'Nonato', 'cipó-uva', 30, '2026-04-02'),
  (4, 'TESTE', 'angico', 999, NULL),
  (5, 'Dito', 'angico', 18, NULL),
  (6, 'Dito', 'angico', 18, NULL);`;

export const lesson: Lesson = {
  topicId: "bd-mudar-com-cuidado",
  opening:
    "Sexta, 17h40. No dia 10, a balança B2 do entreposto gravou alguns pesos em gramas, e o relatório diz que chegaram 57 toneladas de mel. O conserto cabe em uma linha: dividir por mil. Você digita, aperta Enter, e o banco responde `UPDATE 3`. Eram duas pesagens erradas. Qual foi a terceira, e o que você faz agora, com o dedo ainda em cima da tecla?",
  goal: "No fim você ensaia uma mudança com o mesmo filtro, prevê quantas linhas ela atinge, executa dentro de uma transação e decide se confirma ou desfaz.",
  chapters: [
    {
      id: "olhar-com-o-mesmo-filtro",
      title: "Olhar com o mesmo filtro",
      covers: [
        "bd-mudar-com-cuidado--mesmo-filtro-antes",
        "bd-mudar-com-cuidado--numero-escrito-antes",
      ],
      blocks: [
        {
          k: "texto",
          text: "Dois comandos mexem no que já está gravado. `UPDATE` troca valores e `DELETE` remove linhas, e os dois usam o mesmo `WHERE` que você já conhece. Essa é a sorte: dá para ver quem seria atingido antes de atingir. Comece por um `SELECT` e escreva nele o filtro inteiro.",
        },
        {
          k: "tabela",
          caption: "Tabela `leitura_balanca`: os pesos da abertura, antes do conserto",
          head: ["id", "balanca", "dia", "quilos"],
          rows: [
            ["1", "B1", "2026-04-10", "24"],
            ["2", "B2", "2026-04-10", "25500"],
            ["3", "B2", "2026-04-10", "26"],
            ["4", "B2", "2026-04-11", "28"],
            ["5", "B2", "2026-04-10", "31750"],
            ["6", "B1", "2026-04-10", "22"],
          ],
        },
        {
          k: "codigo",
          lang: "sql",
          title: "O ensaio",
          code: `SELECT id, quilos
FROM leitura_balanca
WHERE balanca = 'B2'
  AND dia = '2026-04-10'
  AND quilos >= 1000;`,
          notes: [
            {
              from: 3,
              to: 5,
              text: "Três cercas: a balança com defeito, o dia do defeito e o sinal dele, um peso grande demais para ser em quilos.",
            },
          ],
          output: ` id |  quilos
----+-----------
  2 | 25500.000
  5 | 31750.000
(2 rows)`,
        },
        {
          k: "texto",
          text: "A coluna é `numeric(8,3)`, três casas, e por isso os zeros. Leia as linhas: 25500 gramas e 31750 gramas são pesos plausíveis de mel. Se aparecesse um 1020, valeria parar e perguntar, porque ele tanto pode ser um quilo em gramas quanto um tambor grande demais.",
        },
        {
          k: "texto",
          text: "Só então troque o começo da frase. `SELECT … FROM leitura_balanca` vira `UPDATE leitura_balanca SET …`, e o `WHERE` fica onde está, sem ser digitado de novo. Filtro redigitado é outro filtro: basta esquecer uma das três cercas.",
        },
        {
          k: "texto",
          text: "Quando a mudança é numa linha só, use a chave: `WHERE id = 12` atinge uma linha ou nenhuma. Filtro por nome (`apicultor = 'Maria Alves'`) pega as duas Marias, e filtro por data pega o dia inteiro. Quanto mais larga a condição, mais o ensaio importa.",
        },
        {
          k: "texto",
          text: "Falta o segundo cuidado: um número anotado antes, vindo de fora do banco. O papel do dia 10 mostra duas pesagens estranhas. Escreva “2”. Se o ensaio trouxer 40, o filtro está largo; se trouxer 0, está apertado ou errado. Usar o próprio resultado do ensaio como previsão não serve, porque ele sempre vai concordar consigo mesmo.",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "Outro dia, outras pesagens",
          code: `id | balança | dia        | quilos
11 | B1      | 2026-04-15 | 27
12 | B2      | 2026-04-15 | 26400
13 | B2      | 2026-04-15 | 25
14 | B3      | 2026-04-15 | 1300
15 | B2      | 2026-04-14 | 30100
16 | B2      | 2026-04-15 | 1000
17 | B2      | 2026-04-15 | 999
18 | B2      | 2026-04-15 | 28750`,
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "quantas-vao-mudar",
            title: "Quantas vão mudar?",
            level: "aquecimento",
            prompt:
              "Na tabela acima, alguém vai rodar um `UPDATE` com `WHERE balanca = 'B2' AND dia = '2026-04-15' AND quilos >= 1000`. Quantas linhas ele muda?",
            answer: 3,
            tolerance: 0,
            unit: "linhas",
            hints: [
              "Risque primeiro as linhas das outras balanças, depois as do dia 14.",
              "Sobram cinco. A borda é `>=`: o 1000 entra, o 999 não.",
            ],
            explain:
              "São a 12, a 16 e a 18. A 14 e a 15 também parecem estar em gramas, mas são de outra balança e de outro dia. Se o papel dissesse “todas as da B2 na semana”, a 15 deveria entrar, e a diferença entre a sua previsão e o 3 contaria isso.",
          },
        },
      ],
    },
    {
      id: "a-conta-que-come-os-gramas",
      title: "A conta que come os gramas",
      covers: ["bd-mudar-com-cuidado--divisao-inteira"],
      blocks: [
        {
          k: "texto",
          text: "O filtro está certo. Falta a conta, e ela esconde um corte. Quando os dois lados de uma divisão são números inteiros, o banco devolve um inteiro e joga fora o resto. Não arredonda e não avisa:",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "Inteiro por inteiro, e inteiro por decimal",
          code: "SELECT 25500 / 1000 AS inteiro, 25500 / 1000.0 AS exato;",
          output: ` inteiro |        exato
---------+---------------------
      25 | 25.5000000000000000
(1 row)`,
        },
        {
          k: "texto",
          text: "Meio quilo sumiu na primeira coluna. O `.0` faz de 1000 um número com casas, e a conta passa a ser com casas. Falta conferir onde o resultado vai morar: numa coluna `int`, o PostgreSQL arredonda 25.5 para 26 ao gravar. Conta certa em coluna errada também perde peso.",
        },
        {
          k: "texto",
          text: "O jeito de não depender da memória é pôr a conta no ensaio. Acrescente `quilos / 1000.0 AS convertido` ao `SELECT` e leia as duas colunas lado a lado, a de agora e a que vai ficar.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            id: "o-que-sobra-da-divisao",
            title: "O que sobra da divisão",
            level: "aquecimento",
            prompt:
              "Todos os números são inteiros. Escreva o resultado de cada linha, um por linha, na ordem em que aparecem. A terceira conta é feita da esquerda para a direita.",
            lang: "sql",
            code: `SELECT 25999 / 1000;
SELECT 950 / 1000;
SELECT 7 / 2 * 2;`,
            accept: ["25\n0\n6"],
            hints: [
              "O banco corta o que vem depois da vírgula, por maior que seja.",
              "Na última, 7 / 2 já perde o resto antes de ser multiplicado.",
            ],
            explain:
              "O pote de 950 gramas virou zero, que é um peso válido e mentiroso. E a última conta mostra que o corte acontece no meio do caminho: dividir e multiplicar pelo mesmo número não devolve o começo.",
          },
        },
      ],
    },
    {
      id: "um-lugar-para-se-arrepender",
      title: "Um lugar para se arrepender",
      covers: ["bd-mudar-com-cuidado--transacao", "bd-mudar-com-cuidado--returning"],
      blocks: [
        {
          k: "texto",
          text: "Fora de uma transação, cada comando vale na hora em que termina. `BEGIN;` abre um rascunho: dali em diante, o que você mudar fica provisório até uma de duas palavras. `COMMIT;` confirma tudo; `ROLLBACK;` desfaz tudo desde o `BEGIN`. Veja o conserto inteiro no PostgreSQL 19:",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "Mudar, conferir, desistir",
          code: `BEGIN;
UPDATE leitura_balanca
SET quilos = quilos / 1000.0
WHERE balanca = 'B2' AND dia = '2026-04-10' AND quilos >= 1000
RETURNING id, old.quilos AS antes, new.quilos AS depois;
ROLLBACK;`,
          notes: [
            {
              from: 5,
              text: "`RETURNING` devolve as linhas que o comando atingiu. `old` e `new` mostram o valor de antes e o de depois.",
            },
            { from: 6, text: "Este foi o treino. No dia de valer, aqui entra `COMMIT`." },
          ],
          output: `BEGIN
 id |   antes   | depois
----+-----------+--------
  2 | 25500.000 | 25.500
  5 | 31750.000 | 31.750
(2 rows)

UPDATE 2
ROLLBACK`,
        },
        {
          k: "texto",
          text: "`UPDATE 2` bate com o número anotado, e o `RETURNING` mostra quais foram as duas. A contagem sozinha não bastaria: duas linhas erradas também dão `UPDATE 2`. No SQLite existe `RETURNING id, quilos`, só com o valor novo; `old` e `new` são do PostgreSQL, desde a versão 18.",
        },
        {
          k: "tabela",
          caption: "O que a resposta está dizendo",
          head: ["Resposta", "O que quer dizer", "O que fazer"],
          rows: [
            [
              "`UPDATE 2`, e você esperava 2",
              "O tamanho bate",
              "Ler as linhas do `RETURNING` e confirmar",
            ],
            ["`UPDATE 40`, e você esperava 2", "Filtro largo", "`ROLLBACK` e voltar ao ensaio"],
            [
              "`UPDATE 0`",
              "Ninguém cumpre o filtro. Não é erro, e nada avisa",
              "Conferir nome, dia e borda",
            ],
            [
              "`WARNING:  there is no transaction in progress`",
              "Faltou o `BEGIN`: não há rascunho para desfazer",
              "Parar. O que foi mudado já vale",
            ],
          ],
        },
        {
          k: "texto",
          text: "Enquanto a transação está aberta, quem está conectado por outro programa continua vendo os valores antigos. E se tentar mudar uma dessas linhas, fica esperando você decidir. Transação aberta na hora do almoço é uma fila parada. Abra, confira, encerre.",
        },
        {
          k: "pense",
          question:
            "Você rodou `BEGIN` e o `UPDATE`, conferiu, gostou e fechou a janela sem digitar mais nada. O que ficou gravado?",
          answer:
            "Nada do que veio depois do `BEGIN`. Quando a conexão cai ou é fechada com a transação aberta, o PostgreSQL desfaz tudo. É a escolha prudente: só vale o que alguém confirmou. Se a luz acaba no meio do conserto, você recomeça do ensaio, com a tabela como estava.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "ordenar",
            id: "o-ensaio-completo",
            title: "O ensaio completo",
            level: "aquecimento",
            prompt: "Ponha na ordem o método desta aula para corrigir um dado à mão.",
            items: [
              "Anotar, pelo papel do dia, quantas linhas estão erradas",
              "Com o número no papel, rodar o `SELECT` com o filtro",
              "Com o ensaio já lido, abrir a transação com `BEGIN`",
              "Rodar o `UPDATE` com o mesmo filtro e `RETURNING`",
              "Comparar as linhas devolvidas com o número anotado",
              "Encerrar: `COMMIT` se bateu, `ROLLBACK` se não",
            ],
            hints: [
              "A previsão só vale se for escrita antes de o banco dizer qualquer coisa.",
              "O ensaio só lê, então cabe fora da transação. O `BEGIN` vem logo antes do que muda.",
            ],
            explain:
              "Dá um minuto a mais que digitar o `UPDATE` direto. Na sexta às 17h40 é justamente quando o minuto parece caro, e por isso convém que a ordem seja sempre a mesma.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "sql",
            id: "so-o-que-veio-em-gramas",
            title: "Só o que veio em gramas",
            level: "pratica",
            prompt:
              "No dia `2026-04-10`, a balança `B2` gravou parte das pesagens em gramas. Nenhum tambor da cooperativa passa de 400 quilos.\n- Naquele dia e naquela balança, valor maior que 400 está em gramas: converta para quilos, sem perder a parte decimal.\n- Quem já está em quilos não muda.\n- As outras balanças e os outros dias não mudam, mesmo que pareçam errados.",
            setup: LEITURAS,
            starter: "UPDATE leitura_balanca\nSET quilos = quilos / 1000\nWHERE balanca = 'B2';\n",
            solution:
              "-- ensaio: SELECT * FROM leitura_balanca WHERE balanca = 'B2' AND dia = '2026-04-10' AND quilos > 400;\nUPDATE leitura_balanca\nSET quilos = quilos / 1000.0\nWHERE balanca = 'B2'\n  AND dia = '2026-04-10'\n  AND quilos > 400;\n",
            tests: [
              {
                name: "25.500 gramas viram 25,5 quilos, e o resto fica como estava",
                hint: "Inteiro dividido por inteiro joga fora a parte decimal: divida por `1000.0`. E confira as três cercas do filtro.",
                expr: "SELECT id, quilos FROM leitura_balanca",
                rows: [
                  [1, 24],
                  [2, 25.5],
                  [3, 31],
                  [4, 28],
                  [5, 1200],
                  [6, 26],
                ],
              },
              {
                name: "400 exatos já são quilos; no outro dia ninguém mexe",
                hint: "O pedido diz “maior que 400” e cita um dia só.",
                stdin:
                  "INSERT INTO leitura_balanca VALUES (7, 'B2', '2026-04-10', 400), (8, 'B2', '2026-04-11', 25000), (9, 'B2', '2026-04-10', 401)",
                expr: "SELECT id, quilos FROM leitura_balanca WHERE id >= 7",
                rows: [
                  [7, 400],
                  [8, 25000],
                  [9, 0.401],
                ],
              },
              {
                name: "a mudança ficou confirmada",
                hint: "Abriu com `BEGIN`? Falta encerrar com `COMMIT`. Sem ele, nada fica gravado.",
                expr: "BEGIN; COMMIT; SELECT COUNT(*) FROM leitura_balanca",
                rows: [[6]],
              },
            ],
            hints: [
              "Escreva antes um `SELECT` com o filtro e veja se ele traz só a 2 e a 3.",
              "O filtro tem três condições, ligadas por `AND`: balança, dia e valor.",
              "`SET quilos = quilos / 1000.0` e, no fim, `AND dia = '2026-04-10' AND quilos > 400`.",
            ],
            explain:
              "A leitura 5, da B1, tem 1200 e parece defeituosa. Ficou de fora porque o pedido é sobre a B2: outra balança pode ter outro defeito, e quem decide é quem conhece a B1. Anote e pergunte; não aproveite a viagem.",
          },
        },
        {
          k: "texto",
          text: "Antes do `COMMIT`, vale uma última conferência por outro caminho. Volte à tabela do começo da aula, que não é a do exercício. A soma dos seis pesos era 57350; com as duas leituras convertidas, passa a 157,25 quilos, que é o tamanho de um dia comum no balcão. Um número que você consegue comparar com a vida real pega erro que a contagem de linhas deixa passar.",
        },
        {
          k: "texto",
          text: "Uma transação do PostgreSQL também protege contra o seu próprio engano no meio. Se um comando dela falha, os seguintes são ignorados até você encerrar:",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "Um nome de tabela errado no meio",
          code: `BEGIN;
UPDATE leitura_balanca SET quilos = 30 WHERE id = 3;
SELECT * FROM leituras;
SELECT id FROM leitura_balanca;
COMMIT;`,
          output: `BEGIN
UPDATE 1
ERROR:  relation "leituras" does not exist
LINE 1: SELECT * FROM leituras;
                      ^
ERROR:  current transaction is aborted, commands ignored until end of transaction block
ROLLBACK`,
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "o-commit-que-respondeu-rollback",
            title: "O COMMIT que respondeu ROLLBACK",
            level: "pratica",
            prompt:
              "Na sessão acima, a última resposta foi `ROLLBACK`, embora a pessoa tenha digitado `COMMIT`. Quanto pesa agora a leitura 3, que tinha 26 quilos antes de tudo?",
            options: [
              {
                text: "26, porque o erro no meio desfez a transação inteira",
                correct: true,
                feedback:
                  "O `UPDATE 1` era provisório. Com um erro dentro dela, a transação só pode ser desfeita, e o banco avisa trocando a palavra da resposta.",
              },
              {
                text: "30, porque o `UPDATE` veio antes do erro e já tinha respondido",
                correct: false,
                feedback:
                  "Responder `UPDATE 1` não é confirmar. Dentro de `BEGIN`, tudo espera o `COMMIT`, e aqui ele não pôde valer.",
              },
              {
                text: "30, porque quem digitou `COMMIT` confirmou o que deu certo",
                correct: false,
                feedback:
                  "Não existe confirmar metade. A transação vale inteira ou não vale, e esta já estava marcada como falha.",
              },
              {
                text: "Vazio, porque a linha ficou presa numa transação com erro",
                correct: false,
                feedback:
                  "A transação foi encerrada. A linha volta ao valor que tinha, e ninguém fica preso.",
              },
            ],
            hints: [
              "Leia a resposta do banco, e não o que foi digitado.",
              "O que `ROLLBACK` faz com tudo que veio depois do `BEGIN`?",
            ],
            explain:
              "Quem só olha a própria tela jura que confirmou. Leia sempre a última palavra que o banco escreveu. O SQLite se comporta de outro jeito: um comando com erro é recusado, e a transação segue aberta com o resto.",
          },
        },
      ],
    },
    {
      id: "e-se-rodar-de-novo",
      title: "E se rodar de novo?",
      covers: ["bd-mudar-com-cuidado--segunda-execucao"],
      blocks: [
        {
          k: "texto",
          text: "A internet caiu na hora do Enter. Foi ou não foi? Você vai rodar outra vez, e é bom saber de antemão o que acontece. Com `SET quilos = quilos / 1000.0 WHERE id = 2`, a segunda execução transforma 25,5 quilos em 25 gramas e meia. Com `AND quilos >= 1000` no filtro, a linha já convertida não cumpre mais a condição, e o banco responde `UPDATE 0`.",
        },
        {
          k: "texto",
          text: "A diferença está em o filtro carregar o sintoma do defeito. Enquanto houver sintoma, o comando age; curada a linha, ele não a encontra. Nem sempre dá: um preço em centavos que devia estar em reais não tem cara de errado. Aí a saída é uma marca, como uma coluna que diz quais linhas já passaram pelo conserto, gravada no mesmo `UPDATE`.",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "Conserto que se lembra de onde passou",
          code: `UPDATE leitura_balanca
SET quilos = quilos / 1000.0,
    corrigido_em = '2026-04-12'
WHERE id IN (2, 5)
  AND corrigido_em IS NULL;`,
          notes: [
            {
              from: 2,
              to: 3,
              text: "Um `SET` pode trocar várias colunas, separadas por vírgula. As duas mudam juntas ou nenhuma muda.",
            },
            {
              from: 5,
              text: "Só quem ainda não foi corrigido. É esta linha que protege a repetição.",
            },
          ],
        },
        {
          k: "texto",
          text: "Na tabela com a coluna `corrigido_em` vazia, a primeira execução respondeu `UPDATE 2`, e a segunda, `UPDATE 0`. A marca ainda dá um presente: daqui a um ano, quem estranhar um peso vê que ele foi mexido, e em que dia.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "a-segunda-execucao",
            title: "A segunda execução",
            level: "pratica",
            prompt:
              "Cada comando rodou uma vez e deu certo. Ligue cada um ao que acontece se for executado de novo. A leitura 2 é a do começo da aula e tinha 25500 antes de tudo; `id` é a chave primária.",
            pairs: [
              {
                left: "`UPDATE … SET quilos = quilos / 1000.0 WHERE id = 2`",
                right: "Estraga: a conta é feita sobre um valor já certo",
              },
              {
                left: "`UPDATE … SET quilos = 25.5 WHERE id = 2`",
                right: "Atinge a linha outra vez, e ela fica igual",
              },
              {
                left: "`UPDATE … SET quilos = quilos / 1000.0 WHERE id = 2 AND quilos >= 1000`",
                right: "Não encontra ninguém para atingir",
              },
              {
                left: "`INSERT INTO … VALUES (9, 'B2', '2026-04-10', 25.5)`",
                right: "É recusado, porque o número já foi usado",
              },
            ],
            hints: [
              "Para cada um, escreva quanto vale a leitura 2 depois da primeira vez e aplique o comando de novo.",
              "Dois deles não mudam nada na segunda vez, por motivos diferentes: um grava o mesmo valor, o outro nem acha a linha.",
            ],
            explain:
              "Três dos quatro podem ser repetidos sem medo, e cada um por um motivo. O perigoso é o que calcula a partir do valor atual sem perguntar em que estado ele está.",
          },
        },
      ],
    },
    {
      id: "a-tabela-inteira-e-a-marca",
      title: "A tabela inteira, e a marca no lugar do corte",
      covers: ["bd-mudar-com-cuidado--sem-where", "bd-mudar-com-cuidado--apagar-ou-marcar"],
      blocks: [
        {
          k: "texto",
          text: "O comando mais curto é o mais perigoso. `DELETE FROM entrega;` esvazia a tabela, e `UPDATE entrega SET quilos = 0;` zera todas. Os dois são SQL correto, e o banco não pergunta se você se distraiu. Teste isso só numa tabela de rascunho sua. No resto do tempo, escreva o `WHERE` antes de escrever o `SET`, ou trabalhe dentro de `BEGIN`, onde um `DELETE 5` inesperado ainda se desfaz.",
        },
        {
          k: "texto",
          text: "O `RETURNING` serve também para o que sai. Ele devolve as linhas removidas, e a tela passa a ter uma cópia do que foi embora:",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "Remover e ver o que saiu",
          code: `DELETE FROM entrega
WHERE apicultor = 'TESTE'
RETURNING id, quilos;`,
          output: ` id | quilos
----+--------
  2 |    1.0
  4 |  999.0
(2 rows)

DELETE 2`,
        },
        {
          k: "texto",
          text: "E antes de apagar, pergunte se devia. Uma entrega lançada em dobro é um erro que alguém pode querer explicar em dezembro. Em vez de sumir com ela, grave quando foi anulada:",
        },
        {
          k: "comparacao",
          left: {
            title: "Apagar",
            verdict: "neutro",
            text: "A linha some, a tabela fica limpa e nenhuma consulta precisa mudar. Sem cópia, não há volta nem história. Serve para lixo: linha de teste, carga errada de hoje cedo.",
          },
          right: {
            title: "Marcar",
            verdict: "neutro",
            text: "`SET cancelado_em = '2026-04-12'` guarda a linha e a data, e desmarcar é fácil. Em troca, toda consulta precisa de `WHERE cancelado_em IS NULL`, e quem esquecer conta mel cancelado.",
          },
        },
        {
          k: "texto",
          text: "Uma exceção à marca: dado pessoal que precisa ser eliminado. Quando a pessoa tem o direito de sair do cadastro, uma linha “cancelada” com nome e telefone continua guardando os dois.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "sql",
            id: "apague-o-lixo-marque-o-erro",
            title: "Apague o lixo, marque o erro",
            level: "pratica",
            prompt:
              "A tabela `entrega` tem sujeira de dois tipos. Escreva dois comandos:\n- remova de vez todas as linhas de teste, que são as do apicultor `TESTE`;\n- a entrega 6 é a 5 lançada em dobro: guarde a linha 6 e grave `2026-04-12` na coluna `cancelado_em` dela.\nNenhuma outra linha muda.",
            setup: ENTREGAS,
            starter:
              "DELETE FROM entrega\nWHERE id = 2;\n\nUPDATE entrega\nSET cancelado_em = '2026-04-12'\nWHERE apicultor = 'Dito';\n",
            solution:
              "DELETE FROM entrega\nWHERE apicultor = 'TESTE';\n\nUPDATE entrega\nSET cancelado_em = '2026-04-12'\nWHERE id = 6;\n",
            tests: [
              {
                name: "ficam 1, 3, 5 e 6; só a 6 ganhou a marca de 12 de abril",
                hint: "A 5 é a entrega de verdade. E a 3 já tinha sido cancelada em outro dia: a data dela não muda.",
                expr: "SELECT id, apicultor, quilos, cancelado_em FROM entrega",
                rows: [
                  [1, "Zefa", 42.5, null],
                  [3, "Nonato", 30, "2026-04-02"],
                  [5, "Dito", 18, null],
                  [6, "Dito", 18, "2026-04-12"],
                ],
              },
              {
                name: "outra linha de teste também sai, e outra entrega de Dito não é tocada",
                hint: "Escolha as linhas de teste pelo que elas têm em comum, e não pelo número.",
                stdin:
                  "INSERT INTO entrega VALUES (7, 'TESTE', 'marmeleiro', 5, NULL), (8, 'Dito', 'angico', 20, NULL)",
                expr: "SELECT id, cancelado_em FROM entrega WHERE id > 5",
                rows: [
                  [6, "2026-04-12"],
                  [8, null],
                ],
              },
              {
                name: "a mudança ficou confirmada",
                hint: "Abriu com `BEGIN`? Falta encerrar com `COMMIT`. Sem ele, nada fica gravado.",
                expr: "BEGIN; COMMIT; SELECT COUNT(*) FROM entrega",
                rows: [[4]],
              },
            ],
            hints: [
              "Troque os dois filtros. Um deve usar o nome, o outro o número.",
              "`WHERE apicultor = 'TESTE'` no `DELETE` e `WHERE id = 6` no `UPDATE`.",
            ],
            explain:
              "As linhas de teste não contam história nenhuma, então saem. A 6 conta: alguém lançou duas vezes no mesmo dia, e talvez a tela tenha um botão que facilita isso. Daqui em diante, a soma dos quilos precisa de `WHERE cancelado_em IS NULL`.",
          },
        },
      ],
    },
    {
      id: "os-primeiros-minutos",
      title: "Os primeiros minutos depois do erro",
      covers: ["bd-mudar-com-cuidado--primeiros-minutos"],
      blocks: [
        {
          k: "texto",
          text: "Volte à sexta-feira: o banco respondeu `UPDATE 3`, e você esperava 2. Se havia um `BEGIN`, digite `ROLLBACK;` e respire. A resposta à pergunta da abertura está no filtro: faltou `quilos >= 1000`, e a leitura 3, de 26 quilos certos, virou 26 gramas.",
        },
        {
          k: "texto",
          text: "Se não havia, a mudança já vale. O reflexo é consertar na mesma hora, com outro `UPDATE`. Segure. Multiplicar tudo por mil não traz de volta o que a divisão inteira cortou, e o segundo comando apaga a pista do primeiro. Faça três coisas, nesta ordem: pare de mexer, anote e avise.",
        },
        {
          k: "lista",
          items: [
            "A hora, com minuto. É ela que diz de que momento uma cópia precisa ser recuperada.",
            "O comando exato, copiado da tela, e não de memória.",
            "Quantas linhas o banco disse que mudou, e quantas você esperava.",
            "Quem usa esses dados agora, para que ninguém pague ou embarque com o número errado.",
          ],
        },
        {
          k: "texto",
          text: "Avisar custa orgulho e economiza horas. Quem cuida do banco pode ter uma cópia de minutos atrás, e cada gravação nova por cima dificulta usá-la. Como essa volta funciona é assunto de outra fase.",
        },
        {
          k: "texto",
          text: "E não esconda. O número errado já saiu da sua mão: pode estar num relatório impresso ou na conta de um pagamento. Quanto antes a pessoa que usa o dado souber, menos coisa se constrói em cima dele.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "texto",
            id: "o-aviso-das-14h20",
            title: "O aviso das 14h20",
            level: "pratica",
            prompt:
              "Às 14h20 você quis zerar os quilos da entrega 12 e rodou, sem transação, `UPDATE entrega SET quilos = 0 WHERE florada = 'angico';`. O banco respondeu `UPDATE 37`. Escreva a mensagem para quem cuida do banco e para o caixa, com:\n- a hora;\n- o comando, como foi digitado;\n- quantas linhas mudaram;\n- o que você queria ter mudado;\n- um pedido para que ninguém mexa nem use esses números por enquanto.",
            starter: "Oi, pessoal. Acho que teve um probleminha nas entregas, já estou vendo.",
            rules: [
              {
                name: "Diz a hora do comando",
                must: [
                  "14\\s*(h(\\s+e)?|:|\\.|e|horas?(\\s+e)?)\\s*(20|vinte)|(0?2\\s*(h|:)\\s*20|duas e vinte) da tarde",
                ],
                fix: "Quem for recuperar o dado precisa saber o minuto: 14h20.",
              },
              {
                name: "Traz o comando como foi digitado",
                must: [
                  "update\\s+entrega\\s+set\\s+quilos\\s*=\\s*0\\s+where\\s+florada\\s*=\\s*.angico",
                ],
                fix: "Cole o `UPDATE` inteiro, com o `WHERE`. É ele que diz quais linhas foram atingidas.",
              },
              {
                name: "Conta quantas linhas mudaram",
                must: ["(?<!\\d)37(?!\\d)|trinta e sete"],
                mustNot: ["^\\s*-\\s*quantas linhas mudaram;"],
                fix: "O número está na resposta do banco.",
              },
              {
                name: "Diz qual linha era o alvo",
                must: ["(?<!\\d)12(?!\\d)|doze"],
                fix: "Conte qual entrega devia ter mudado, para separar o certo do errado.",
              },
              {
                name: "Pede que ninguém mexa por enquanto",
                must: [
                  "ningu[ée]m|n[ãa]o\\s+(?!(era|devia|deveria|queria|podia|pretendia|precisava|quis|fui|foi)m?\\s)(\\p{L}+\\s+){0,2}(mex|us|utiliz|grav|pagu?|lan[çc]|embar[cq]u?|to[cq]u?|alter|atualiz|edit|emit|execut|insir|inser|registr|rod|fa[çcz]|confi|consider|apagu?|mud|continu)(a|am|e|em|ar|er|ir)(?!\\p{L})|(?<!\\p{L})(par|evit|aguard|esper|segur|congel|bloque|bloquei|trav|paus|cancel)(e|em|ar)(?!\\p{L})|(?<!\\p{L})(suspend|interromp)(a|am|er)(?!\\p{L})|(fique|fiquem|nada)\\s+(sem|de)\\s+(mexer|usar|gravar|alterar|pagar)|mant(enha|er)|deix(e|em|ar)(?!\\p{L})",
                ],
                fix: "Peça para pararem de gravar e de usar esses números até a conferência.",
              },
            ],
            model:
              "Errei um comando no banco às 14h20 de hoje. Rodei, sem transação:\nUPDATE entrega SET quilos = 0 WHERE florada = 'angico';\nO banco respondeu UPDATE 37: todas as entregas de angico ficaram com zero quilo. Eu queria zerar só a entrega 12.\nNão mexi em mais nada depois disso. Peço que ninguém grave em entrega nem pague angico até a gente recuperar os pesos. Existe cópia de antes das 14h20?",
            hints: [
              "Escreva para alguém que não estava na sala e vai agir com base só nesta mensagem.",
              "Cole o comando inteiro e diga os dois números: quantas linhas mudaram e qual devia ter mudado.",
            ],
            explain:
              "Repare no que ficou de fora do modelo: desculpa comprida, palpite sobre a causa e promessa de prazo. A plataforma confere se as cinco partes estão ali. A prova de verdade é a pergunta que a pessoa faria de volta: se ela não precisa perguntar nada, a mensagem está pronta.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "achar-linha",
    id: "revise-o-conserto",
    title: "Revise o conserto de um colega",
    level: "desafio",
    prompt:
      "Um colega corrigiu as pesagens do dia 10 e pediu que você revisasse o registro. As linhas com `--` são anotações dele e respostas do banco. Marque as três linhas em que ele quebrou o método desta aula: uma em que o filtro deixou de ser o do ensaio, uma em que a decisão ignorou o número anotado e uma em que o comando atingiu a tabela inteira.",
    lang: "sql",
    code: `-- pelo papel do dia: 2 pesagens em gramas
BEGIN;
SELECT id, quilos FROM leitura_balanca
WHERE balanca = 'B2' AND dia = '2026-04-10' AND quilos >= 1000;
-- resposta: 2 linhas
UPDATE leitura_balanca SET quilos = quilos / 1000.0
WHERE balanca = 'B2' AND dia = '2026-04-10';
-- resposta: UPDATE 3
COMMIT;
-- hum, veio uma a mais, vou voltar atrás
UPDATE leitura_balanca SET quilos = quilos * 1000;
-- resposta: UPDATE 6`,
    lines: [7, 9, 11],
    hints: [
      "Compare os dois `WHERE`, palavra por palavra.",
      "Depois da resposta `UPDATE 3`, havia uma palavra que ainda resolvia tudo. Ele escreveu a outra.",
      "O último `UPDATE` não tem filtro. Conte quantas linhas a tabela tem: seis.",
    ],
    explain:
      "O segundo comando devolveu as três leituras da B2 ao valor antigo, inclusive as duas que precisavam de conserto, e de quebra multiplicou por mil as três que nunca tiveram problema. Das quatro leituras que estavam certas no começo, três agora estão erradas, e o defeito original voltou. Um `ROLLBACK` na linha 9 teria custado oito letras.",
  },
  recap: [
    "Escreva o filtro num `SELECT`, leia as linhas e só então troque o começo por `UPDATE` ou `DELETE`.",
    "Anote antes quantas linhas devem mudar, com um número que venha de fora do banco.",
    "`BEGIN` abre um rascunho, `COMMIT` confirma e `ROLLBACK` desfaz. Leia a palavra que o banco responde.",
    "Inteiro dividido por inteiro perde o resto. Use `1000.0` e uma coluna que aceite casas.",
    "Conserto que pode ser repetido leva no filtro o sintoma do defeito.",
    "Errou e já valeu? Pare, anote hora, comando e contagem, e avise antes de tentar outro comando.",
  ],
};
