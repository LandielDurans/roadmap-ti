import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const BD_FASE_09: Topic[] = [
  defineTopic("bd-replica-por-fluxo", {
    summary:
      "Montar um segundo PostgreSQL que recebe o registro de escrita do primeiro e o refaz sem parar, provar que ele está recebendo e conhecer o que ele recusa, o que o atrapalha e o que ele custa ao primeiro.",
    why: "A cooperativa de mel tem um servidor só. Se o disco dele morrer às duas da tarde de um dia de entrega, a volta é pela cópia, e pode levar horas. Uma réplica é um segundo servidor que já está quase igual. Ela também aceita consulta pesada e serve de origem para cópia. Em troca, pode segurar o registro do líder até o disco encher, cancelar uma consulta longa e dar uma falsa calma a quem nunca conferiu se ela ainda recebe.",
    subtopics: [
      {
        id: "bd-replica-por-fluxo--para-que",
        text: "Três serviços de uma réplica por fluxo: responder leitura, ficar pronta para assumir e ser a origem de uma cópia física. Ela repete o servidor inteiro, byte por byte, inclusive o `DELETE` errado, e por isso não substitui a cópia de segurança. Quem envia se chama líder (ou primário); quem refaz, réplica (ou standby)",
      },
      {
        id: "bd-replica-por-fluxo--montar",
        text: 'Montar a partir de uma cópia: dentro do `mel-pg`, como usuário `postgres`, `pg_basebackup -D /tmp/replica -R -C -S replica_b` e depois `pg_ctl -D /tmp/replica -o "-p 5433" -l /tmp/replica.log start`. O `-R` grava `standby.signal` e o endereço do líder; `-C -S` cria o ponto de replicação. Em duas máquinas, falta liberar a entrada de replicação no `pg_hba.conf`',
      },
      {
        id: "bd-replica-por-fluxo--provar",
        text: "Provar que recebe, dos dois lados: no líder, `pg_stat_replication` deve ter uma linha com `state` igual a `streaming`; na réplica, `pg_is_in_recovery()` responde verdadeiro e `pg_stat_wal_receiver` mostra de qual porta vem. Depois grave uma linha no líder e leia na réplica: a prova que ninguém discute",
      },
      {
        id: "bd-replica-por-fluxo--o-que-nao-faz",
        text: "O que ela recusa: qualquer escrita, inclusive `CREATE TEMP TABLE` e pedir o próximo número de uma sequência, com `cannot execute ... in a read-only transaction`. Índice só para relatório também não se cria nela: cria-se no líder, e todos pagam por ele",
      },
      {
        id: "bd-replica-por-fluxo--confirmacao",
        text: "Por padrão o envio é assíncrono: o `COMMIT` responde sem esperar a réplica, e o que ainda não saiu se perde com o líder. Com o nome dela em `synchronous_standby_names`, o `COMMIT` espera. O nome é o `application_name` que aparece em `pg_stat_replication` (nesta montagem, `walreceiver`), e não o do ponto: com `replica_b` ali, toda gravação para, à espera de quem não existe. `synchronous_commit` decide por quê: `remote_write`, `on` (gravado no disco dela) ou `remote_apply` (já visível nas consultas dela)",
      },
      {
        id: "bd-replica-por-fluxo--sincrona-parada",
        text: "Réplica síncrona desligada trava a gravação do líder: a sessão fica em `IPC` / `SyncRep`. Cancelar a espera não desfaz nada, e o aviso diz isso: a transação já está gravada no líder e talvez não na réplica. O programa que ler esse cancelamento como falha e repetir grava duas vezes. Duas candidatas com `FIRST 1` ou `ANY 1` evitam parar por uma",
      },
      {
        id: "bd-replica-por-fluxo--ponto-e-disco",
        text: "O ponto de replicação faz o líder guardar o registro até a réplica buscar. Desligada, o `pg_wal` cresce sem limite, porque `max_slot_wal_keep_size` vem como `-1`. Com um teto, o ponto passa a `lost`, o disco se salva e a réplica precisa ser refeita. Vigie `wal_status` e os bytes retidos, e apague com `pg_drop_replication_slot` o ponto que ficou sem dono",
      },
      {
        id: "bd-replica-por-fluxo--consulta-cancelada",
        text: "Consulta longa na réplica cancelada com `canceling statement due to conflict with recovery` (ou `terminating connection`, se a transação estava parada): a faxina do líder removeu versões de linha que ela ainda lia. A réplica espera até `max_standby_streaming_delay` e desiste. `hot_standby_feedback` avisa o líder e evita esse caso, ao preço de segurar a faxina lá; `pg_stat_database_conflicts` conta os cancelamentos",
      },
      {
        id: "bd-replica-por-fluxo--cascata-e-atrasada",
        text: "Réplica da réplica alivia o líder, mas a cópia feita de uma réplica herda o `primary_slot_name` dela, e o ponto não existe ali: limpe ou troque antes de subir. Réplica atrasada de propósito (`recovery_min_apply_delay`) recebe na hora e aplica depois, dando uma janela contra o apagamento errado, desde que alguém perceba dentro dela e pause a aplicação",
      },
    ],
    tools: ["pg_basebackup", "pg_stat_replication", "pg_stat_wal_receiver", "pg_replication_slots"],
    resources: [
      {
        kind: "documentacao",
        title: "PostgreSQL: servidores de reserva por envio do registro",
        url: "https://www.postgresql.org/docs/current/warm-standby.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: consultas na réplica e conflitos com a recuperação",
        url: "https://www.postgresql.org/docs/current/hot-standby.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: parâmetros de replicação",
        url: "https://www.postgresql.org/docs/current/runtime-config-replication.html",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "The Internals of PostgreSQL: replicação por fluxo, passo a passo",
        url: "https://www.interdb.jp/pg/",
        free: true,
        lang: "en",
        note: "Leia o capítulo de streaming replication para entender o que cada processo envia e confirma.",
      },
    ],
    ai: {
      strategy:
        "Antes de pedir ajuda, rode as duas visões e cole a saída. Assistente sem esses números chuta a causa. Peça sempre a consulta que confirma a hipótese e rode-a no seu laboratório antes de mudar parâmetro.",
      prompt:
        "Sou responsável por um PostgreSQL [versão] com uma réplica por fluxo, e o sintoma é: [réplica não conecta, disco do líder crescendo, consulta cancelada ou gravação parada].\n\nSaída de pg_stat_replication (no líder): [cole]\nSaída de pg_stat_wal_receiver (na réplica): [cole]\nSaída de pg_replication_slots: [cole]\nÚltimas linhas dos dois registros, sem endereço nem dado pessoal: [cole]\n\nListe as causas possíveis em ordem. Para cada uma, escreva a consulta ou o comando de leitura que a confirma ou descarta, e só depois o conserto. Marque com PERIGO todo passo que apague ponto de replicação, pasta de dados ou registro, e diga o que se perde.",
    },
    challenge:
      "No seu `mel-pg`, monte a réplica na porta 5433 e prove que ela recebe. Depois provoque três problemas e anote a mensagem de cada um: grave nela; desligue-a e gere registro no líder até `pg_replication_slots` mostrar centenas de MB retidos (religue antes de o disco apertar); abra nela uma transação em `REPEATABLE READ` que leia `tambor`; no líder, apague linhas e rode `VACUUM`; espere um minuto e consulte de novo na réplica. Entregue um roteiro que monta tudo de novo do zero. Só no laboratório: `pg_ctl stop` e a pasta `/tmp/replica` são os únicos a apagar.",
    mastery: [
      "Monta a réplica e prova o recebimento com consulta nos dois lados.",
      "Diz o que se perde em cada ajuste de confirmação se o líder sumir agora.",
      "Acha o ponto de replicação que está enchendo o disco e decide entre esperar e apagar.",
      "Explica por que uma consulta foi cancelada na réplica e escolhe a troca que aceita.",
    ],
    selfCheck: [
      {
        question:
          "A réplica está configurada há um mês. O que você olha para afirmar que ela serviria hoje?",
        answer:
          "Que ela recebe e aplica agora: no líder, uma linha em `pg_stat_replication` com `state` em `streaming` e a diferença entre `sent_lsn` e `replay_lsn` pequena; na réplica, `pg_stat_wal_receiver` com a mesma origem. E uma linha gravada no líder aparecendo nela. Um arquivo de configuração certo não prova nada: a conexão pode ter caído, ou o ponto pode ter virado `lost`.",
      },
      {
        question:
          "O `INSERT` ficou parado, você cancelou e veio um aviso sobre réplica. A linha entrou?",
        answer:
          "Entrou no líder. O cancelamento só interrompe a espera pela confirmação da réplica; a transação já tinha sido confirmada localmente, e por isso outras sessões passam a ver a linha. O que ficou em aberto é se a réplica a tem. Repetir o `INSERT` sem conferir cria duplicata, a menos que uma restrição única a recuse.",
      },
    ],
  }),

  defineTopic("bd-atraso-e-leitura", {
    summary:
      "Medir o quanto a réplica está atrás, reconhecer de onde vem o atraso e decidir, pergunta por pergunta, o que pode ser lido nela e o que precisa do líder.",
    why: "Na cooperativa, a balança grava o tambor no líder e a tela seguinte consulta a réplica: o tambor não está lá, e alguém o cadastra de novo. Nada quebrou. Entre o `COMMIT` e a réplica existe um intervalo, pequeno quase sempre que se olha e enorme justamente durante uma carga. Quem não decidiu o que pode ler atrasado descobre isso por duplicata, saldo antigo ou permissão que já tinha sido retirada.",
    subtopics: [
      {
        id: "bd-atraso-e-leitura--em-bytes",
        text: "Atraso em bytes: no líder, `pg_wal_lsn_diff(pg_current_wal_lsn(), replay_lsn)` sobre `pg_stat_replication`. LSN é a posição no registro de escrita, e a diferença entre duas é quanto falta. As colunas `sent_lsn`, `write_lsn`, `flush_lsn` e `replay_lsn` mostram em qual trecho o caminho está engarrafado",
      },
      {
        id: "bd-atraso-e-leitura--em-segundos",
        text: "Atraso em segundos engana: `now() - pg_last_xact_replay_timestamp()` cresce sozinho quando ninguém grava. Numa medida feita aqui, marcava mais de 7 segundos com zero bytes pendentes. Para alarme, combine bytes pendentes com tempo, ou grave de propósito uma linha de batimento a cada poucos segundos",
      },
      {
        id: "bd-atraso-e-leitura--causas",
        text: "Quatro causas que se separam pelas posições: o líder gera registro mais rápido do que um processo aplica (carga, índice refeito); a rede não acompanha; o disco da réplica grava devagar; ou a aplicação está parada esperando uma consulta que lê o que ela precisa mudar, ou pausada de propósito",
      },
      {
        id: "bd-atraso-e-leitura--ler-o-que-gravei",
        text: "Ler o que eu mesmo gravei: depois do `COMMIT`, guarde `pg_current_wal_insert_lsn()` e, na réplica, rode `WAIT FOR LSN '...' WITH (TIMEOUT '2s', NO_THROW)` antes da consulta (desde a 19). `success` libera a leitura; `timeout` manda o pedido para o líder. Sem `NO_THROW`, o prazo estourado vira erro",
      },
      {
        id: "bd-atraso-e-leitura--onde-esperar",
        text: "`WAIT FOR` roda fora de transação em `REPEATABLE READ` ou mais forte, porque a fotografia antiga não mudaria com a espera. No líder ele responde `recovery is not in progress`; se a réplica for promovida no meio, a resposta é `not in recovery`. Trate as três saídas no programa, não só a boa",
      },
      {
        id: "bd-atraso-e-leitura--nao-voltar-no-tempo",
        text: "Duas réplicas com atrasos diferentes fazem a tela voltar no tempo: a segunda leitura mostra menos que a primeira. Fixe cada pessoa em uma réplica, ou leve adiante a maior posição já lida e espere por ela. Balanceador que sorteia a cada consulta não garante nenhuma das duas coisas",
      },
      {
        id: "bd-atraso-e-leitura--o-que-pode",
        text: "Separar as perguntas: relatório da safra passada e lista de floradas toleram atraso; saldo do cooperado, o último tambor disponível, permissão recém-retirada e a tela que vem logo após gravar, não. A regra é escrita por consulta, com o atraso máximo aceito, e não por serviço inteiro",
      },
      {
        id: "bd-atraso-e-leitura--tirar-de-uso",
        text: "Réplica atrasada além do combinado sai do rodízio: a checagem lê bytes pendentes e o estado do recebimento, e volta a incluí-la só depois de uma folga, para não entrar e sair a cada segundo. Se todas saírem, o líder precisa aguentar a leitura: ensaie esse dia antes",
      },
      {
        id: "bd-atraso-e-leitura--contrato",
        text: "O que dizer a quem programa: dois endereços (gravação e leitura), qual consulta vai em cada um, o atraso máximo, o que fazer no `timeout` e que leitura dentro da transação que grava fica no líder. Sem esse papel, o endereço de leitura acaba usado para tudo que é `SELECT`",
      },
    ],
    tools: ["pg_stat_replication", "WAIT FOR LSN", "pg_wal_lsn_diff"],
    resources: [
      {
        kind: "documentacao",
        title: "PostgreSQL: o comando WAIT FOR",
        url: "https://www.postgresql.org/docs/current/sql-wait.html",
        free: true,
        lang: "en",
        note: "Novo na versão 19. Veja os quatro modos de espera e as respostas possíveis.",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: visões de estatística, inclusive pg_stat_replication",
        url: "https://www.postgresql.org/docs/current/monitoring-stats.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: o que uma réplica em recuperação permite",
        url: "https://www.postgresql.org/docs/current/hot-standby.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use o assistente para revisar a lista de consultas que você quer mandar para a réplica: peça que ele tente, para cada uma, contar uma história em que o atraso causa dano. Você decide se a história é real.",
      prompt:
        "Tenho um líder e [quantas] réplicas assíncronas de PostgreSQL. Abaixo está cada consulta que o sistema faz, com quem a dispara e o que acontece na sequência:\n\n[cole a lista]\n\nPara cada uma, escreva uma sequência de fatos em que um atraso de 30 segundos causa estrago concreto (duplicata, saldo errado, acesso indevido). Se não conseguir, diga que não conseguiu, sem forçar. Depois classifique: líder, réplica, ou réplica esperando a posição gravada. Não proponha nada que dependa de o atraso ser pequeno.",
    },
    challenge:
      "Com a réplica montada, pause a aplicação nela com `SELECT pg_wal_replay_pause()`, grave um tambor no líder e mostre que a réplica não o acha. Meça o atraso em bytes e em segundos. Escreva um roteiro de shell que grava, guarda a posição, espera na réplica com `WAIT FOR` e cai para o líder no `timeout`; rode com a aplicação pausada e depois retomada (`pg_wal_replay_resume()`). Termine com a tabela das consultas do caso, cada uma com o endereço escolhido e o motivo.",
    mastery: [
      "Mede o atraso em bytes e explica por que o número em segundos pode mentir.",
      "Aponta em qual trecho (envio, gravação ou aplicação) o atraso está.",
      "Implementa a leitura da própria escrita com prazo e saída para o líder.",
      "Classifica consultas pelo dano que o atraso causaria.",
    ],
    selfCheck: [
      {
        question:
          "O alarme dispara de madrugada: a réplica está 40 minutos atrás pelo relógio. O que conferir antes de acordar alguém?",
        answer:
          "Os bytes pendentes. Se o último registro recebido já foi aplicado e o líder não gerou nada novo, o relógio só está contando o silêncio. Confira também se o recebimento está em `streaming`: conexão caída mostra o mesmo sintoma e é problema real. Um batimento gravado de minuto em minuto elimina a ambiguidade.",
      },
      {
        question: "Esperar pela posição do registro dispensa a réplica síncrona?",
        answer:
          "Não, resolvem coisas diferentes. A espera garante que aquela leitura, naquela réplica, já enxerga o que foi gravado. Ela não impede que a gravação se perca se o líder morrer antes de enviar: para isso o `COMMIT` precisa esperar, com réplica síncrona. Uma cuida do que se vê; a outra, do que sobrevive.",
      },
    ],
  }),

  defineTopic("bd-troca-de-lider", {
    summary:
      "Passar a gravação para outro servidor, marcada ou no susto: quem decide, como impedir dois líderes, o que se perde, como aproveitar o antigo e para onde o programa aponta depois.",
    why: "Promover uma réplica é um comando de um segundo. O difícil vem em volta. Num ensaio feito aqui, com a réplica desligada um segundo antes de o líder cair, o programa tinha ouvido 48 gravações como feitas e o novo líder tinha 34. Depois o antigo voltou, sem saber de nada, e aceitou mais uma. Troca de líder mal decidida produz duas verdades, e juntar duas verdades é trabalho manual.",
    subtopics: [
      {
        id: "bd-troca-de-lider--marcada-e-no-susto",
        text: "Troca marcada: parar a gravação, esperar a réplica aplicar tudo, promover e só então religar o antigo como réplica; nada se perde. Troca no susto: o líder sumiu, promove-se o que houver, e o que não tinha sido enviado fica para trás. Escreva os dois roteiros separados, porque a pressa do segundo pula passos",
      },
      {
        id: "bd-troca-de-lider--promover",
        text: "Promover é `pg_ctl promote` ou `SELECT pg_promote()`: a réplica termina de aplicar o que tem, passa a aceitar escrita e abre uma linha do tempo nova, visível no começo do nome dos arquivos de registro (`00000002`). `pg_is_in_recovery()` passa a responder falso",
      },
      {
        id: "bd-troca-de-lider--quem-decide",
        text: "Quem declara o líder morto: uma pessoa ou um sistema que consulta vários lugares. Dois servidores não bastam, porque quem perde contato com o outro não sabe se foi o outro que caiu ou a própria rede. Com três votantes, decide a maioria, e o lado isolado, por estar em minoria, precisa parar",
      },
      {
        id: "bd-troca-de-lider--cercar",
        text: "Dois líderes gravando é o pior resultado. Antes de promover, tire do antigo a possibilidade de gravar: desligar a máquina, cortar a rede ou o acesso ao disco (fencing, cercar). Confiar que ele está morto porque não responde é o engano: ele pode voltar da pausa e continuar aceitando pedido de quem ainda o alcança",
      },
      {
        id: "bd-troca-de-lider--perda",
        text: "O que se perde é o que o líder confirmou e não enviou. Confirmação assíncrona aceita essa janela; síncrona a fecha e, em troca, para de gravar sem réplica. Meça no ensaio: o programa anota cada gravação confirmada, e depois da troca você conta quais faltam, com o tempo sem gravar ao lado",
      },
      {
        id: "bd-troca-de-lider--antigo-volta",
        text: "O antigo tem registro que o novo nunca viu e não pode simplesmente segui-lo. Ou é refeito com `pg_basebackup`, ou rebobinado com `pg_rewind`, que exige soma de conferência nas páginas ou `wal_log_hints`, roda com o antigo parado e descarta o que só existia nele. Salve essas linhas antes, se importam",
      },
      {
        id: "bd-troca-de-lider--armadilha-do-rewind",
        text: "O `pg_rewind` copia os arquivos de configuração do novo líder por cima: porta, nome e ponto de replicação vêm trocados. Rode com `-R`: sem o `standby.signal` que essa opção cria, o antigo sobe como segundo líder e aceita gravação. Guarde o `postgresql.conf` antigo, confira `primary_slot_name`, crie o ponto no novo líder e só então ligue. No ensaio daqui, sem isso ele tentou subir na porta do outro",
      },
      {
        id: "bd-troca-de-lider--para-onde-apontar",
        text: "O programa não pode ter o endereço do líder escrito. Opções: um nome de rede que se move, um intermediário que pergunta quem é o líder, ou a lista de servidores na conexão com `target_session_attrs=read-write`, que escolhe o que aceita escrita. A última não protege contra dois líderes: ambos aceitam",
      },
      {
        id: "bd-troca-de-lider--patroni",
        text: "O Patroni automatiza a troca: um agente por servidor disputa uma chave com prazo num armazenamento de consenso como o etcd, onde ficam o líder, os membros, a configuração comum e o histórico. Sem renovar a chave, o líder é rebaixado. Ajuste `ttl`, `loop_wait` e `retry_timeout` juntos e avalie o `watchdog`, que reinicia a máquina travada",
      },
      {
        id: "bd-troca-de-lider--ensaio",
        text: "Ensaio com carga: troca marcada e derrubada à força, cronometradas, com contagem do perdido; depois, voltar ao desenho normal (dois servidores, antigo como réplica, cópia rodando no novo líder, alarmes apontados). Cluster que ficou com um servidor só desde a última troca não aguenta a próxima",
      },
    ],
    tools: ["pg_ctl promote", "pg_rewind", "Patroni", "etcd"],
    resources: [
      {
        kind: "documentacao",
        title: "PostgreSQL: falha e troca de servidor",
        url: "https://www.postgresql.org/docs/current/warm-standby-failover.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: pg_rewind",
        url: "https://www.postgresql.org/docs/current/app-pgrewind.html",
        free: true,
        lang: "en",
        note: "Leia os pré-requisitos e o que ele copia antes de usar.",
      },
      {
        kind: "documentacao",
        title: "Patroni: documentação oficial",
        url: "https://patroni.github.io/latest/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Patroni: parâmetros do cluster e a regra entre os prazos",
        url: "https://patroni.github.io/latest/dynamic_configuration.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "etcd: documentação oficial",
        url: "https://etcd.io/docs/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça ao assistente o papel de quem sabota o seu roteiro: em que ponto uma queda, uma rede partida ou uma pessoa com pressa produzem dois líderes. Cada furo que ele apontar vira um passo de ensaio, e não uma frase no documento.",
      prompt:
        "Este é o meu roteiro de troca de líder de um PostgreSQL com [desenho: quantos servidores, síncrono ou não, quem decide, como o programa acha o líder]:\n\n[cole o roteiro]\n\nAtaque-o. Para cada passo, descreva o que acontece se ele falhar pela metade, se o líder antigo voltar naquele instante e se a rede separar quem decide do líder. Diga onde dois servidores podem aceitar escrita ao mesmo tempo e onde se perde transação confirmada. Não acrescente ferramenta nova sem dizer qual furo ela fecha.",
    },
    challenge:
      "O líder do `mel-pg` é o processo principal: parado, leva o contêiner e a réplica junto. Por isso suba outro, só para isto: `docker run -d --name mel-dupla --entrypoint sleep -u postgres postgres:19 infinity`. Dentro dele, crie o líder com `initdb -D /tmp/lider -A trust` e `pg_ctl -D /tmp/lider -l /tmp/lider.log start`, e a réplica como antes, na porta 5433. Escreva um programa de poucas linhas que grava números em sequência e anota os confirmados. Faça a troca marcada e conte. Refaça o ambiente, desligue a réplica, continue gravando, derrube o líder com `pg_ctl -m immediate stop`, religue a réplica, promova e conte de novo. Ligue o antigo, mostre que ele aceita escrita, pare-o, salve o que só ele tem, use `pg_rewind -R` e confira que `pg_is_in_recovery()` responde verdadeiro nele. Entregue o roteiro, as duas contagens e o tempo parado. Só no laboratório: `immediate` e rebobinar destroem dado.",
    mastery: [
      "Executa a troca marcada sem perder uma gravação e prova pela contagem.",
      "Explica por que dois servidores não decidem sozinhos quem lidera.",
      "Traz o líder antigo de volta como réplica sem herdar configuração errada.",
      "Diz, para um desenho dado, quantas gravações podem sumir e por quê.",
    ],
    selfCheck: [
      {
        question: "O líder parou de responder. Por que não promover a réplica na mesma hora?",
        answer:
          "Porque não responder não é estar morto. Pode ser a rede entre você e ele, uma pausa da máquina ou disco travado. Se ele ainda recebe pedidos de alguém e você promove outro, os dois gravam e as histórias divergem. Primeiro impeça o antigo de gravar; depois veja quanto a réplica tem; então promova.",
      },
      {
        question: "Com réplica síncrona, `pg_rewind` deixa de descartar dado?",
        answer:
          "Não necessariamente. O que foi confirmado ao programa está na réplica. Mas o líder pode ter registro que nunca foi confirmado a ninguém, como uma transação esperando a réplica na hora da queda. O rebobinamento apaga isso do antigo. Quem precisa saber o que havia lá copia a pasta antes.",
      },
      {
        question: "Onde o Patroni guarda quem é o líder, e o que acontece se esse lugar sumir?",
        answer:
          "Numa chave com prazo no armazenamento de consenso, fora do banco. Se o líder não consegue renová-la, por padrão o Patroni o rebaixa, porque não dá para distinguir a falha do armazenamento de um isolamento dele. Por isso o armazenamento precisa de maioria própria, em máquinas que não caem juntas. Existe um modo de tolerância a essa falha (`failsafe_mode`), desligado por padrão.",
      },
    ],
  }),

  defineTopic("bd-replicacao-logica", {
    summary:
      "Publicar linhas de tabelas escolhidas e assiná-las em outro banco: o que viaja, o que não viaja, como o conflito para tudo e como retomar.",
    why: "O escritório da cooperativa quer um banco só de relatório, com as entregas de angico, sem telefone de ninguém e numa versão mais nova. A réplica por fluxo não faz isso: leva o servidor inteiro, igual. A replicação lógica manda linhas. Essa liberdade tem letras miúdas: esquema não viaja, contador de identificador não viaja sozinho e uma linha que já existe do outro lado para a assinatura inteira até alguém agir.",
    subtopics: [
      {
        id: "bd-replicacao-logica--publicar-e-assinar",
        text: "Na origem, `CREATE PUBLICATION mel_entregas FOR TABLE entrega`; no destino, com a tabela já criada, `CREATE SUBSCRIPTION relatorio CONNECTION '...' PUBLICATION mel_entregas`. Primeiro vai uma cópia do que existe, depois cada mudança confirmada. Origem e destino podem ser de versões maiores diferentes",
      },
      {
        id: "bd-replicacao-logica--primeira-copia",
        text: "A primeira cópia pesa como uma exportação: cada tabela é lida inteira e gravada no destino, com um ponto temporário por tabela em andamento. `copy_data = false` pula essa etapa quando o destino já foi carregado, e aí cabe a você garantir que nada ficou no meio. Destino precisa estar sem as mesmas chaves antes de começar",
      },
      {
        id: "bd-replicacao-logica--recortar",
        text: "Recortar: lista de colunas e filtro de linhas, como `FOR TABLE entrega (id, apicultor_id, florada, quilos) WHERE (florada = 'angico')`. Linha que passa a atender o filtro chega como inserção, e a que deixa de atender some do destino. Para mudar e apagar, a coluna do filtro precisa fazer parte da identidade da linha",
      },
      {
        id: "bd-replicacao-logica--identidade",
        text: "Para aplicar `UPDATE` e `DELETE`, o destino precisa achar a linha: por padrão, a chave primária. Sem ela, a origem recusa a mudança na hora (`does not have a replica identity`). Saídas: criar a chave, `REPLICA IDENTITY USING INDEX` sobre índice único sem vazio, ou `FULL`, que manda a linha inteira e procura mais devagar",
      },
      {
        id: "bd-replicacao-logica--o-que-nao-vai",
        text: "Não vai: `CREATE` e `ALTER` de tabela, visão, objeto grande e, por publicação de tabela, o contador das sequências. Coluna nova só na origem para a assinatura com `missing replicated column`, se a tabela é publicada inteira; com lista de colunas, ela só não viaja. Ordem segura para acrescentar: primeiro no destino, depois na origem",
      },
      {
        id: "bd-replicacao-logica--sequencias",
        text: "As linhas chegam com `id`, mas o contador do destino fica onde estava, e a primeira inserção local bate na chave. Desde a 19 há `FOR ALL SEQUENCES` na publicação e `ALTER SUBSCRIPTION ... REFRESH SEQUENCES` no destino, que copia o valor daquele momento: rode de novo na hora da virada",
      },
      {
        id: "bd-replicacao-logica--conflito",
        text: "Se o destino já tem a chave que chega, o registro mostra `conflict=insert_exists`, a assinatura fica tentando e nada depois passa. `UPDATE` de linha que não existe ali (`update_missing`) só é anotado e ignorado, em silêncio para quem consulta. Conserte o destino e acompanhe `pg_stat_subscription_stats`",
      },
      {
        id: "bd-replicacao-logica--acompanhar",
        text: "Assinatura parada deixa um ponto de replicação segurando registro na origem, com o mesmo risco de disco cheio da réplica. Vigie `confirmed_flush_lsn` e a contagem de erros. `ALTER SUBSCRIPTION ... DISABLE` pausa; `DROP SUBSCRIPTION` com a origem no ar remove o ponto junto",
      },
      {
        id: "bd-replicacao-logica--quando-usar",
        text: "Use para levar parte dos dados, juntar várias origens, atravessar versão maior ou trocar de servidor com pausa curta. Para ter um reserva fiel, pronto para assumir, fique com a réplica por fluxo. O registro ganha sozinho o detalhe que ela pede quando a primeira assinatura cria o ponto de replicação lógica, e não na publicação (desde a 19): `wal_level` continua mostrando `replica`, e `effective_wal_level` passa a `logical`",
      },
    ],
    tools: ["CREATE PUBLICATION", "CREATE SUBSCRIPTION", "pg_stat_subscription_stats"],
    resources: [
      {
        kind: "documentacao",
        title: "PostgreSQL: replicação lógica",
        url: "https://www.postgresql.org/docs/current/logical-replication.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: o que a replicação lógica não leva",
        url: "https://www.postgresql.org/docs/current/logical-replication-restrictions.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: conflitos e como resolver",
        url: "https://www.postgresql.org/docs/current/logical-replication-conflicts.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Antes de criar a publicação, dê ao assistente o esquema (sem dados) e peça a lista do que vai quebrar. Confira cada item no seu laboratório: a mensagem de erro é a prova, não a explicação dele.",
      prompt:
        "Vou replicar logicamente de um PostgreSQL [versão] para outro [versão]. Este é o esquema das tabelas envolvidas, sem dados:\n\n[cole]\n\nRecorte desejado: [tabelas, colunas e filtro].\n\nMonte uma tabela com: tabela, o que identifica a linha, se UPDATE e DELETE vão funcionar, colunas com sequência, mudanças de esquema que exigem ordem e objetos que não serão levados. Para cada risco, escreva o comando de laboratório que o faz aparecer. Se você não tem certeza de um comportamento, escreva NÃO SEI e diga onde conferir na documentação.",
    },
    challenge:
      "No contêiner, crie um segundo cluster na porta 5434 com o banco `relatorio`. Publique `entrega` só com quatro colunas e só de uma florada, assine e conte dos dois lados. Depois provoque e conserte: um `UPDATE` recusado por causa do filtro, uma coluna nova posta na origem e na lista da publicação (`ALTER PUBLICATION ... SET TABLE`) antes de existir no destino, e um `insert_exists` inserindo no destino, à mão, o `id` que a origem vai usar. Para cada um, guarde a linha do registro, o conserto e a contagem final igual nas duas pontas.",
    mastery: [
      "Publica e assina um recorte e prova que o recorte é o pedido.",
      "Prevê se um `UPDATE` publicado será aceito olhando a identidade da tabela.",
      "Destrava uma assinatura em conflito sem perder mudança e sem recriar tudo.",
      "Escolhe entre réplica por fluxo e lógica por um motivo que se verifica.",
    ],
    selfCheck: [
      {
        question:
          "A contagem das duas pontas bateu na segunda-feira. Na sexta o destino está parado e ninguém reclamou. Onde olhar?",
        answer:
          "No registro do destino e em `pg_stat_subscription_stats`, atrás de erro repetido de aplicação; e, na origem, no ponto de replicação, para ver quanto registro está retido. Uma linha em conflito segura todas as que vêm depois. Sem alarme sobre esses dois números, a parada só aparece no relatório errado ou no disco cheio.",
      },
      {
        question: "Por que o `WHERE` da publicação fez o `UPDATE` da origem falhar?",
        answer:
          "Porque o servidor precisa decidir, pela versão antiga da linha, se ela estava dentro do recorte, e a versão antiga só carrega as colunas da identidade. Se a coluna filtrada não está ali, ele não tem como saber se deve inserir, atualizar ou apagar no destino, e por isso recusa a mudança na própria origem.",
      },
    ],
  }),

  defineTopic("bd-particionar", {
    summary:
      "Dividir uma tabela em pedaços por uma coluna, para vencer dado antigo sem faxina e ler só o que interessa, sabendo o que a divisão cobra.",
    why: "As balanças das colmeias gravam sem parar, e a cooperativa guarda um ano. Apagar o mês vencido com `DELETE` trabalha linha por linha e não devolve o arquivo: numa medida feita aqui, a tabela continuou com 53 MB depois de apagar dois meses. Destacar uma partição tira o mês inteiro em milissegundos. Só que partição mal escolhida deixa toda consulta mais cara, e o mês que ninguém criou derruba a gravação.",
    subtopics: [
      {
        id: "bd-particionar--motivo-antes",
        text: "Motivo antes do tamanho: apagar ou arquivar por período, carregar em bloco, ou consultas que quase sempre pedem um trecho da chave. A documentação sugere, como regra de bolso, pensar nisso quando a tabela passa da memória do servidor. Tabela lenta por falta de índice se resolve com índice",
      },
      {
        id: "bd-particionar--tres-jeitos",
        text: "Três jeitos de dividir: por faixa (`RANGE`, mês da leitura), por lista (`LIST`, entreposto) e por dispersão (`HASH`, resto da divisão do id). Só faixa e lista ajudam a vencer dado. `CREATE TABLE pesagem (...) PARTITION BY RANGE (lido_em)` cria a mãe, que não guarda linha nenhuma",
      },
      {
        id: "bd-particionar--chave",
        text: "A coluna que divide entra na chave primária e em toda restrição única: `PRIMARY KEY (id, lido_em)`. Sem isso, o erro diz que a restrição precisa incluir as colunas de particionamento. Consequência: o banco não garante mais `id` único sozinho entre partições; quem garante é a sequência",
      },
      {
        id: "bd-particionar--poda",
        text: "Poda: com `lido_em >= '2026-03-10' AND lido_em < '2026-03-11'` o plano lê só `pesagem_2026_03`. Com `colmeia = 7` lê as doze. Com `lido_em::date = ...` também lê as doze, porque a função na coluna esconde a faixa. Confira com `EXPLAIN` antes de prometer ganho",
      },
      {
        id: "bd-particionar--mes-que-vem",
        text: 'Sem partição para a linha, o erro é `no partition of relation "pesagem" found for row` e a gravação se perde no programa. Crie os meses seguintes com folga, por tarefa vigiada, ou com a extensão pg_partman. Uma partição `DEFAULT` segura a sobra, mas depois impede criar a faixa que já tem linha nela',
      },
      {
        id: "bd-particionar--vencer",
        text: "Vencer um mês: `ALTER TABLE pesagem DETACH PARTITION pesagem_2026_01 CONCURRENTLY`, que não bloqueia leitura e gravação nas outras; depois exporte e apague a tabela solta. O `CONCURRENTLY` não roda dentro de transação e é recusado quando existe partição `DEFAULT`",
      },
      {
        id: "bd-particionar--tabela-viva",
        text: "Tabela viva vira partição sem copiar: crie a mãe nova, adicione na antiga um `CHECK` com a faixa usando `NOT VALID`, valide à parte e só então `ATTACH`. Com a restrição validada, o banco não relê a tabela segurando a trava forte. Índices e chave precisam combinar, e os nomes trocam numa transação curta",
      },
      {
        id: "bd-particionar--indice",
        text: "Índice em tabela particionada vivo: `CREATE INDEX CONCURRENTLY` é recusado na mãe. Crie o índice vazio com `ON ONLY` (nasce inválido), crie o de cada partição com `CONCURRENTLY` e ligue um a um com `ALTER INDEX ... ATTACH PARTITION`; quando o último entra, o da mãe passa a válido",
      },
      {
        id: "bd-particionar--demais",
        text: "Partição demais cobra no planejamento e na memória de cada conexão, sobretudo quando a consulta não poda: milhares de pedaços pequenos são piores que uma tabela. Se o motivo era só achar um período numa tabela que só cresce em ordem de chegada, um índice BRIN pode bastar: aqui, 24 kB contra 20 MB do índice comum",
      },
    ],
    tools: ["PARTITION BY", "DETACH PARTITION", "pg_partman", "EXPLAIN"],
    resources: [
      {
        kind: "documentacao",
        title: "PostgreSQL: particionamento declarativo",
        url: "https://www.postgresql.org/docs/current/ddl-partitioning.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: ALTER TABLE, anexar e destacar partição",
        url: "https://www.postgresql.org/docs/current/sql-altertable.html",
        free: true,
        lang: "en",
      },
      {
        kind: "ferramenta",
        title: "pg_partman: criação e vencimento automáticos de partições",
        url: "https://github.com/pgpartman/pg_partman",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Leve ao assistente as consultas reais, não só a tabela. A chave de partição se escolhe por elas. Peça que ele marque quais vão ler todas as partições e confira cada uma com `EXPLAIN`.",
      prompt:
        "Tabela: [cole o CREATE TABLE]. Linhas por mês: [número medido]. Por quanto tempo o dado fica: [prazo]. Consultas que mais rodam: [cole, com a frequência].\n\nDiga primeiro se particionar resolve algo que índice não resolve; se não resolve, pare aí. Se resolve, proponha coluna, tipo de divisão e tamanho do pedaço. Para cada consulta, diga quantas partições ela deve ler e por quê. Liste o que deixa de ser garantido pela chave e o roteiro para criar e vencer partições, sem usar DELETE em massa.",
    },
    challenge:
      "Num banco novo (`createdb particao`, porque a `pesagem` da fase 4 já usa o nome), gere um milhão de leituras de balança de um ano em uma `pesagem` particionada por mês. Mostre o plano de três consultas, uma delas lendo todas as partições, e reescreva uma que perdeu a poda por usar função na coluna. Provoque o erro da linha sem partição, crie o mês que faltava e destaque o mais antigo. Compare o tempo e o tamanho em disco de tirar um mês por `DELETE` numa cópia sem partição. No fim, escreva em cinco linhas se valeu.",
    mastery: [
      "Escolhe a chave de partição a partir das consultas e do prazo de guarda.",
      "Lê no plano quantas partições foram tocadas e explica o motivo.",
      "Vence um mês sem `DELETE` e sem bloquear as gravações.",
      "Diz quando não particionar e o que faria no lugar.",
    ],
    selfCheck: [
      {
        question: "Particionaram por mês e o relatório por colmeia ficou mais lento. Por quê?",
        answer:
          "Porque o filtro não usa a coluna que divide: o banco consulta o índice de cada partição e junta os resultados. Uma busca vira doze pequenas, com planejamento maior. Ou a consulta passa a trazer também o período, ou a tabela não devia ter sido dividida assim para aquele uso.",
      },
      {
        question: "Por que validar o `CHECK` antes do `ATTACH PARTITION`?",
        answer:
          "Para que o banco saiba que todas as linhas cabem na faixa sem precisar lê-las na hora do anexo. A validação à parte lê a tabela com uma trava que deixa gravar; o anexo, que pede trava mais forte, fica curto. Sem a restrição, a leitura acontece durante o anexo.",
      },
    ],
  }),

  defineTopic("bd-fragmentar-e-concordar", {
    summary:
      "Espalhar os dados por vários servidores quando um não dá mais, e entender o preço de fazer vários concordarem: chave de divisão, confirmação em dois lugares, maioria, rede partida e relógio.",
    why: "Fragmentar é a decisão mais difícil de desfazer deste roteiro. Depois dela, a consulta que era uma junção vira conversa entre máquinas, a restrição única deixa de ser de graça e uma transferência entre entrepostos pode ficar pela metade. A cooperativa não precisa disso, e saber dizer por quê vale tanto quanto saber fazer. Quem usa um banco que já nasce distribuído também paga essas contas, só que sem as ver.",
    subtopics: [
      {
        id: "bd-fragmentar-e-concordar--antes",
        text: "Antes de dividir: medir o que satura (gravação, leitura, disco ou memória), consertar consulta e índice, subir a máquina, mandar leitura para réplica e tirar o histórico do caminho. Cada passo é reversível; fragmentar, na prática, não é. Só gravação ou volume que não cabem num servidor justificam",
      },
      {
        id: "bd-fragmentar-e-concordar--chave",
        text: "A chave de divisão decide tudo: precisa aparecer nas consultas frequentes, espalhar gravação e manter junto o que se junta (entreposto do tambor e das entregas, por exemplo). Se um cliente sozinho é metade do volume, o pedaço dele satura enquanto os outros dormem. Teste a distribuição com os dados reais antes",
      },
      {
        id: "bd-fragmentar-e-concordar--cruzar",
        text: "Consulta sem a chave vai a todos os pedaços e espera o mais lento. Junção entre pedaços, total geral, ordenação com corte e restrição única global passam a custar rede, ou deixam de existir. Tabelas pequenas e comuns, como `preco`, costumam ser copiadas em todos",
      },
      {
        id: "bd-fragmentar-e-concordar--mover",
        text: "Pedaços mudam de servidor com o sistema no ar: copiar, seguir as mudanças, virar o endereço e apagar a origem. Por isso se criam muitos pedaços lógicos em poucos servidores desde o começo. Resto da divisão direto pelo número de máquinas obriga a remexer quase tudo quando entra uma",
      },
      {
        id: "bd-fragmentar-e-concordar--dois-lugares",
        text: "Gravar em dois bancos com tudo ou nada pede duas fases: `PREPARE TRANSACTION` em cada um e depois `COMMIT PREPARED`. Se o coordenador some entre as duas, a transação preparada sobrevive até ao reinício do servidor, segurando as travas e a faxina. Ensaie achar isso em `pg_prepared_xacts` e decidir. Vem desligado (`max_prepared_transactions = 0`)",
      },
      {
        id: "bd-fragmentar-e-concordar--maioria",
        text: "Consenso (Raft é o algoritmo descrito para ser entendido) mantém cópias iguais: um líder por grupo anota e só confirma quando a maioria gravou. Cinco cópias aguentam duas fora; sem maioria, o grupo para em vez de divergir. O preço é uma ida e volta até a maioria em cada gravação, maior quanto mais longe as máquinas",
      },
      {
        id: "bd-fragmentar-e-concordar--rede-partida",
        text: "Com a rede partida, o lado sem contato escolhe: recusar o pedido ou aceitar e divergir, com alguém conciliando depois. Não há terceira saída para os modelos fortes de consistência. Pergunte ao produto o que ele faz em cada operação, e o que o ajuste padrão escolhe",
      },
      {
        id: "bd-fragmentar-e-concordar--relogio",
        text: "Relógios de máquinas diferentes discordam. Ordenar fatos pela hora de cada uma pode apagar a gravação mais nova pela mais velha. Bancos distribuídos usam contadores, posições do registro ou exigem um erro máximo de relógio vigiado; o CockroachDB, por exemplo, documenta o que se garante quando esse limite é passado",
      },
      {
        id: "bd-fragmentar-e-concordar--prontos",
        text: "Caminhos prontos: Citus, extensão que fragmenta o PostgreSQL por uma coluna, e bancos que nascem distribuídos, como o CockroachDB. Para escolher, leia o que a documentação promete e o que um relatório do Jepsen encontrou: qual modelo, sob qual falha, em qual versão testada. Resultado antigo não descreve a versão de hoje",
      },
    ],
    tools: ["PREPARE TRANSACTION", "pg_prepared_xacts", "Citus", "CockroachDB"],
    resources: [
      {
        kind: "documentacao",
        title: "Raft: página dos autores, com visualização",
        url: "https://raft.github.io/",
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
        title: "Citus: escolher a coluna de distribuição",
        url: "https://docs.citusdata.com/en/stable/sharding/data_modeling.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "CockroachDB: visão geral da arquitetura",
        url: "https://docs.cockroachlabs.com/docs/stable/architecture/overview",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: PREPARE TRANSACTION",
        url: "https://www.postgresql.org/docs/current/sql-prepare-transaction.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça ao assistente que argumente contra fragmentar. Se os argumentos dele pedirem números que você não tem, o trabalho é medir, e não desenhar. Qualquer garantia que ele atribuir a um produto se confere na documentação da versão.",
      prompt:
        "Estou avaliando fragmentar um banco. Números medidos: [gravações por segundo no pico, tamanho, crescimento por mês, o que satura]. Consultas principais: [cole]. O que já foi tentado: [liste].\n\nPrimeiro, defenda que NÃO se deve fragmentar e diga que medida mudaria sua opinião. Depois, se ainda fizer sentido, compare duas chaves de divisão: quais consultas cruzam pedaços, quais restrições se perdem e qual cliente concentra carga. Não cite capacidade de produto como número.",
    },
    challenge:
      "Sem instalar nada além do que já tem: em dois bancos do mesmo servidor de laboratório, ligue `max_prepared_transactions`, prepare uma transferência de tambores nos dois e simule o coordenador que morre confirmando só um. Mostre a linha presa, o erro de quem tenta mudá-la com `lock_timeout`, o estado depois de reiniciar e a decisão tomada. Depois distribua mil tambores por `HASH` em quatro tabelas, repita com um entreposto dono de 70% e escreva uma página: o que se ganharia e perderia fragmentando a cooperativa.",
    mastery: [
      "Lista o que tentar antes de fragmentar e a medida que encerra cada tentativa.",
      "Escolhe uma chave de divisão e aponta as consultas que passam a cruzar pedaços.",
      "Resolve uma transação preparada esquecida sabendo o que cada decisão deixa incoerente.",
      "Explica o que um grupo sem maioria faz e por que isso protege o dado.",
    ],
    selfCheck: [
      {
        question: "Três cópias com consenso: uma máquina cai, depois outra. O que acontece?",
        answer:
          "Com uma fora, as duas restantes são maioria de três e o grupo segue gravando. Com duas fora, sobra uma: ela não tem maioria e deixa de confirmar gravações, mesmo estando sã. É de propósito, porque do ponto de vista dela as outras podem estar vivas do outro lado de uma rede partida.",
      },
      {
        question: "Uma transferência preparada nos dois bancos foi confirmada só em um. E agora?",
        answer:
          "O outro continua com a transação preparada, visível em `pg_prepared_xacts`, segurando as linhas. A decisão já foi tomada quando o primeiro confirmou, então o certo é `COMMIT PREPARED` no segundo; desfazê-lo criaria tambor saindo sem entrar. Por isso o coordenador precisa anotar em algum lugar durável o que decidiu antes de mandar.",
      },
    ],
  }),
];
