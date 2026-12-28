import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const BD_FASE_06: Topic[] = [
  defineTopic("bd-transacao-inteira", {
    summary:
      "A transação vista pelo banco: onde começa e acaba, o que desfazer desfaz, o que cada letra de ACID promete, o erro que a deixa morta, o ponto de retorno, o estrago da transação comprida e a confirmação sem resposta.",
    why: "Receber um tambor são várias gravações: o tambor, o lançamento do apicultor, o estoque. Se a terceira falha e as duas primeiras ficam, os números nunca mais fecham. A transação resolve isso, mas só para quem sabe o que ela não cobre, como o e-mail já enviado e a resposta que se perdeu no caminho.",
    subtopics: [
      {
        id: "bd-transacao-inteira--comeco-e-fim",
        text: "Toda instrução já roda numa transação; `BEGIN` junta várias e só `COMMIT` as torna visíveis, enquanto `ROLLBACK` descarta todas. No `psql`, sem `BEGIN`, cada comando confirma sozinho. Alguns programas abrem transação por conta própria: confira o que o seu faz antes de concluir que gravou",
      },
      {
        id: "bd-transacao-inteira--o-que-nao-volta",
        text: "`ROLLBACK` desfaz linhas e mudanças de estrutura, mas não o número tirado de uma sequência: aqui `nextval` deu 1, depois 2 dentro de uma transação desfeita e 3 em seguida. Também não desfaz e-mail enviado, arquivo gravado nem chamada a outro sistema. Por isso o `id` tem buraco, e isso não é defeito",
      },
      {
        id: "bd-transacao-inteira--quatro-letras",
        text: "Atômico: ou tudo ou nada (a queda no meio não deixa metade). Coerente: as restrições valem no fim (saldo negativo é recusado). Isolado: quem olha não vê o meio do caminho do outro. Durável: confirmado sobrevive à queda. Coerência é a única que depende de você escrever a regra",
      },
      {
        id: "bd-transacao-inteira--transacao-morta",
        text: "No PostgreSQL, um erro deixa a transação inutilizada: tudo o que vem depois responde `current transaction is aborted, commands ignored until end of transaction block`, e um `COMMIT` ali vira `ROLLBACK`. Trate o primeiro erro, não o décimo, e no roteiro de `psql` use `ON_ERROR_STOP`",
      },
      {
        id: "bd-transacao-inteira--ponto-de-retorno",
        text: "`SAVEPOINT antes` marca um ponto; `ROLLBACK TO antes` desfaz só o que veio depois e reanima a transação. Serve à carga em que uma linha ruim não deve derrubar as outras. Cada ponto tem custo, e milhares deles numa transação atrapalham: para carga grande, prefira validar em tabela de passagem",
      },
      {
        id: "bd-transacao-inteira--curta",
        text: "Transação aberta segura travas e, se já gravou ou usa foto única (`REPEATABLE READ`), impede a faxina de recolher o que mudou desde então. Nunca espere uma pessoa ou um serviço externo com ela aberta. `idle_in_transaction_session_timeout` derruba a sessão parada, e `transaction_timeout` limita a duração total; os dois vêm desligados",
      },
      {
        id: "bd-transacao-inteira--sessao-parada",
        text: "Em `pg_stat_activity`, `state = 'idle in transaction'` com `xact_start` antigo é a transação esquecida: um `psql` aberto antes do almoço ou um programa que não fechou após um erro. Ela não consome processador e mesmo assim pode fazer tabelas incharem e segurar uma fila inteira",
      },
      {
        id: "bd-transacao-inteira--confirmou-ou-nao",
        text: "Se a rede cai depois do `COMMIT` enviado e antes da resposta, o programa não sabe se gravou. Repetir às cegas duplica. Guarde o número com `pg_current_xact_id()` e consulte `pg_xact_status`, ou, melhor, dê a cada pedido um identificador único que o banco recusa na segunda vez",
      },
    ],
    tools: ["`psql`", "Visão `pg_stat_activity`"],
    resources: [
      {
        kind: "documentacao",
        title: "PostgreSQL: tutorial de transações",
        url: "https://www.postgresql.org/docs/current/tutorial-transactions.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: SET TRANSACTION",
        url: "https://www.postgresql.org/docs/current/sql-set-transaction.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "SQLite: isolamento entre conexões",
        url: "https://www.sqlite.org/isolation.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Descreva a operação em passos numerados e peça que o assistente interrompa em cada intervalo entre eles. Cada interrupção vira um teste que você executa de verdade no banco.",
      prompt:
        "Tenho uma operação de cooperativa de mel (dados inventados) com estes passos, na ordem:\n\n1. [passo]\n2. [passo]\n3. [passo]\n\nFaça o papel do azar: para cada intervalo entre passos, diga o que fica gravado se o programa morrer ali, com e sem uma transação em volta, e aponte o que nem a transação desfaz. Depois peça que eu reproduza o pior caso no `psql` e me diga o que devo ver em cada tabela. Uma pergunta por vez, sem adiantar a resposta antes de eu tentar.",
    },
    challenge:
      "Escreva a entrega de um apicultor (tambor, lançamento e estoque) como transação. Provoque erro em cada passo e mostre que nada fica. Em seguida crie uma sessão esquecida em transação, ache-a em `pg_stat_activity` e encerre-a. Entregue o roteiro, as saídas e a tabela do que a transação não desfaz.",
    mastery: [
      "Delimita uma operação em uma transação e prova que ela falha por inteiro.",
      "Dá um defeito concreto para cada letra de ACID.",
      "Usa ponto de retorno sem deixar a transação morta.",
      "Acha a sessão parada em transação e explica o estrago.",
    ],
    selfCheck: [
      {
        question: "Depois de um erro, o programa enviou `COMMIT` e não reclamou. Gravou?",
        answer:
          "Não. Numa transação abortada o PostgreSQL trata o `COMMIT` como `ROLLBACK` e responde com essa palavra. Se o programa não confere a resposta nem o primeiro erro, acredita que salvou.",
      },
      {
        question: "A numeração de tambores pulou do 41 para o 43. Alguém apagou o 42?",
        answer:
          "Não necessariamente. Uma transação desfeita consome o número da sequência. Se a numeração precisa ser sem buracos, como a pintada no tambor, ela tem de ser controlada por outra regra, e não por sequência.",
      },
      {
        question: "Que risco existe ao chamar um serviço de pagamento no meio da transação?",
        answer:
          "A chamada não é desfeita pelo `ROLLBACK`, e enquanto se espera a resposta a transação segura travas e a faxina. Grave a intenção, confirme, chame fora e registre o resultado depois.",
      },
    ],
  }),
  defineTopic("bd-isolamento-na-pratica", {
    summary:
      "Provocar, uma a uma, as anomalias entre transações simultâneas, ver qual nível de isolamento evita cada uma no PostgreSQL e em outros bancos, e tratar o erro que o nível mais forte devolve.",
    why: "Duas transações corretas, cada uma sozinha, podem juntas produzir um estado que nenhuma permitiria. O erro não aparece em teste com uma pessoa só. Só quem reproduz o caso com duas janelas entende o que o nome do nível promete e o que ele deixa passar.",
    subtopics: [
      {
        id: "bd-isolamento-na-pratica--dois-terminais",
        text: "Monte o cenário com duas janelas do `psql` e um roteiro numerado: passo 1 na janela A, passo 2 na B. Para automatizar, use `pg_sleep` para marcar a hora de cada lado. Sem a ordem escrita, o teste dá resultado diferente a cada vez e não prova nada",
      },
      {
        id: "bd-isolamento-na-pratica--ler-o-que-nao-valeu",
        text: "Leitura suja é ver o que outro ainda não confirmou. No PostgreSQL ela não acontece nem em `READ UNCOMMITTED`, que funciona como `READ COMMITTED`. Em outros bancos o mesmo nome permite de fato: no SQL Server, `READ UNCOMMITTED` lê dado que pode ser desfeito em seguida",
      },
      {
        id: "bd-isolamento-na-pratica--ler-duas-vezes",
        text: "Em `READ COMMITTED`, cada instrução tira uma foto nova: a janela A lê 100, a B confirma 90, a A lê de novo e vê 90. Um relatório feito de várias consultas pode somar momentos diferentes. `REPEATABLE READ` usa a mesma foto do começo ao fim e resolve",
      },
      {
        id: "bd-isolamento-na-pratica--atualizacao-perdida",
        text: "Duas sessões leem 100, cada uma calcula fora (100-30 e 100-50) e grava: ficou 70, quando deviam restar 20. `UPDATE ... SET quilos = quilos - 30` resolve dentro do comando. Em `REPEATABLE READ`, a segunda gravação falha com `could not serialize access due to concurrent update`",
      },
      {
        id: "bd-isolamento-na-pratica--os-dois-quebraram",
        text: "Regra: um tanque fica aberto. Cada sessão vê dois abertos e fecha um diferente. Em `REPEATABLE READ` as duas confirmam e sobram zero, porque não gravaram a mesma linha (escrita enviesada). Em `SERIALIZABLE`, uma recebe erro e sobra um",
      },
      {
        id: "bd-isolamento-na-pratica--o-mesmo-nome",
        text: "Os padrões diferem: PostgreSQL, Oracle e SQL Server partem de `READ COMMITTED`; o InnoDB, de `REPEATABLE READ`. No SQL Server o padrão usa travas de leitura, salvo com `READ_COMMITTED_SNAPSHOT`; o Oracle oferece `READ COMMITTED`, `SERIALIZABLE` e um modo só de leitura, sem `REPEATABLE READ`. Levar o código de um para outro muda o comportamento sem mudar uma linha",
      },
      {
        id: "bd-isolamento-na-pratica--o-nivel-forte-devolve-erro",
        text: "`SERIALIZABLE` garante o mesmo resultado de alguma ordem em fila, mas paga abortando quem cria conflito, com o código `40001`. O programa precisa repetir a transação inteira, desde a primeira leitura. A garantia só existe entre transações que usam o nível: no caso do tanque, com uma em `SERIALIZABLE` e a outra em `READ COMMITTED`, as duas confirmaram e sobrou zero. Aqui, numa disputa de 200 vendas, 54 foram repetidas e o estoque fechou certo",
      },
      {
        id: "bd-isolamento-na-pratica--repetir-com-juizo",
        text: "Repita só o que pode ser repetido: a transação sem efeito externo, com número máximo de tentativas e pausa crescente e sorteada. Repita também o impasse (`40P01`). Não repita violação de restrição, que dará o mesmo erro sempre. Conte as repetições: muitas indicam disputa que pede outro desenho",
      },
      {
        id: "bd-isolamento-na-pratica--escolher-pelo-defeito",
        text: "Escolha pelo estrago que a operação não tolera: relatório que precisa fechar pede foto única; regra que envolve várias linhas pede `SERIALIZABLE` ou uma trava explícita; incremento simples pede só o cálculo no `UPDATE`. Escreva no código qual nível e por quê, com o teste que o quebra se mudarem",
      },
    ],
    tools: ["Duas janelas do `psql`", "`pgbench` para repetir a disputa"],
    resources: [
      {
        kind: "documentacao",
        title: "PostgreSQL: níveis de isolamento",
        url: "https://www.postgresql.org/docs/current/transaction-iso.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Jepsen: mapa dos modelos de consistência",
        url: "https://jepsen.io/consistency",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "SQL Server: níveis de isolamento",
        url: "https://learn.microsoft.com/en-us/sql/t-sql/statements/set-transaction-isolation-level-transact-sql",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Microsoft Research: crítica aos níveis do padrão SQL",
        url: "https://www.microsoft.com/en-us/research/publication/a-critique-of-ansi-sql-isolation-levels/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça o roteiro de duas janelas para quebrar a sua regra, execute e devolva a saída. Se o banco não quebrar como o assistente previu, o erro dele é a parte que mais ensina.",
      prompt:
        "Minha regra de negócio é: [frase, por exemplo: nunca vender mais quilos de um lote do que ele tem]. Operação que a altera:\n\n```sql\n[comandos]\n```\n\nBanco e nível de isolamento: [informe].\n\nEscreva um roteiro intercalado de duas sessões, passo numerado, que viole a regra, e diga o resultado esperado em cada passo. Se achar que o nível escolhido impede, explique por qual mecanismo e como eu testaria isso. Não proponha conserto antes de eu rodar e colar a saída.",
    },
    challenge:
      "Reproduza leitura não repetível, atualização perdida e escrita enviesada, cada uma nos três níveis do PostgreSQL, e preencha a tabela do que aconteceu. Depois grave uma disputa em `SERIALIZABLE` num arquivo e rode, dentro do contêiner, `pgbench -U postgres -n -f disputa.sql -c 50 -j 4 -t 4 mel` (`-c` são os clientes, `-t` as vezes de cada um), sem e com `--max-tries=100`, que repete a transação quando recebe `40001`. Entregue os roteiros com passos numerados, as saídas e a tabela.",
    mastery: [
      "Reproduz cada anomalia com um roteiro de duas sessões.",
      "Diz qual nível a evita no PostgreSQL e por que o nome engana em outro banco.",
      "Trata o erro de serialização repetindo a transação inteira.",
      "Escolhe o nível a partir do defeito que não pode acontecer.",
    ],
    selfCheck: [
      {
        question: "Por que `REPEATABLE READ` não impede a escrita enviesada?",
        answer:
          "Porque cada transação grava uma linha diferente, e a foto de cada uma continua coerente consigo mesma. Não há conflito de escrita para detectar; a regra envolve a leitura de linhas que o outro mudou, o que só `SERIALIZABLE` vigia.",
      },
      {
        question: "O que fazer quando aparece o erro `40001`?",
        answer:
          "Desfazer e repetir a transação completa, inclusive as leituras, com limite de tentativas. Repetir só o último comando usaria valores lidos numa foto que já não vale.",
      },
      {
        question: "Uma migração do MySQL para o PostgreSQL manteve o SQL igual. O que pode mudar?",
        answer:
          "O nível padrão passa de `REPEATABLE READ` para `READ COMMITTED`: consultas na mesma transação passam a ver mudanças confirmadas no meio. É preciso testar as operações que dependiam da foto única.",
      },
    ],
  }),
  defineTopic("bd-travas-e-espera", {
    summary:
      "Quem espera quem: travas de tabela e de linha, a tabela do que combina com o quê, a fila que se forma atrás de um `ALTER`, `FOR UPDATE` e os mais leves, achar quem segura, pôr limite de espera e encerrar com cuidado.",
    why: "O sistema inteiro congela e o processador está ocioso: não é falta de máquina, é uma fila. Uma sessão segura, outra espera, e as que chegam depois esperam atrás da segunda. Quem lê a fila em um minuto resolve o que, sem isso, termina em reinício do servidor.",
    subtopics: [
      {
        id: "bd-travas-e-espera--linha-e-tabela",
        text: "Há travas de tabela (quatro que aparecem sempre: `ACCESS SHARE` de quem lê, `ROW EXCLUSIVE` de quem grava, `SHARE` da criação comum de índice, `ACCESS EXCLUSIVE` de `ALTER` e `DROP`) e travas de linha, marcadas na própria linha. `pg_locks` mostra as de tabela concedidas e em espera",
      },
      {
        id: "bd-travas-e-espera--o-que-combina",
        text: "`ACCESS SHARE` só briga com `ACCESS EXCLUSIVE`; gravações convivem entre si e com leituras; `SHARE` barra gravação e permite leitura; `ACCESS EXCLUSIVE` não convive com nada. A documentação traz a tabela completa dos oito modos: consulte-a, não a decore de ouvido",
      },
      {
        id: "bd-travas-e-espera--ler-nao-espera-gravar",
        text: "Uma leitura comum não espera quem atualiza a linha: vê a versão anterior. Mas espera quem muda a tabela. E quem pede `ACCESS EXCLUSIVE` espera as leituras em curso terminarem. Gravar a mesma linha espera a transação do outro acabar, e aparece como espera por `transactionid`",
      },
      {
        id: "bd-travas-e-espera--a-fila-inteira",
        text: "Aqui, uma transação longa só lendo, um `ALTER TABLE` esperando por ela e um `SELECT` curto presos em cadeia: o `SELECT` não conflita com a leitura, mas entra atrás do `ALTER` na fila. Um comando de milissegundos parou todos os novos acessos à tabela por todo o tempo da transação longa",
      },
      {
        id: "bd-travas-e-espera--for-update",
        text: "`SELECT ... FOR UPDATE` trava a linha lida até o fim. Os mais leves: `FOR NO KEY UPDATE` (o que um `UPDATE` comum usa), `FOR SHARE` e `FOR KEY SHARE`. `NOWAIT` devolve erro na hora e `SKIP LOCKED` pula a linha ocupada. Trave na ordem em que vai usar e o menor conjunto possível",
      },
      {
        id: "bd-travas-e-espera--achar-quem-segura",
        text: "`SELECT pid, pg_blocking_pids(pid), wait_event_type, state, query FROM pg_stat_activity` mostra a cadeia. A raiz é quem não espera ninguém e segura os outros, muitas vezes uma sessão `idle in transaction`, cujo texto exibido é o último comando, e não o que pegou a trava",
      },
      {
        id: "bd-travas-e-espera--limites",
        text: "`lock_timeout` desiste de esperar uma trava e `statement_timeout` limita a instrução toda. Antes de um `ALTER` em produção, `SET lock_timeout = '2s'` faz o comando falhar em vez de formar fila; tente de novo depois. Defina por papel ou por sessão, não no servidor inteiro sem pensar",
      },
      {
        id: "bd-travas-e-espera--cancelar-e-derrubar",
        text: "`pg_cancel_backend(pid)` cancela a instrução em curso; a conexão fica. `pg_terminate_backend(pid)` encerra a sessão e desfaz a transação. Cancelar não solta a trava de quem está `idle in transaction`, porque não há instrução rodando: nesse caso é terminar, depois de ver o que se perde",
      },
      {
        id: "bd-travas-e-espera--chave-estrangeira-e-registro",
        text: "Inserir um filho trava levemente a linha do pai (`FOR KEY SHARE`), e apagar ou mudar a chave do pai espera. Com `log_lock_waits` (ligado por padrão desde a 19), esperas que passam de `deadlock_timeout` vão para o registro, com quem segurava. `pg_stat_lock` (desde a 19) soma as esperas por tipo",
      },
    ],
    tools: [
      "Visões `pg_locks` e `pg_stat_activity`",
      "Função `pg_blocking_pids`",
      "Registro do servidor",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "PostgreSQL: travas explícitas",
        url: "https://www.postgresql.org/docs/current/explicit-locking.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: visão pg_locks",
        url: "https://www.postgresql.org/docs/current/view-pg-locks.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: acompanhar travas",
        url: "https://www.postgresql.org/docs/current/monitoring-locks.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL Wiki: consultas para ver travas",
        url: "https://wiki.postgresql.org/wiki/Lock_Monitoring",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Dê ao assistente a saída das duas visões e peça a árvore de quem espera quem. Confira a árvore com `pg_blocking_pids` antes de encerrar qualquer sessão que seja.",
      prompt:
        "Há esperas no meu PostgreSQL. Saída de `pg_stat_activity` (pid, pg_blocking_pids, wait_event, state, início da transação, consulta sem valores pessoais) e de `pg_locks` da tabela afetada:\n\n```text\n[cole aqui]\n```\n\nDesenhe a cadeia de espera em texto, indique a raiz e separe o que é fato na saída do que é suposição. Para cada opção (esperar, cancelar, terminar), diga o que se perde. Sugira o limite de tempo que evitaria a repetição e em que papel eu o definiria.",
    },
    challenge:
      "Monte a cadeia de três sessões (leitura longa, `ALTER TABLE`, leitura curta), registre quem bloqueia quem, resolva de dois jeitos (cancelando e terminando) e repita o `ALTER` com `lock_timeout`. Entregue os passos numerados, a árvore desenhada, as saídas e a regra que você adotaria antes de um `ALTER`.",
    mastery: [
      "Desenha a cadeia de espera e acha a raiz.",
      "Explica por que uma leitura curta ficou presa atrás de um `ALTER`.",
      "Escolhe entre cancelar e terminar sabendo o efeito.",
      "Usa limite de espera antes de comando que pede trava forte.",
    ],
    selfCheck: [
      {
        question: "Cancelei o comando da sessão que bloqueia e a fila não andou. Por quê?",
        answer:
          "Se ela estava `idle in transaction`, não havia comando rodando, e as travas pertencem à transação. É preciso que a aplicação confirme ou desfaça, ou terminar a sessão.",
      },
      {
        question: "Um `SELECT` simples esperou. O que pode tê-lo segurado?",
        answer:
          "Algum pedido de `ACCESS EXCLUSIVE`, concedido ou na fila à frente dele: `ALTER TABLE`, `DROP`, `TRUNCATE` ou `REPACK` sem o modo concorrente. Linhas atualizadas por outros não o segurariam.",
      },
      {
        question: "Para que serve `lock_timeout` numa mudança de estrutura?",
        answer:
          "Para que o comando desista em vez de ficar na fila segurando todos os que chegam depois. Falhar rápido e tentar em outro momento custa menos que parar o sistema.",
      },
    ],
  }),
  defineTopic("bd-impasse", {
    summary:
      "Quando duas ou mais transações se esperam em círculo: como o banco detecta e mata uma, ler a mensagem inteira, travar na mesma ordem, achar o impasse escondido em índice, chave e lote, e repetir do jeito certo.",
    why: "O impasse aparece quando o volume cresce e some quando alguém vai olhar. A mensagem do banco diz quem esperava quem, e vale lê-la até o fim. Entendê-la mostra que a cura está na ordem em que o programa trava as coisas, e não em aumentar tempo de espera.",
    subtopics: [
      {
        id: "bd-impasse--o-circulo",
        text: "A trava a linha 1 e pede a 2; B trava a 2 e pede a 1: nenhuma pode seguir. Com três, a volta é 1 para 2, 2 para 3 e 3 para 1, e a mensagem lista as três esperas. Não é lentidão que passa: sem intervenção, ninguém anda",
      },
      {
        id: "bd-impasse--quem-morre",
        text: "Depois de esperar `deadlock_timeout` (1 s), o processo verifica se há círculo e aborta a própria transação com `deadlock detected` (código `40P01`). A documentação avisa que é difícil prever qual será escolhida: o programa precisa aguentar receber o erro em qualquer uma",
      },
      {
        id: "bd-impasse--ler-a-mensagem",
        text: "O `DETAIL` diz `Process 447 waits for ShareLock on transaction ...; blocked by process 454` e o inverso; o `CONTEXT` aponta a tupla e a tabela. O registro do servidor traz também o texto das consultas envolvidas, que a mensagem ao cliente omite. Comece por ele, antes de supor",
      },
      {
        id: "bd-impasse--mesma-ordem",
        text: "O remédio principal é ordem: se toda transação trava as contas pelo menor `id` primeiro, o círculo não se forma. Em lote, ordene a lista antes de gravar. Para várias linhas lidas e depois mudadas, `SELECT ... ORDER BY id FOR UPDATE` pega tudo de uma vez na ordem combinada",
      },
      {
        id: "bd-impasse--o-escondido",
        text: "Duas cargas com `INSERT ... ON CONFLICT` dos mesmos valores em ordens diferentes travam pela entrada do índice único. Chave estrangeira trava o pai, e gatilho atualiza outra tabela sem você ver. Se o erro cita uma tabela que o seu comando não toca, procure restrição, gatilho e índice único",
      },
      {
        id: "bd-impasse--repetir-e-reduzir",
        text: "Capture o `40P01` e repita a transação inteira, poucas vezes, com pausa sorteada para as duas não colidirem de novo. E trave menos: transações curtas, menos linhas por vez, sem passos lentos no meio. Aumentar `deadlock_timeout` só atrasa a detecção",
      },
      {
        id: "bd-impasse--o-que-o-banco-nao-ve",
        text: "Um programa que segura uma conexão e pede outra ao conjunto, com o conjunto vazio, espera por si mesmo: o banco vê apenas uma sessão `idle in transaction` e não detecta nada. O mesmo vale para trava no programa mais trava no banco. Só o limite de tempo dos dois lados acaba com isso",
      },
    ],
    tools: ["Duas ou três janelas do `psql`", "Registro do servidor (`docker logs`)"],
    resources: [
      {
        kind: "documentacao",
        title: "PostgreSQL: impasses e travas explícitas",
        url: "https://www.postgresql.org/docs/current/explicit-locking.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: parâmetros de travas",
        url: "https://www.postgresql.org/docs/current/runtime-config-locks.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: tratar falha de serialização e impasse",
        url: "https://www.postgresql.org/docs/current/mvcc-serialization-failure-handling.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Cole a mensagem completa do registro e os dois trechos de código na ordem em que executam. Peça a linha do tempo que fecha o círculo antes de aceitar qualquer conserto.",
      prompt:
        "Recebi um impasse no PostgreSQL. Mensagem completa do registro do servidor, sem valores pessoais:\n\n```text\n[cole]\n```\n\nTrechos das duas operações, na ordem em que rodam, e os gatilhos, chaves estrangeiras e índices únicos das tabelas:\n\n```sql\n[cole]\n```\n\nReconstrua a linha do tempo que fecha o círculo, diga qual trava cada lado já tinha e proponha a ordem única de travamento. Indique como reproduzir com duas sessões para eu confirmar antes e depois.",
    },
    challenge:
      "Provoque um impasse de duas sessões e um de três, e outro escondido (duas cargas com `ON CONFLICT` em ordens opostas). Guarde a mensagem de cada um, corrija pela ordem e prove que não volta rodando 500 vezes com `pgbench`. Entregue roteiros, mensagens e a explicação de cada círculo.",
    mastery: [
      "Lê a mensagem de impasse e diz quem segurava o quê.",
      "Elimina um impasse impondo a ordem de travamento.",
      "Encontra a trava que vem de índice, chave ou gatilho.",
      "Repete a transação com limite e pausa sorteada.",
    ],
    selfCheck: [
      {
        question: "O banco sempre resolve o impasse. Então por que se preocupar?",
        answer:
          "Porque resolve matando uma transação: o trabalho se perde e precisa ser repetido, e cada caso ainda espera o tempo de detecção. Em volume, isso vira erros para quem usa e fila atrás dos envolvidos.",
      },
      {
        question: "Por que ordenar o lote antes de gravar evita o problema?",
        answer:
          "Porque duas transações passam a pedir as mesmas travas na mesma sequência: a segunda espera na primeira linha, sem segurar nada que a primeira vá pedir depois.",
      },
      {
        question: "Uma espera que nunca acaba não gera `deadlock detected`. O que pode ser?",
        answer:
          "Um círculo que passa fora do banco, como uma conexão esperando outra no agrupador ou uma trava do próprio programa. O banco só enxerga as esperas dele.",
      },
    ],
  }),
  defineTopic("bd-disputa-pela-linha", {
    summary:
      "O último tambor disputado por muita gente: cinco técnicas para não vender duas vezes, a fila de tarefas em tabela, a linha quente e um mesmo teste de carga que mede quantos passaram a mais e quantos foram recusados.",
    why: "Conferir se há estoque e depois gravar parece certo, e passa em todo teste feito por uma pessoa. Com cinquenta ao mesmo tempo, vende o que não existe. Só um teste de carga mostra a diferença entre o que parece correto e o que é, e qual das soluções custa menos no seu caso.",
    subtopics: [
      {
        id: "bd-disputa-pela-linha--o-teste-primeiro",
        text: "Monte a prova antes da solução: 10 unidades, 50 clientes, 4 tentativas cada, com `pgbench -U postgres -n -f venda.sql -c 50 -j 4 -t 4 mel` dentro do contêiner, e conte vendas e o que restou. No arquivo, `SELECT restam AS r FROM estoque WHERE id = 1 \\gset` guarda o valor lido em `:r`, e `\\if :r > 0` até `\\endif` cerca a gravação. Aqui, a versão ingênua (ler, pausar, gravar) registrou 200 vendas com 10 unidades e ainda deixou estoque 6, numa medida feita aqui",
      },
      {
        id: "bd-disputa-pela-linha--uma-instrucao",
        text: "Condição e gravação juntas: `UPDATE estoque SET restam = restam - 1 WHERE id = 1 AND restam > 0 RETURNING id`, e a venda só entra se voltou linha. Deu 10 vendas e estoque 0. É a mais curta quando a regra cabe no `WHERE`; um `CHECK (restam >= 0)` fica como rede",
      },
      {
        id: "bd-disputa-pela-linha--numero-de-versao",
        text: "Ler o estoque com a versão e gravar `WHERE versao = lida`: quem perde a corrida recebe zero linhas. Aqui saíram só 5 vendas e sobraram 5: nenhuma a mais, mas quem perdeu foi recusado sem estoque esgotado. Sem repetição no programa, esta técnica nega venda que podia acontecer",
      },
      {
        id: "bd-disputa-pela-linha--travar-antes",
        text: "`SELECT restam ... FOR UPDATE` faz a fila na leitura: quem chega espera e lê o valor novo. Deu 10 vendas exatas. Serve quando a decisão depende de várias leituras ou de cálculo no programa, e exige transação curta, sob pena de virar o gargalo",
      },
      {
        id: "bd-disputa-pela-linha--trava-com-nome",
        text: '`pg_advisory_xact_lock(chave)` trava um número que só tem significado para o seu programa, liberado no fim da transação. Peça a trava num comando e leia no seguinte, em `READ COMMITTED`: na mesma instrução, ou em `REPEATABLE READ`, a leitura usa uma foto anterior à espera, e no ensaio dois fechamentos passaram. Útil quando não há linha para travar, como "o fechamento da safra". Quem não pede a trava passa direto: a disciplina é sua, não do banco',
      },
      {
        id: "bd-disputa-pela-linha--restricao-como-juiz",
        text: "Quando cada unidade é distinta, deixe o índice único decidir: `INSERT INTO venda_u (tambor) VALUES (...) ON CONFLICT DO NOTHING`. Cada tambor sai no máximo uma vez, sem leitura prévia nem espera longa. É a garantia mais difícil de burlar, porque vale para qualquer programa",
      },
      {
        id: "bd-disputa-pela-linha--fila-em-tabela",
        text: "Vários trabalhadores pegando tarefas: `SELECT id FROM fila WHERE NOT feita ORDER BY id LIMIT 1 FOR UPDATE SKIP LOCKED` dá a cada um uma diferente, sem esperar. Se o trabalhador morre, a transação cai e a tarefa volta. Para trabalho longo, marque o dono e o prazo em vez de segurar a transação",
      },
      {
        id: "bd-disputa-pela-linha--linha-quente",
        text: "Uma linha atualizada por todos vira fila, por mais correta que seja a técnica. Dividir o total em várias linhas e somar (16 partes deram mais de quatro vezes a vazão no incremento, neste laboratório) ou acrescentar lançamentos e resumir depois muda o desenho. Meça antes, porque nem toda disputa justifica",
      },
      {
        id: "bd-disputa-pela-linha--escolher",
        text: "Compare no mesmo teste: vendas a mais (tem de ser zero), recusas indevidas, latência e o que o programa precisa fazer. Regra cabe no comando: uma instrução; unidade identificável: restrição única; decisão complexa: travar antes; várias linhas com regra entre elas: `SERIALIZABLE` com repetição",
      },
    ],
    tools: ["`pgbench` com roteiro próprio", "`psql`"],
    resources: [
      {
        kind: "documentacao",
        title: "PostgreSQL: SELECT e a cláusula de travamento",
        url: "https://www.postgresql.org/docs/current/sql-select.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: consistência garantida pelo programa",
        url: "https://www.postgresql.org/docs/current/applevel-consistency.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: travas explícitas e consultivas",
        url: "https://www.postgresql.org/docs/current/explicit-locking.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: pgbench",
        url: "https://www.postgresql.org/docs/current/pgbench.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça ao assistente que ataque a sua solução com uma intercalação específica, e não com argumentos. Só conta como prova o que o `pgbench` mostrar depois, na sua máquina.",
      prompt:
        "Vou te mostrar uma solução para não vender a mesma unidade de estoque duas vezes. Tente derrubá-la.\n\n```sql\n[comandos, na ordem]\n```\n\nIsolamento: [nível]. O programa repete em caso de erro: [sim ou não].\n\nApresente uma ordem de passos entre duas ou três sessões que produza venda a mais ou recusa indevida. Se não achar, diga qual garantia do banco impede e escreva o roteiro de `pgbench` que me convenceria, com o critério de aprovação escrito antes de rodar.",
    },
    challenge:
      "Implemente a versão ingênua e quatro correções, todas medidas pelo mesmo roteiro com 50 clientes. Monte depois uma fila de 100 tarefas com três trabalhadores e prove que nenhuma foi feita duas vezes, mesmo matando um no meio. Entregue roteiros, a tabela comparativa e a técnica que você escolheria.",
    mastery: [
      "Prova a corrida com carga concorrente antes de corrigir.",
      "Escolhe a técnica pelo formato da regra e mede o resultado.",
      "Distingue venda a mais de recusa indevida.",
      "Monta fila em tabela que sobrevive à morte do trabalhador.",
    ],
    selfCheck: [
      {
        question: "Por que um teste manual não pega a venda em dobro?",
        answer:
          "Porque a falha depende de outra sessão ler entre a sua leitura e a sua gravação, uma janela de milissegundos. Um teste com dezenas de clientes simultâneos, repetido, a torna visível.",
      },
      {
        question:
          "O número de versão impediu a venda a mais, mas recusou venda com estoque sobrando. O que falta?",
        answer:
          "Repetir: quem recebe zero linhas deve ler de novo e tentar outra vez, com limite. Sem isso, o conflito é tratado como falta de estoque, o que é informação errada.",
      },
      {
        question: "Quando `SKIP LOCKED` é errado?",
        answer:
          "Quando a consulta precisa ver todas as linhas, como um total ou um saldo. Ele ignora as travadas, o que é ótimo para distribuir tarefas e péssimo para responder quanto existe.",
      },
    ],
  }),
  defineTopic("bd-livro-de-lancamentos", {
    summary:
      "Registrar dinheiro e quantidade como um livro que só cresce: partidas que somam zero, estorno no lugar de correção, proibição de alterar, pedido repetido que não lança duas vezes, saldo em qualquer data e conferência com o de fora.",
    why: 'O apicultor pergunta por que o saldo dele é esse, e a resposta não pode ser "é o que está na coluna". Um saldo que se explica linha por linha resiste a erro de operador, a clique duplo e a dois caixas abertos, e deixa o passado como foi.',
    subtopics: [
      {
        id: "bd-livro-de-lancamentos--somado-ou-guardado",
        text: "Saldo guardado numa coluna é rápido e mudo: não diz de onde veio, e um `UPDATE` errado apaga a história. Saldo somado dos movimentos é explicável e fica mais lento com o tempo. Comece somando; guarde o atalho só quando medir a demora, e conferido contra a soma",
      },
      {
        id: "bd-livro-de-lancamentos--duas-pontas",
        text: "Cada lançamento tem ao menos duas linhas que somam zero: +12000 centavos para Zefa, -12000 para o estoque da cooperativa. Todo valor vem de algum lugar. `SELECT lancamento FROM movimento GROUP BY lancamento HAVING sum(centavos) <> 0` deve voltar vazio, sempre. Os valores são inventados",
      },
      {
        id: "bd-livro-de-lancamentos--estorno",
        text: "Erro não se apaga nem se corrige no lugar: lança-se o contrário, apontando o original, e depois o certo. O extrato mostra os três, o que explica por que o saldo mudou. Guarde quem lançou e o motivo, em campo próprio, e não no meio do texto do histórico",
      },
      {
        id: "bd-livro-de-lancamentos--proibir-alteracao",
        text: "Um gatilho `BEFORE UPDATE OR DELETE` que levanta erro, outro para `TRUNCATE` (por comando), e permissão de gravação só de inserir para o papel do programa. O dono da tabela ainda pode desligar o gatilho: a proteção vale contra engano e programa, e contra o administrador vale a auditoria",
      },
      {
        id: "bd-livro-de-lancamentos--nao-duas-vezes",
        text: "Cada pedido traz um identificador, com `UNIQUE (pedido, conta)`. Repetir com `ON CONFLICT (pedido, conta) DO NOTHING` não lança de novo, e `DO SELECT RETURNING` (desde a 19) devolve a linha já gravada, para responder igual ao segundo clique. Sem isso, a falha de rede vira pagamento dobrado",
      },
      {
        id: "bd-livro-de-lancamentos--saldo-em-qualquer-data",
        text: "Saldo em 31 de março é `SUM(centavos)` com `em < '2026-04-01 00:00-03'`: ponta aberta, para não perder o último dia, e fuso escrito, porque a sessão do laboratório está em UTC e, sem ele, o lançamento das 22h do dia 31 ficaria de fora. Decida qual data vale, a do fato ou a do registro, e guarde as duas. Lançamento atrasado muda o passado visto pela data do fato, nunca pela do registro",
      },
      {
        id: "bd-livro-de-lancamentos--fechar-o-periodo",
        text: "Fechar o mês é recusar lançamento com data dentro dele e guardar o saldo de abertura do seguinte. Ajuste de mês fechado entra no mês aberto, com referência. Um gatilho confere a data lendo a linha do mês com `FOR SHARE`; o fechamento, em `READ COMMITTED`, primeiro marca essa linha e só no comando seguinte soma. Sem a trava, aqui um lançamento aberto antes confirmou depois, e o saldo guardado ficou em 100 com soma real de 600. A reabertura, se existir, também fica registrada",
      },
      {
        id: "bd-livro-de-lancamentos--conferir-com-o-de-fora",
        text: "Compare periodicamente o livro com o extrato do banco ou a balança: some os dois por dia e liste o que só existe em um lado, ou difere. Diferença não se apaga: investiga-se, e o acerto é um lançamento com motivo. Ordene por data e por um número crescente, porque a hora sozinha empata",
      },
    ],
    tools: ["Gatilhos em PL/pgSQL", "Restrição única e `ON CONFLICT`", "`psql`"],
    resources: [
      {
        kind: "documentacao",
        title: "PostgreSQL: CREATE TRIGGER",
        url: "https://www.postgresql.org/docs/current/sql-createtrigger.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: restrições de tabela",
        url: "https://www.postgresql.org/docs/current/ddl-constraints.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: consistência garantida pelo programa",
        url: "https://www.postgresql.org/docs/current/applevel-consistency.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça ao assistente o papel de auditor desconfiado: ele descreve situações e você mostra a consulta que as explica. Regra contábil e fiscal fica fora, e quem decide nela é o profissional da área.",
      prompt:
        "Faça o papel de um cooperado desconfiado do extrato (dados inventados). Meu modelo de lançamentos:\n\n```sql\n[esquema, restrições e gatilhos]\n```\n\nApresente, uma de cada vez, situações difíceis: clique repetido, erro de digitação já fechado no mês, entrega lançada atrasada, dois caixas ao mesmo tempo. Para cada uma, peça a consulta ou o comando que eu usaria e critique apenas o que o esquema não garante. Não opine sobre regra contábil ou tributária.",
    },
    challenge:
      "Construa o livro com partidas que somam zero, bloqueio de alteração, identificador de pedido e fechamento de mês. Escreva um roteiro que tente quebrar cada proteção e mostre a recusa. Gere dez mil lançamentos, confira os saldos e reconcilie com uma planilha com três diferenças plantadas.",
    mastery: [
      "Modela movimentos que somam zero e prova por consulta.",
      "Corrige um erro com estorno, sem alterar o que existia.",
      "Impede a duplicação de um pedido repetido.",
      "Calcula o saldo em uma data e reconcilia com dado externo.",
    ],
    selfCheck: [
      {
        question: "Por que não basta um `UPDATE saldo SET valor = valor + 100`?",
        answer:
          "Porque resolve a concorrência mas não deixa rastro: não se sabe de onde veio cada valor, não há como estornar um item nem reconstruir o saldo de uma data passada.",
      },
      {
        question:
          "O mesmo pedido chegou duas vezes por falha de rede. Como o banco reage no desenho proposto?",
        answer:
          "A restrição única em pedido e conta recusa a segunda inserção, ou `ON CONFLICT` a ignora. O programa responde com o resultado já gravado, e o saldo não muda.",
      },
      {
        question: "Descobriu-se um erro em um mês fechado. O que fazer?",
        answer:
          "Lançar o ajuste no período aberto, com referência ao original e o motivo. Reabrir e editar apagaria o que já foi mostrado e conferido, e os relatórios passados deixariam de bater.",
      },
    ],
  }),
];
