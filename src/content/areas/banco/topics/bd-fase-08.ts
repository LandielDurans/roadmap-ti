import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const BD_FASE_08: Topic[] = [
  defineTopic("bd-plano-de-copia", {
    summary:
      'Transformar a pergunta "quanto podemos perder?" num plano de cópia: perda e tempo de volta aceitáveis, o desastre que cada cópia cobre, onde guardar, por quanto tempo, a conta de espaço e banda e a página que alguém assina.',
    why: '"Temos backup" não diz se ele cobre o engano de ontem à tarde, o disco que queimou ou o invasor que apaga tudo, nem quanto tempo a volta leva. Sem essa conversa, a escolha é feita por hábito e a descoberta acontece no pior dia.',
    subtopics: [
      {
        id: "bd-plano-de-copia--quanto-se-pode-perder",
        text: 'Pergunte a quem usa, com exemplo concreto: "se o banco voltasse ao estado de ontem à noite, o que o entreposto teria de digitar de novo, e dá?". A resposta em tempo de trabalho perdido é o RPO (ponto de recuperação). Peça um número por tipo de dado: saldo de entrega e foto do apiário não valem o mesmo',
      },
      {
        id: "bd-plano-de-copia--tempo-ate-voltar",
        text: "O RTO é o tempo aceitável até o sistema atender de novo. Some achar a cópia, baixar, restaurar, reaplicar o registro, conferir e apontar os programas. A conta só vale depois de cronometrada no ensaio, e quem assina precisa saber que a primeira estimativa é chute",
      },
      {
        id: "bd-plano-de-copia--cinco-desastres",
        text: "Cinco casos, cinco respostas: linha apagada por engano (voltar a um instante); tabela ou banco destruído (cópia lógica ou instante); disco morto (cópia física ou réplica); sala ou provedor perdidos (cópia fora); invasor que apaga (cópia que a credencial do servidor não apaga). Marque o que o seu plano não cobre",
      },
      {
        id: "bd-plano-de-copia--replica-nao-e-copia",
        text: "A réplica repete o que o principal fez, inclusive o `DELETE` sem filtro, em segundos. Serve para disco e máquina que morrem, não para engano nem ataque. O mesmo vale para espelhamento de disco. Réplica atrasada de propósito compra tempo, e não substitui cópia com data",
      },
      {
        id: "bd-plano-de-copia--tres-dois-um",
        text: "Três cópias dos dados, em dois meios diferentes, uma fora do local. Para o banco, acrescente: uma que o usuário do servidor não consegue apagar (retenção travada no destino, ou quem puxa a cópia é outra máquina) e cifrada, com a chave guardada fora do que ela protege",
      },
      {
        id: "bd-plano-de-copia--por-quanto-tempo",
        text: 'Retenção responde a "até quando posso voltar?": o erro descoberto em março sobre um dado de janeiro. Guardar mais custa espaço e mantém dado pessoal que já devia ter sido apagado. Escreva o prazo, o motivo e o que acontece com um pedido de exclusão quando a cópia antiga for restaurada',
      },
      {
        id: "bd-plano-de-copia--conta-de-tamanho-e-tempo",
        text: "Estime espaço: cópias cheias retidas, mais incrementais, mais o registro arquivado por dia vezes os dias. E o tempo: tamanho dividido pela vazão medida do disco e da rede. Numa medida feita aqui, um banco de 741 MB virou um arquivo lógico de 72 MB em 12 s e voltou em 14 s; em volume real, meça a sua",
      },
      {
        id: "bd-plano-de-copia--o-que-vai-junto-e-a-pagina",
        text: "Liste o que o banco precisa e não está nele: papéis e senhas, parâmetros, `pg_hba.conf`, extensões, chaves e o próprio roteiro de volta. Feche numa página: desastres, metas, cópias, onde, quem faz, quem confere, data da assinatura e da próxima revisão. O que não está escrito não foi combinado",
      },
    ],
    tools: ["Planilha de desastres e metas", "Cronômetro do ensaio"],
    resources: [
      {
        kind: "documentacao",
        title: "PostgreSQL: cópia e restauração",
        url: "https://www.postgresql.org/docs/current/backup.html",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "Google SRE: integridade dos dados",
        url: "https://sre.google/sre-book/data-integrity/",
        free: true,
        lang: "en",
      },
      {
        kind: "norma",
        title: "NIST SP 800-34: planejamento de contingência",
        url: "https://csrc.nist.gov/pubs/sp/800/34/r1/upd1/final",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça ao assistente que faça as perguntas, uma de cada vez, no lugar de quem usa o sistema, e que ataque o plano pronto com desastres. A promessa quem faz é você.",
      prompt:
        "Vou escrever o plano de cópia de um banco de uma cooperativa (dados inventados). Contexto: [quem usa, horários, o que dá para redigitar, orçamento em palavras, onde o servidor roda].\n\nPrimeiro me entreviste, uma pergunta por vez, até ter meta de perda e de tempo de volta por tipo de dado. Depois monte a tabela desastre, cópia que cobre e furo que fica. Não recomende produto; aponte onde o meu número é chute e como eu o mediria num ensaio cronometrado.",
    },
    challenge:
      "Escreva o plano de uma página para o banco do laboratório: metas, cinco desastres, cópias, destino, retenção, conta de espaço para 90 dias e tempo estimado. Peça a outra pessoa que sorteie um desastre e siga só a página. Entregue o plano, a conta e as três falhas que o teste mostrou.",
    mastery: [
      "Traduz a resposta de quem usa em meta de perda e de tempo.",
      "Associa cada desastre à cópia que o cobre.",
      "Explica por que réplica e espelho não são cópia.",
      "Calcula espaço e tempo com números medidos.",
    ],
    selfCheck: [
      {
        question: "O banco tem réplica em outra cidade. Para que desastre ela não serve?",
        answer:
          "Para engano e ataque: a exclusão ou a alteração chega à réplica em instantes. Para voltar a antes do erro é preciso cópia com histórico e o registro arquivado.",
      },
      {
        question: "Copiar uma vez por dia atende a uma perda máxima de 15 minutos?",
        answer:
          "Não: pode-se perder quase um dia. É preciso guardar também o registro de escrita continuamente, o que permite refazer até perto do momento da falha.",
      },
      {
        question: "Por que a chave da cópia cifrada não fica no servidor copiado?",
        answer:
          "Porque o desastre que leva o servidor leva a chave, e quem o invade ganha as duas coisas. Guarde fora, com mais de uma pessoa capaz de chegar a ela, e teste abrindo uma cópia.",
      },
    ],
  }),
  defineTopic("bd-copia-logica", {
    summary:
      "`pg_dump` e `pg_restore` por dentro: o que sai, formatos que permitem escolher, trabalho em paralelo, o que fica de fora, voltar uma tabela só sem estragar as outras e conferir que o roteiro não engoliu o erro.",
    why: "É a cópia mais fácil de fazer e a mais fácil de achar que está certa. Ela leva instruções, não páginas: ótima para mudar de versão ou resgatar uma tabela, insuficiente sozinha quando o banco cresce, e inútil se o roteiro ignorou a falha.",
    subtopics: [
      {
        id: "bd-copia-logica--o-que-sai",
        text: "`pg_dump` escreve os comandos para recriar objetos e inserir os dados, lendo por conexão comum. Não copia páginas, por isso o arquivo é menor que o banco e não carrega inchaço: os índices são refeitos na volta. No formato SQL você pode abrir e ler o que vai acontecer",
      },
      {
        id: "bd-copia-logica--formato-que-escolhe",
        text: "`-Fc` (um arquivo comprimido) e `-Fd` (uma pasta) são lidos por `pg_restore`, que lista o conteúdo com `-l` e restaura só o que você pedir. SQL puro vai pelo `psql`, tudo ou nada de escolha. `-j` paraleliza a exportação só no formato de pasta, e a restauração nos dois",
      },
      {
        id: "bd-copia-logica--retrato-coerente",
        text: "A exportação usa uma única foto do banco: com gente gravando, o arquivo corresponde ao instante em que começou. Não bloqueia leitura nem gravação, mas segura uma foto antiga por todo o tempo e conflita com mudança de estrutura. Cada banco é exportado em separado, com fotos diferentes",
      },
      {
        id: "bd-copia-logica--o-que-fica-de-fora",
        text: "Papéis e tablespaces são do conjunto, não do banco: `pg_dumpall --globals-only` os leva (`--no-role-passwords` omite as senhas, que então precisam ser redefinidas). Também ficam de fora as configurações do servidor, e, por padrão, as estatísticas: depois de restaurar, rode `ANALYZE`",
      },
      {
        id: "bd-copia-logica--versao-mais-nova",
        text: "Exportar de versão antiga e restaurar em nova é caminho suportado: use o `pg_dump` da versão de destino. O contrário não tem garantia. Ensaie antes: extensão ausente, papel inexistente e colação diferente são os tropeços que aparecem só na restauração",
      },
      {
        id: "bd-copia-logica--uma-tabela-so",
        text: "`pg_restore -t entrega` num banco vazio trouxe a tabela sem chave primária, índice nem referência: `-t` não leva o que depende dela. Para resgatar, restaure num banco ao lado, confira e copie as linhas; ou use `--data-only` numa tabela existente, atento às chaves estrangeiras e às linhas que ainda estão lá",
      },
      {
        id: "bd-copia-logica--codigo-de-saida",
        text: "`psql -f copia.sql` sem `ON_ERROR_STOP` terminou com código 0 aqui, mesmo com erros em um banco já preenchido; com a opção, saiu com 3. `pg_dump` que falha deixa para trás um arquivo vazio ou pela metade (interrompido no meio, aqui sobraram 45 MB). No roteiro, pare no primeiro erro (`--exit-on-error`, `ON_ERROR_STOP`), confira o código e o tamanho",
      },
      {
        id: "bd-copia-logica--ate-onde-serve",
        text: "O tempo cresce com os dados e com os índices a refazer, e a perda possível é tudo desde a última exportação. Quando a restauração passa do tempo combinado, ela continua útil para mudança de versão e resgate pontual, mas a cópia regular vira a física com registro",
      },
    ],
    tools: ["`pg_dump`, `pg_dumpall` e `pg_restore`", "`psql`"],
    resources: [
      {
        kind: "documentacao",
        title: "PostgreSQL: cópia por SQL",
        url: "https://www.postgresql.org/docs/current/backup-dump.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: pg_dump",
        url: "https://www.postgresql.org/docs/current/app-pgdump.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: pg_restore",
        url: "https://www.postgresql.org/docs/current/app-pgrestore.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: pg_dumpall",
        url: "https://www.postgresql.org/docs/current/app-pg-dumpall.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Cole o seu roteiro de cópia e peça que o assistente invente as falhas que passariam caladas. Provoque cada uma e veja o código de saída antes de acreditar no conserto.",
      prompt:
        "Revise meu roteiro de cópia lógica do PostgreSQL procurando falha silenciosa. Sem senhas no texto.\n\n```bash\n[cole o roteiro]\n```\n\nBanco: [tamanho, extensões, papéis que importam]. Onde o arquivo é guardado: [descreva].\n\nListe o que pode dar errado sem o roteiro perceber, o que não é levado pela exportação e como testar cada item num contêiner descartável. Não diga que está bom sem apontar o comando que prova e a saída que eu devo esperar ver nele.",
    },
    challenge:
      "Exporte o banco do laboratório nos três formatos, restaure num banco novo e compare contagens. Apague linhas de propósito e resgate só elas por um banco ao lado. Faça o roteiro falhar (destino cheio ou banco errado) e mostre que ele para. Entregue roteiro, saídas e tamanhos.",
    mastery: [
      "Escolhe o formato pelo que precisa restaurar depois.",
      "Lista o que a exportação deixa de fora e cobre.",
      "Resgata uma tabela sem sobrescrever o que está certo.",
      "Faz o roteiro falhar alto quando algo dá errado.",
    ],
    selfCheck: [
      {
        question: "Restaurei numa máquina nova e apareceu `role does not exist`. O que faltou?",
        answer:
          "Os papéis, que pertencem ao conjunto de bancos e não saem no `pg_dump`. Exporte-os com `pg_dumpall --globals-only` e crie antes de restaurar, definindo as senhas.",
      },
      {
        question: "Por que o banco restaurado ocupa menos que o original?",
        answer:
          "Porque as linhas são inseridas de novo, sem versões mortas nem espaço vazio, e os índices são construídos compactos. Não é sinal de perda, mas confira as contagens.",
      },
      {
        question: "O que rodar depois de uma restauração e por quê?",
        answer:
          "`ANALYZE`, porque sem estatísticas o planejador escolhe no escuro até a faxina automática chegar, salvo se a exportação incluiu estatísticas de propósito.",
      },
    ],
  }),
  defineTopic("bd-copia-fisica", {
    summary:
      "Copiar as páginas junto com o registro: cópia de base, arquivamento contínuo, o comando que precisa dizer a verdade, incremental e junção, conferência pelo manifesto, ferramentas prontas, retenção e cifragem.",
    why: 'Quando exportar demora demais e perder um dia é inaceitável, a saída é copiar os arquivos e guardar cada mudança. O mecanismo é simples de entender e cheio de armadilhas silenciosas: um comando de arquivamento que responde "deu certo" sem guardar é pior que não ter nada.',
    subtopics: [
      {
        id: "bd-copia-fisica--pasta-ligada-com-registro",
        text: "Copiar a pasta de um servidor ligado dá arquivos de momentos diferentes, que só fazem sentido com o registro escrito durante a cópia. `pg_basebackup` avisa o servidor, copia e traz esse registro junto. Cópia com `cp` ou `rsync` sem esse protocolo pode subir e devolver dado errado",
      },
      {
        id: "bd-copia-fisica--arquivar-cada-pedaco",
        text: "`archive_mode = on` e `archive_command` entregam cada pedaço de registro fechado (16 MB) para outro lugar. Com pouca gravação um pedaço demora a fechar: `archive_timeout` força a troca e limita a perda. Para perda ainda menor, há o recebimento contínuo (`pg_receivewal`)",
      },
      {
        id: "bd-copia-fisica--diz-que-guardou",
        text: "O servidor confia no código de saída: zero quer dizer guardado, e o pedaço pode ser reciclado. O comando não pode sobrescrever arquivo existente nem responder zero em falha. Grave com outro nome e troque só no fim: `cmp -s %p /copias/%f || { test ! -f /copias/%f && cp %p /copias/%f.parte && sync /copias/%f.parte && mv /copias/%f.parte /copias/%f; }`. O comum `test ! -f` seguido de `cp` direto deixou um pedaço truncado no teste com o destino cheio, e nunca mais andou depois de liberado o espaço. Aqui, `archive_command = 'false'` acumulou arquivos `.ready` e falhas em `pg_stat_archiver`",
      },
      {
        id: "bd-copia-fisica--fila-que-enche-o-disco",
        text: "Enquanto o arquivamento falha, `pg_wal` cresce sem parar até encher o disco e derrubar o banco. Alarme em `failed_count` e no número de `.ready`. Apagar arquivos da fila para aliviar cria um buraco na corrente: daí em diante não se volta no tempo até a próxima cópia de base",
      },
      {
        id: "bd-copia-fisica--incremental",
        text: "Desde a 17, `pg_basebackup --incremental=manifesto` leva só o que mudou, e pede `summarize_wal = on`. Numa medida feita aqui, a cheia tinha 65 MB e a incremental 24 MB. Para restaurar, `pg_combinebackup cheia incremental -o junta` monta uma pasta completa; sem a cheia da corrente, nada feito",
      },
      {
        id: "bd-copia-fisica--manifesto",
        text: "Cada cópia traz um manifesto com tamanhos e somas. `pg_verifybackup pasta` confere: um byte a mais em um arquivo acusa `has size 4 on disk but size 3 in the manifest`. A conferência diz que os arquivos estão como foram copiados, não que o banco sobe nem que o dado está certo",
      },
      {
        id: "bd-copia-fisica--ferramenta-ou-roteiro",
        text: "pgBackRest e Barman cuidam de cadeia, retenção, paralelismo, cifragem e restauração. No ensaio, o pgBackRest fez cheia e incremental cifradas, e a cheia esperou o ponto de controle agendado (quase cinco minutos); `--start-fast` pede um na hora. Roteiro próprio serve para aprender o mecanismo",
      },
      {
        id: "bd-copia-fisica--retencao-e-cifra",
        text: "Retenção precisa respeitar a corrente: não apague a cheia de que dependem incrementais, nem o registro posterior à cheia mais antiga que você promete restaurar. Cifre antes de sair da máquina (`repo1-cipher-type` no pgBackRest) e guarde a senha longe do repositório: sem ela a cópia é ruído",
      },
    ],
    tools: ["`pg_basebackup`, `pg_combinebackup` e `pg_verifybackup`", "pgBackRest ou Barman"],
    resources: [
      {
        kind: "documentacao",
        title: "PostgreSQL: arquivamento contínuo e volta no tempo",
        url: "https://www.postgresql.org/docs/current/continuous-archiving.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: pg_basebackup",
        url: "https://www.postgresql.org/docs/current/app-pgbasebackup.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: pg_combinebackup",
        url: "https://www.postgresql.org/docs/current/app-pgcombinebackup.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "pgBackRest: guia do usuário",
        url: "https://pgbackrest.org/user-guide.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça ao assistente que leia o seu comando de arquivamento como um adversário: em que situação ele responde sucesso sem ter guardado? Cada hipótese vira um teste com o destino quebrado.",
      prompt:
        "Analise a minha cópia física do PostgreSQL. `archive_command` ou configuração da ferramenta (sem senha nem chave):\n\n```text\n[cole]\n```\n\nAgenda das cópias, destino e retenção: [descreva].\n\nMostre em que falha o arquivamento responderia sucesso, onde a corrente pode quebrar e quanto tempo de trabalho eu perderia no pior caso. Para cada achado, o teste num laboratório descartável que o confirma. Não invente opção de ferramenta: se não tiver certeza, diga onde conferir.",
    },
    challenge:
      "Configure arquivamento com um comando que falha quando o destino está cheio, faça uma cópia cheia e duas incrementais, junte, confira e suba a junção em outra porta. Repita com o pgBackRest. Entregue a configuração sem segredos, os tamanhos, os tempos e o teste de falha.",
    mastery: [
      "Explica por que copiar a pasta ligada exige o registro junto.",
      "Testa que o arquivamento falha quando deve falhar.",
      "Monta e restaura uma cadeia com incremental.",
      "Define retenção que não quebra a corrente e cifra o repositório.",
    ],
    selfCheck: [
      {
        question:
          "O `archive_command` usa `cp` para um disco que foi desmontado, e a pasta vazia continua existindo. Qual é o risco?",
        answer:
          "O comando responde sucesso copiando para o disco local, o servidor recicla o registro e a cópia que se acreditava existir não está no destino. É preciso conferir o destino e testar a restauração.",
      },
      {
        question: "Apaguei uma cópia cheia antiga. O que mais pode ter sido perdido?",
        answer:
          "As incrementais que dependem dela e a possibilidade de voltar a instantes entre ela e a próxima cheia. Retenção se define pela cadeia, não por idade de arquivo.",
      },
      {
        question: "`pg_verifybackup` passou. Posso dizer que a cópia funciona?",
        answer:
          "Posso dizer que os arquivos conferem com o manifesto. Só restaurar, subir, consultar e comparar o conteúdo com o esperado mostra que ela de fato serve.",
      },
    ],
  }),
  defineTopic("bd-voltar-a-um-instante", {
    summary:
      "Restaurar uma cópia e reaplicar o registro até um minuto antes do estrago: escolher a parada, voltar em outro lugar, olhar antes de abrir, achar o instante no registro, trazer só a tabela perdida e não perder o que veio depois.",
    why: "Alguém apaga a tabela às 14h07. A cópia da noite perde a manhã inteira; a réplica apagou junto. Voltar ao instante anterior salva o dia, desde que a pessoa saiba fazer sem gravar por cima do banco bom que ainda está lá atendendo.",
    subtopics: [
      {
        id: "bd-voltar-a-um-instante--copia-e-parada",
        text: "Precisa de uma cópia de base anterior ao estrago e de todo o registro entre ela e o alvo. A recuperação só anda para a frente: cópia tirada depois do erro não serve. O pedaço de registro ainda aberto não foi arquivado: rode `SELECT pg_switch_wal()` no original para fechá-lo, ou a volta termina em `recovery ended before configured recovery target was reached`. `recovery.signal` na pasta restaurada e `restore_command` dizem de onde buscar o registro",
      },
      {
        id: "bd-voltar-a-um-instante--hora-posicao-nome",
        text: "Pare por hora (`recovery_target_time`), por posição (`recovery_target_lsn`), por transação ou por nome, marcado antes de uma operação arriscada com `pg_create_restore_point('antes_da_limpeza')`. Use um alvo só. Se o alvo nunca é alcançado, o servidor não abre, e o registro diz por quê",
      },
      {
        id: "bd-voltar-a-um-instante--hora-com-fuso",
        text: "Escreva a hora com fuso (`2026-03-10 14:06:00-03`): sem ele, vale o fuso do servidor, e três horas de diferença devolvem um banco já estragado ou manhã a menos. Confira o fuso do registro e o relógio de quem relatou o erro",
      },
      {
        id: "bd-voltar-a-um-instante--em-outro-lugar",
        text: "Restaure em outra pasta, porta ou máquina, com o arquivamento desligado (`archive_mode = off`), para não escrever no repositório do original. Nunca restaure por cima: se o alvo estava errado, o original com os dados de depois já não existe",
      },
      {
        id: "bd-voltar-a-um-instante--olhar-antes-de-abrir",
        text: "Com `recovery_target_action = 'pause'`, o servidor para no alvo e aceita só leitura: conte, confira os últimos registros e, se parou cedo, avance o alvo e reinicie; se passou do ponto, não há como recuar, e a cópia precisa ser restaurada de novo. Aqui, `INSERT` respondeu `cannot execute INSERT in a read-only transaction`. Para abrir, `pg_wal_replay_resume()`",
      },
      {
        id: "bd-voltar-a-um-instante--achar-o-instante",
        text: "Se ninguém sabe a hora, procure no registro: `pg_waldump --rmgr=Transaction` lista cada `COMMIT` com número da transação (`tx`) e hora; sem esse filtro, o `DELETE` grande aparece como a transação com muitas entradas. A extensão `pg_walinspect` faz o mesmo por SQL, só para o trecho ainda presente. Para parar antes daquele `COMMIT`, ponha o número em `recovery_target_xid` com `recovery_target_inclusive = off`: o padrão é `on`, que inclui a transação do estrago, e aqui devolveu a tabela vazia",
      },
      {
        id: "bd-voltar-a-um-instante--trazer-so-a-tabela",
        text: "Muitas vezes não se troca o banco: exporta-se a tabela do restaurado (`pg_dump -t lote`) e insere-se no original. Aqui voltaram 100 001 linhas. Antes, veja o que foi gravado depois do estrago, o que referencia a tabela e os gatilhos que disparariam de novo",
      },
      {
        id: "bd-voltar-a-um-instante--linha-nova-e-o-depois",
        text: "Ao abrir, o banco restaurado começa uma nova linha do tempo (de 1 para 2), para não se confundir com o registro antigo. O que entrou no original depois do alvo não está nele: se for trocar de banco, extraia antes e reinsira com critério. E anote quanto durou cada etapa, porque o relógio corria",
      },
    ],
    tools: [
      "pgBackRest ou `pg_basebackup` com `restore_command`",
      "`pg_waldump` e `pg_walinspect`",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "PostgreSQL: recuperação a um instante",
        url: "https://www.postgresql.org/docs/current/continuous-archiving.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: parâmetros de recuperação",
        url: "https://www.postgresql.org/docs/current/runtime-config-wal.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: extensão pg_walinspect",
        url: "https://www.postgresql.org/docs/current/pgwalinspect.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Ensaie o dia do erro com o assistente no papel de quem causou o estrago e só lembra pela metade. Decida o alvo com a evidência do registro, não com a memória dele.",
      prompt:
        "Vamos ensaiar uma volta no tempo no PostgreSQL. Faça o papel da pessoa que apagou dados e responde com memória vaga. Eu vou perguntar até achar o instante.\n\nCenário: [sistema, hora do relato, cópias disponíveis, registro arquivado até quando].\n\nDepois que eu escolher o alvo e os passos, critique a ordem: o que eu gravaria por cima, o que perderia do que veio depois do erro e o que faltou conferir antes de abrir. Não me dê o roteiro pronto antes da minha tentativa.",
    },
    challenge:
      "Grave, marque um ponto, apague uma tabela e continue gravando em outra. Restaure em outra pasta com pausa, confira, avance se preciso, traga só a tabela de volta e prove que nada do que veio depois se perdeu. Cronometre cada etapa. Entregue o roteiro e a linha do tempo.",
    mastery: [
      "Escolhe cópia e alvo e diz o que acontece se errar.",
      "Restaura em outro lugar e confere antes de abrir.",
      "Acha no registro o instante do estrago.",
      "Devolve só o que foi perdido, preservando o que veio depois.",
    ],
    selfCheck: [
      {
        question: "Posso usar a cópia de hoje às 16h para voltar às 14h?",
        answer:
          "Não. A recuperação parte do estado da cópia e aplica o registro para a frente. É preciso uma cópia anterior às 14h mais o registro até o alvo.",
      },
      {
        question: "Por que desligar o arquivamento no banco restaurado?",
        answer:
          "Para que ele não grave no mesmo repositório do original e misture duas histórias diferentes, o que pode arruinar justamente a próxima restauração de que você precisar.",
      },
      {
        question:
          "Voltei ao instante certo, mas o sistema ficou rodando desde o erro. Troco os bancos?",
        answer:
          "Só depois de resolver o que foi gravado nesse meio. Com frequência é melhor levar as linhas perdidas do restaurado para o original do que trocar e perder horas de trabalho válido.",
      },
    ],
  }),
  defineTopic("bd-ensaio-de-restauracao", {
    summary:
      "A restauração como rotina automática: máquina que nasce e morre, o que conferir no banco voltado, cronômetro por etapa, data sorteada, outra pessoa no comando, relatório curto e alarme quando o ensaio não roda.",
    why: "Cópia que nunca voltou é esperança. A primeira restauração costuma revelar papel que falta, chave que ninguém achou e um tempo dez vezes maior que o imaginado. Ensaiar toda semana transforma essas surpresas em tarefas comuns.",
    subtopics: [
      {
        id: "bd-ensaio-de-restauracao--maquina-que-nasce-e-morre",
        text: "Cada ensaio cria um contêiner ou máquina vazia, restaura, testa e destrói. Assim nada de um ensaio anterior ajuda sem querer. A receita está num roteiro versionado, sem segredos, e a chave da cópia vem de um cofre, como viria no dia real",
      },
      {
        id: "bd-ensaio-de-restauracao--o-que-conferir",
        text: "Subir não basta. Compare contagem por tabela com o esperado, some um valor de negócio, veja a data do último registro (quantos minutos se perderam), procure chave órfã e rode `pg_amcheck`. Uma consulta que falha quando algo está errado vale mais que dez que só imprimem número",
      },
      {
        id: "bd-ensaio-de-restauracao--cronometrar-por-etapa",
        text: "Marque: provisionar, buscar a cópia, restaurar, reaplicar registro, conferir, apontar programas. O total vai contra o tempo prometido, e a etapa maior é o que se ataca. Registre a cada semana: restauração que sobe de 20 para 50 minutos em um mês é aviso, mesmo ainda dentro da meta",
      },
      {
        id: "bd-ensaio-de-restauracao--sortear-a-data",
        text: "Sorteie o instante alvo, às vezes o limite da retenção, às vezes dez minutos atrás, ou o meio de um dia de carga. Testar sempre a última cheia esconde buraco no registro e cadeia incremental quebrada, que só aparecem em outro ponto",
      },
      {
        id: "bd-ensaio-de-restauracao--sem-quem-montou",
        text: "Uma vez por trimestre, quem não escreveu o roteiro conduz, só com ele. Cada pergunta feita é uma falha do documento. Verifique também o que depende de uma pessoa só: acesso ao repositório, à chave e ao provedor, no fim de semana",
      },
      {
        id: "bd-ensaio-de-restauracao--dado-pessoal",
        text: "O banco restaurado tem os mesmos dados do original: ambiente de ensaio com acesso igual ou mais restrito, sem rede aberta, destruído ao fim, sem envio de mensagem a ninguém (programas e agendamentos parados). Se o ambiente serve a desenvolvimento, mascare antes",
      },
      {
        id: "bd-ensaio-de-restauracao--relatorio-e-alarme",
        text: "Relatório de uma página: data alvo, tempo por etapa, conferências com resultado, o que quebrou e a tarefa aberta. O alarme dispara quando não há ensaio bem-sucedido há mais de oito dias, pelo mesmo motivo da cópia: a tarefa que parou de rodar não avisa sozinha",
      },
    ],
    tools: [
      "Contêiner descartável",
      "`pg_verifybackup` e `pg_amcheck`",
      "Agendador com alarme por ausência",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "PostgreSQL: pg_verifybackup",
        url: "https://www.postgresql.org/docs/current/app-pgverifybackup.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: pg_amcheck",
        url: "https://www.postgresql.org/docs/current/app-pgamcheck.html",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "Google SRE: integridade dos dados",
        url: "https://sre.google/sre-book/data-integrity/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça ao assistente conferências que falhem de propósito num banco estragado. Plante o defeito e veja se cada consulta o acusa; a que passa com o defeito é enfeite.",
      prompt:
        "Quero automatizar o ensaio de restauração de um banco com estas tabelas (dados inventados):\n\n```sql\n[esquema]\n```\n\nProponha conferências que terminem com código diferente de zero quando algo estiver errado: contagem, soma, último registro e referências órfãs. Para cada uma, diga como estragar o banco de ensaio para provar que ela acusa. Não use valores fixos que mudem a cada dia sem explicar de onde vêm e como o roteiro os calcula na própria hora.",
    },
    challenge:
      "Escreva um roteiro que sobe um contêiner, restaura a sua cópia para um instante sorteado, roda as conferências, grava o relatório e destrói o ambiente. Rode três vezes e uma quarta com a cópia estragada de propósito, mostrando que o ensaio reprova. Entregue o roteiro e os quatro relatórios.",
    mastery: [
      "Automatiza a volta num ambiente descartável.",
      "Define conferências que reprovam um banco errado.",
      "Cronometra por etapa e compara com a promessa.",
      "Põe alarme na falta de ensaio bem-sucedido.",
    ],
    selfCheck: [
      {
        question: "O ensaio terminou sem erro, mas nunca reprovou nada. Ele é confiável?",
        answer:
          "Só se já foi provado contra um defeito. Estrague a cópia ou o banco restaurado e veja o ensaio falhar; sem isso, um roteiro que ignora erros passaria sempre.",
      },
      {
        question: "Por que sortear o instante?",
        answer:
          "Para cobrir pontos da cadeia que o caso comum não toca, como o meio do registro arquivado ou uma incremental antiga, onde um buraco fica escondido.",
      },
      {
        question: "Que cuidado o ensaio exige com os dados?",
        answer:
          "Tratar como produção: acesso restrito, rede fechada, nada que dispare e-mail ou cobrança e destruição ao fim. A cópia restaurada é dado pessoal real.",
      },
    ],
  }),
  defineTopic("bd-dado-corrompido", {
    summary:
      "Dado corrompido: de onde vem, como a soma de conferência e a verificação de índice o revelam, o que fazer antes de tocar, voltar de cópia, salvar o que ainda se lê e decidir o que contar a quem.",
    why: "Um dia uma consulta responde com `invalid page` ou devolve menos linhas pelo índice que pela tabela. Reagir mal, apagando ou reindexando sem cópia, transforma um bloco perdido em banco perdido. Quem percebe cedo ainda tem de onde voltar.",
    subtopics: [
      {
        id: "bd-dado-corrompido--de-onde-vem",
        text: "Disco ou memória com defeito, controladora que mente sobre gravação, cópia de arquivo feita errado, falta de energia com proteção desligada, falha do sistema de arquivos ou do próprio programa. Atualizar o sistema operacional pode mudar a ordem alfabética (colação) e deixar índices de texto incoerentes sem nenhum bit estragado",
      },
      {
        id: "bd-dado-corrompido--soma-em-cada-pagina",
        text: "Com `data_checksums` (ligado por padrão desde a 18), cada página lida do disco é conferida, e a estragada gera `invalid page in block N`. Só acusa o que é lido: aqui, a contagem falhou e um `SELECT` pelo índice, de outra página, respondeu normal. `pg_checksums --check` varre tudo, com o servidor parado",
      },
      {
        id: "bd-dado-corrompido--indice-que-discorda",
        text: "`pg_amcheck` e `verify_heapam` procuram estruturas impossíveis em tabela e índice; `--heapallindexed` acha linha que falta no índice, sintoma de colação ou falha. Reindexar conserta o índice, mas não diz por que estragou: antes, guarde a evidência e verifique o armazenamento",
      },
      {
        id: "bd-dado-corrompido--parar-e-copiar",
        text: "Antes de qualquer conserto, pare as gravações e copie a pasta inteira com o servidor desligado. Todo experimento é feito sobre uma cópia da cópia. Não rode `VACUUM FULL`, `REPACK` ou `pg_resetwal` no banco doente: reescrever ou zerar pode apagar o que ainda se lia",
      },
      {
        id: "bd-dado-corrompido--voltar-e-a-primeira-escolha",
        text: "Se há cópia boa e registro até perto do presente, restaure ao lado e compare. Se a corrupção entrou antes da cópia, volte mais atrás e use o registro, ou uma cópia antiga só para as tabelas afetadas. Por isso a retenção precisa ser maior que o tempo que se leva para notar um defeito",
      },
      {
        id: "bd-dado-corrompido--salvar-o-que-le",
        text: "Sem cópia, leia contornando o bloco: `SELECT ... WHERE ctid < '(3,0)' UNION ALL ... WHERE ctid >= '(4,0)'` salvou 942 de 1000 linhas aqui. Se só a soma não bate, `SET ignore_checksum_failure = on` e `CREATE TABLE salvo AS SELECT * FROM lote`, numa cópia da pasta, trazem também o que se lê no bloco: no ensaio, com um byte trocado, vieram as 1000, uma com texto errado e sem aviso de qual, então confira. `zero_damaged_pages` descarta o bloco ao ler: último recurso, sobre cópia. Depois reconstrua a tabela a partir do salvo e de outras fontes (recibos, sistemas vizinhos)",
      },
      {
        id: "bd-dado-corrompido--replica-e-copia-doentes",
        text: "A réplica por registro pode estar boa, porque o estrago de disco do principal não se propaga como comando, ou pode ter o mesmo problema de colação e de programa. Cópia física leva a corrupção junto. Confira cada candidata antes de confiar, e anote a data mais antiga em que o defeito existia",
      },
      {
        id: "bd-dado-corrompido--contar",
        text: "Informe o que se sabe: quais dados, qual período, o que foi recuperado e o que não. Se há dado pessoal perdido ou exposto, há prazo legal de comunicação a avaliar com quem responde por isso. Troque o hardware suspeito e acrescente a conferência que teria avisado antes",
      },
    ],
    tools: [
      "`pg_checksums`, `pg_amcheck` e a extensão `amcheck`",
      "Contêiner descartável para ensaiar",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "PostgreSQL: somas de conferência das páginas",
        url: "https://www.postgresql.org/docs/current/checksums.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: extensão amcheck",
        url: "https://www.postgresql.org/docs/current/amcheck.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL Wiki: corrupção",
        url: "https://wiki.postgresql.org/wiki/Corruption",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Não peça comando de conserto num banco real. Peça a árvore de decisão com o que confirmar em cada ramo, e exercite cada ramo num banco que você mesmo estragou antes.",
      prompt:
        "Estou ensaiando corrupção num PostgreSQL descartável. Sintoma:\n\n```text\n[mensagem de erro]\n```\n\nO que tenho: [cópias com data, réplica, registro arquivado, somas ligadas ou não].\n\nMonte a árvore de decisão começando por preservar a evidência. Em cada ramo, o que eu verifico, o que significa e o que eu perco se agir. Separe o que é seguro em qualquer caso do que destrói informação, e diga quando é hora de chamar alguém que conheça o produto por dentro.",
    },
    challenge:
      "Num banco descartável, estrague um bloco com `dd` (só ali), veja quem acusa e quem não, salve o que der e compare com a restauração de uma cópia. Depois plante um índice incoerente por outro meio de laboratório ou estude a saída do `amcheck`. Entregue o roteiro, as saídas e o relato.",
    mastery: [
      "Lista as origens possíveis antes de culpar uma.",
      "Detecta corrupção por soma e por conferência de estrutura.",
      "Preserva o estado antes de tentar consertar.",
      "Salva o que se lê e quantifica o que se perdeu.",
    ],
    selfCheck: [
      {
        question: "Uma consulta funciona e outra dá `invalid page`. O banco está bom em parte?",
        answer:
          "A primeira apenas não leu o bloco estragado. Há um defeito real, que pode se estender. Preserve o estado, verifique tudo e descubra desde quando existe.",
      },
      {
        question: "Por que não começar reindexando tudo?",
        answer:
          "Porque o índice não é o problema quando o bloco da tabela está ruim, e a reconstrução pode falhar ou apagar a evidência de um defeito de armazenamento que continuará estragando.",
      },
      {
        question: "Cópia diária com retenção de sete dias basta para corrupção?",
        answer:
          "Não se o defeito só for notado depois de sete dias: todas as cópias guardadas já o contêm. Verificação periódica e retenção maior cobrem a diferença.",
      },
    ],
  }),
];
