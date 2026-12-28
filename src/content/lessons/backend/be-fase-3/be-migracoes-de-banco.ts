import type { Lesson } from "@/domain/lesson";

const ENCOMENDAS = `CREATE TABLE encomenda (
  id INTEGER PRIMARY KEY,
  endereco TEXT NOT NULL
);
INSERT INTO encomenda (id, endereco) VALUES
  (1, 'Rua das Flores, 10'),
  (2, 'Avenida Central, 200'),
  (3, 'Travessa do Porto, 7');
`;

const COPIA = `CREATE TABLE encomenda (
  id INTEGER PRIMARY KEY,
  endereco TEXT,
  destino TEXT
);
INSERT INTO encomenda (id, endereco, destino) VALUES
  (1, 'Rua A, 1', 'Rua A, 1'),
  (2, 'Rua B, 2', 'Rua B, 2'),
  (3, NULL, NULL),
  (4, 'Rua D, 4', NULL),
  (5, 'Rua E, 5', NULL),
  (6, 'Rua F, 6', NULL),
  (7, 'Rua G, 7', NULL),
  (8, 'Rua H, 8', NULL),
  (9, 'Rua I, 9', NULL),
  (10, 'Rua J, 10', NULL),
  (11, 'Rua K, 11', NULL),
  (12, 'Rua L, 12', 'Rua L, 12');
`;

const CLIENTE = `CREATE TABLE cliente (
  id bigint PRIMARY KEY,
  nome text NOT NULL
);
`;
const CLIENTE_EDITADA = `CREATE TABLE cliente (
  id bigint PRIMARY KEY,
  nome text NOT NULL,
  telefone text
);
`;
const ENCOMENDA = `CREATE TABLE encomenda (
  id bigint PRIMARY KEY,
  cliente_id bigint NOT NULL REFERENCES cliente (id),
  endereco text
);
`;
const PESO = "ALTER TABLE encomenda ADD COLUMN peso_gramas integer;\n";

const daAna = (content: string) => ({ content, owner: "ana", group: "ana" });

/** Funções que os objetivos usam: só os arquivos novos, o texto sem comentário e a versão pelo nome. */
const FERRAMENTAS = String.raw`cd /home/ana/entregas/migration || exit 1
novos() { for f in *; do [ -e "../producao/$f" ] || echo "$f"; done; }
texto() { sed 's/--.*//' "$1" | tr '\n\t' '  ' | tr -s ' ' | tr 'A-Z' 'a-z' | tr -d '"' | sed 's:/[*][^*]*[*]/::g'; }
versao() { v="${"$"}{1%%__*}"; v="${"$"}{v#V}"; echo "${"$"}{v//_/.}"; }
com() { for f in $(novos); do texto "$f" | grep -Eq "$1" && echo "$f"; done; }
`;

export const lesson: Lesson = {
  topicId: "be-migracoes-de-banco",
  opening:
    "Alguém renomeou a coluna `endereco` para `destino`. O comando levou dois milésimos de segundo, e o teste passou. No meio da entrega, metade dos servidores ainda rodava a versão antiga, que continuava pedindo `endereco`. Durante os minutos da troca, uma em cada duas encomendas deu erro. O comando estava certo. O que faltou no plano?",
  goal: "No fim você versiona o esquema com Flyway ou Liquibase, muda uma tabela com duas versões da aplicação no ar, sabe que comando trava uma tabela grande e conserta uma pasta de migrações antes que ela chegue à produção.",
  chapters: [
    {
      id: "o-banco-tem-historico",
      title: "O banco tem histórico",
      covers: ["be-migracoes-de-banco--versionamento-do-esquema"],
      blocks: [
        {
          k: "texto",
          text: "Uma migração é um arquivo com uma mudança no esquema, guardado no repositório junto do código. A ferramenta roda os arquivos em ordem e anota no próprio banco o que já rodou. Assim, um banco vazio, o de testes e o de produção chegam ao mesmo lugar pelo mesmo caminho. No Flyway, o histórico fica numa tabela que você pode consultar:",
        },
        {
          k: "terminal",
          title: "O histórico de um banco de entregas, no Flyway 12",
          lines: [
            {
              cmd: 'psql entregas -c "SELECT version, description, checksum, success FROM flyway_schema_history"',
            },
            {
              out: " version |    description    |  checksum  | success \n---------+-------------------+------------+---------\n 1       | cria cliente      |  680571894 | t\n 2       | cria encomenda    |  346181046 | t\n 3       | peso da encomenda | -401972482 | t",
            },
          ],
        },
        {
          k: "texto",
          text: "O `checksum` é um resumo do conteúdo do arquivo. Se alguém editar uma migração que já rodou, a conta muda, e o Flyway para com `Migration checksum mismatch for migration version 1`. Ele está certo: onde ela já rodou, a edição nunca vai acontecer; onde não rodou, o esquema nasce diferente. Devolva o arquivo ao que era e escreva outra migração com a correção. O comando `repair` aceita o texto novo no histórico e não muda tabela nenhuma.",
        },
        {
          k: "pense",
          question:
            "Você editou uma migração que só rodou no banco da sua máquina. Ninguém mais tem esse arquivo. Ainda assim precisa escrever outra?",
          answer:
            "Aqui não. Enquanto ela não saiu da sua máquina, apague o banco local e rode tudo do começo. A regra vale a partir do momento em que outra pessoa, o pipeline ou um servidor aplicou o arquivo. Na dúvida, escreva outra.",
        },
        {
          k: "texto",
          text: "Duas regras saem daí. Ninguém altera o banco à mão, nem para uma correção rápida: a próxima migração encontraria uma tabela que não é a esperada. E o banco do zero precisa funcionar sempre: quem chega ao time roda as migrações num PostgreSQL vazio e tem o mesmo esquema da produção.",
        },
      ],
    },
    {
      id: "o-nome-do-arquivo",
      title: "O nome do arquivo decide",
      covers: ["be-migracoes-de-banco--flyway"],
      blocks: [
        {
          k: "texto",
          text: "O nome manda. `V3__peso_da_encomenda.sql` tem o `V`, a versão, dois sublinhados e a descrição. Migração com `R__` é repetível: não tem versão, roda depois das outras e roda de novo sempre que o conteúdo muda. Serve para uma `VIEW` ou uma função que você recria inteira. No Spring Boot, os arquivos ficam em `db/migration`, e a aplicação os roda ao subir, desde que o projeto tenha `spring-boot-starter-flyway` e, para o PostgreSQL, `flyway-database-postgresql`.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-ordem-dos-arquivos",
            kind: "ordenar",
            level: "aquecimento",
            title: "Quem roda primeiro",
            prompt:
              "Um banco vazio recebe estes arquivos. Ponha na ordem em que o Flyway os executa.",
            code: true,
            items: [
              "V2__cria_encomenda.sql",
              "V9.1__coluna_peso.sql",
              "V10__cria_indice.sql",
              "R__resumo.sql",
            ],
            hints: [
              "A versão é comparada como número, parte por parte, e não como texto.",
              "As repetíveis esperam as versionadas terminarem.",
            ],
            explain:
              "Dez vem depois de nove, embora `V10` venha antes de `V2` na listagem da pasta. Quando duas pessoas trabalham em paralelo, as duas podem criar a `V11`, e o Flyway recusa: `Found more than one migration with version 11`. Por isso muitos times usam data e hora como versão.",
          },
        },
        {
          k: "codigo",
          lang: "yaml",
          title: "Num projeto Spring Boot com PostgreSQL: `application.yaml`",
          code: `spring:
  jpa:
    hibernate:
      ddl-auto: validate
  flyway:
    validate-migration-naming: true
    postgresql:
      transactional-lock: false`,
          notes: [
            {
              from: 4,
              text: "O Hibernate confere o mapeamento e não altera nada. Veja no próximo capítulo.",
            },
            { from: 6, text: "Arquivo com nome errado passa a ser erro." },
            { from: 8, text: "Necessário para criar índice sem parar a tabela, mais adiante." },
          ],
        },
        {
          k: "texto",
          text: "Há outra surpresa da ordem. A produção está na versão 10, e alguém junta um trabalho antigo com a `V9.5`. O Flyway para: `Detected resolved migration not applied to database: 9.5`. Renomeie o arquivo para uma versão maior que a última. A opção `outOfOrder` deixa passar, e aí cada ambiente pode ter seguido uma ordem diferente.",
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "O arquivo que ninguém rodou",
          text: "`V11_cria_motorista.sql`, com um sublinhado só, não dá erro. O Flyway ignora o arquivo, diz que está tudo em dia, e a tabela não existe. Ligue `spring.flyway.validate-migration-naming=true`, que vem desligado. E num banco que já tem tabelas, antes de adotar a ferramenta, use `baseline`: ele marca a versão em que o banco já está, para as migrações antigas não rodarem de novo.",
        },
      ],
    },
    {
      id: "liquibase-e-o-orm",
      title: "Outra ferramenta, e uma que não é ferramenta",
      covers: ["be-migracoes-de-banco--liquibase", "be-migracoes-de-banco--ddl-auto"],
      blocks: [
        {
          k: "texto",
          text: "O Liquibase parte da mesma ideia com outra unidade: o changeset, identificado por autor, `id` e arquivo. Um changelog reúne vários, em SQL, XML, YAML ou JSON. Cada changeset roda numa transação, a menos que o cabeçalho dele diga `runInTransaction:false`. O Liquibase traz duas coisas por changeset: precondições, que decidem se a mudança se aplica àquele banco, e o `rollback` declarado, que diz como desfazer. No Flyway, a migração de desfazer é da edição paga. Compare também a licença: desde a versão 5, a do Liquibase Community é a FSL, que restringe oferecer um produto concorrente.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "um-changeset",
            kind: "lacunas",
            level: "pratica",
            title: "Um changeset que se desfaz",
            prompt:
              "Complete o changelog. O índice não pode ser criado dentro de uma transação, e a coluna só entra se ainda não existir. Cada changeset precisa dizer como voltar.",
            lang: "sql",
            template: `--liquibase formatted sql

--changeset ana:7 {{1}}:false
CREATE INDEX CONCURRENTLY encomenda_peso ON encomenda (peso);
--{{2}} DROP INDEX CONCURRENTLY encomenda_peso;

--changeset ana:8
--preconditions onFail:MARK_RAN
--precondition-sql-check expectedResult:{{3}} SELECT count(*) FROM information_schema.columns WHERE table_name = 'encomenda' AND column_name = 'bairro'
ALTER TABLE encomenda ADD COLUMN bairro text;
--rollback ALTER TABLE encomenda {{4}} COLUMN bairro;`,
            blanks: [
              { accept: ["runInTransaction"] },
              { accept: ["rollback"] },
              { accept: ["0"] },
              { accept: ["DROP"], ignoreCase: true },
            ],
            hints: [
              "O atributo da primeira diz se o changeset roda numa transação: `run…Transaction`.",
              "A terceira é a contagem que você espera quando a coluna ainda não existe.",
            ],
            explain:
              "Sem `runInTransaction:false`, o PostgreSQL recusa: `CREATE INDEX CONCURRENTLY cannot run inside a transaction block`. E repare no limite do último `rollback`: ele remove a coluna e tudo que as pessoas digitaram nela. Desfazer o esquema não devolve dado.",
          },
        },
        {
          k: "texto",
          text: "`MARK_RAN` pula o changeset e o anota como feito: útil num banco em que alguém criou a coluna à mão antes de o projeto adotar a ferramenta. O histórico fica na tabela `databasechangelog`, também com um `checksum` por changeset. Editar um que já rodou dá o mesmo resultado do Flyway: a execução para com `Validation Failed`. As duas ferramentas cobram a mesma disciplina, e o time precisa de uma só.",
        },
        {
          k: "texto",
          text: "O Hibernate também sabe mexer no esquema, por `spring.jpa.hibernate.ddl-auto`. No dia em que o campo `endereco` vira `destino`, o `update` compara e cria uma coluna `destino` vazia ao lado da antiga. Ele não sabe que é a mesma informação. Testado com um campo obrigatório, foi pior: o banco recusou a coluna, o Hibernate escreveu um aviso no log e a aplicação subiu sem ela.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-que-cada-valor-faz",
            kind: "associar",
            level: "pratica",
            title: "O que cada valor faz",
            prompt: "Ligue cada valor de `ddl-auto` ao que acontece quando a aplicação sobe.",
            pairs: [
              {
                left: "`validate`",
                right: "Para a subida com erro se faltar uma coluna do mapeamento",
              },
              {
                left: "`update`",
                right: "Acrescenta o que falta, sem remover, renomear ou copiar",
              },
              { left: "`create`", right: "Apaga as tabelas mapeadas e as faz de novo, vazias" },
              { left: "`none`", right: "Deixa o banco como está, sem conferir nada" },
            ],
            hints: [
              "Só um deles joga fora as linhas que já existem.",
              "Um deles serve de companheiro para o Flyway: não altera, só reclama.",
            ],
            explain:
              "Com migrações, use `validate`: elas mudam o banco, e o Hibernate avisa se o mapeamento ficou para trás. O padrão com um banco como o PostgreSQL é `none`. Com um banco embutido e sem Flyway nem Liquibase, é `create-drop`, que explica os dados que somem a cada reinício.",
          },
        },
      ],
    },
    {
      id: "expandir-e-contrair",
      title: "Duas versões, um banco",
      covers: ["be-migracoes-de-banco--expandir-e-contrair"],
      blocks: [
        {
          k: "texto",
          text: "Numa entrega gradual, os servidores são trocados aos poucos. Por alguns minutos, a versão antiga e a nova usam o mesmo banco. Então cada migração precisa servir às duas. Renomear não serve a ninguém: antes dela, a nova quebra; depois dela, a antiga. A saída é expandir e contrair: a coluna nova convive com a velha até ninguém mais precisar da velha.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "de-endereco-para-destino",
            kind: "ordenar",
            level: "pratica",
            title: "De `endereco` para `destino`",
            prompt:
              "Cada item é uma entrega separada, e só começa quando a anterior terminou em todos os servidores. Ponha na ordem em que nenhum dado se perde e nenhuma versão quebra.",
            items: [
              "Migração cria `destino`, que aceita nulo",
              "Aplicação grava nas duas colunas e lê de `endereco`",
              "Rotina copia as linhas antigas para `destino`, em lotes, e confere",
              "Aplicação lê de `destino` e ainda grava nas duas",
              "Aplicação para de gravar em `endereco`",
              "Migração remove `endereco`",
            ],
            hints: [
              "Se a cópia rodar antes da gravação dupla, o que acontece com as linhas criadas nesse meio-tempo?",
              "A leitura só pode mudar quando `destino` está completo.",
              "Enquanto alguma versão no ar lê `endereco`, ele precisa continuar atualizado.",
            ],
            explain:
              "O passo 4 parece excesso de zelo e é o que permite voltar: se a leitura nova tiver defeito, a versão anterior encontra `endereco` em dia. Se a coluna velha é `NOT NULL`, tire essa regra antes do passo 5, ou a gravação que não a preenche falha. Do passo 6 não há volta sem perda.",
          },
        },
        {
          k: "pense",
          question:
            "Por que não juntar os passos 1 e 2 numa entrega só, com a migração e a gravação dupla no mesmo pacote?",
          answer:
            "Esses dois podem ir juntos. A migração roda quando o primeiro servidor novo sobe, os antigos ignoram a coluna, e os novos já a encontram. O que não pode ir junto é a cópia: ela só começa quando nenhum servidor antigo está no ar, ou uma linha gravada por ele escapa. No desenho acima, cada passo está separado para você ver o que depende do quê.",
        },
        {
          k: "codigo",
          lang: "java",
          title: "O passo 2: a gravação dupla",
          code: `@Transactional
public void mudaDestino(long id, String destino) {
    int linhas = jdbc.sql("""
            UPDATE encomenda
            SET endereco = :destino, destino = :destino
            WHERE id = :id""")
        .param("destino", destino).param("id", id)
        .update();
    if (linhas == 0) throw new EncomendaNaoEncontrada(id);
}`,
          notes: [
            {
              from: 5,
              text: "As duas colunas mudam no mesmo comando. Procure todo lugar que grava `endereco`: um que fique de fora deixa `destino` velho.",
            },
          ],
        },
        {
          k: "texto",
          text: 'São seis entregas para trocar um nome, e às vezes não vale. Se só a palavra incomoda, mude o nome no Java e deixe a coluna em paz, com `@Column(name = "endereco")`. Guarde o caminho completo para quando o dado muda de forma: dividir um campo em dois, trocar o tipo, levar para outra tabela.',
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-migracao-que-expande",
            kind: "codigo",
            runtime: "sql",
            level: "pratica",
            title: "A migração que expande",
            prompt:
              "Escreva a primeira migração. A versão antiga continua no ar e só conhece `id` e `endereco`: ela faz `INSERT INTO encomenda (id, endereco) VALUES (…)`.\n1. Crie `destino`, texto, vazio por enquanto.\n2. Crie `prioridade`, um inteiro que nunca é nulo. Quem não informa fica com 0.\n3. O que a versão antiga lê e grava continua funcionando, e nenhuma linha se perde.\nO motor daqui é SQLite: um `ALTER TABLE` por coluna, sem `IF NOT EXISTS`.",
            setup: ENCOMENDAS,
            starter: "ALTER TABLE encomenda RENAME COLUMN endereco TO destino;\n",
            solution:
              "ALTER TABLE encomenda ADD COLUMN destino TEXT;\nALTER TABLE encomenda ADD COLUMN prioridade INTEGER NOT NULL DEFAULT 0;\n",
            tests: [
              {
                name: "as duas colunas novas existem",
                expr: "SELECT name FROM pragma_table_info('encomenda') WHERE name IN ('destino', 'prioridade')",
                rows: [["destino"], ["prioridade"]],
              },
              {
                name: "`destino` guarda texto",
                hint: "Veja o tipo que você deu à coluna: um endereço tem letras.",
                expr: "SELECT upper(type) LIKE '%TEXT%' OR upper(type) LIKE '%CHAR%' FROM pragma_table_info('encomenda') WHERE name = 'destino'",
                rows: [[1]],
              },
              {
                name: "a coluna antiga continua lá, com as linhas dela",
                hint: "Renomear tira a coluna de quem ainda a usa. Acrescente a nova ao lado.",
                expr: "SELECT id, (SELECT count(*) FROM pragma_table_info('encomenda') WHERE name = 'endereco') FROM encomenda",
                rows: [
                  [1, 1],
                  [2, 1],
                  [3, 1],
                ],
              },
              {
                name: "a versão antiga ainda consegue gravar",
                hint: "Ela não informa as colunas novas. O que o banco põe em cada uma?",
                expr: "INSERT OR IGNORE INTO encomenda (id, endereco) VALUES (4, 'Rua Nova, 1'); SELECT count(*) FROM encomenda WHERE id = 4",
                rows: [[1]],
              },
              {
                name: "quem não informa a prioridade fica com 0, inclusive as linhas antigas",
                hint: "`DEFAULT` vale para as linhas que já existem e para as que chegam sem o valor.",
                stdin: "INSERT INTO encomenda (id, endereco) VALUES (9, 'Beco, 3');",
                expr: "INSERT OR IGNORE INTO encomenda (id, endereco) VALUES (10, 'Rua Nova, 1'); SELECT id, prioridade FROM encomenda",
                rows: [
                  [1, 0],
                  [2, 0],
                  [3, 0],
                  [9, 0],
                  [10, 0],
                ],
              },
              {
                name: "`prioridade` recusa nulo",
                expr: "SELECT \"notnull\" FROM pragma_table_info('encomenda') WHERE name = 'prioridade'",
                rows: [[1]],
              },
              {
                name: "`destino` nasce vazio e aceita nulo",
                hint: "A versão antiga não vai preencher `destino`. Se ele for obrigatório, ou vier com um texto inventado, ninguém sabe o que falta copiar.",
                expr: "INSERT OR IGNORE INTO encomenda (id, endereco) VALUES (4, 'Rua Nova, 1'); SELECT count(*) FROM encomenda WHERE destino IS NULL",
                rows: [[4]],
              },
            ],
            hints: [
              "São dois `ALTER TABLE … ADD COLUMN`, e nenhum outro comando.",
              "Uma coluna obrigatória numa tabela que já tem linhas precisa de um `DEFAULT`.",
            ],
            explain:
              "O motor daqui é o SQLite, e estes dois comandos valem igual no PostgreSQL. Lá, acrescentar coluna com `DEFAULT` constante não reescreve a tabela: numa de 3 milhões de linhas, levou 3 ms.",
          },
        },
      ],
    },
    {
      id: "a-tabela-de-tres-milhoes",
      title: "A tabela de três milhões de linhas",
      covers: ["be-migracoes-de-banco--travas-e-tabelas-grandes"],
      blocks: [
        {
          k: "texto",
          text: "Com dez linhas, todo comando é instantâneo. Com muitas, a pergunta é: por quanto tempo ele impede os outros de trabalhar? Estes tempos foram medidos no PostgreSQL 17, num contêiner local, com 3 milhões de linhas. No seu servidor os números mudam, e a diferença entre eles não:",
        },
        {
          k: "tabela",
          caption: "O que cada comando segura enquanto roda",
          head: ["Comando", "Tempo", "Quem espera"],
          rows: [
            ["`ADD COLUMN … DEFAULT 0`", "3 ms", "Todos, por um instante"],
            ["`CREATE INDEX`", "2,8 s", "Quem grava"],
            ["`CREATE INDEX CONCURRENTLY`", "4,1 s", "Ninguém"],
            ["`ADD … FOREIGN KEY`", "0,9 s", "Quem grava, nas duas tabelas"],
            ["`ADD … FOREIGN KEY … NOT VALID`", "4 ms", "Quem grava, por um instante"],
            ["`VALIDATE CONSTRAINT`", "0,9 s", "Ninguém: leitura e gravação seguem"],
            ["`ALTER COLUMN … TYPE bigint`", "12,6 s", "Todos: a tabela é reescrita"],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-que-para-a-gravacao",
            kind: "achar-linha",
            level: "pratica",
            title: "O que para a gravação",
            prompt:
              "A tabela tem 3 milhões de linhas e recebe encomendas o tempo todo. Cada comando roda sozinho, na própria transação. Marque os que impedem a gravação enquanto percorrem a tabela.",
            lang: "sql",
            code: `ALTER TABLE encomenda ADD COLUMN prioridade int NOT NULL DEFAULT 0;
CREATE INDEX encomenda_cliente ON encomenda (cliente_id);
CREATE INDEX CONCURRENTLY encomenda_destino ON encomenda (destino);
ALTER TABLE encomenda ADD CONSTRAINT encomenda_rota_fk FOREIGN KEY (rota_id) REFERENCES rota (id) NOT VALID;
ALTER TABLE encomenda VALIDATE CONSTRAINT encomenda_rota_fk;
ALTER TABLE encomenda ALTER COLUMN peso TYPE bigint;`,
            lines: [2, 6],
            hints: [
              "Um índice sem uma certa palavra deixa a gravação esperando até o fim.",
              "Mudar o tipo de uma coluna pode obrigar o banco a reescrever cada linha.",
            ],
            explain:
              "O índice comum vira `CONCURRENTLY`. A mudança de tipo vira expandir e contrair, com uma coluna nova. A restrição em dois passos já está certa: `NOT VALID` cobra só as linhas novas, e `VALIDATE` confere as antigas sem parar a gravação. Junte tudo numa transação só, e as travas curtas passam a durar até o `COMMIT`.",
          },
        },
        {
          k: "texto",
          text: "Até o comando de 2 ms pode parar tudo, por causa da fila. Num teste, uma transação esquecida tinha lido uma linha. O `RENAME` esperou por ela 5,5 s, e um `SELECT` comum, que chegou depois, esperou atrás do `RENAME` por 5 s. Comece a migração com `SET lock_timeout = '2s'`: se a trava não vier, ela desiste com `canceling statement due to lock timeout`, a fila anda, e você tenta de novo.",
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "Índice concorrente no Flyway",
          text: "Deixe o `CREATE INDEX CONCURRENTLY` sozinho no arquivo. O Flyway roda esse arquivo sem transação, mas guarda a vez dele numa transação aberta em outra conexão, e o índice espera por ela para sempre. Resolva com `spring.flyway.postgresql.transactional-lock=false`. Se a criação falhar no meio, sobra um índice marcado como inválido: apague com `DROP INDEX CONCURRENTLY` e crie de novo.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "um-lote-por-vez",
            kind: "codigo",
            runtime: "sql",
            level: "pratica",
            title: "Um lote por vez",
            prompt:
              "Um `UPDATE` em 3 milhões de linhas segura todas elas até o fim. Escreva o comando que copia um lote de `endereco` para `destino`. Uma rotina o repete, com um `COMMIT` a cada vez, até ele não alterar mais nada.\n1. Cada execução copia no máximo 5 linhas, as de menor `id` que ainda faltam.\n2. Linha já copiada não gasta vaga no lote.\n3. Linha sem `endereco` também não: se gastasse, a rotina nunca terminaria.",
            setup: COPIA,
            starter: "UPDATE encomenda SET destino = endereco;\n",
            solution: `UPDATE encomenda
SET destino = endereco
WHERE id IN (
  SELECT id
  FROM encomenda
  WHERE destino IS NULL
    AND endereco IS NOT NULL
  ORDER BY id
  LIMIT 5
);
`,
            tests: [
              {
                name: "copia as 5 primeiras que faltam, e só elas",
                hint: "O limite vai numa subconsulta que escolhe os ids do lote.",
                expr: "SELECT id FROM encomenda WHERE destino IS NOT NULL",
                rows: [[1], [2], [4], [5], [6], [7], [8], [12]],
              },
              {
                name: "o lote sai pelo `id`, mesmo com os endereços em outra ordem",
                hint: "Sem uma ordenação na subconsulta, o banco escolhe as 5 linhas que quiser.",
                stdin:
                  "UPDATE encomenda SET endereco = 'A ' || (100 - id) WHERE endereco IS NOT NULL AND destino IS NULL; CREATE INDEX x ON encomenda (destino, endereco);",
                expr: "SELECT id FROM encomenda WHERE destino IS NOT NULL",
                rows: [[1], [2], [4], [5], [6], [7], [8], [12]],
              },
              {
                name: "cada linha recebe o próprio endereço",
                expr: "SELECT count(*) FROM encomenda WHERE destino <> endereco",
                rows: [[0]],
              },
              {
                name: "linha sem endereço não ocupa lugar no lote",
                hint: "Escolha só as linhas que têm o que copiar.",
                stdin:
                  "UPDATE encomenda SET endereco = NULL WHERE id IN (4, 5, 6); INSERT INTO encomenda VALUES (13, 'Rua M, 13', NULL), (14, 'Rua N, 14', NULL);",
                expr: "SELECT id FROM encomenda WHERE destino IS NOT NULL",
                rows: [[1], [2], [7], [8], [9], [10], [11], [12]],
              },
              {
                name: "quando não falta nada, nenhuma linha é alterada",
                hint: "É assim que a rotina descobre que acabou: o `UPDATE` precisa ignorar o que já foi copiado.",
                stdin: "UPDATE encomenda SET destino = endereco;",
                expr: "SELECT changes() = 0 FROM (SELECT 1) UNION ALL SELECT count(*) FROM encomenda WHERE endereco IS NOT NULL AND destino IS NULL",
                rows: [[1], [0]],
              },
            ],
            hints: [
              "`WHERE id IN (SELECT id FROM encomenda WHERE … ORDER BY id LIMIT 5)`.",
              "Dentro da subconsulta, falta a linha em que `destino` é nulo e `endereco` não é.",
            ],
            explain:
              "Em produção, o lote costuma ter alguns milhares de linhas, com uma pausa curta entre eles, e roda fora da migração, porque a subida da aplicação não pode esperar por isso. No fim, prove: `SELECT count(*) … WHERE destino IS DISTINCT FROM endereco` tem de dar zero no PostgreSQL.",
          },
        },
      ],
    },
    {
      id: "o-plano-de-volta",
      title: "O plano de volta",
      covers: ["be-migracoes-de-banco--volta-e-teste"],
      blocks: [
        {
          k: "texto",
          text: "Quando a versão nova falha, o reflexo é desfazer tudo. Volte só a aplicação. Se cada migração serve às duas versões, o banco pode ficar onde está, e isso leva segundos. O defeito no esquema se corrige com outra migração, para a frente, com calma e revisão.",
        },
        {
          k: "texto",
          text: "Se uma migração falha no meio, o PostgreSQL ajuda: quase todo comando de esquema cabe em transação, e o Flyway desfaz o arquivo inteiro. O índice concorrente é a exceção que você já viu. Para o que não tem volta, como remover uma coluna, a proteção é a cópia de segurança, e só conta a cópia que você já restaurou uma vez.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-leitura-nova-falhou",
            kind: "quiz",
            level: "pratica",
            title: "A leitura nova falhou",
            prompt:
              "A aplicação passou a ler de `destino` e ainda grava nas duas colunas. Dez minutos depois, a tela de rotas mostra encomendas sem destino. O que você faz primeiro?",
            options: [
              {
                text: "Volto a aplicação para a versão que lê de `endereco`, e deixo o banco como está.",
                correct: true,
                feedback:
                  "`endereco` continuou sendo gravado. A tela volta ao normal, e você investiga as linhas que faltaram.",
              },
              {
                text: "Removo a coluna `destino`, para o banco voltar ao que era antes da mudança.",
                correct: false,
                feedback: "A versão que está no ar lê e grava `destino`. Ela pararia de vez.",
              },
              {
                text: "Restauro a cópia de segurança desta madrugada, que tem as encomendas completas.",
                correct: false,
                feedback: "Todas as encomendas de hoje sumiriam, para consertar uma tela.",
              },
              {
                text: "Edito a migração que criou `destino`, para ela já copiar os endereços.",
                correct: false,
                feedback: "Ela já rodou. A edição só faria a próxima subida parar no `checksum`.",
              },
            ],
            hints: [
              "O que a versão anterior da aplicação precisa para funcionar, e isso ainda existe?",
            ],
            explain:
              "Foi para isto que a gravação dupla continuou. Depois, compare as colunas. Linha sem `destino` se resolve repetindo o lote. Linha em que as duas divergem, não: o lote pula quem já tem `destino`, então filtre com `destino IS DISTINCT FROM endereco`. A consulta que compara as duas colunas, feita antes de trocar a leitura, teria mostrado o buraco.",
          },
        },
        {
          k: "texto",
          text: "Teste a migração antes: no pipeline, rode todas num PostgreSQL vazio, com Testcontainers, e suba a aplicação com `validate`. Isso acha erro de sintaxe, de ordem e de mapeamento. Não acha demora. Para essa, rode num banco com volume parecido com o real, com dados fictícios ou anonimizados, e anote o tempo de cada comando.",
        },
        {
          k: "lista",
          items: [
            "Antes: qual é o maior comando, que trava ele pega e por quanto tempo, medido.",
            "Durante: quem acompanha, e que número faz parar. Por exemplo, erros por minuto.",
            "Depois: a consulta que prova que os dados estão completos.",
            "Volta: para qual versão da aplicação, e até que passo isso ainda é possível.",
          ],
        },
        {
          k: "texto",
          text: "Escreva essas quatro linhas no pedido de revisão, junto do SQL. Quem revisa consegue discordar de um plano escrito, e quem está de plantão às duas da manhã não precisa inventar um.",
        },
      ],
    },
  ],
  challenge: {
    id: "revise-a-pasta",
    kind: "terminal",
    level: "desafio",
    title: "A pasta antes da entrega",
    prompt:
      "Em `/home/ana/entregas`, a pasta `migration` vai para a produção hoje. A pasta `producao` é a cópia do que já rodou lá, da versão 1 à 3, e não deve ser alterada. Durante a entrega, a versão antiga continua lendo `endereco`. Deixe `migration` pronta:\n- Uma migração que já rodou foi editada. Ela volta a ser igual à da produção, e o que alguém acrescentou chega numa migração nova.\n- Duas pessoas criaram a mesma versão. Cada arquivo novo precisa de uma versão própria, maior que 3.\n- Um arquivo novo seria ignorado pelo Flyway por causa do nome.\n- Uma migração quebra a versão antiga. Troque pelo primeiro passo de expandir e contrair.\n- O índice depende da coluna nova, então roda depois dela, sozinho no arquivo dele.",
    setup: {
      user: "ana",
      cwd: "/home/ana/entregas",
      files: {
        "/home/ana/entregas/producao/V1__cria_cliente.sql": daAna(CLIENTE),
        "/home/ana/entregas/producao/V2__cria_encomenda.sql": daAna(ENCOMENDA),
        "/home/ana/entregas/producao/V3__peso_da_encomenda.sql": daAna(PESO),
        "/home/ana/entregas/migration/V1__cria_cliente.sql": daAna(CLIENTE_EDITADA),
        "/home/ana/entregas/migration/V2__cria_encomenda.sql": daAna(ENCOMENDA),
        "/home/ana/entregas/migration/V3__peso_da_encomenda.sql": daAna(PESO),
        "/home/ana/entregas/migration/V4__cria_motorista.sql": daAna(
          "CREATE TABLE motorista (\n  id bigint PRIMARY KEY,\n  nome text NOT NULL\n);\n",
        ),
        "/home/ana/entregas/migration/V4__coluna_destino.sql": daAna(
          "ALTER TABLE encomenda RENAME COLUMN endereco TO destino;\n",
        ),
        "/home/ana/entregas/migration/V5_indice_destino.sql": daAna(
          "CREATE INDEX CONCURRENTLY encomenda_destino ON encomenda (destino);\n",
        ),
      },
    },
    goals: [
      {
        name: "as migrações 1 a 3 são iguais às que rodaram na produção",
        hint: "`diff -r producao migration` mostra qual foi editada e o que mudou nela.",
        check:
          'cd /home/ana/entregas && [ "$(cat producao/*.sql | md5sum | cut -c1-32)" = 2e3c1b2e6b50d526f337601df2376769 ] && for v in V1__cria_cliente V2__cria_encomenda V3__peso_da_encomenda; do cmp -s "producao/$v.sql" "migration/$v.sql" || exit 1; done',
      },
      {
        name: "o que foi acrescentado na migração antiga chega numa nova",
        hint: "Alguém pôs uma coluna no `CREATE TABLE cliente`, e ela aceita nulo. A tabela já existe na produção, com linhas: como se acrescenta uma coluna a ela?",
        check: `${FERRAMENTAS}[ -n "$(com 'alter table (if exists |only )*(public[.])?cliente add (column )?(if not exists )?telefone (text|varchar|character)')" ] && [ -z "$(com 'telefone [^,;]*not null')" ]`,
      },
      {
        name: "todo arquivo tem um nome que o Flyway reconhece",
        hint: "Depois da versão vêm dois sublinhados.",
        check: `${FERRAMENTAS}! ls | grep -Evq '^(V[0-9]+([._][0-9]+)*|R)__[^ ]+[.]sql$'`,
      },
      {
        name: "nenhuma versão se repete, e as novas são maiores que 3",
        hint: "Dois arquivos começam por `V4`. Renomeie um deles com `mv`. `V04` é a mesma versão, e `R__` não tem nenhuma.",
        check: `${FERRAMENTAS}! novos | grep -q '^R' && [ -z "$(for f in V*; do versao "$f"; done | sed -E 's/(^|[.])0+([0-9])/\\1\\2/g' | sort | uniq -d)" ] && for f in $(novos | grep '^V'); do v=$(versao "$f"); [ "\${v%%.*}" -gt 3 ] 2>/dev/null || exit 1; done`,
      },
      {
        name: "a versão antiga ainda encontra `endereco`, e `destino` existe ao lado",
        hint: "Troque o `RENAME COLUMN` por um `ADD COLUMN destino text`, sem `NOT NULL`. Copiar os dados é outro passo, fora da migração.",
        check: `${FERRAMENTAS}[ -z "$(com '(rename|drop) (column )?(if exists )?endereco')" ] && [ -n "$(com 'alter table (if exists |only )*(public[.])?encomenda add (column )?(if not exists )?destino (text|varchar|character)')" ] && [ -z "$(com 'destino [^,;]*not null')" ] && [ -z "$(com 'update (public[.])?encomenda ')" ]`,
      },
      {
        name: "o índice roda depois da coluna, sozinho no arquivo dele",
        hint: "`CREATE INDEX CONCURRENTLY` não divide arquivo com outro comando. Compare o número dele com o da coluna.",
        check: `${FERRAMENTAS}i=$(com 'create index concurrently (if not exists )?[a-z_]* ?on (public[.])?encomenda (using btree )?[(] ?destino'); c=$(com 'encomenda add (column )?(if not exists )?destino'); [ -f "$i" ] && [ -f "$c" ] && [ "$i" != "$c" ] && [ "$(texto "$i" | tr ';' '\\n' | grep -c '[a-z]')" = 1 ] && [ "$(printf '%s\\n%s\\n' "$(versao "$c")" "$(versao "$i")" | sort -V | tail -1)" = "$(versao "$i")" ]`,
      },
      {
        name: "a tabela `motorista` continua na entrega",
        hint: "Ao resolver a versão repetida, renomeie. Não apague.",
        check: `${FERRAMENTAS}[ -n "$(com 'create table (if not exists )?(public[.])?motorista')" ]`,
      },
    ],
    solution: [
      "diff -r producao migration",
      "cp producao/V1__cria_cliente.sql migration/",
      "cd migration",
      "echo 'ALTER TABLE encomenda ADD COLUMN destino text;' > V4__coluna_destino.sql",
      "mv V4__coluna_destino.sql V5__coluna_destino.sql",
      "mv V5_indice_destino.sql V6__indice_destino.sql",
      "echo 'ALTER TABLE cliente ADD COLUMN telefone text;' > V7__telefone_do_cliente.sql",
      "ls",
    ],
    hints: [
      "Comece por `ls migration` e `diff -r producao migration`. Leia cada arquivo novo com `cat`.",
      "`cp` devolve a migração editada. `mv` resolve os nomes. `echo '…' > arquivo` escreve uma migração de uma linha, e `nano` também está aí.",
      "Uma ordem que funciona: 4 para `motorista`, 5 para a coluna `destino`, 6 para o índice, 7 para o telefone.",
    ],
    explain:
      "Uma pasta como esta, com as versões 4 a 7, foi aplicada pelo Flyway 12 sobre um banco parado na versão 3, com a trava transacional desligada. Repare que três dos defeitos passariam sem erro num banco vazio de teste: a migração editada, o nome ignorado e a coluna renomeada. Por isso migração pede revisão de outra pessoa, com três perguntas: a versão antiga continua funcionando? Que trava isso pega? Qual é o plano de volta?",
  },
  recap: [
    "Migração que já rodou não se edita. A correção é outra migração.",
    "Dois sublinhados no nome, versão única, e nomes conferidos: arquivo com nome errado é ignorado em silêncio.",
    "Hibernate só com `validate`. Quem muda o esquema é a migração.",
    "Expandir, gravar nas duas, copiar em lotes, trocar a leitura, parar de gravar, remover: cada passo numa entrega.",
    "Em tabela grande: `CONCURRENTLY`, `NOT VALID` com `VALIDATE`, `lock_timeout` e cópia fora da migração.",
    "Para voltar, volte a aplicação. O banco segue para a frente.",
  ],
};
