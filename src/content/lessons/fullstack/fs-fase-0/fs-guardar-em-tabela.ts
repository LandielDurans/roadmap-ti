import type { Lesson } from "@/domain/lesson";

const TABELA = `CREATE TABLE reserva (
  id INTEGER PRIMARY KEY,
  apto TEXT NOT NULL,
  maquina INTEGER NOT NULL,
  dia TEXT NOT NULL,
  inicio INTEGER NOT NULL,
  fim INTEGER NOT NULL,
  cancelada INTEGER NOT NULL DEFAULT 0
);
`;
const SEMANA = `${TABELA}INSERT INTO reserva (apto, maquina, dia, inicio, fim, cancelada) VALUES
  ('12', 1, '2027-03-20', 14, 15, 0),
  ('31', 2, '2027-03-20', 8, 9, 0),
  ('22', 1, '2027-03-20', 10, 11, 1),
  ('05', 1, '2027-03-21', 9, 10, 0),
  ('40', 2, '2027-03-20', 14, 15, 0);`;
const QUEBROU = `${TABELA}INSERT INTO reserva (apto, maquina, dia, inicio, fim, cancelada) VALUES
  ('12', 2, '2027-03-20', 14, 15, 0),
  ('31', 1, '2027-03-20', 14, 15, 0),
  ('22', 2, '2027-03-20', 8, 9, 0),
  ('05', 2, '2027-03-21', 9, 10, 0),
  ('07', 3, '2027-03-20', 10, 11, 1),
  ('12', 1, '2027-03-27', 8, 9, 0),
  ('18', 3, '2027-03-20', 8, 9, 0);`;
const LISTA_DO_DIA = `SELECT inicio, maquina, apto FROM reserva
WHERE dia = '2027-03-20' AND cancelada = 0
ORDER BY inicio, maquina;
`;

export const lesson: Lesson = {
  topicId: "fs-guardar-em-tabela",
  opening:
    "O caderno da portaria sobreviveu à queda de luz de sexta. O seu servidor, não: voltou com a lista vazia, e três famílias desceram achando que tinham horário. O porteiro folheia o caderno, com pena, e pergunta por que o computador não anota. Ele pode anotar, num lugar em que cada reserva é uma linha e ninguém consegue deixar o apartamento em branco. Como se fala com esse lugar?",
  goal: "No fim você cria a tabela de reservas, grava, lista um dia em ordem, cancela uma linha só e passa para o banco o que a pessoa digitou sem deixar que vire comando.",
  chapters: [
    {
      id: "um-caderno-que-recusa",
      title: "Um caderno que recusa",
      covers: ["fs-guardar-em-tabela--linha-coluna-chave", "fs-guardar-em-tabela--criar-e-inserir"],
      blocks: [
        {
          k: "texto",
          text: "Uma tabela parece o caderno: colunas com título, uma linha para cada reserva. A diferença é que as colunas têm regras, e o banco recusa a linha que não as cumpre. Você fala com ele em SQL, uma língua de poucos verbos, e cada comando termina com ponto e vírgula.",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "Criar a tabela uma vez, inserir muitas",
          code: "CREATE TABLE IF NOT EXISTS reserva (\n  id INTEGER PRIMARY KEY,\n  apto TEXT NOT NULL,\n  maquina INTEGER NOT NULL,\n  dia TEXT NOT NULL,\n  inicio INTEGER NOT NULL,\n  fim INTEGER NOT NULL,\n  cancelada INTEGER NOT NULL DEFAULT 0\n);\n\nINSERT INTO reserva (apto, maquina, dia, inicio, fim)\nVALUES ('12', 1, '2027-03-20', 14, 15);",
          notes: [
            {
              from: 1,
              text: "`IF NOT EXISTS`: se já existir, não faz nada. Assim o programa pode rodar esta linha toda vez que liga.",
            },
            {
              from: 2,
              text: "A chave primária: um número que nunca se repete. Você não precisa informar, a tabela dá o próximo.",
            },
            {
              from: 3,
              text: "`TEXT` é texto e `INTEGER` é número inteiro. `NOT NULL` proíbe deixar vazio.",
            },
            {
              from: 8,
              text: "`DEFAULT 0`: quem não disser nada fica com 0, que aqui significa que a reserva vale.",
            },
            {
              from: 11,
              to: 12,
              text: "Os nomes e os valores andam em pares, na mesma ordem: o primeiro valor vai para o primeiro nome.",
            },
          ],
        },
        {
          k: "texto",
          text: "Por que um número para cada linha, se já temos apartamento, dia e hora? Porque Célia pode marcar, desistir e marcar de novo o mesmo horário, e aí há duas linhas iguais em tudo. Quando ela pedir para cancelar, o `id` diz qual das duas. É o mesmo papel do número de um pedido na lanchonete.",
        },
        {
          k: "texto",
          text: "Se um `INSERT` esquecer o apartamento, o banco responde `NOT NULL constraint failed: reserva.apto` e não grava nada. É uma boa notícia: a sua conferência no servidor pode ter falhado, e ainda assim a linha torta não entrou.",
        },
        {
          k: "texto",
          text: "O dia está em texto, no formato ano, mês e dia, o mesmo que o seu formulário envia. Há um motivo prático: em ordem alfabética, `2027-03-20` vem antes de `2027-04-05`, como no calendário. Com `20/03/2027` a ordem alfabética seria pelo dia do mês, e 5 de abril apareceria antes de 20 de março.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "passe-o-caderno-a-limpo",
            kind: "codigo",
            runtime: "sql",
            level: "aquecimento",
            title: "Passe o caderno a limpo",
            prompt:
              "A tabela `reserva` já existe. No caderno há duas anotações para o dia 20 de março de 2027:\n- apartamento 31, máquina 2, das 8 às 9 horas;\n- apartamento 05, máquina 1, das 9 às 11 horas.\n\nGrave as duas. Deixe o `id` e a marca de cancelada por conta da tabela.",
            setup: TABELA,
            starter:
              "INSERT INTO reserva (apto, maquina, dia, inicio, fim)\nVALUES ('31', 2, '2027-03-20', 8, 9);\n",
            solution:
              "INSERT INTO reserva (apto, maquina, dia, inicio, fim)\nVALUES ('31', 2, '2027-03-20', 8, 9);\n\nINSERT INTO reserva (apto, maquina, dia, inicio, fim)\nVALUES ('05', 1, '2027-03-20', 9, 11);\n",
            tests: [
              {
                name: "as duas reservas estão na tabela, cada valor na sua coluna",
                hint: "O dia tem o formato ano, mês e dia, com traços. O apartamento é texto: `'05'` guarda o zero, e `05` sem aspas não.",
                expr: "SELECT apto, maquina, dia, inicio, fim, cancelada FROM reserva",
                rows: [
                  ["31", 2, "2027-03-20", 8, 9, 0],
                  ["05", 1, "2027-03-20", 9, 11, 0],
                ],
              },
              {
                name: "funciona também quando o caderno já tem linhas",
                hint: "Se você escreveu o `id`, ele pode já ter dono. Tire-o da lista de nomes.",
                stdin:
                  "INSERT INTO reserva (apto, maquina, dia, inicio, fim) VALUES ('12', 1, '2027-03-20', 14, 15), ('40', 2, '2027-03-20', 14, 15)",
                expr: "SELECT count(*), count(DISTINCT id) FROM reserva",
                rows: [[4, 4]],
              },
            ],
            hints: [
              "Falta a segunda. Repita o comando inteiro e troque os valores.",
              "Texto vai entre aspas simples, inclusive o dia. Número vai sem aspas.",
            ],
            explain:
              "Escrever os nomes das colunas parece repetição, e protege você. Sem eles, os valores entram pela posição, e no dia em que alguém puser uma coluna nova no meio, a hora vai parar no lugar da máquina sem erro nenhum. Também dá para gravar várias linhas de uma vez, com vírgula entre os parênteses.",
          },
        },
      ],
    },
    {
      id: "perguntar-a-tabela",
      title: "Perguntar à tabela",
      covers: ["fs-guardar-em-tabela--listar-com-filtro", "fs-guardar-em-tabela--ordem-pedida"],
      blocks: [
        {
          k: "texto",
          text: "`SELECT` é a pergunta. Ela se escreve em partes, sempre nesta ordem: que colunas, de que tabela, quais linhas, em que ordem.",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "Quem lava domingo, da manhã para a noite?",
          code: "SELECT inicio, apto\nFROM reserva\nWHERE dia = '2027-03-21'\nORDER BY inicio;",
          notes: [
            { from: 1, text: "As colunas que você quer ver, na ordem em que quer ver." },
            {
              from: 3,
              text: "O filtro. O igual é um só, e o texto vai entre aspas simples. Para exigir duas coisas, junte com `AND`.",
            },
            {
              from: 4,
              text: "A ordem. Para desempatar, ponha outra coluna depois de uma vírgula.",
            },
          ],
        },
        {
          k: "texto",
          text: "As aspas não são detalhe. Sem elas, `dia = 2027-03-20` vira uma conta de menos: 2027 menos 3 menos 20, que dá 2004. Nenhum dia é igual a 2004, e o banco responde com zero linhas, sem reclamar. Quando uma consulta não trouxer nada, confira as aspas antes de culpar os dados.",
        },
        {
          k: "texto",
          text: "E a ordem precisa ser pedida. Sem `ORDER BY`, o banco devolve as linhas como for mais fácil para ele, e a ordem bonita que você viu no teste foi sorte. Duas reservas às 14 também precisam de um desempate, ou trocam de lugar entre um carregamento e outro.",
        },
        {
          k: "texto",
          text: "Use sempre aspas simples para texto. As duplas, em SQL, servem para nome de coluna, e trocar uma pela outra pode dar `no such column` ou, pior, funcionar num banco e quebrar no outro. Isso confunde quem vem do JavaScript, em que as duas valem o mesmo.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-lista-da-porta",
            kind: "codigo",
            runtime: "sql",
            level: "pratica",
            title: "A lista da porta",
            prompt:
              "O porteiro quer imprimir a lista do dia 20 de março de 2027. Mostre `inicio`, `maquina` e `apto`, nessa ordem de colunas, da mais cedo para a mais tarde. Se duas começarem juntas, a máquina de número menor vem antes. Reserva cancelada, com `cancelada` igual a 1, não aparece.",
            setup: SEMANA,
            starter: "SELECT * FROM reserva;\n",
            solution: LISTA_DO_DIA,
            tests: [
              {
                name: "três reservas, na ordem do dia",
                hint: "São dois filtros juntos com `AND`: o dia e a marca de cancelada. E três colunas, sem o asterisco.",
                rows: [
                  [8, 2, "31"],
                  [14, 1, "12"],
                  [14, 2, "40"],
                ],
                ordered: true,
              },
              {
                name: "reservas novas entram no lugar certo",
                hint: "`ORDER BY` com duas colunas, separadas por vírgula.",
                stdin:
                  "INSERT INTO reserva (apto, maquina, dia, inicio, fim, cancelada) VALUES ('18', 2, '2027-03-20', 9, 10, 0), ('07', 1, '2027-03-20', 9, 10, 0), ('22', 1, '2027-03-22', 7, 8, 0), ('31', 1, '2027-03-20', 20, 21, 1)",
                rows: [
                  [8, 2, "31"],
                  [9, 1, "07"],
                  [9, 2, "18"],
                  [14, 1, "12"],
                  [14, 2, "40"],
                ],
                ordered: true,
              },
            ],
            hints: [
              "Escreva uma parte por vez e execute: primeiro as colunas, depois o `WHERE`, por último o `ORDER BY`.",
              "`WHERE dia = '2027-03-20' AND cancelada = 0`.",
              "`ORDER BY inicio, maquina`.",
            ],
            explain:
              "Esta é a consulta que vai alimentar a sua página. Esquecer a cancelada mostraria como ocupado um horário livre, e a máquina ficaria parada. O asterisco traz todas as colunas e serve para espiar. No programa, escreva os nomes: a tela recebe só o que usa, e uma coluna nova não vaza por acidente.",
          },
        },
      ],
    },
    {
      id: "mudar-uma-linha-so",
      title: "Mudar uma linha, e só uma",
      covers: ["fs-guardar-em-tabela--alterar-e-apagar"],
      blocks: [
        {
          k: "comparacao",
          left: {
            title: "UPDATE muda",
            verdict: "neutro",
            code: { lang: "sql", code: "UPDATE reserva\nSET cancelada = 1\nWHERE id = 7;" },
            text: "A linha continua lá, com a marca. Dá para saber quem desistiu, e desfazer.",
          },
          right: {
            title: "DELETE apaga",
            verdict: "neutro",
            code: { lang: "sql", code: "DELETE FROM reserva\nWHERE id = 7;" },
            text: "A linha deixa de existir. Só uma cópia de segurança a traz de volta.",
          },
        },
        {
          k: "texto",
          text: "Os dois têm o mesmo perigo: sem `WHERE`, atingem a tabela inteira, sem perguntar se você tem certeza. Imagine o síndico executando `UPDATE reserva SET cancelada = 1;` num sábado. Todo mundo cancelado, em silêncio.",
        },
        {
          k: "tabela",
          caption: "A tabela agora. Célia, do 12, avisa: não vai poder lavar no dia 20",
          head: ["id", "apto", "maquina", "dia", "inicio", "fim", "cancelada"],
          rows: [
            ["1", "12", "1", "2027-03-20", "14", "15", "0"],
            ["2", "31", "2", "2027-03-20", "8", "9", "0"],
            ["3", "12", "1", "2027-03-27", "8", "9", "0"],
            ["4", "05", "1", "2027-03-20", "9", "11", "0"],
            ["5", "12", "2", "2027-04-03", "8", "9", "1"],
          ],
        },
        {
          k: "texto",
          text: "Na lavanderia, cancelar é marcar. A linha apagada leva junto a história, e daqui a um mês ninguém sabe dizer se a Célia nunca reservou ou se desistiu. O preço é lembrar do filtro `cancelada = 0` em toda consulta. Guarde o `DELETE` para o que entrou por engano, como as linhas que você criou testando.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "quantas-da-celia",
            kind: "numero",
            level: "pratica",
            title: "Quantas da Célia?",
            prompt:
              "Alguém executa `UPDATE reserva SET cancelada = 1 WHERE apto = '12' AND cancelada = 0;` na tabela acima. Quantas linhas o comando muda?",
            answer: 2,
            tolerance: 0,
            unit: "linhas",
            hints: [
              "Passe linha por linha e confira as duas condições.",
              "A linha 5 é da Célia e já estava cancelada, então o filtro a deixa de fora.",
            ],
            explain:
              "Muda as linhas 1 e 3, e a Célia só desistiu de uma. O comando está escrito certo e faz a coisa errada, o que nenhum banco percebe. Para mexer em uma linha, use o `id` dela: `WHERE id = 1`. Ele existe para isso.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "cancelar-sem-susto",
            kind: "ordenar",
            level: "pratica",
            title: "Cancelar sem susto",
            prompt:
              "Um morador ligou para a portaria e pediu para cancelar. Você vai fazer isso direto na tabela. Ponha os passos na ordem que evita o susto.",
            items: [
              "Perguntar o apartamento, o dia e a hora da reserva",
              "Procurar com `SELECT` por esses três dados e ler o que apareceu",
              "Anotar o `id` da única linha que confere",
              "Escrever o `UPDATE` com esse `id` no `WHERE` e executar",
              "Ver quantas linhas mudaram: tem de ser exatamente uma",
              "Avisar o morador de que está cancelado",
            ],
            hints: [
              "A leitura não estraga nada. Ela vem antes de qualquer comando que muda.",
              "Só avise depois de ter visto a prova.",
            ],
            explain:
              "Se a contagem vier zero, aquele `id` não existe, e o banco não considera isso um erro. Se vier maior que um, o filtro estava largo. O seu servidor deve fazer a mesma conferência: zero linhas mudadas vira um 404, e não uma mensagem de que cancelou.",
          },
        },
      ],
    },
    {
      id: "a-interrogacao-que-protege",
      title: "A interrogação que protege",
      covers: ["fs-guardar-em-tabela--parametro"],
      blocks: [
        {
          k: "texto",
          text: "Até aqui os valores eram seus. Agora eles vêm da pessoa, e a primeira ideia é juntar os pedaços: o começo do comando, o que ela digitou, o fim do comando. Funciona com `12`. Depois chega um morador que escreve o sobrenome no lugar do número.",
        },
        {
          k: "comparacao",
          left: {
            title: "Colar o texto no comando",
            verdict: "evite",
            code: {
              lang: "js",
              code: "banco.exec(\n  \"INSERT INTO reserva (apto, maquina, dia, inicio, fim) VALUES ('\" +\n    apto +\n    \"', 1, '2027-03-20', 8, 9)\",\n);",
            },
            text: 'Com `O\'Neill`, o apóstrofo fecha as aspas antes da hora: `near "Neill": syntax error`.',
          },
          right: {
            title: "Deixar um lugar marcado",
            verdict: "prefira",
            code: {
              lang: "js",
              code: "banco\n  .prepare(\n    \"INSERT INTO reserva (apto, maquina, dia, inicio, fim) VALUES (?, 1, '2027-03-20', 8, 9)\",\n  )\n  .run(apto);",
            },
            text: "O comando vai pronto, com um `?`. O valor vai à parte e entra como valor, seja o que for.",
          },
        },
        {
          k: "texto",
          text: "O apóstrofo por acidente só quebra. De propósito, faz pior. Se alguém digitar `x', 1, '2027-03-20', 9, 10); DELETE FROM reserva; --`, o texto colado fecha o seu comando, abre outro e esconde o resto, porque `--` começa um comentário em SQL. O banco recebe um pedido bem escrito para apagar tudo, e obedece. O nome disso é injeção de SQL.",
        },
        {
          k: "texto",
          text: "Com a interrogação, esse mesmo texto vira o apartamento mais estranho do prédio: gravado inteiro, com aspas e tudo, sem que nada nele seja lido como ordem. Você não precisa procurar caractere perigoso nem apagar apóstrofo de ninguém.",
        },
        {
          k: "texto",
          text: "A interrogação só serve para valores. Nome de coluna, como a escolha entre ordenar por hora ou por máquina, não passa por ela. Nesse caso, tenha uma lista curta escrita por você, veja se o pedido está nela e use a palavra da sua lista, nunca a que chegou.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-texto-colado",
            kind: "achar-linha",
            lang: "js",
            level: "pratica",
            title: "O texto colado",
            prompt:
              "Todas estas consultas funcionaram nos testes, com dados bem comportados. Marque a linha que deixa a pessoa escrever dentro do comando.",
            code: 'function doDia(dia) {\n  return banco.prepare("SELECT * FROM reserva WHERE dia = ?").all(dia);\n}\nfunction doApto(apto) {\n  return banco.prepare("SELECT * FROM reserva WHERE apto = \'" + apto + "\'").all();\n}\nfunction contar(maquina) {\n  const comando = "SELECT count(*) AS total FROM reserva" + " WHERE maquina = ?";\n  return banco.prepare(comando).get(maquina).total;\n}',
            lines: [5],
            hints: [
              "Procure o sinal de mais. Depois pergunte de onde vem o que está sendo somado.",
              "Uma das somas junta dois textos que você mesmo escreveu. Essa não oferece perigo.",
            ],
            explain:
              "Usar `prepare` não basta: na linha 5 o valor já chegou colado, e não sobrou nenhum `?` para proteger. Na linha 8 também há uma soma, só que os dois pedaços são seus e o valor vai pelo `?`. O conserto da linha 5 é `WHERE apto = ?` com `.all(apto)`.",
          },
        },
      ],
    },
    {
      id: "o-arquivo-da-lavanderia",
      title: "O arquivo da lavanderia",
      covers: ["fs-guardar-em-tabela--sqlite-no-node", "fs-guardar-em-tabela--ver-o-dado"],
      blocks: [
        {
          k: "texto",
          text: "O SQLite já vem dentro do Node e guarda o banco inteiro num arquivo só. Não há programa para instalar nem para ligar. Ponha tudo o que fala com ele num arquivo `banco.js`, e o resto do servidor nem fica sabendo que existe SQL.",
        },
        {
          k: "codigo",
          lang: "js",
          title: "banco.js",
          code: 'import { Database } from "node:sqlite";\n\nconst banco = new Database("lavanderia.db");\nbanco.exec("CREATE TABLE IF NOT EXISTS reserva (...)");\n\nconst inserir = banco.prepare(\n  "INSERT INTO reserva (apto, maquina, dia, inicio, fim) VALUES (?, ?, ?, ?, ?)",\n);\nconst cancelar = banco.prepare("UPDATE reserva SET cancelada = 1 WHERE id = ?");\n\nexport function criarReserva({ apto, maquina, dia, inicio, fim }) {\n  const { lastInsertRowid } = inserir.run(apto, maquina, dia, inicio, fim);\n  return { id: lastInsertRowid, apto, maquina, dia, inicio, fim };\n}\n\nexport function cancelarReserva(id) {\n  return cancelar.run(id).changes === 1;\n}',
          notes: [
            {
              from: 1,
              text: "No Node 24, o nome é `DatabaseSync`. O 26 ainda aceita esse nome antigo.",
            },
            {
              from: 3,
              text: "Abre o arquivo, ou cria um vazio se não achar. Ele fica no `.gitignore`: é dado, não código.",
            },
            {
              from: 4,
              text: "`exec` executa um comando sem valores de fora. Aqui, as colunas do primeiro capítulo.",
            },
            {
              from: 12,
              text: "Os valores vão na ordem das interrogações. `run` conta o que fez, inclusive o `id` que a tabela deu.",
            },
            {
              from: 17,
              text: "`changes` é quantas linhas mudaram. Só com uma a resposta é verdadeira.",
            },
          ],
        },
        {
          k: "tabela",
          caption: "Que verbo usar",
          head: ["Verbo", "Quando", "O que devolve"],
          rows: [
            ["`exec`", "Comando fixo, como criar a tabela", "Nada"],
            [
              "`prepare`",
              "Comando com valores, usado muitas vezes",
              "Um comando pronto, à espera deles",
            ],
            ["`run`", "Gravar, mudar, apagar", "Quantas linhas mudaram e o último `id`"],
            ["`all`", "Várias linhas", "Uma lista, talvez vazia"],
            ["`get`", "Uma linha", "A ficha, ou `undefined`"],
          ],
        },
        {
          k: "texto",
          text: "No servidor da aula passada muda uma linha: onde havia `reservas.push(nova)`, agora se chama `criarReserva`. As conferências, os códigos e a forma da resposta ficam como estavam. Esse é o ganho de ter separado as partes. Quando o banco for outro, só `banco.js` vai mudar.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "complete-o-banco",
            kind: "lacunas",
            lang: "js",
            level: "pratica",
            title: "Complete o banco",
            prompt:
              "Faltam duas funções. A primeira devolve a lista das reservas válidas de um dia, em ordem. A segunda devolve uma linha só, pelo número. A tabela logo acima ajuda a escolher os verbos.",
            template:
              'const listar = banco.{{1}}(\n  "SELECT id, inicio, fim, maquina, apto FROM reserva WHERE dia = {{2}} AND cancelada = 0 {{3}} inicio, maquina",\n);\nexport function listarDia(dia) {\n  return listar.{{4}}(dia);\n}\n\nconst buscar = banco.prepare("SELECT * FROM reserva WHERE id = ?");\nexport function buscarReserva(id) {\n  return buscar.{{5}}(id);\n}',
            blanks: [
              { accept: ["prepare"] },
              { accept: ["?", "?1"] },
              { accept: ["ORDER BY"], ignoreCase: true },
              { accept: ["all"] },
              { accept: ["get"] },
            ],
            hints: [
              "O lugar do valor é marcado do mesmo jeito que no `INSERT`.",
              "A terceira lacuna tem duas palavras e pede a ordem.",
            ],
            explain:
              "Se o `id` não existir, `get` devolve `undefined`, e `all` devolveria uma lista vazia. São dois jeitos de dizer que não achou, e quem chama precisa conferir o certo. O servidor transforma o `undefined` em 404. Repare que a lista traz também o `fim`: sem ele, a sua regra `cruza` não teria com o que comparar.",
          },
        },
        {
          k: "texto",
          text: "Para acreditar, olhe o arquivo com os próprios olhos. Este comando, na pasta do projeto, desenha a tabela no terminal.",
        },
        {
          k: "terminal",
          title: "O que está gravado, sem passar pelo servidor",
          lines: [
            {
              cmd: "node -e \"const { Database } = require('node:sqlite'); console.table(new Database('lavanderia.db').prepare('SELECT id, apto, dia, inicio FROM reserva').all())\"",
            },
            { out: "┌─────────┬────┬───────────┬──────────────┬────────┐" },
            { out: "│ (index) │ id │ apto      │ dia          │ inicio │" },
            { out: "├─────────┼────┼───────────┼──────────────┼────────┤" },
            { out: "│ 0       │ 1  │ \"O'Neill\" │ '2027-03-20' │ 8      │" },
            { out: "└─────────┴────┴───────────┴──────────────┴────────┘" },
          ],
        },
        {
          k: "texto",
          text: "Faça a prova que a lista em memória perdeu: grave uma reserva pela página, encerre o servidor com `Ctrl+C`, ligue de novo e peça a lista. Depois use a tabela para achar defeitos. Se a linha está lá e a tela não mostra, o problema está na consulta ou na página. Se não está, ele aconteceu antes: na conferência, no servidor ou no pedido.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-tabela-sumiu",
            kind: "quiz",
            level: "pratica",
            title: "A tabela sumiu?",
            prompt:
              "O servidor está ligado e a página mostra três reservas. Você abre outro terminal, roda o comando acima e recebe `Error: no such table: reserva`. O que aconteceu?",
            options: [
              {
                text: "O terminal está em outra pasta, e o comando criou ali um arquivo novo e vazio.",
                correct: true,
                feedback:
                  "`lavanderia.db` é procurado na pasta em que você está. Não achou, criou. Confira com `pwd` e apague o vazio.",
              },
              {
                text: "O servidor apagou a tabela do arquivo quando recebeu o último pedido.",
                correct: false,
                feedback:
                  "A página mostra as três reservas, que vêm da tabela. Ela está em algum lugar.",
              },
              {
                text: "O SQLite só deixa um programa por vez abrir o arquivo, e o servidor chegou primeiro.",
                correct: false,
                feedback:
                  "Vários programas podem ler o mesmo arquivo. E a mensagem, nesse caso, falaria de banco travado, e não de tabela que falta.",
              },
              {
                text: "As reservas ainda estão na memória e vão para o arquivo quando o servidor fechar.",
                correct: false,
                feedback:
                  "O `run` só termina depois de gravar. E a tabela é criada quando o servidor liga, antes de qualquer reserva.",
              },
            ],
            hints: [
              "Releia o que `new Database` faz quando não encontra o arquivo.",
              "Dois terminais podem estar em lugares diferentes.",
            ],
            explain:
              "Um arquivo criado sem querer responde com toda a calma que não tem nada dentro. Antes de culpar o código, prove que os dois lados olham para o mesmo lugar. Essa pergunta volta quando houver um banco de teste e um de verdade: em qual deles você está?",
          },
        },
        {
          k: "texto",
          text: "Repare também no que o comando não fez: ele não passou pelo servidor. Quem tem o arquivo tem todas as reservas, sem senha nenhuma. Por isso o `.db` não vai para o repositório, e por isso, enquanto você estuda, os moradores são inventados.",
        },
      ],
    },
    {
      id: "quando-o-banco-mudar-de-casa",
      title: "Quando o banco mudar de casa",
      covers: ["fs-guardar-em-tabela--postgresql-depois"],
      blocks: [
        {
          k: "texto",
          text: "O resto da área usa o PostgreSQL. Ele não é um arquivo, e sim um programa à parte, que fica ligado e atende vários servidores ao mesmo tempo pela rede. Tudo o que você fez aqui continua valendo: tabela, `INSERT`, `SELECT`, `WHERE`, `ORDER BY`, valores à parte. Mudam alguns detalhes.",
        },
        {
          k: "tabela",
          caption: "O que muda do SQLite para o PostgreSQL",
          head: ["O quê", "SQLite", "PostgreSQL"],
          rows: [
            ["Lugar do valor", "`?`", "`$1`, `$2`, com número"],
            ["Sim ou não", "0 e 1 numa coluna `INTEGER`", "Um tipo próprio, `boolean`"],
            ["`'abc'` numa coluna `INTEGER`", "Aceita, salvo em tabela `STRICT`", "Recusa"],
          ],
        },
        {
          k: "texto",
          text: "A última linha merece um teste hoje. Grave `'abc'` na coluna `maquina` e veja que o SQLite aceita sem um pio. Depois crie outra tabela com a palavra `STRICT` depois do parêntese que fecha, repita, e leia a recusa: `cannot store TEXT value in INTEGER column`. Quanto mais cedo o erro aparece, mais perto ele está de quem errou.",
        },
        {
          k: "texto",
          text: "No desafio há mais de um comando na mesma folha, um depois do outro. Execute aos poucos. Antes de cada `UPDATE`, escreva o `SELECT` com o mesmo filtro e leia as linhas que ele traz: são exatamente essas que vão mudar.",
        },
      ],
    },
  ],
  challenge: {
    id: "a-maquina-2-quebrou",
    kind: "codigo",
    runtime: "sql",
    level: "desafio",
    title: "A máquina 2 quebrou",
    prompt:
      "Sábado, 20 de março de 2027. A máquina 2 parou, e volta a funcionar no domingo. O síndico manda três pedidos. Escreva os comandos, nesta ordem:\n1. Cancele as reservas da máquina 2 nesse dia. Elas continuam na tabela, só com a marca `cancelada = 1`.\n2. Grave a reserva da Nair, do 40: máquina 1, no mesmo dia, das 16 às 17 horas.\n3. Liste as reservas válidas do dia para a folha da porta, com `inicio`, `maquina` e `apto`, por hora e, no empate, por máquina.\n\nNada mais pode mudar: nem os outros dias, nem as outras máquinas.",
    setup: QUEBROU,
    starter: `UPDATE reserva SET cancelada = 1 WHERE maquina = 2;\n\n${LISTA_DO_DIA}`,
    solution: `UPDATE reserva SET cancelada = 1
WHERE maquina = 2 AND dia = '2027-03-20';

INSERT INTO reserva (apto, maquina, dia, inicio, fim)
VALUES ('40', 1, '2027-03-20', 16, 17);

${LISTA_DO_DIA}`,
    tests: [
      {
        name: "canceladas: só a máquina 2 no sábado, além da que já estava",
        hint: "O filtro do `UPDATE` precisa de duas condições. Domingo a máquina já voltou.",
        expr: "SELECT apto, maquina, dia, inicio FROM reserva WHERE cancelada = 1",
        rows: [
          ["12", 2, "2027-03-20", 14],
          ["22", 2, "2027-03-20", 8],
          ["07", 3, "2027-03-20", 10],
        ],
      },
      {
        name: "nenhuma das sete linhas antigas foi apagada",
        hint: "Cancelar aqui é marcar. `DELETE` faria a portaria perder o registro.",
        expr: "SELECT count(*) FROM reserva WHERE id <= 7 AND apto IN ('12', '31', '22', '05', '07', '18')",
        rows: [[7]],
      },
      {
        name: "Nair está na máquina 1, das 16 às 17, uma vez só",
        expr: "SELECT maquina, dia, inicio, fim, cancelada FROM reserva WHERE apto = '40'",
        rows: [[1, "2027-03-20", 16, 17, 0]],
      },
      {
        name: "a folha da porta, em ordem",
        hint: "O `SELECT` vem por último, para já enxergar o cancelamento e a Nair.",
        rows: [
          [8, 3, "18"],
          [14, 1, "31"],
          [16, 1, "40"],
        ],
        ordered: true,
      },
      {
        name: "a folha continua certa num sábado mais cheio",
        hint: "Se funcionou com os dados que você vê e não com outros, o filtro escolheu pelos `id` ou pelos apartamentos, e não pelo pedido do síndico.",
        stdin:
          "INSERT INTO reserva (apto, maquina, dia, inicio, fim, cancelada) VALUES ('33', 2, '2027-03-20', 20, 21, 0), ('09', 3, '2027-03-20', 16, 17, 0), ('28', 3, '2027-03-20', 14, 15, 0), ('15', 1, '2027-03-20', 9, 10, 1)",
        rows: [
          [8, 3, "18"],
          [14, 1, "31"],
          [14, 3, "28"],
          [16, 1, "40"],
          [16, 3, "09"],
        ],
        ordered: true,
      },
    ],
    hints: [
      "O primeiro comando já está quase certo. Rode `SELECT * FROM reserva WHERE maquina = 2;` e veja que linha não deveria estar ali.",
      "`WHERE maquina = 2 AND dia = '2027-03-20'`.",
      "Entre o `UPDATE` e o `SELECT`, falta `INSERT INTO reserva (apto, maquina, dia, inicio, fim) VALUES ('40', 1, '2027-03-20', 16, 17);`.",
    ],
    explain:
      "O pedido do síndico falava de uma máquina e de um dia, e o filtro repete as duas coisas. Faltar uma cancelaria o domingo do 05, que descobriria na porta. Como as linhas canceladas continuam lá, a portaria sabe a quem telefonar, e basta um `UPDATE` ao contrário se a máquina voltar mais cedo.",
  },
  recap: [
    "Tabela tem colunas com regras. `NOT NULL` recusa o vazio, e a chave primária dá um número a cada linha.",
    "`SELECT` colunas, `FROM` tabela, `WHERE` filtro, `ORDER BY` ordem. Sem pedir ordem, não há ordem.",
    "`UPDATE` e `DELETE` sem `WHERE` atingem tudo. Leia com `SELECT` antes e conte as linhas depois.",
    "O que a pessoa digitou entra pelo `?`, nunca somado ao texto do comando.",
    "O arquivo é procurado na pasta em que você está. Se não existir, nasce um vazio.",
  ],
};
