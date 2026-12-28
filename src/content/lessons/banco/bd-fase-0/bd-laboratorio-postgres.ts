import type { Lesson } from "@/domain/lesson";

export const lesson: Lesson = {
  topicId: "bd-laboratorio-postgres",
  opening:
    "Faz uma semana que você treina num PostgreSQL só seu. Criou tabela clicando, mudou coluna, apagou linha para ver o que acontecia. Hoje uma consulta que funcionava dá erro, e a pergunta “o que mudou?” não tem resposta: ninguém anotou. Um colega, na mesa ao lado, digita dois comandos, joga o banco dele inteiro no lixo e está de volta em segundos, com dez mil entregas no lugar. O que ele tem que você não tem?",
  goal: "No fim você sabe subir um PostgreSQL preso à sua máquina, entra nele pelo psql, executa um arquivo que para no primeiro erro e escreve um roteiro que refaz o banco sem tocar no que não é dele.",
  chapters: [
    {
      id: "um-banco-que-se-joga-fora",
      title: "Um banco que se joga fora",
      covers: ["bd-laboratorio-postgres--subir"],
      blocks: [
        {
          k: "texto",
          text: "Até aqui o banco rodava dentro desta página. Agora ele vai para a sua máquina, e a conversa passa pelo terminal: a janela em que você digita um comando, aperta Enter e lê a resposta. No Windows ela se chama PowerShell; no macOS e no Linux, Terminal. Só faça esta parte num computador seu. Quem não puder instalar nada agora pode ler as saídas, que são reais, e fazer os exercícios aqui.",
        },
        {
          k: "texto",
          text: "O Docker sobe programas em contêineres: cada um roda isolado, com os próprios arquivos, e sai do computador sem deixar rastro no sistema. Para um laboratório, essa é a graça. Com o Docker instalado e aberto, uma linha basta. Ela é a mesma nos três sistemas:",
        },
        {
          k: "codigo",
          lang: "bash",
          title: "Subir o PostgreSQL de estudo (uma linha só)",
          code: "docker run --name mel-pg -e POSTGRES_HOST_AUTH_METHOD=trust -e POSTGRES_DB=mel -p 127.0.0.1:5432:5432 -v mel-dados:/var/lib/postgresql -d postgres:19",
        },
        {
          k: "texto",
          text: "Na primeira vez ele baixa a imagem, o pacote com o PostgreSQL pronto, e isso demora conforme a internet. Depois responde com um número comprido, que identifica o contêiner. Cada pedaço da linha tem uma função:",
        },
        {
          k: "tabela",
          caption: "Lendo o comando em pedaços",
          head: ["Pedaço", "O que faz"],
          rows: [
            [
              "`--name mel-pg`",
              "Dá um nome ao contêiner. É por ele que os próximos comandos o chamam",
            ],
            ["`-e POSTGRES_DB=mel`", "Pede que um banco chamado `mel` já nasça criado"],
            ["`-e POSTGRES_HOST_AUTH_METHOD=trust`", "Deixa entrar sem senha"],
            [
              "`-p 127.0.0.1:5432:5432`",
              "Abre a porta 5432, a entrada numerada por onde o servidor atende, só para esta máquina",
            ],
            ["`-v mel-dados:/var/lib/postgresql`", "Guarda os dados fora do contêiner, num volume"],
            ["`-d postgres:19`", "Roda em segundo plano a versão 19"],
          ],
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "`trust` e `127.0.0.1` andam juntos",
          text: "Sem senha, qualquer um que alcance a porta manda no banco. O `127.0.0.1` é o endereço que uma máquina usa para falar consigo mesma, e é ele que impede o resto da rede de chegar. Não apague esse pedaço, e não use `trust` em computador compartilhado nem em servidor de verdade.",
        },
        {
          k: "texto",
          text: "No dia a dia você não repete o `docker run`. `docker stop mel-pg` desliga, e `docker start mel-pg` liga de novo com tudo no lugar; é o que se faz depois de reiniciar o computador. Rodar o `docker run` outra vez dá `Conflict`, porque já existe um contêiner com esse nome. `docker ps` mostra os que estão ligados.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "se-faltar-este-pedaco",
            title: "Se faltar este pedaço",
            level: "aquecimento",
            prompt:
              "Alguém copiou o comando pela metade. Ligue o que faltou ao problema que aparece depois.",
            pairs: [
              {
                left: "Escreveu `-p 5432:5432`, sem o `127.0.0.1`",
                right: "Outra pessoa na mesma rede pode entrar sem senha",
              },
              {
                left: "Esqueceu o `-v mel-dados:…`",
                right: "Remover o contêiner deixa o próximo começar sem as tabelas",
              },
              {
                left: "Esqueceu o `--name mel-pg`",
                right: "Os comandos seguintes não acham quem estão chamando",
              },
              {
                left: "Esqueceu o `-e POSTGRES_DB=mel`",
                right: "Ao entrar, a resposta é que o banco pedido não existe",
              },
            ],
            hints: [
              "Dois problemas aparecem na hora de entrar, um só quando você joga o contêiner fora e um talvez nunca apareça na sua tela.",
              "O volume é o único pedaço que trata do que sobrevive.",
            ],
            explain:
              "O primeiro caso é o pior porque funciona. Nada dá erro, o laboratório anda, e a porta fica aberta. Os outros três se denunciam sozinhos.",
          },
        },
      ],
    },
    {
      id: "quem-fica-dentro-de-quem",
      title: "Quem fica dentro de quem",
      covers: ["bd-laboratorio-postgres--quem-fica-dentro-de-quem"],
      blocks: [
        {
          k: "texto",
          text: "“Banco” agora vai aparecer em quatro tamanhos, e as mensagens de erro usam o nome certo de cada um. De fora para dentro:",
        },
        {
          k: "diagrama",
          caption: "As caixas de um PostgreSQL",
          diagram: {
            type: "camadas",
            layers: [
              { label: "Servidor", text: "Um programa ligado, atendendo numa porta" },
              { label: "Banco", text: "`mel`: um conjunto separado dos outros", accent: true },
              { label: "Esquema", text: "`public`: uma pasta de nomes dentro do banco" },
              { label: "Tabela", text: "`entrega`: as linhas" },
            ],
          },
        },
        {
          k: "texto",
          text: "Um servidor guarda vários bancos. Você entra em um por vez, e uma consulta não mistura tabelas de dois: tente e a resposta é `cross-database references are not implemented`. Já os esquemas ficam dentro do mesmo banco e podem ser consultados juntos. Quando você não diz esquema nenhum, a tabela nasce em `public`.",
        },
        {
          k: "texto",
          text: "Falta quem entra. Papel é o nome que o PostgreSQL dá a uma conta: ele diz quem é e o que pode. O papel pertence ao servidor, e o mesmo serve para todos os bancos dali. O laboratório vem com o `postgres`, o superusuário, para quem nenhuma permissão é conferida. No seu laboratório isso é prático; num sistema de verdade, cada programa entra com um papel que pode pouco.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "a-tabela-que-nao-aparece",
            title: "A tabela que não aparece",
            level: "pratica",
            prompt:
              'Ontem você criou a tabela `entrega`. Hoje entrou no mesmo servidor, com o mesmo papel, digitou `SELECT * FROM entrega;` e recebeu `relation "entrega" does not exist`. Ninguém apagou nada, e o começo da linha mostra `postgres=#`. Qual é a explicação?',
            options: [
              {
                text: "Você entrou no banco `postgres`, e a tabela está no `mel`",
                correct: true,
                feedback:
                  "O nome antes do `=#` é o do banco em que você está. Saia e entre com `-d mel`, ou troque ali mesmo com `\\c mel`.",
              },
              {
                text: "O papel `postgres` perdeu a permissão de ver a tabela",
                correct: false,
                feedback:
                  "Superusuário não passa por permissão. E a falta dela dá outra mensagem, `permission denied`.",
              },
              {
                text: "A tabela nasceu em `public`, que não é lido por padrão",
                correct: false,
                feedback:
                  "É o contrário: `public` é o esquema que se lê quando ninguém diz qual. O problema está uma caixa acima.",
              },
              {
                text: "O servidor reiniciou e jogou fora o que havia nele",
                correct: false,
                feedback:
                  "Reiniciar não apaga dado gravado, e o enunciado diz que ninguém apagou. Procure antes em qual banco você está.",
              },
            ],
            hints: [
              "O sinal que aparece antes do cursor traz uma informação.",
              "Um servidor, vários bancos. Em qual deles a tabela foi criada?",
            ],
            explain:
              "Antes de concluir que algo sumiu, confirme onde você está. O próprio sinal do psql responde. Trabalhar no banco errado também acontece ao contrário: a tabela é criada em `postgres`, e o programa que procura no `mel` não a encontra.",
          },
        },
      ],
    },
    {
      id: "conversar-pelo-psql",
      title: "Conversar pelo psql",
      covers: ["bd-laboratorio-postgres--psql"],
      blocks: [
        {
          k: "texto",
          text: "O `psql` é o cliente de terminal do PostgreSQL, e já vem dentro da imagem. `docker exec -it mel-pg` quer dizer “execute isto dentro do contêiner, comigo digitando”; o resto chama o cliente, com o papel e o banco. As tabelas desta sessão saem do roteiro do próximo capítulo; antes dele, `\\dt` responde `Did not find any tables.`",
        },
        {
          k: "terminal",
          title: "Entrar, olhar as tabelas, sair",
          lines: [
            { cmd: "docker exec -it mel-pg psql -U postgres -d mel" },
            {
              out: `psql (19.0 (Debian 19.0-2.pgdg13+1))
Type "help" for help.

mel=# \\dt
            List of tables
 Schema |   Name    | Type  |  Owner
--------+-----------+-------+----------
 public | apicultor | table | postgres
 public | entrega   | table | postgres
(2 rows)

mel=# \\timing on
Timing is on.
mel=# SELECT count(*) FROM entrega;
 count
-------
 10000
(1 row)

Time: 0.477 ms
mel=# \\q`,
            },
          ],
        },
        {
          k: "texto",
          text: "Se você entrar logo depois de subir o contêiner, pode receber `No such file or directory` e a pergunta `Is the server running locally…?`. O servidor ainda está acordando. Espere uns segundos e repita, sem mexer em nada.",
        },
        {
          k: "tabela",
          caption: "Os comandos do psql que resolvem o começo",
          head: ["Comando", "Serve para"],
          rows: [
            ["`\\l`", "Listar os bancos do servidor"],
            ["`\\c treino`", "Mudar para o banco `treino`"],
            ["`\\dt`", "Listar as tabelas"],
            ["`\\d entrega`", "Ver colunas, tipos, chave e regras de uma tabela"],
            ["`\\timing on`", "Mostrar quanto cada comando demorou"],
            ["`\\q`", "Sair"],
          ],
        },
        {
          k: "texto",
          text: "O mais útil no começo é o `\\d`. Ele responde perguntas que ninguém lembra de cabeça: esta coluna aceita vazio? Que tipo ela tem? Para onde aponta? Procure a palavra `not null` e as duas listas do fim:",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "`\\d entrega`",
          code: `                    Table "public.entrega"
    Column    |     Type     | Collation | Nullable | Default
--------------+--------------+-----------+----------+---------
 id           | integer      |           | not null |
 apicultor_id | integer      |           | not null |
 quilos       | numeric(6,1) |           |          |
 entregue_em  | date         |           | not null |
Indexes:
    "entrega_pkey" PRIMARY KEY, btree (id)
Foreign-key constraints:
    "entrega_apicultor_id_fkey" FOREIGN KEY (apicultor_id) REFERENCES apicultor(id)`,
          notes: [
            { from: 1, text: "Esquema e tabela, separados por ponto." },
            { from: 6, text: "`Nullable` em branco: `quilos` aceita vazio." },
            { from: 9, text: "O nome da chave é o que aparece na mensagem de `id` repetido." },
            { from: 11, text: "A seta: `apicultor_id` aponta para `apicultor`." },
          ],
        },
        {
          k: "texto",
          text: "Há duas línguas na mesma janela. O que começa com `\\` é do psql e termina na própria linha. O resto é SQL e só é enviado quando aparece o ponto e vírgula. Enquanto ele não vem, o sinal muda de `mel=#` para `mel-#`: o psql está esperando você acabar a frase. A tela parece travada e não está.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "faltou-um-sinal",
            title: "Faltou um sinal",
            level: "pratica",
            prompt:
              "Esta sessão é real. O erro aparece apontando para a segunda consulta, que está certa. Marque a linha em que está o engano que o causou.",
            lang: "texto",
            code: `mel=# SELECT count(*) FROM entrega
mel-# \\timing on
Timing is on.
mel-# SELECT count(*) FROM apicultor;
ERROR:  syntax error at or near "SELECT"
LINE 2: SELECT count(*) FROM apicultor;
        ^
Time: 0.224 ms
mel=# SELECT count(*) FROM apicultor;
 count
-------
   200
(1 row)`,
            lines: [1],
            hints: [
              "Compare o sinal no começo da linha 1 com o da linha 2. O que `-#` quer dizer?",
              "O banco recebeu as duas consultas como se fossem uma frase só.",
            ],
            explain:
              "A linha 1 terminou sem `;`. O `\\timing` funcionou no meio porque não é SQL, e a consulta seguinte foi emendada na anterior. O `LINE 2` da mensagem já dizia isso: para o banco, aquilo era a segunda linha de um comando maior.",
          },
        },
      ],
    },
    {
      id: "um-arquivo-refaz-tudo",
      title: "Um arquivo refaz tudo",
      covers: [
        "bd-laboratorio-postgres--roteiro-que-refaz",
        "bd-laboratorio-postgres--dados-plausiveis",
      ],
      blocks: [
        {
          k: "texto",
          text: "O segredo do colega é um arquivo de texto. Crie uma pasta `mel` e, nela, o `mel.sql`. Tudo que o banco precisa ter está escrito ali, na ordem em que deve acontecer:",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "mel.sql",
          code: `DROP TABLE IF EXISTS entrega, apicultor;

CREATE TABLE apicultor (
  id int PRIMARY KEY,
  nome text NOT NULL
);
CREATE TABLE entrega (
  id int PRIMARY KEY,
  apicultor_id int NOT NULL REFERENCES apicultor,
  quilos numeric(6,1),
  entregue_em date NOT NULL
);

INSERT INTO apicultor (id, nome)
SELECT n, 'Apicultor ' || n
FROM generate_series(1, 200) AS n;

INSERT INTO entrega (id, apicultor_id, quilos, entregue_em)
SELECT n,
       1 + n % 200,
       5 + (n % 400) / 10.0,
       DATE '2026-01-01' + n % 180
FROM generate_series(1, 10000) AS n;

SELECT count(*), sum(quilos) FROM entrega;`,
          notes: [
            {
              from: 1,
              text: "Tira as versões velhas. `IF EXISTS` evita o erro quando elas ainda não existem.",
            },
            {
              from: 9,
              text: "A seta: `apicultor_id` tem de existir como `id` em `apicultor`. O nome técnico é chave estrangeira.",
            },
            {
              from: 15,
              to: 16,
              text: "`generate_series` devolve os números de 1 a 200, um por linha. `||` cola textos.",
            },
            {
              from: 20,
              text: "`%` é o resto da divisão. `n % 200` vai de 0 a 199, e o `1 +` leva para 1 a 200.",
            },
            { from: 25, text: "A conferência: quantas linhas e a soma dos quilos." },
          ],
        },
        {
          k: "texto",
          text: "A ordem vem da seta. `apicultor` precisa existir antes de alguém apontar para ele, e as entregas só entram depois que as pessoas estão gravadas. Na hora de apagar é ao contrário: tirar `apicultor` com `entrega` ainda de pé dá `cannot drop table apicultor because other objects depend on it`. Escritas juntas, como na primeira linha, o PostgreSQL resolve; no SQLite desta página é um `DROP` por tabela, e a que aponta sai primeiro.",
        },
        {
          k: "texto",
          text: "Os dados são de mentira e mesmo assim seguem regras: peso entre 5 e 44,9 quilos, dias de um semestre, entregas espalhadas entre todos. Como saem de conta, e não de sorteio, dão a mesma soma em toda máquina: 249500.0. Se a sua der outra, o arquivo é outro. Depois, acrescente de propósito alguns vazios e casos estranhos, porque é neles que as consultas erram.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "de-quem-e-a-entrega-1234",
            title: "De quem é a entrega 1234?",
            level: "aquecimento",
            prompt:
              "O roteiro calcula o apicultor de cada entrega com `1 + n % 200`. A conta do `%` é feita antes da soma. Qual é o `apicultor_id` da entrega em que `n` vale 1234?",
            answer: 35,
            tolerance: 0,
            unit: "id",
            hints: [
              "Quantas vezes 200 cabe inteiro em 1234, e quanto sobra?",
              "6 vezes 200 são 1200. Sobram 34. Falta o `1 +`.",
            ],
            explain:
              "Sem o `1 +`, as entregas de `n` 200, 400, 600… apontariam para o apicultor 0, que não existe, e o banco recusaria o comando inteiro. É a chave estrangeira conferindo a sua aritmética.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "sql",
            id: "entregas-de-mentira",
            title: "Entregas de mentira",
            level: "pratica",
            prompt:
              "O SQLite desta página não tem `generate_series`. No lugar dele há a tabela `numero`, com uma coluna `n` que vai de 1 a 12. Grave uma entrega para cada número, com um `INSERT … SELECT`:\n- `id` é o próprio `n`;\n- `apicultor_id` é 1 mais o resto de `n` por 3;\n- `quilos` é 10 mais um décimo de `n`: a entrega 1 pesa 10.1, a 12 pesa 11.2.",
            setup:
              "CREATE TABLE numero (n INTEGER PRIMARY KEY);\nINSERT INTO numero VALUES (1), (2), (3), (4), (5), (6), (7), (8), (9), (10), (11), (12);\nCREATE TABLE apicultor (id INTEGER PRIMARY KEY, nome TEXT NOT NULL);\nINSERT INTO apicultor VALUES (1, 'Zefa'), (2, 'Nonato'), (3, 'Dito');\nCREATE TABLE entrega (id INTEGER PRIMARY KEY, apicultor_id INTEGER NOT NULL REFERENCES apicultor(id), quilos NUMERIC(6,1) NOT NULL);",
            starter:
              "INSERT INTO entrega (id, apicultor_id, quilos)\nSELECT n, 1, 10 + n / 10\nFROM numero;\n",
            solution:
              "INSERT INTO entrega (id, apicultor_id, quilos)\nSELECT n, 1 + n % 3, 10 + n / 10.0\nFROM numero;\n",
            tests: [
              {
                name: "as entregas 1, 2, 3 e 12 saem com o dono e o peso certos",
                hint: "Se o peso veio 10 redondo, lembre da divisão entre inteiros.",
                expr: "SELECT id, apicultor_id, quilos FROM entrega WHERE id IN (1, 2, 3, 12)",
                rows: [
                  [1, 2, 10.1],
                  [2, 3, 10.2],
                  [3, 1, 10.3],
                  [12, 1, 11.2],
                ],
              },
              {
                name: "são doze entregas, quatro para cada apicultor",
                hint: "`n % 3` só vale 0, 1 ou 2.",
                expr: "SELECT apicultor_id, COUNT(*) FROM entrega GROUP BY apicultor_id",
                rows: [
                  [1, 4],
                  [2, 4],
                  [3, 4],
                ],
              },
              {
                name: "com mais números na tabela, nascem mais entregas",
                hint: "As linhas têm de vir da tabela `numero`, e não escritas uma a uma.",
                stdin: "INSERT INTO numero VALUES (13), (40)",
                expr: "SELECT id, apicultor_id, quilos FROM entrega WHERE id > 12",
                rows: [
                  [13, 2, 11.3],
                  [40, 2, 14],
                ],
              },
            ],
            hints: [
              "O `SELECT` monta três colunas para cada `n`. Duas delas estão erradas na partida.",
              "Resto é `%`, e a divisão precisa de casas: `n / 10.0`.",
            ],
            explain:
              "Doze ou dez mil linhas pedem o mesmo comando: muda só até onde vão os números. No seu laboratório, troque `FROM numero` por `FROM generate_series(1, 10000) AS n`, e o resto funciona igual.",
          },
        },
      ],
    },
    {
      id: "parar-no-primeiro-erro",
      title: "Parar no primeiro erro",
      covers: ["bd-laboratorio-postgres--rodar-arquivo"],
      blocks: [
        {
          k: "texto",
          text: "O contêiner não enxerga a sua pasta, e o terminal também começa em outro lugar. Leve-o até a pasta `mel`: digite `cd`, um espaço e o caminho dela, entre aspas se houver espaço no nome. Fora dela, a cópia responde `no such file or directory`. Depois são dois passos: copiar o arquivo para dentro e mandar o `psql` executá-lo com `-f`.",
        },
        {
          k: "codigo",
          lang: "bash",
          title: "Refazer o banco",
          code: `docker cp mel.sql mel-pg:/tmp/mel.sql
docker exec mel-pg psql -U postgres -d mel -v ON_ERROR_STOP=1 -f /tmp/mel.sql`,
        },
        {
          k: "texto",
          text: "O pedaço `-v ON_ERROR_STOP=1` parece detalhe. Para ver o que ele faz, troque de propósito `nome` por `nme` no primeiro `INSERT` e rode sem ele:",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "Sem `ON_ERROR_STOP`: o erro passa, e o roteiro continua",
          code: `DROP TABLE
CREATE TABLE
CREATE TABLE
psql:/tmp/mel.sql:16: ERROR:  column "nme" of relation "apicultor" does not exist
LINE 1: INSERT INTO apicultor (id, nme)
                                   ^
psql:/tmp/mel.sql:23: ERROR:  insert or update on table "entrega" violates foreign key constraint "entrega_apicultor_id_fkey"
DETAIL:  Key (apicultor_id)=(2) is not present in table "apicultor".
 count | sum
-------+-----
     0 |
(1 row)`,
          notes: [
            {
              from: 4,
              text: "O erro de verdade. O 16 é a linha do arquivo em que o comando termina.",
            },
            {
              from: 7,
              text: "Consequência: sem apicultores, nenhuma entrega tem para onde apontar.",
            },
            {
              from: 11,
              text: "Zero entregas, e o `psql` termina dizendo ao sistema que deu tudo certo.",
            },
          ],
        },
        {
          k: "texto",
          text: "Todo programa devolve um número ao terminar, o código de saída: zero quer dizer sucesso. Aqui ele saiu com 0. Com a opção ligada, para no erro da linha 16, não tenta o resto e sai com 3. Quem automatiza a tarefa depende desse número. E quem lê a tela ganha outra coisa: um erro só, o primeiro. Num arquivo longo, corrija sempre o de cima antes de olhar os outros.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "qual-erro-consertar",
            title: "Qual erro consertar?",
            level: "pratica",
            prompt:
              'Um roteiro de outra pessoa rodou sem `ON_ERROR_STOP` e mostrou 41 erros. O primeiro é `relation "lote" already exists`; quase todos os outros reclamam de uma coluna `florada` que não existe em `lote`. O que aconteceu?',
            options: [
              {
                text: "O roteiro não apagou a `lote` antiga, que não tem a coluna nova",
                correct: true,
                feedback:
                  "O `CREATE TABLE` falhou, a versão velha ficou, e tudo que contava com `florada` caiu em seguida. Falta um `DROP TABLE IF EXISTS lote;` no começo.",
              },
              {
                text: "Há 41 comandos escritos errado, e cada um precisa de conserto",
                correct: false,
                feedback:
                  "Os 40 seguintes podem estar perfeitos. Eles falham por causa do primeiro. Conserte-o e rode de novo antes de tocar no resto.",
              },
              {
                text: "A coluna se perdeu porque o banco ficou cheio no meio da carga",
                correct: false,
                feedback:
                  "Nenhuma mensagem fala em espaço, e coluna não se perde por isso. Leia o primeiro erro ao pé da letra: a tabela já existia.",
              },
              {
                text: "O `CREATE TABLE` devia ser trocado por `CREATE TABLE IF NOT EXISTS`",
                correct: false,
                feedback:
                  "Isso cala o primeiro erro e mantém a tabela velha, sem `florada`. Os outros 40 continuariam, agora sem a pista.",
              },
            ],
            hints: [
              "Leia só o primeiro erro e imagine o que sobrou no banco depois dele.",
              "Que versão da tabela `lote` os outros comandos encontraram?",
            ],
            explain:
              "`IF NOT EXISTS` olha o nome da tabela, e não as colunas. Numa máquina vazia ele cria a versão nova; na sua, mantém a velha e diz que está tudo bem. O mesmo arquivo passa a produzir dois bancos diferentes.",
          },
        },
      ],
    },
    {
      id: "guardar-e-olhar-de-outro-jeito",
      title: "Guardar o roteiro, olhar por outra janela",
      covers: ["bd-laboratorio-postgres--historico", "bd-laboratorio-postgres--grafico-e-sqlite"],
      blocks: [
        {
          k: "texto",
          text: "O arquivo virou a parte valiosa, então ele merece histórico. O Git é um programa que guarda cada versão de uma pasta, com data e recado. Na primeira vez na máquina, ele quer saber quem assina: `git config --global user.name` e `user.email`. Depois, dentro da pasta `mel`, são três comandos: `git init` começa o histórico, `git add` separa o que entra na próxima versão e `git commit` grava a versão com um recado.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "a-primeira-versao",
            title: "A primeira versão",
            level: "aquecimento",
            prompt:
              "Complete os três comandos. O primeiro transforma a pasta num repositório, que é como o Git chama uma pasta com histórico. O segundo separa só o roteiro, pelo nome do arquivo, para entrar na próxima versão. O terceiro grava a versão com um recado.",
            lang: "bash",
            template: 'git {{1}}\ngit add {{2}}\ngit {{3}} -m "primeiro banco"',
            blanks: [
              { accept: ["init"] },
              { accept: ["mel.sql", "./mel.sql"] },
              { accept: ["commit"] },
            ],
            hints: [
              "O primeiro vem de “iniciar”, em inglês. O segundo é o nome do arquivo.",
              "O verbo de gravar uma versão no Git é `commit`.",
            ],
            explain:
              "A partir daí, `git diff` mostra o que mudou desde a última versão, e a pergunta da abertura ganha resposta. Só entram comandos e dados inventados. Senha e dado de gente de verdade não: histórico guarda também o que você apagou depois.",
          },
        },
        {
          k: "texto",
          text: "Clientes gráficos, como DBeaver e pgAdmin, conversam com o mesmo servidor por outra janela. Neles é mais confortável passear pelas tabelas. O risco é mudar o banco com um clique e não anotar: o que não está no `mel.sql` some na próxima reconstrução. Olhe por onde quiser, mude pelo arquivo.",
        },
        {
          k: "texto",
          text: "E a página que você está lendo continua útil, desde que se lembre das diferenças. O SQLite não tem servidor nem papéis, aceita texto em coluna de número se a tabela não for `STRICT`, ignora maiúsculas no `LIKE` e não tem `generate_series`. O que passou aqui, rode lá antes de confiar.",
        },
      ],
    },
    {
      id: "a-prova-e-destruir",
      title: "A prova é destruir",
      covers: ["bd-laboratorio-postgres--apagar-e-refazer"],
      blocks: [
        {
          k: "texto",
          text: "Um laboratório só está pronto depois de ter sido jogado fora uma vez. São dois comandos, e eles apagam coisas diferentes:",
        },
        {
          k: "comparacao",
          left: {
            title: "`docker rm -f mel-pg`",
            verdict: "neutro",
            text: "Para e remove o contêiner, o programa. O volume `mel-dados` fica. Suba outro com o mesmo comando e as dez mil entregas estarão lá.",
          },
          right: {
            title: "`docker volume rm mel-dados`",
            verdict: "neutro",
            text: "Remove os dados, sem pergunta e sem volta. Se algum contêiner ainda usa o volume, o Docker recusa com `volume is in use`.",
          },
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "Leia o nome antes do Enter",
          text: "`docker volume rm` apaga o que você escrever, inclusive o volume de outro projeto. Liste antes com `docker volume ls`, confira letra por letra e use só com o seu laboratório.",
        },
        {
          k: "texto",
          text: "Depois de destruir, suba, copie, execute e marque o tempo até a primeira consulta. O número de segundos importa menos que a lista do que você precisou fazer à mão. Cada item dessa lista é algo que o roteiro ainda não sabe e que você vai esquecer.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "ordenar",
            id: "do-lixo-a-consulta",
            title: "Do lixo à primeira consulta",
            level: "pratica",
            prompt:
              "Você vai provar que o laboratório se refaz do zero. Ponha os passos em ordem, sem correr o risco de perder o roteiro.",
            items: [
              "Gravar a versão atual do `mel.sql` no Git",
              "Remover o contêiner com `docker rm -f mel-pg`",
              "Remover os dados com `docker volume rm mel-dados`",
              "Subir um contêiner novo com `docker run`",
              "Copiar o roteiro para dentro com `docker cp`",
              "Executar o roteiro com `psql` e `ON_ERROR_STOP=1`",
              "Comparar a contagem e a soma com as de antes",
            ],
            hints: [
              "O que garante a volta vem antes de tudo que não tem volta.",
              "O Docker não remove um volume em uso, e não copia arquivo para um contêiner que ainda não existe.",
            ],
            explain:
              "Repare que nenhum passo diz “lembrar de”. Se a contagem e a soma batem com as anteriores, tudo o que o banco era está em um arquivo de texto e dois comandos. É isso que deixa você quebrar coisas sem medo nas próximas fases.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "codigo",
    runtime: "sql",
    id: "banco-que-se-refaz",
    title: "O banco que se refaz",
    level: "desafio",
    prompt:
      "Escreva o roteiro `refazer.sql`. Rodando num banco vazio ou num que já tem uma versão antiga dessas duas tabelas, o fim é sempre igual:\n- `apiario`, com `id` (chave primária) e `nome` (obrigatório): 1, Serra; 2, Brejo;\n- `colmeia`, com `id` (chave primária) e `apiario_id` (obrigatório, aponta para `apiario`): 1, 1; 2, 1; 3, 2.\nAs outras tabelas do banco não podem ser apagadas. Neste SQLite, cada tabela pede o seu próprio `DROP`.",
    setup: "CREATE TABLE anotacao (texto TEXT); INSERT INTO anotacao VALUES ('não apague');",
    starter:
      "CREATE TABLE apiario (id INTEGER PRIMARY KEY, nome TEXT NOT NULL);\nINSERT INTO apiario VALUES (1, 'Serra'), (2, 'Brejo');\n",
    solution:
      "DROP TABLE IF EXISTS colmeia;\nDROP TABLE IF EXISTS apiario;\n\nCREATE TABLE apiario (\n  id INTEGER PRIMARY KEY,\n  nome TEXT NOT NULL\n);\nCREATE TABLE colmeia (\n  id INTEGER PRIMARY KEY,\n  apiario_id INTEGER NOT NULL REFERENCES apiario(id)\n);\n\nINSERT INTO apiario (id, nome) VALUES (1, 'Serra'), (2, 'Brejo');\nINSERT INTO colmeia (id, apiario_id) VALUES (1, 1), (2, 1), (3, 2);\n",
    tests: [
      {
        name: "num banco vazio, cria as duas tabelas com os dados",
        expr: "SELECT c.id, a.nome FROM colmeia c JOIN apiario a ON a.id = c.apiario_id",
        rows: [
          [1, "Serra"],
          [2, "Serra"],
          [3, "Brejo"],
        ],
      },
      {
        name: "num banco com versão antiga e sobras, o fim é o mesmo",
        hint: "`CREATE TABLE IF NOT EXISTS` mantém a tabela velha, com as colunas e as linhas velhas. E quem aponta sai antes de quem é apontado.",
        stdin:
          "CREATE TABLE apiario (id INTEGER PRIMARY KEY, apelido TEXT); CREATE TABLE colmeia (id INTEGER PRIMARY KEY, apiario_id INTEGER REFERENCES apiario(id)); INSERT INTO apiario VALUES (1, 'velho'), (9, 'sobra'); INSERT INTO colmeia VALUES (1, 9), (50, 1)",
        expr: "SELECT a.id, a.nome, (SELECT COUNT(*) FROM colmeia c WHERE c.apiario_id = a.id), (SELECT COUNT(*) FROM colmeia) FROM apiario a",
        rows: [
          [1, "Serra", 2, 3],
          [2, "Brejo", 1, 3],
        ],
      },
      {
        name: "colmeia aponta para apiário, e os dois campos obrigatórios recusam vazio",
        hint: "Procure o `REFERENCES` e os dois `NOT NULL`.",
        expr: "INSERT OR IGNORE INTO apiario VALUES (7, NULL); INSERT OR IGNORE INTO colmeia VALUES (7, NULL); SELECT (SELECT lower(\"table\") FROM pragma_foreign_key_list('colmeia')), (SELECT COUNT(*) FROM apiario), (SELECT COUNT(*) FROM colmeia)",
        rows: [["apiario", 2, 3]],
      },
      {
        name: "o `id` das duas tabelas não aceita repetido",
        hint: "Falta `PRIMARY KEY` em uma delas.",
        expr: "INSERT OR IGNORE INTO apiario VALUES (1, 'outro'); INSERT OR IGNORE INTO colmeia VALUES (1, 2); SELECT (SELECT COUNT(*) FROM apiario), (SELECT COUNT(*) FROM colmeia)",
        rows: [[2, 3]],
      },
      {
        name: "a chave primária de cada tabela é o `id`",
        hint: "`UNIQUE` só barra o repetido, e aceita vazio. Quem aponta a linha é `PRIMARY KEY`.",
        expr: "SELECT (SELECT lower(group_concat(name)) FROM pragma_table_info('apiario') WHERE pk > 0), (SELECT lower(group_concat(name)) FROM pragma_table_info('colmeia') WHERE pk > 0)",
        rows: [["id", "id"]],
      },
      {
        name: "o roteiro ficou confirmado",
        hint: "Abriu com `BEGIN`? Falta encerrar com `COMMIT`. Sem ele, nada fica gravado.",
        expr: "BEGIN; COMMIT; SELECT COUNT(*) FROM apiario",
        rows: [[2]],
      },
      {
        name: "a tabela de anotações continua lá",
        hint: "Apague só as duas tabelas que o roteiro cria.",
        expr: "SELECT texto FROM anotacao",
        rows: [["não apague"]],
      },
    ],
    hints: [
      "O roteiro tem três partes: tirar o velho, criar, preencher. A partida só tem as duas últimas, e pela metade.",
      "Comece por `DROP TABLE IF EXISTS colmeia;` e só depois `DROP TABLE IF EXISTS apiario;`. Quem aponta sai primeiro.",
      "`apiario_id INTEGER NOT NULL REFERENCES apiario(id)` cumpre as duas exigências da coluna.",
    ],
    explain:
      "O teste rodou o seu roteiro em dois bancos diferentes e exigiu o mesmo fim, que é a definição de um roteiro confiável. Ele apaga duas tabelas com nome escrito, e por isso as anotações sobreviveram. No PostgreSQL, os dois `DROP` cabem em um: `DROP TABLE IF EXISTS colmeia, apiario;`.",
  },
  recap: [
    "`trust` sem senha só serve com a porta presa em `127.0.0.1`, no seu próprio computador.",
    "Servidor guarda bancos, banco guarda esquemas, esquema guarda tabelas. O sinal `mel=#` diz em que banco você está.",
    "No psql, o que começa com `\\` acaba na linha; SQL só parte com `;`. O sinal `mel-#` está esperando por ele.",
    "O roteiro apaga só o que ele cria, com quem aponta saindo primeiro, e recria na ordem inversa.",
    "Rode arquivo com `-v ON_ERROR_STOP=1` e conserte sempre o primeiro erro.",
    "`docker rm` tira o programa; `docker volume rm` tira os dados, sem volta.",
  ],
};
