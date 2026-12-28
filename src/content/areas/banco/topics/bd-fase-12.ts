import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const BD_FASE_12: Topic[] = [
  defineTopic("bd-quando-sair-do-relacional", {
    summary:
      "Decidir se um dado pede outro tipo de banco a partir das perguntas, do volume e de quem vai cuidar, medir num experimento curto e aceitar que a resposta seja ficar.",
    why: "Alguém propõe guardar as leituras das balanças em um banco de documentos porque é moderno. Depois de um ano, a cooperativa tem dois bancos, duas cópias de segurança, dois alarmes e um relatório que junta os dois em uma planilha. Cada banco novo se paga todos os meses, inclusive de madrugada. A decisão boa começa por uma pergunta que o banco atual não responde, e medida, não por uma família de produto.",
    subtopics: [
      {
        id: "bd-quando-sair-do-relacional--pelas-perguntas",
        text: "Começar pelas perguntas: listar as dez consultas e as gravações, com frequência, prazo aceitável e tamanho em um ano. Se nenhuma estoura o prazo com índice, partição e réplica bem feitos, não há problema a resolver. Nome de produto entra por último",
      },
      {
        id: "bd-quando-sair-do-relacional--o-que-se-troca",
        text: "O que cada família troca: documento junta o que se lê junto e perde junção e regra entre documentos; chave e valor é rápido por chave e não pergunta por conteúdo; coluna larga escreve muito e só responde a pergunta para a qual foi desenhada; grafo percorre ligações e complica o resto",
      },
      {
        id: "bd-quando-sair-do-relacional--o-que-ja-ha",
        text: "O que o PostgreSQL já faz: `jsonb` com índice, busca por palavra, coordenada e área com PostGIS, vetor com pgvector e fila em tabela com `FOR UPDATE SKIP LOCKED`. Cada um tem teto, e o experimento serve para achar o seu. Extensão também precisa existir na versão e no provedor",
      },
      {
        id: "bd-quando-sair-do-relacional--custo-de-dois",
        text: "O custo do segundo banco: cópia e restauração próprias, atualização, permissão, monitoração, quem conhece, e o mais caro, manter os dois de acordo. Se o mesmo fato vive nos dois, escreva qual é a origem, como o outro se atualiza, o atraso aceito e a consulta que acha divergência",
      },
      {
        id: "bd-quando-sair-do-relacional--licenca",
        text: "Licença muda e muda o que se pode fazer: o MongoDB usa a SSPL, que não é reconhecida como aberta; o Redis, a partir da versão 8, oferece três à escolha, uma delas a AGPLv3; o Valkey nasceu como continuação com licença BSD. Leia a da versão que vai instalar",
      },
      {
        id: "bd-quando-sair-do-relacional--quem-cuida",
        text: "Quem atende às três da manhã: há na equipe quem leia o registro, restaure e saiba o que se perde numa queda? Serviço gerenciado assume parte, não o desenho das chaves nem a conferência. Se a resposta é uma pessoa só, o custo inclui as férias dela",
      },
      {
        id: "bd-quando-sair-do-relacional--experimento",
        text: "Experimento de uma semana, com critério escrito antes que reprova: dado do tamanho previsto, as consultas principais, uma queda forçada, uma restauração e o esforço de gravar a divergência. Compare com o PostgreSQL bem ajustado, e não com o mal cuidado",
      },
      {
        id: "bd-quando-sair-do-relacional--decisao-escrita",
        text: "Decisão escrita em uma página: o problema medido, as alternativas, a escolha, o que se perde e o gatilho para rever (volume, prazo estourado, equipe). Dizer não também se registra, ou a proposta volta em seis meses sem a memória do porquê",
      },
    ],
    tools: ["jsonb", "PostGIS", "pgvector", "registro de decisão (ADR)"],
    resources: [
      {
        kind: "documentacao",
        title: "MongoDB: princípios de modelagem de dados",
        url: "https://www.mongodb.com/docs/manual/data-modeling/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Amazon DynamoDB: como desenhar para um banco de chave e valor",
        url: "https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/bp-general-nosql-design.html",
        free: true,
        lang: "en",
        note: "Bom para ver o que muda quando as perguntas precisam ser conhecidas antes.",
      },
      {
        kind: "documentacao",
        title: "Redis: os tipos de dado",
        url: "https://redis.io/docs/latest/develop/data-types/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Registros de decisão de arquitetura: o formato",
        url: "https://adr.github.io/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Assistente tende a concordar com a tecnologia que você cita. Descreva o problema sem nomear produto, peça a solução mais simples primeiro e só depois pergunte sobre o que você pensava usar.",
      prompt:
        "Sem sugerir produto ainda. Meu problema: [o que se grava, quanto por dia, o que se pergunta, prazo de resposta, quanto tempo se guarda, quem cuida]. Hoje uso PostgreSQL [versão] e a medida que me preocupa é [cole].\n\nPrimeiro diga o que dá para tentar no que já existe e como medir se bastou. Depois, se ainda faltar, compare duas famílias de banco pelo que se perde em cada uma e pelo trabalho de operar. Termine com um experimento de uma semana e o resultado que me faria desistir.",
    },
    challenge:
      "Escolha uma dor do caso (as leituras das balanças ou o laudo com campos variados). Escreva as perguntas, o volume de um ano e o critério de reprovação. Resolva primeiro no PostgreSQL e meça; depois resolva num segundo banco, com o mesmo dado, derrube os dois e restaure. Entregue a página de decisão, com o custo de operar o segundo e o que faria você mudar de ideia. Ficar é resposta válida.",
    mastery: [
      "Parte de perguntas e volume medidos, e não do produto.",
      "Diz o que se perde em cada família antes de falar do que se ganha.",
      "Escreve como dois bancos se mantêm de acordo e como se percebe que não.",
      "Registra a decisão com o critério de revisão.",
    ],
    selfCheck: [
      {
        question: "A consulta está lenta e propõem um banco de documentos. O que você pede antes?",
        answer:
          "O plano da consulta, o volume e o que já foi tentado. Lentidão sozinha não diz qual família de banco falta: pode ser índice, estatística ou um resumo que não existe. Se a pergunta junta várias coisas, o documento pode piorá-la. Só depois de esgotado o atual, com medida, a troca entra em pauta.",
      },
      {
        question: "Cache em memória ao lado do banco é um segundo banco?",
        answer:
          "Para o custo, sim: precisa de memória, alarme, atualização e uma regra para quando diverge. Ele é mais leve que um segundo banco de origem porque pode ser apagado e refeito. Se algo só existe nele, deixou de ser cache, e aí a pergunta sobre o que se perde na queda passa a valer.",
      },
    ],
  }),

  defineTopic("bd-modelar-documento", {
    summary:
      "Remodelar o caso da cooperativa em documentos do MongoDB, partindo do que se lê junto: embutir ou apontar, conferir a forma, consultar, indexar e saber o que a escrita confirmada garante.",
    why: "Um banco de documentos aceita quase qualquer coisa. No ensaio feito aqui, um cadastro com o campo escrito `nme` e a lista de entregas virada em texto entrou sem reclamar. A liberdade é útil quando os registros variam de verdade, e vira dívida quando cada programa inventa o seu formato. Modelar documento é decidir o que mora junto, sabendo qual pergunta ficou cara.",
    subtopics: [
      {
        id: "bd-modelar-documento--partir-da-leitura",
        text: "Partir da leitura: o que a tela ou o relatório abre junto mora no mesmo documento. A ficha do apicultor com as entregas da safra sai de uma busca. A pergunta que atravessa os documentos (total por florada) passa a percorrer todos, e precisa de índice ou de resumo",
      },
      {
        id: "bd-modelar-documento--embutir-ou-apontar",
        text: "Embutir quando o filho pertence ao pai e é lido com ele; apontar (guardar o `_id`) quando é lido sozinho, muda por conta própria ou é compartilhado. A junção no servidor existe (`$lookup`), mas quem a usa em toda consulta está modelando relacional num banco sem chave estrangeira",
      },
      {
        id: "bd-modelar-documento--lista-sem-fim",
        text: "Lista que cresce sem fim (leituras de balança dentro da colmeia) engorda o documento, reescreve muito e bate no limite de 16 MB. Corte por período: um documento por colmeia e por dia, ou coleção separada apontando para a colmeia. Pergunte o tamanho daqui a cinco anos",
      },
      {
        id: "bd-modelar-documento--dado-repetido",
        text: "O mesmo dado em dois documentos (nome do apicultor dentro de cada lote) acelera a leitura e cria o problema de corrigir: diga qual é a origem, quem propaga e o que acontece se parar no meio. Valor que é fotografia do momento, como o preço pago, pode e deve ficar copiado",
      },
      {
        id: "bd-modelar-documento--regra-de-forma",
        text: "Regra no banco: um validador `$jsonSchema` na coleção exige campos e tipos, e o erro passa a ser `Document failed validation`. Sem ele, a conferência fica em cada programa. Ela vale por documento; não há referência entre coleções que o banco garanta",
      },
      {
        id: "bd-modelar-documento--consulta-e-indice",
        text: "Consulta em etapas (`aggregate`): filtrar cedo, `$unwind` abre a lista, `$group` soma. Índice composto segue a ordem igualdade, ordenação e faixa; índice sobre campo de lista vira um por elemento (multikey). Confira com `explain()` se a consulta o usou",
      },
      {
        id: "bd-modelar-documento--confirmacao",
        text: "Confirmação: `writeConcern` diz quantos membros precisam ter a escrita; no laboratório o padrão foi `majority` e a leitura, `local`, que pode devolver dado ainda não confirmado pela maioria. Decida por operação, e teste com um membro fora",
      },
      {
        id: "bd-modelar-documento--transacao",
        text: "Gravação em um documento é atômica. Transação entre vários existe, em conjunto de réplicas ou fragmentado, e custa mais; fora dela, quem lê não vê o que não foi confirmado. Precisar dela em toda operação é sinal de que o documento está cortado no lugar errado",
      },
      {
        id: "bd-modelar-documento--dois-modelos",
        text: "O mesmo caso nos dois: dez perguntas (ficha do apicultor, total por florada, tambores sem laudo, correção de nome, preço na data e outras), cada uma escrita em SQL e em `aggregate`, com o que ficou mais simples, mais caro ou dependente do programa. É essa tabela que decide",
      },
    ],
    tools: ["mongosh", "$jsonSchema", "aggregate", "explain()"],
    resources: [
      {
        kind: "documentacao",
        title: "MongoDB: modelagem de dados",
        url: "https://www.mongodb.com/docs/manual/data-modeling/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "MongoDB: transações",
        url: "https://www.mongodb.com/docs/manual/core/transactions/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "MongoDB: read concern",
        url: "https://www.mongodb.com/docs/manual/reference/read-concern/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "MongoDB: a licença SSPL e o que ela exige",
        url: "https://www.mongodb.com/legal/licensing/server-side-public-license",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça dois desenhos de documento opostos para as mesmas perguntas e faça o assistente dizer qual consulta cada um estraga. O desenho escolhido se valida com dado gerado e `explain()`.",
      prompt:
        "Estas são as tabelas de um sistema (sem dados) e as dez perguntas que ele responde, com a frequência:\n\n[cole]\n\nProponha dois desenhos de documento para MongoDB, um que embute mais e outro que aponta mais. Para cada pergunta, escreva a consulta nos dois e diga quantos documentos ela lê e que índice pede. Aponte onde o mesmo dado se repete, quem o corrige e qual documento pode crescer sem limite. Não afirme desempenho sem medida, e pergunte o volume esperado se ele não estiver na lista.",
    },
    challenge:
      "Num MongoDB em contêiner sem porta publicada, grave o caso em documentos, com validador, e gere alguns milhares de entregas. Responda as dez perguntas e guarde o `explain()` das três mais usadas, antes e depois do índice. Provoque: um documento mal escrito sem validador e com ele, e uma correção de nome que falha no meio. Entregue a tabela de comparação com o modelo relacional e a recomendação.",
    mastery: [
      "Decide entre embutir e apontar pela leitura e pelo crescimento.",
      "Impede documento fora de forma por regra no banco.",
      "Lê um `explain()` e cria o índice que a consulta pede.",
      "Diz o que cada combinação de confirmação de escrita e leitura deixa passar.",
    ],
    selfCheck: [
      {
        question: "Embutir todas as entregas dentro do apicultor é uma boa ideia?",
        answer:
          "Depende do crescimento e do que se pergunta. Para poucas entregas lidas com a ficha, sim. Se acumulam por muitos anos, o documento cresce sem parar, cada acréscimo o reescreve e a pergunta por florada precisa abrir todos. Um documento por apicultor e safra, ou coleção separada, evita os dois problemas.",
      },
      {
        question: "Por que um sistema sem esquema declarado ainda tem esquema?",
        answer:
          "Porque o programa que lê espera certos campos e tipos. Sem regra no banco, a expectativa fica espalhada no código e os documentos antigos convivem com os novos. Quem muda o formato precisa decidir se converte os velhos ou ensina a ler os dois, como numa migração.",
      },
    ],
  }),

  defineTopic("bd-chave-e-valor", {
    summary:
      "Usar Redis ou Valkey sabendo o que cada tipo resolve, como o prazo e o limite de memória apagam dados e quanto se perde quando o processo cai.",
    why: "Um banco em memória responde rápido e esquece com a mesma facilidade. No ensaio feito aqui, com a configuração que vem de fábrica, matar o processo depois de uma foto fez sumir tudo o que veio depois. Ligar o registro de gravações por comando também sumiu no reinício, porque a mudança não tinha sido escrita no arquivo. Antes de guardar algo ali, decida se ele pode desaparecer.",
    subtopics: [
      {
        id: "bd-chave-e-valor--nome-da-chave",
        text: "O nome da chave é o modelo: `sessao:123`, `contador:entregas:2026`, `tambor:picos:2026:4`. Não há busca por valor, e varrer todas as chaves com `KEYS` trava o servidor: use `SCAN`, e mantenha um conjunto que sirva de índice quando precisar listar",
      },
      {
        id: "bd-chave-e-valor--tipos",
        text: "Estruturas prontas: texto e contador (`INCR`), hash para campos, lista, conjunto e conjunto ordenado para ranking (`ZADD`, `ZREVRANGE`). Cada comando é atômico, o que resolve o contador disputado sem trava. Escolha pela operação que o caso faz, e não pelo formato do dado",
      },
      {
        id: "bd-chave-e-valor--prazo",
        text: "Prazo: `SET chave valor EX 60` e `TTL` para conferir. A armadilha: um `SET` simples por cima apaga o prazo (`TTL` passa a `-1`); para manter, `KEEPTTL`. Chave vencida some quando é lida ou numa varredura do servidor, e não no segundo exato",
      },
      {
        id: "bd-chave-e-valor--memoria-cheia",
        text: "Memória cheia: `maxmemory` vem como zero (sem limite) e a política como `noeviction`. Ao bater o limite assim, gravações falham com `OOM command not allowed`. `allkeys-lru` ou `allkeys-lfu` apagam o menos usado; `volatile-*` só as com prazo. Cache e dado permanente no mesmo servidor não combinam",
      },
      {
        id: "bd-chave-e-valor--foto-e-registro",
        text: "Duas formas de sobreviver: foto periódica (RDB), de fábrica no Valkey, perde o que veio depois da última; registro de comandos (AOF), vem desligado, e com `appendfsync everysec` pode perder cerca de um segundo. `CONFIG SET` vale só até o reinício: grave no arquivo de configuração (`CONFIG REWRITE`). Contêiner da imagem oficial sobe sem arquivo, e o comando responde `ERR The server is running without a config file`: crie um `valkey.conf` na pasta de dados e passe o caminho dele na partida",
      },
      {
        id: "bd-chave-e-valor--replica",
        text: "A replicação é assíncrona: o primário responde `OK` antes de a réplica ter. `WAIT` pede confirmação de cópias e reduz a janela, sem transformar o conjunto em um sistema de consistência forte. Uma troca de primário pode descartar o que foi confirmado ao programa",
      },
      {
        id: "bd-chave-e-valor--varias-de-uma-vez",
        text: "`MULTI` e `EXEC` rodam o bloco sem intercalar outros, mas não desfazem: um comando que falha no meio deixa os outros aplicados (um `INCR` sobre texto deu erro e o `SET` seguinte entrou). `WATCH` cancela o bloco se a chave vigiada mudou. Script no servidor é a alternativa para decidir e gravar juntos",
      },
      {
        id: "bd-chave-e-valor--trava-distribuida",
        text: "Trava por chave com prazo engana quando o dono pausa: o prazo vence, outro pega a trava e os dois gravam. A documentação discute a falha com réplica assíncrona e sugere algoritmo próprio. Onde a exclusão mútua importa, o recurso protegido precisa recusar o atrasado, por número crescente ou restrição no banco",
      },
      {
        id: "bd-chave-e-valor--cache-ou-banco",
        text: "Cache é o que se refaz da origem; banco é o que não se refaz. Para banco: registro ligado, cópia testada, política sem expulsão e réplica vigiada. Redis traz três licenças à escolha a partir da 8 (uma é a AGPLv3); Valkey é BSD. Confira a versão que vai usar",
      },
    ],
    tools: ["valkey-cli", "redis-cli", "CONFIG", "INFO"],
    resources: [
      {
        kind: "documentacao",
        title: "Redis: persistência com foto e registro",
        url: "https://redis.io/docs/latest/operate/oss_and_stack/management/persistence/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Redis: o que sai quando a memória enche",
        url: "https://redis.io/docs/latest/develop/reference/eviction/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Valkey: persistência",
        url: "https://valkey.io/topics/persistence/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Redis: trava distribuída e os seus limites",
        url: "https://redis.io/docs/latest/develop/clients/patterns/distributed-locks/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Dê ao assistente a lista do que está nas chaves e pergunte o que some em cada falha. Confirme derrubando o contêiner: perda se mede com o dado que você gravou, não com a explicação.",
      prompt:
        "Guardo em [Redis ou Valkey, versão] o seguinte: [lista de chaves, quem grava, se dá para refazer]. Configuração: [save, appendonly, appendfsync, maxmemory, política, réplica].\n\nPara cada grupo de chaves, diga o que se perde se o processo morrer, se a máquina cair, se a memória encher e se a réplica assumir. Para cada resposta, o comando de laboratório que comprova. Depois proponha a menor mudança que atende o que não pode sumir, dizendo o que ela custa.",
    },
    challenge:
      "Num Valkey ou Redis em contêiner sem porta publicada, grave contadores e um ranking. Mate o processo com `docker kill` em três configurações (de fábrica, registro ligado só em execução, registro gravado no arquivo) e conte o que voltou em cada uma. Depois limite a memória e provoque `OOM` e a expulsão. Entregue a tabela e a decisão, chave por chave, entre cache e banco.",
    mastery: [
      "Escolhe o tipo pela operação e dá nome de chave que se entende.",
      "Prevê o que sobrevive a uma queda em cada configuração.",
      "Configura o limite de memória e a política conforme o uso.",
      "Explica por que a trava com prazo não basta sozinha.",
    ],
    selfCheck: [
      {
        question:
          "Ligaram o registro com `CONFIG SET appendonly yes` e, um mês depois, a máquina reiniciou. O que pode ter acontecido?",
        answer:
          "Se a mudança não foi escrita no arquivo de configuração, o servidor subiu com o registro desligado, carregou a última foto e ignorou o que o registro tinha. No laboratório foi exatamente assim. Por isso se grava a configuração, se confere depois do reinício e se ensaia a queda.",
      },
      {
        question: "O `MULTI` é uma transação como a do PostgreSQL?",
        answer:
          "Não. Ele garante que os comandos rodam juntos, sem outro cliente no meio, mas não desfaz os que já rodaram quando um falha, nem há nível de isolamento a escolher. Erro de sintaxe ao enfileirar descarta o bloco; erro na execução, não.",
      },
    ],
  }),

  defineTopic("bd-coluna-larga", {
    summary:
      "Desenhar no Cassandra uma tabela para cada pergunta, escolher chave que espalha e chave que ordena, acertar a consistência por operação e conviver com as marcas de exclusão.",
    why: "O Cassandra recusa consultas que o PostgreSQL atenderia devagar: sem a chave de partição nem um índice na coluna, ele diz não. Isso é parte do trato. Quem leva para lá o modelo relacional descobre que não há junção, que ordenar só vale pela chave e que gravar duas vezes a mesma chave não é erro, é substituição. Em troca, grava muito e espalha por várias máquinas, coisa de que a cooperativa deste caso não precisa.",
    subtopics: [
      {
        id: "bd-coluna-larga--uma-por-pergunta",
        text: "Uma tabela por pergunta: `pesagem_por_colmeia_dia` para o dia de uma colmeia, outra para as últimas leituras de um apiário. O dado se repete de propósito, e o programa grava em todas. Pergunta nova costuma pedir tabela nova e carga do passado",
      },
      {
        id: "bd-coluna-larga--chave",
        text: "`PRIMARY KEY ((colmeia, dia), lido_em)`: o que está no primeiro parêntese é a chave de partição, que decide a máquina; o resto ordena dentro dela. `CLUSTERING ORDER BY (lido_em DESC)` deixa a leitura mais recente na frente, e `LIMIT 1` a entrega",
      },
      {
        id: "bd-coluna-larga--pedaco",
        text: "Partição grande demais (todas as leituras de uma colmeia por anos) e partição quente (todo mundo lendo o mesmo dia) são os dois estragos. Acrescente o dia ou a semana à chave, calcule linhas e bytes por partição antes e olhe os maiores depois",
      },
      {
        id: "bd-coluna-larga--o-que-recusa",
        text: "Filtrar por coluna fora da chave, sem índice, é recusado e sugere `ALLOW FILTERING`, que varre e não serve como solução. A 5.0 aceita índice nessa coluna (`CREATE INDEX ... USING 'sai'`), útil junto da partição: sem ela, a pergunta ainda vai a muitas máquinas. `ORDER BY` só nas colunas de ordenação; não há junção. Agregação grande percorre muitas máquinas: resuma na gravação ou mande o volume para outra ferramenta",
      },
      {
        id: "bd-coluna-larga--gravar-e-substituir",
        text: "Gravar com a chave que já existe substitui, sem erro: não há restrição única a avisar a duplicata. Quando isso importa, a leitura antes com condição (`IF NOT EXISTS`) resolve e custa várias voltas na rede. O programa precisa ser idempotente por desenho",
      },
      {
        id: "bd-coluna-larga--consistencia",
        text: "Cada dado tem `N` cópias; `W` respondem à gravação e `R` à leitura. Com `R + W > N` a leitura encontra ao menos uma cópia com a última gravação confirmada: com três cópias, `QUORUM` nos dois (dois e dois). `ONE` responde mais rápido e pode devolver o antigo",
      },
      {
        id: "bd-coluna-larga--conta-de-nos",
        text: "A conta por maioria: com três cópias, a maioria é duas e uma cópia fora não para nada; com duas fora, `QUORUM` falha e `ONE` segue, com risco de ler antigo. Em vários centros de dados há o nível local, que evita esperar o centro distante. Escolha por operação e escreva o motivo",
      },
      {
        id: "bd-coluna-larga--marcas",
        text: "Apagar grava uma marca (tombstone), porque uma cópia que perdeu o aviso ressuscitaria o dado. A marca fica `gc_grace_seconds` (864.000, ou dez dias, de fábrica) antes de poder sair. Se um nó ficar fora mais que isso sem reparo, o apagado volta. Fila em tabela, que apaga o tempo todo, sofre",
      },
      {
        id: "bd-coluna-larga--arrumacao",
        text: "A gravação vai para a memória e um registro, e depois para arquivos imutáveis; a compactação os junta e descarta versões velhas, com estratégias para escrita, leitura ou dado com prazo. Precisa de disco livre. Quando o volume cabe em um servidor relacional com partição, este modelo não se paga",
      },
    ],
    tools: ["cqlsh", "CONSISTENCY", "nodetool"],
    resources: [
      {
        kind: "documentacao",
        title: "Cassandra: modelagem de dados",
        url: "https://cassandra.apache.org/doc/latest/cassandra/developing/data-modeling/index.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Cassandra: cópias e níveis de consistência",
        url: "https://cassandra.apache.org/doc/latest/cassandra/architecture/dynamo.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Cassandra: compactação e marcas de exclusão",
        url: "https://cassandra.apache.org/doc/latest/cassandra/managing/operating/compaction/index.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Liste as perguntas e peça a chave de cada tabela, com a conta de linhas por partição. Refaça a conta você mesmo: é nela que o assistente mais erra sem perceber.",
      prompt:
        "Perguntas que o sistema faz, com frequência e volume esperado: [liste]. Gravações por segundo: [número]. Máquinas e cópias: [números].\n\nPara cada pergunta, escreva o CREATE TABLE do Cassandra com a justificativa da chave de partição e da ordem. Mostre a conta de linhas e bytes por partição em um ano. Diga o que o programa passa a precisar garantir, o nível de consistência por operação e onde as marcas de exclusão atrapalham. Se o volume couber num banco relacional, diga.",
    },
    challenge:
      "Num Cassandra de um nó em contêiner sem porta publicada (dê pouca memória ao processo Java), crie duas tabelas para duas perguntas sobre as balanças. Provoque as recusas: filtro fora da chave e ordenação por outra coluna. Grave duas vezes a mesma chave e apague uma linha. Calcule o tamanho da maior partição em cinco anos com duas chaves diferentes. Escreva o que mudaria com três nós e `QUORUM`, sem afirmar o que não testou.",
    mastery: [
      "Desenha a chave a partir da pergunta e calcula o tamanho da partição.",
      "Explica `R + W > N` com um exemplo de falha.",
      "Diz por que apagar não apaga na hora e o que pode voltar.",
      "Reconhece quando o caso não justifica o produto.",
    ],
    selfCheck: [
      {
        question:
          "Com três cópias, gravar em `ONE` e ler em `ONE` é seguro para o saldo do cooperado?",
        answer:
          "Não. A leitura pode cair numa cópia que ainda não recebeu a gravação, e `1 + 1` não passa de 3. Para ler o que se acabou de gravar, use maioria nos dois lados. E mesmo assim, decidir e gravar saldo pede transação leve ou outro banco.",
      },
      {
        question:
          "O `SELECT` sem a chave de partição foi recusado. Basta acrescentar `ALLOW FILTERING`?",
        answer:
          "Só se o resultado for pequeno e raro. A consulta passa a ler muitas partições em muitas máquinas e jogar fora o que não serve, com tempo que cresce com o total de dados. O caminho é uma tabela desenhada para aquela pergunta.",
      },
    ],
  }),

  defineTopic("bd-perguntas-de-caminho", {
    summary:
      "Modelar a origem dos lotes como grafo no Neo4j, comparar com a recursão em SQL e decidir, pela pergunta, se a ligação merece um banco próprio.",
    why: "De que colmeias veio o mel deste pote? É uma pergunta de caminho: lote feito de lotes, sem número fixo de passos. A recursão em SQL responde, e a consulta fica difícil quando se quer o caminho mais curto entre dois pontos, ciclos ou vários tipos de ligação. Antes de levar tudo para um banco de grafo, é preciso medir os dois com o mesmo dado.",
    subtopics: [
      {
        id: "bd-perguntas-de-caminho--quais-perguntas",
        text: "Perguntas que a recursão responde mal: o caminho mais curto entre duas coisas, vizinhos dos vizinhos com vários tipos de ligação, padrão em forma de anel. Pergunta de pai para filho em uma árvore rasa ela responde bem, e com menos um banco para cuidar",
      },
      {
        id: "bd-perguntas-de-caminho--nos-e-ligacoes",
        text: "Nó é a coisa (lote, colmeia), ligação tem direção e tipo (`FEITO_DE`) e os dois podem ter propriedade (quilos na ligação). Vira nó o que se quer alcançar a partir de outros ou que tem ligações próprias; o que só se lê junto é propriedade",
      },
      {
        id: "bd-perguntas-de-caminho--desenho-na-consulta",
        text: "Cypher escreve o desenho: `MATCH (l:Lote {id:19999})-[:FEITO_DE*1..]->(o) RETURN o.id` segue a ligação quantas vezes precisar, e `SHORTEST 1` pede o caminho mais curto. Limite a profundidade e o tipo: um padrão aberto percorre o grafo inteiro",
      },
      {
        id: "bd-perguntas-de-caminho--ciclo-e-repeticao",
        text: "Ciclo e repetição: dentro de um mesmo padrão, o Cypher não passa duas vezes pela mesma ligação, o que impede voltar sem fim, mas não impede contar a mesma origem por vários caminhos. Na recursão em SQL a proteção é sua (`CYCLE`, ou a lista do caminho). Decida se a resposta é o conjunto de origens ou a lista de caminhos",
      },
      {
        id: "bd-perguntas-de-caminho--no-lotado",
        text: "Um nó com ligação demais (o entreposto ligado a todos os tambores) faz toda travessia que passa por ele explodir. Modele o que filtra como propriedade indexada, ou divida por período. Índice acha o ponto de partida; o resto do caminho segue ligações",
      },
      {
        id: "bd-perguntas-de-caminho--mesmo-rastro",
        text: "O mesmo rastro nos dois: 20 mil lotes em forma de árvore, subir da folha até a origem. A recursão em SQL, com índice, respondeu em menos de 1 ms lendo 22 páginas, e o grafo achou a mesma origem em sete passos, com 17 acessos ao armazenamento, mas a primeira execução, que monta o plano, passou de meio segundo. Nesse volume e nesse desenho, não há ganho a buscar",
      },
      {
        id: "bd-perguntas-de-caminho--quando-basta",
        text: "A tabela de ligação basta quando há poucos tipos, profundidade conhecida e as perguntas saem de um ponto. O grafo ganha quando a pergunta é o caminho, muda toda hora e envolve muitos tipos. Meça com o desenho real, inclusive com o nó lotado",
      },
      {
        id: "bd-perguntas-de-caminho--dois-de-acordo",
        text: "Se o grafo é cópia do relacional, decida o sentido (o relacional manda), como levar as mudanças, o atraso aceito e a consulta que compara contagens. Restrição de unicidade no Neo4j antes da carga evita nó duplicado, e a carga precisa poder rodar duas vezes",
      },
    ],
    tools: ["cypher-shell", "Cypher", "PROFILE", "WITH RECURSIVE"],
    resources: [
      {
        kind: "documentacao",
        title: "Neo4j: introdução à modelagem de grafos",
        url: "https://neo4j.com/docs/getting-started/data-modeling/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Neo4j: manual do Cypher",
        url: "https://neo4j.com/docs/cypher-manual/current/introduction/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: consultas com WITH RECURSIVE",
        url: "https://www.postgresql.org/docs/current/queries-with.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça a mesma pergunta em SQL recursivo e em Cypher, e compare as respostas em um caso pequeno que você desenhou à mão. Diferença entre os dois resultados é erro de um deles, achado cedo.",
      prompt:
        "Estas são as tabelas de ligação (sem dados) e as perguntas de caminho: [cole]. Volume: [nós, ligações, profundidade típica e maior número de ligações de um nó].\n\nEscreva cada pergunta em SQL com WITH RECURSIVE e em Cypher. Diga como cada uma trata ciclo, profundidade e o nó com muitas ligações. Depois diga quais perguntas justificam um banco de grafo e qual medida me faria mudar. Não presuma que o grafo é mais rápido: se faltar número de ligações ou profundidade, pergunte antes de opinar.",
    },
    challenge:
      "Gere uma árvore de lotes com alguns milhares de nós no PostgreSQL e no Neo4j (contêiner sem porta publicada). Responda três perguntas nos dois: origem de um lote, o que saiu de um lote e o caminho mais curto entre dois. Compare com o resultado esperado em um caso desenhado à mão, meça com `EXPLAIN` e `PROFILE`, e crie um nó muito ligado. Termine dizendo se a cooperativa precisa do grafo.",
    mastery: [
      "Decide o que é nó, ligação e propriedade pelas perguntas.",
      "Escreve a mesma travessia em Cypher e em SQL com limite.",
      "Reconhece o nó que faz a consulta explodir.",
      "Sustenta com medida a decisão de ter ou não um segundo banco.",
    ],
    selfCheck: [
      {
        question: "O rastro de três níveis é lento no PostgreSQL. Grafo resolve?",
        answer:
          "Antes, confira o índice na coluna por onde a recursão entra e o plano. Três níveis costumam ser poucas buscas. Se for o índice que falta, o grafo resolveria a um preço muito maior. Se a pergunta real é explorar ligações de vários tipos sem ponto fixo, aí há conversa.",
      },
      {
        question: "Onde a propriedade `florada` deve ficar, no nó ou na ligação?",
        answer:
          "No nó do lote, se descreve o lote em si. Fica na ligação o que só existe na relação entre dois, como quantos quilos de um entraram no outro. Se a pergunta for começar por florada, um índice nessa propriedade acha os pontos de partida.",
      },
    ],
  }),

  defineTopic("bd-serie-mapa-e-vetor", {
    summary:
      "Operar três extensões que cobrem leituras no tempo, coordenadas e vetores dentro do PostgreSQL: resumir e vencer, medir distância certa, indexar o aproximado e medir o que ele perde.",
    why: "Balança gravando a cada minuto, apiário com coordenada e, um dia, busca de laudo por semelhança. Cada um já teve quem propusesse um banco só para ele. Muitas vezes a extensão do banco que já existe basta, com a mesma cópia e a mesma permissão. Só que ela também precisa existir na versão nova, ser medida e ser cuidada, e o índice de vetor devolve resposta incompleta sem dar erro.",
    subtopics: [
      {
        id: "bd-serie-mapa-e-vetor--resumir-e-vencer",
        text: "Série no tempo: guardar o detalhe por pouco tempo e o resumo por muito. `date_bin('15 min', lido_em, ...)` e `date_trunc('hour', ...)` agrupam; o resumo vai para uma tabela própria antes de o mês detalhado ser destacado. Sem essa ordem, o mês some sem resumo",
      },
      {
        id: "bd-serie-mapa-e-vetor--buraco-e-atraso",
        text: "Buraco e atraso: hora sem leitura não aparece no `GROUP BY`; gere a lista de horas com `generate_series` e junte à esquerda, para o zero existir. Leitura que chega atrasada muda um resumo já fechado: refaça o período recente, e não só o último",
      },
      {
        id: "bd-serie-mapa-e-vetor--timescale",
        text: "TimescaleDB automatiza partições por tempo, resumo contínuo e prazo de guarda. Em 28/12/2026, a tabela oficial de compatibilidade ia até o PostgreSQL 18, e não havia pacote para a 19: confira antes de escolher a versão do banco",
      },
      {
        id: "bd-serie-mapa-e-vetor--metros",
        text: "Coordenada em graus não é distância. Picos a Crato deu cerca de 228 km como `geography` e `2,06` como `geometry` em 4326, que é uma conta em graus. Use `geography` para distância e área em metros, ou projete em um sistema plano local; guarde qual é o sistema (SRID)",
      },
      {
        id: "bd-serie-mapa-e-vetor--indice-espacial",
        text: "Apiário a menos de 500 m: `ST_DWithin(ponto, alvo, 500)` usa índice GiST, filtra pela caixa e depois pela distância real. `ST_Distance(...) < 500` calcula para todas as linhas. A estrada é uma linha (`LineString`), e o mesmo operador responde; o dado de localização é sensível para o dono do apiário",
      },
      {
        id: "bd-serie-mapa-e-vetor--vetor",
        text: "Vetor é uma coluna a mais: `vector(64)`, operadores de distância (`<->`, `<=>`) e busca exata por padrão, comparando com todos, o que dá resposta completa. Índice HNSW ou IVFFlat troca exatidão por velocidade, um índice por tipo de distância",
      },
      {
        id: "bd-serie-mapa-e-vetor--medir-o-perdido",
        text: "Medir o perdido: rode a busca exata em cem consultas, depois a indexada, e conte quantos dos dez vizinhos coincidem. Em 50 mil vetores aleatórios de 64 números, deu 57% com `hnsw.ef_search` 40 e 92% com 200. Dado real se comporta diferente: meça o seu, inclusive com filtro",
      },
      {
        id: "bd-serie-mapa-e-vetor--extensao-ou-banco",
        text: "Extensão basta quando o volume cabe na máquina e a consulta cruza com o resto (a lista de laudos do apicultor por semelhança). Banco próprio se discute quando o índice não cabe na memória, a construção leva mais que a janela ou a carga disputa com o resto, medido",
      },
      {
        id: "bd-serie-mapa-e-vetor--operar",
        text: "Operar: extensão precisa existir no provedor gerenciado e na versão de destino antes da subida; `ALTER EXTENSION ... UPDATE` depois; cópia leva o comando de criá-la, não o código. Índice HNSW demora a construir (cerca de meio minuto para 50 mil, aqui) e pede memória: planeje a reconstrução",
      },
    ],
    tools: ["PostGIS", "pgvector", "TimescaleDB", "date_bin"],
    resources: [
      {
        kind: "curso",
        title: "PostGIS: oficina oficial de introdução",
        url: "https://postgis.net/workshops/postgis-intro/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "pgvector: tipos, índices e filtros",
        url: "https://github.com/pgvector/pgvector",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "TimescaleDB: documentação da Tiger Data",
        url: "https://www.tigerdata.com/docs",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: como extensões são empacotadas e atualizadas",
        url: "https://www.postgresql.org/docs/current/extend-extensions.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça ao assistente a consulta e a forma de conferi-la contra um caminho lento e certo: distância calculada em poucos pontos conhecidos, vizinhos pela busca exata, resumo refeito do detalhe.",
      prompt:
        "PostgreSQL [versão] com as extensões [nomes e versões]. Preciso de: [série, mapa ou vetor, com volume, frequência e prazo de guarda].\n\nProponha tabelas, índices e a política de guarda. Para cada consulta, escreva também a versão exata e lenta que serve de conferência, e como comparar as duas. Diga o que muda na cópia, na réplica e na troca de versão, e qual medida indicaria que um banco próprio vale o custo. Se não souber se a extensão suporta a minha versão, diga onde conferir.",
    },
    challenge:
      "Instale PostGIS e pgvector no `mel-pg` (pacotes `postgresql-19-postgis-3` e `postgresql-19-pgvector`). Gere uma semana de leituras com um buraco de uma hora e prove que o resumo mostra o zero. Cadastre pontos inventados e ache os que estão a 500 m de uma linha, com o plano usando índice. Gere vetores, meça quantos vizinhos o HNSW perde em duas configurações e escreva quando cada coisa sairia do banco.",
    mastery: [
      "Resume antes de descartar o detalhe e mostra os buracos.",
      "Calcula distância em metros e usa índice na busca por raio.",
      "Mede o quanto um índice aproximado deixa de achar.",
      "Verifica se a extensão acompanha a versão antes de depender dela.",
    ],
    selfCheck: [
      {
        question:
          "A busca por semelhança passou a ser rápida e um usuário diz que sumiram resultados. O que fazer?",
        answer:
          "Comparar com a busca exata no mesmo caso. Índice aproximado não garante os vizinhos verdadeiros, e filtro junto pode reduzir ainda mais o que sobra. Aumente `hnsw.ef_search`, considere a varredura iterativa, índice parcial ou partição, e meça de novo o quanto se acha.",
      },
      {
        question:
          "Por que não guardar latitude e longitude em duas colunas e usar a fórmula da distância?",
        answer:
          "Dá para calcular, mas nenhum índice comum ajuda a achar o que está perto, e cada consulta calcula para todas as linhas, além do risco de trocar a ordem ou usar graus como metros. O tipo espacial traz o índice, as operações de área e linha e o sistema de coordenadas junto.",
      },
    ],
  }),

  defineTopic("bd-banco-em-arquivo", {
    summary:
      "Usar o SQLite com os ajustes que um uso sério pede: escrita concorrente, tipo estrito, chave estrangeira ligada, cópia que não se corrompe e o momento de mudar para um servidor.",
    why: "O SQLite é o motor das aulas deste site e de muito aplicativo de celular. É uma biblioteca que lê e grava um arquivo, sem servidor. A simplicidade engana: por padrão ele não cobra a chave estrangeira, aceita texto numa coluna de número, devolve `database is locked` sob disputa, e copiar só o arquivo principal com o programa ligado pode produzir uma cópia vazia.",
    subtopics: [
      {
        id: "bd-banco-em-arquivo--biblioteca",
        text: "Biblioteca, não servidor: o programa abre o arquivo e é o banco. Sem usuários, rede ou serviço a cuidar; quem controla o acesso é o sistema de arquivos. Cabe em aplicativo, aparelho, ferramenta de linha de comando, teste e site de tráfego modesto em uma máquina só",
      },
      {
        id: "bd-banco-em-arquivo--um-escritor",
        text: "Um escritor por vez. No modo `WAL` (`PRAGMA journal_mode=WAL`, gravado no arquivo), leitores seguem enquanto alguém grava; o modo de fábrica é `delete`, em que se atrapalham mais. O registro fica em `-wal` e a memória compartilhada em `-shm`, ao lado do banco",
      },
      {
        id: "bd-banco-em-arquivo--ocupado",
        text: "`database is locked`: defina `PRAGMA busy_timeout` (vem 0 na biblioteca; alguns conectores definem o seu) para esperar, mantenha transação curta e use `BEGIN IMMEDIATE` quando for gravar, para não descobrir a disputa no meio. Ler e depois subir para escrita na mesma transação falha na hora, sem usar a espera, se outra conexão gravou no meio: só `BEGIN IMMEDIATE` resolve",
      },
      {
        id: "bd-banco-em-arquivo--tipos-e-chaves",
        text: "Tipo frouxo: coluna `INTEGER` aceitou o texto `abc`. `CREATE TABLE ... STRICT` recusa. A chave estrangeira vem desligada (`PRAGMA foreign_keys=ON` a cada conexão), e uma linha apontando para o nada entra calada. Ligue na abertura, num lugar só do código",
      },
      {
        id: "bd-banco-em-arquivo--copiar",
        text: "Copiar com o programa ligado: copiar só o arquivo principal, em modo `WAL`, deu aqui uma cópia sem a tabela, porque o recente estava no `-wal`. Use o comando de cópia do próprio SQLite (`.backup`, a API de backup ou `VACUUM INTO`) e restaure num teste",
      },
      {
        id: "bd-banco-em-arquivo--crescer-e-conferir",
        text: "Cuidar do arquivo: `PRAGMA integrity_check` e `foreign_key_check` depois de queda ou restauração; apagar não encolhe o arquivo até um `VACUUM`, que precisa de espaço livre para a cópia; e um `-wal` que só cresce indica leitura longa segurando o ponto de controle",
      },
      {
        id: "bd-banco-em-arquivo--onde-nao-por",
        text: "Não pôr em pasta de rede: o `WAL` exige que todos os processos estejam na mesma máquina, e travas em sistema de arquivo remoto falham. Vários computadores gravando o mesmo arquivo pedem um servidor. DuckDB é parente embutido voltado a análise, não a muitas gravações pequenas",
      },
      {
        id: "bd-banco-em-arquivo--hora-de-mudar",
        text: "Sinais de mudar: várias máquinas gravando, escritas disputando o tempo todo, permissões por usuário no banco, réplica e troca de servidor. Antes, meça: transação curta e `WAL` adiam muito. Na migração, tipos frouxos acumulados viram erro na carga, então limpe antes",
      },
    ],
    tools: ["sqlite3", "PRAGMA", "VACUUM INTO", "DuckDB"],
    resources: [
      {
        kind: "documentacao",
        title: "SQLite: quando usar",
        url: "https://www.sqlite.org/whentouse.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "SQLite: modo WAL",
        url: "https://www.sqlite.org/wal.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "SQLite: comportamentos que surpreendem",
        url: "https://www.sqlite.org/quirks.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "SQLite: API de cópia com o banco em uso",
        url: "https://www.sqlite.org/backup.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Quando o assistente gerar código com SQLite, procure os quatro ajustes: modo do registro, espera, chave estrangeira e tipo estrito. Se faltarem, peça e teste com dois processos.",
      prompt:
        "Programa em [linguagem] que usa SQLite, com [quantos processos gravam, com que frequência, onde fica o arquivo, como é copiado]. Código de abertura e esquema:\n\n[cole]\n\nAponte o que pode produzir `database is locked`, dado de tipo errado, referência quebrada ou cópia incompleta. Para cada item, o teste que o reproduz com dois processos e o conserto. Depois diga sob quais medidas este caso deveria ir para um banco com servidor, sem presumir carga que eu não informei.",
    },
    challenge:
      "Crie um banco do caso em SQLite e escreva um programa que grava em dois processos ao mesmo tempo. Produza o `database is locked` e resolva com espera, transação curta e `BEGIN IMMEDIATE`. Mostre texto entrando em coluna numérica e uma chave estrangeira furada, e feche os dois. Copie o arquivo à mão durante a escrita, abra a cópia e compare com a cópia feita por `.backup`. Escreva as condições em que migraria.",
    mastery: [
      "Configura modo, espera, chaves e tipo estrito na abertura.",
      "Explica o que cada arquivo ao lado do banco guarda.",
      "Faz cópia consistente com o programa ligado e testa a volta.",
      "Decide entre arquivo e servidor por sinais observáveis.",
    ],
    selfCheck: [
      {
        question:
          "Ligaram o modo `WAL` e agora a cópia noturna por `cp` às vezes vem velha. Por quê?",
        answer:
          "As gravações recentes ficam no arquivo `-wal` até o ponto de controle levá-las ao principal. Copiar só o principal pega um estado anterior, e copiar os dois em instantes diferentes pode misturar. Use o `.backup` ou `VACUUM INTO`, que produzem um arquivo único e coerente.",
      },
      {
        question:
          "A conexão nova do programa não recusa referência inexistente, embora a tabela declare a chave. O que falta?",
        answer:
          "`PRAGMA foreign_keys=ON` nessa conexão. A declaração fica no esquema, mas a conferência é desligada por padrão e vale por conexão. Depois de ligar, rode `PRAGMA foreign_key_check` para achar o que já entrou errado.",
      },
    ],
  }),
];
