import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const BD_FASE_07: Topic[] = [
  defineTopic("bd-servidor-e-parametros", {
    summary:
      "O servidor visto de dentro: os processos, a pasta de dados, de onde veio cada parâmetro, o que muda na hora ou só ao reiniciar, os poucos que merecem conta e como mudar com medida e volta.",
    why: "Há centenas de parâmetros e muita receita copiada. Quem sabe de onde vem o valor em uso, quando a mudança vale e como desfazê-la ajusta poucos, com motivo. O resto fica como veio, e dois servidores que deveriam ser iguais deixam de divergir sem ninguém perceber.",
    subtopics: [
      {
        id: "bd-servidor-e-parametros--processos",
        text: "Um processo principal cria um processo por conexão; ao lado trabalham os de sempre: gravação de fundo, ponto de controle, escrita do registro, lançador da faxina e, desde a 18, os de leitura e escrita assíncrona (`io worker`). `ps` dentro do contêiner mostra todos, cada um com o que faz no nome",
      },
      {
        id: "bd-servidor-e-parametros--pasta-de-dados",
        text: "`SHOW data_directory` aponta a pasta com `base/` (tabelas e índices), `pg_wal/` (registro), `pg_xact/` (estado das transações) e os `.conf`. Nada ali se apaga, move ou edita à mão, salvo os arquivos de configuração. Copiar a pasta com o servidor ligado não é cópia: é assunto da fase de cópias",
      },
      {
        id: "bd-servidor-e-parametros--de-onde-veio",
        text: "`pg_settings` traz o valor, a unidade, `source` (padrão, arquivo, banco, papel, sessão), o arquivo e `context`. `pg_file_settings` mostra cada linha dos arquivos e se foi aplicada ou tem erro. `ALTER SYSTEM` grava em `postgresql.auto.conf`, que vale por cima do `postgresql.conf`",
      },
      {
        id: "bd-servidor-e-parametros--quando-vale",
        text: "`context` diz o que é preciso: `user` muda na sessão com `SET`; `sighup` pede recarga (`SELECT pg_reload_conf()`); `postmaster` pede reinício, e até lá `pending_restart` fica verdadeiro. `ALTER DATABASE` e `ALTER ROLE ... SET` valem para novas sessões daquele banco ou papel",
      },
      {
        id: "bd-servidor-e-parametros--dez-parametros",
        text: "Comece por poucos: `max_connections`, `shared_buffers`, `work_mem`, `maintenance_work_mem`, `effective_cache_size`, `max_wal_size`, `checkpoint_timeout`, `random_page_cost`, `autovacuum_max_workers` e `log_min_duration_statement`. Para cada um escreva a conta: memória da máquina, sessões no pico, volume de escrita, tipo de disco. Exemplo com números supostos: 8 GB só para o banco dão `shared_buffers` de 2 GB (25%), e 40 sessões com duas ordenações cada, a 16 MB de `work_mem`, já somam 1,3 GB",
      },
      {
        id: "bd-servidor-e-parametros--o-resto-fica",
        text: "Deixe o restante no padrão até ter um sintoma que ele explique. Nunca desligue `fsync`, `full_page_writes` nem o autovacuum para ganhar velocidade. Parâmetro copiado de outra máquina traz a conta dela junto, e um valor sem motivo anotado ninguém consegue depois remover",
      },
      {
        id: "bd-servidor-e-parametros--mudar-medir-voltar",
        text: "Uma mudança por vez: meça antes (com `pgbench` ou a sua carga), aplique, meça, registre. Para voltar, `ALTER SYSTEM RESET nome` e recarga ou reinício. Um valor inválido em parâmetro de partida pode impedir o servidor de subir: tenha acesso ao arquivo e ensaie no laboratório",
      },
      {
        id: "bd-servidor-e-parametros--iguais-de-verdade",
        text: "Compare dois servidores exportando `SELECT name, setting, source FROM pg_settings WHERE source NOT IN ('default', 'override') ORDER BY 1` e fazendo a diferença dos textos. Guarde a configuração desejada no histórico, junto do esquema, com o motivo em cada linha, e confira contra o servidor de tempos em tempos",
      },
    ],
    tools: [
      "`psql` e a visão `pg_settings`",
      "`pgbench`",
      "Controle de versão para a configuração",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "PostgreSQL: como definir parâmetros",
        url: "https://www.postgresql.org/docs/current/config-setting.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: consumo de recursos",
        url: "https://www.postgresql.org/docs/current/runtime-config-resource.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: recursos do sistema operacional",
        url: "https://www.postgresql.org/docs/current/kernel-resources.html",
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
        "Peça ao assistente a conta de cada parâmetro e o teste que a derrubaria, e confira o nome e a unidade em `pg_settings`: nome que não aparece ali foi inventado ou é de outra versão.",
      prompt:
        "Vou revisar a configuração de um PostgreSQL [versão]. Máquina: [memória, processadores, tipo de disco]. Uso: [sessões no pico, gravações por minuto, maior tabela]. Parâmetros fora do padrão, com a origem:\n\n```text\n[saída de pg_settings]\n```\n\nPara cada um, diga se a conta se sustenta, qual está faltando e qual você removeria. Marque o que pede reinício. Não proponha mais de três mudanças, e para cada uma dê a medida de antes e depois e o comando que a desfaz.",
    },
    challenge:
      "Exporte os parâmetros fora do padrão do seu laboratório, escolha dois para mudar com a conta escrita, meça com `pgbench` antes e depois e desfaça. Depois provoque um erro num arquivo de configuração e ache-o em `pg_file_settings` sem reiniciar. Entregue o arquivo comentado e as medidas.",
    mastery: [
      "Diz de onde veio o valor em uso de um parâmetro.",
      "Sabe se uma mudança pede `SET`, recarga ou reinício.",
      "Justifica cada valor alterado com uma conta.",
      "Desfaz uma mudança e prova que voltou.",
    ],
    selfCheck: [
      {
        question:
          "Mudei `shared_buffers` e recarreguei a configuração, mas o valor continua o mesmo. Por quê?",
        answer:
          "É um parâmetro de partida (`context = postmaster`): só vale depois do reinício. `pg_settings` mostra `pending_restart` verdadeiro enquanto a mudança espera.",
      },
      {
        question: "O `postgresql.conf` diz um valor e o servidor usa outro. Onde olhar?",
        answer:
          "Na coluna `source` de `pg_settings` e em `pg_file_settings`: `postgresql.auto.conf`, ajuste por banco ou papel, ou `SET` da sessão podem valer por cima do arquivo principal.",
      },
      {
        question: "Por que não copiar a configuração de um servidor maior?",
        answer:
          "Os valores foram calculados para a memória, o disco e a carga dele. Num servidor menor, o mesmo `work_mem` e os mesmos buffers podem esgotar a memória sob pico.",
      },
    ],
  }),
  defineTopic("bd-conexao-e-agrupador", {
    summary:
      "Quanto custa abrir e manter conexões, por que poucas trabalhando rendem mais que muitas disputando, o PgBouncer entre os programas e o banco, o que se perde agrupando por transação e o que fazer quando as vagas acabam.",
    why: "Cada serviço abre o seu conjunto, a soma passa do limite, e aumentar `max_connections` piora. O agrupador resolve e cobra um preço: o que dependia da sessão deixa de funcionar, às vezes em silêncio. Saber a conta e a lista de perdas evita as duas surpresas.",
    subtopics: [
      {
        id: "bd-conexao-e-agrupador--abrir-e-manter",
        text: "Abrir cria um processo, negocia e carrega catálogo; manter parada gasta memória e conta no limite. Numa medida feita aqui, abrir uma conexão nova por consulta levou 30 ms de conexão direta contra 1,9 ms via agrupador, e a vazão foi de 130 para 2000 transações por segundo",
      },
      {
        id: "bd-conexao-e-agrupador--mais-nao-rende",
        text: "Processadores são poucos; mais sessões ativas só trocam de vez mais vezes e disputam as mesmas páginas. Aqui, num contêiner de 2 processadores, leitura por chave deu cerca de 12 mil transações por segundo com 8 clientes e 8 mil com 200, com latência de 0,7 ms contra 25 ms",
      },
      {
        id: "bd-conexao-e-agrupador--a-conta",
        text: "Comece o conjunto perto de poucas vezes o número de processadores do servidor e ajuste medindo. Some todos: serviços vezes instâncias vezes tamanho do conjunto, mais rotinas, painéis e administradores. Essa soma, e não a de um serviço, é o que precisa caber em `max_connections` com folga",
      },
      {
        id: "bd-conexao-e-agrupador--sessao-ou-transacao",
        text: "O PgBouncer fica entre os programas e o banco. Em modo sessão, o cliente segura uma conexão do banco enquanto durar; em modo transação, devolve ao fim de cada uma, e centenas de clientes dividem dez. Aqui, 200 clientes em 10 conexões fizeram mais de 10 mil transações por segundo. O padrão do PgBouncer é o modo sessão",
      },
      {
        id: "bd-conexao-e-agrupador--o-que-se-perde",
        text: "Em modo transação não valem `SET` de sessão (salvo os poucos parâmetros que o PgBouncer acompanha), `LISTEN`, travas consultivas de sessão, cursor `WITH HOLD`, `PREPARE` por SQL nem tabela temporária que sobrevive à transação. E o erro pode ser silencioso: um `SET work_mem = '99MB'` de um cliente apareceu depois para outro, na mesma conexão do banco. Use `SET LOCAL` dentro da transação",
      },
      {
        id: "bd-conexao-e-agrupador--preparados",
        text: "Comando preparado pelo protocolo, o que as bibliotecas costumam usar, funciona em modo transação desde o PgBouncer 1.21, controlado por `max_prepared_statements`, ligado por padrão desde o 1.24. `PREPARE` escrito em SQL continua não servindo. Use a 1.26.2 ou mais nova: ela corrige uma falha que, em modo transação, podia mandar dados de um cliente para a conexão de outro, e uma no código dos preparados que vai da 1.21.0 à 1.26.1 (lista oficial consultada em 28/12/2026)",
      },
      {
        id: "bd-conexao-e-agrupador--duas-filas",
        text: "Sem agrupador, a fila é dentro do banco, disputando memória e travas; com ele, quem espera fica fora e barato. `SHOW POOLS` no console `pgbouncer` mostra clientes ativos, esperando e o tempo da maior espera. Fila que cresce aponta transação longa ou conjunto pequeno demais",
      },
      {
        id: "bd-conexao-e-agrupador--vaga-e-esgotamento",
        text: "`superuser_reserved_connections` (3) guarda vaga: primeiro os comuns recebem `remaining connection slots are reserved`, depois todos recebem `sorry, too many clients already`. Primeiro veja quem ocupa em `pg_stat_activity` e encerre as sessões paradas; só então corrija o conjunto de quem vazou",
      },
    ],
    tools: ["PgBouncer", "`pgbench`, com e sem `-C`", "Console `pgbouncer` (`SHOW POOLS`)"],
    resources: [
      {
        kind: "documentacao",
        title: "PgBouncer: modos de agrupamento e o que se perde",
        url: "https://www.pgbouncer.org/features.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PgBouncer: configuração",
        url: "https://www.pgbouncer.org/config.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: parâmetros de conexão",
        url: "https://www.postgresql.org/docs/current/runtime-config-connection.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça ao assistente que procure no seu código e na sua lista de recursos o que depende de sessão. Ele aponta suspeitos; quem confirma é o teste por trás do agrupador.",
      prompt:
        "Vou pôr o PgBouncer em modo transação na frente de um PostgreSQL. Lista dos serviços, instâncias e tamanho do conjunto de cada um: [liste]. Recursos de banco que os programas usam: [SET, LISTEN, tabelas temporárias, travas consultivas, preparados, outros ou não sei].\n\nPara cada recurso, diga se sobrevive, como eu testaria com duas conexões e qual a troca. Depois faça a conta de conexões no banco no pior caso e proponha os tamanhos, declarando o que é estimativa.",
    },
    challenge:
      "Instale o PgBouncer no laboratório (pacote do sistema), com `trust` só em 127.0.0.1. Compare `pgbench` direto e pelo agrupador com 8, 50 e 200 clientes, depois reproduza o `SET` que vaza para outro cliente. Entregue a tabela, o arquivo de configuração comentado e a lista do que a sua aplicação precisaria mudar.",
    mastery: [
      "Calcula a soma de conexões de todos os serviços.",
      "Mede a vazão com várias quantidades de clientes e escolhe o tamanho do conjunto.",
      "Diz o que deixa de funcionar em modo transação e prova um caso.",
      "Age na ordem certa quando as vagas se esgotam.",
    ],
    selfCheck: [
      {
        question:
          "Por que aumentar `max_connections` de 100 para 1000 não costuma resolver a fila?",
        answer:
          "Porque o trabalho continua limitado por processadores, disco e travas. Mais sessões simultâneas só dividem os mesmos recursos, com mais memória e mais disputa; um agrupador deixa a espera fora do banco.",
      },
      {
        question:
          "Um programa define `SET statement_timeout = '5s'` ao conectar e passa pelo agrupador em modo transação. O que acontece?",
        answer:
          "O ajuste fica na conexão do banco que atendeu aquele momento e não acompanha o cliente: a próxima transação pode cair em outra sem ele, e outro cliente pode herdá-lo. Defina no papel com `ALTER ROLE` ou use `SET LOCAL`. O `search_path` é exceção no PgBouncer 1.26 com PostgreSQL 18 ou mais novo: ali ele acompanha o cliente.",
      },
      {
        question: "Os papéis comuns recebem erro de vagas reservadas. O que isso permite a você?",
        answer:
          "Ainda entrar como superusuário nas vagas guardadas, ver quem ocupa em `pg_stat_activity` e encerrar o que está parado, antes que nem a administração consiga entrar.",
      },
    ],
  }),
  defineTopic("bd-vigiar-o-banco", {
    summary:
      "O que perguntar ao banco antes de montar qualquer gráfico: contadores e suas taxas, o que cada sessão faz, quem gasta tempo, transação velha, disco, número de transação, cópia, réplica, registro e o alarme que pede ação.",
    why: "Painel cheio de linhas não diz se o banco está bem, e alarme que dispara à toa acaba ignorado. Começando pelas perguntas, sobram poucos números com um limite e uma ação escrita ao lado, e a pessoa sabe o que fazer às três da manhã sem adivinhar.",
    subtopics: [
      {
        id: "bd-vigiar-o-banco--doze-perguntas",
        text: "Escreva primeiro: está aceitando conexão? está respondendo no tempo de sempre? quem espera quem? há transação velha? o disco acaba quando? o número de transação está longe do limite? a cópia rodou? voltou? a réplica acompanha? há erros novos? a faxina anda? quantas conexões sobram? Cada uma vira uma consulta",
      },
      {
        id: "bd-vigiar-o-banco--contador-e-taxa",
        text: "`pg_stat_database` acumula `xact_commit`, `deadlocks` e `temp_files` desde a zeragem. O número absoluto diz pouco; a diferença entre duas leituras, dividida pelo intervalo, diz a taxa. Guarde as leituras, note quando as estatísticas foram zeradas e desconfie de salto para zero",
      },
      {
        id: "bd-vigiar-o-banco--o-que-cada-sessao-faz",
        text: "`pg_stat_activity` mostra `state`, `wait_event_type`, `wait_event`, `xact_start` e `query_start`. Agrupe por estado e espera: muitas em `Lock` é fila, muitas `active` sem espera é processador, várias `idle in transaction` é programa que não fecha. A foto de agora não conta o que passou, então guarde amostras",
      },
      {
        id: "bd-vigiar-o-banco--tempo-somado",
        text: "`pg_stat_statements` entrega o que mais consome no período: compare duas leituras para isolar a última hora. Acompanhe também a consulta crítica pela média e pelo pior, porque uma que triplica de 2 para 6 ms some no total e é sentida por quem usa",
      },
      {
        id: "bd-vigiar-o-banco--transacao-e-numero",
        text: "Alarme em `now() - xact_start` acima do aceitável para o sistema e em `age(datfrozenxid)` bem acima do gatilho de 200 milhões, por exemplo em 400 milhões: chegar a 200 é o ciclo normal, e continuar subindo diz que a faxina forçada não está dando conta. Os dois avisam com folga o que vira inchaço, fila e, no limite, parada de escrita. O primeiro pede encerrar a sessão; o segundo, achar quem segura a faxina",
      },
      {
        id: "bd-vigiar-o-banco--disco-com-data",
        text: "Anote o tamanho do banco (`pg_database_size`), das maiores tabelas e de `pg_wal` todo dia. Com duas semanas de pontos, estime quando enche, e alarme pela data, não só pela porcentagem: 80% num disco que cresce 1% por mês é calma; o mesmo com 5% por dia não é",
      },
      {
        id: "bd-vigiar-o-banco--copia-e-replica",
        text: "`pg_stat_archiver` conta arquivamentos e falhas; `pg_stat_replication` mostra o atraso das réplicas; `pg_replication_slots` mostra pontos parados segurando registro. Para a cópia, o alarme é por ausência: sem sucesso nas últimas 24 horas. E o teste de restauração tem o seu próprio",
      },
      {
        id: "bd-vigiar-o-banco--o-normal-e-o-registro",
        text: "Compare com o normal do mesmo horário: terça às dez não é domingo às três. Ligue no registro o que ajuda (`log_min_duration_statement`, esperas, temporários) e evite valores de pessoas. O pgBadger resume o registro em relatório; guarde o arquivo por prazo definido",
      },
      {
        id: "bd-vigiar-o-banco--alarme-com-acao",
        text: 'Cada alarme tem limite, duração mínima, quem recebe e a primeira ação em uma linha. Se a resposta é "olhar depois", vai para o relatório semanal, não para o telefone. Teste o alarme provocando a condição no laboratório, e apague o que ninguém atendeu três vezes seguidas',
      },
    ],
    tools: ["Visões `pg_stat_*`", "`pg_stat_statements`", "pgBadger"],
    resources: [
      {
        kind: "documentacao",
        title: "PostgreSQL: estatísticas e visões de acompanhamento",
        url: "https://www.postgresql.org/docs/current/monitoring-stats.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: pg_stat_statements",
        url: "https://www.postgresql.org/docs/current/pgstatstatements.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: o que registrar",
        url: "https://www.postgresql.org/docs/current/runtime-config-logging.html",
        free: true,
        lang: "en",
      },
      {
        kind: "ferramenta",
        title: "pgBadger: relatório a partir do registro",
        url: "https://pgbadger.darold.net/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Leve as perguntas, não o painel. Peça uma consulta para cada uma, rode no laboratório e apague do plano toda consulta cujo resultado não mudaria nenhuma decisão sua.",
      prompt:
        "Ajude a escolher o que vigiar num PostgreSQL [versão] de um sistema com este uso: [horários, volume, quem sente quando para].\n\nMinhas perguntas: [liste as suas]. Para cada uma, escreva a consulta SQL na visão do próprio banco, o limite inicial com o motivo, por quanto tempo precisa persistir antes de avisar e a primeira ação. Diga quais perguntas estão faltando e quais não merecem acordar ninguém. Marque colunas que você não tem certeza que existem nesta versão.",
    },
    challenge:
      "Escreva um roteiro que colete, a cada minuto, seis números do laboratório e grave em tabela. Provoque uma fila, uma transação esquecida e um arquivamento que falha, e mostre qual alarme dispara para cada um. Entregue o roteiro, as consultas, a tabela coletada e a folha de ações.",
    mastery: [
      "Transforma contador acumulado em taxa por intervalo.",
      "Lê a lista de sessões e classifica o problema do momento.",
      "Prevê quando o disco acaba a partir de medidas diárias.",
      "Escreve um alarme com limite, duração e ação.",
    ],
    selfCheck: [
      {
        question: "O contador de impasses é 40. O banco está ruim?",
        answer:
          "Não dá para dizer sem o período e a tendência. 40 desde a instalação é ruído; 40 na última hora, quando o normal é zero, é um problema novo que pede o registro do servidor.",
      },
      {
        question: "Por que alarmar pela ausência de sucesso da cópia, e não pelo erro?",
        answer:
          "Porque a tarefa que não roda não gera erro algum: agendamento desligado, máquina parada ou roteiro travado ficam silenciosos. A falta do sucesso esperado pega todos esses casos.",
      },
      {
        question: "Que informação a foto de `pg_stat_activity` não dá?",
        answer:
          "O que aconteceu antes e já terminou. Uma fila que durou cinco minutos de manhã não aparece à tarde, a menos que tenham sido guardadas amostras ou registradas as esperas.",
      },
    ],
  }),
  defineTopic("bd-manutencao-marcada", {
    summary:
      "O calendário de quem cuida do banco: o que se faz todo dia, toda semana e uma vez por ano, a faxina que o automático não dá conta, reconstrução de índice, limpeza por prazo, conferência de integridade, correções e prova de que serviu.",
    why: "O que não tem data só é feito depois do incidente. Uma agenda curta, em que cada linha tem um motivo, evita o índice inchado, o dado velho que enche o disco e o servidor anos sem correção, e permite tirar da lista o que só ocupa janela de manutenção.",
    subtopics: [
      {
        id: "bd-manutencao-marcada--calendario-com-motivo",
        text: "Para cada linha: o que fazer, com que frequência, por quê, quanto demora, o que trava e como saber que deu certo. Diário: conferir cópia, alarmes e disco. Semanal: restauração de teste e consultas que subiram. Mensal: índices sem uso e crescimento. Anual: versão maior, certificados e o plano de volta",
      },
      {
        id: "bd-manutencao-marcada--faxina-e-estatistica",
        text: "A automática cuida do normal; marque `VACUUM` ou `ANALYZE` manual depois de carga ou exclusão grande, e antes de um período de pico, como a safra. Em tabelas enormes, ajuste por tabela em vez de agendar limpeza total. Não agende `VACUUM FULL`: ele trava a tabela pelo tempo todo",
      },
      {
        id: "bd-manutencao-marcada--indice-sem-parar",
        text: "`REINDEX INDEX CONCURRENTLY nome` reconstrói deixando gravar, e precisa de espaço para o índice novo. Só faz sentido quando a densidade das folhas caiu ou o índice está corrompido: agendar reconstrução de tudo por hábito gasta janela e registro. Se falhar, sobra índice inválido para apagar",
      },
      {
        id: "bd-manutencao-marcada--reescrever-tabela",
        text: "`REPACK` recupera espaço quando o inchaço é comprovado. Reserve disco livre igual à tabela mais índices, avise sobre a réplica que vai receber todo o volume e respeite as exigências do modo concorrente. Faça primeiro numa cópia para medir o tempo",
      },
      {
        id: "bd-manutencao-marcada--apagar-por-prazo",
        text: "Dado velho sai por regra com prazo escrito e dono. `DELETE` em lotes pequenos, com pausa, evita trava longa e rajada de registro; partição por data permite descartar um mês de uma vez. Confira antes o que aponta para as linhas e se há obrigação de guardar. Apagar sem cópia testada é sem volta",
      },
      {
        id: "bd-manutencao-marcada--integridade",
        text: "`pg_amcheck` confere tabelas e índices; com `--heapallindexed` verifica também se cada linha está no índice. É leitura pesada: rode numa cópia restaurada ou na janela. Aqui, varreu `pesagem` e seus índices, 17658 páginas, e saiu com código 0, o que significa sem problema encontrado nesse conjunto",
      },
      {
        id: "bd-manutencao-marcada--correcoes",
        text: "A versão menor corrige defeitos e falhas de segurança sem mudar o formato dos dados: trocar o programa e reiniciar. A política do projeto (consultada em 28/12/2026) fala em publicar correções ao menos a cada dois meses, e cada versão maior tem cinco anos. Leia as notas, ensaie, marque a janela e o plano de volta",
      },
      {
        id: "bd-manutencao-marcada--rodou-nao-e-funcionou",
        text: "Cada tarefa registra início, fim, resultado e o número que prova o efeito: tamanho antes e depois, linhas apagadas, erros achados. Um roteiro que engole erro sai com código zero sem ter feito nada. Uma vez por trimestre, pergunte de cada linha: o que pioraria se eu a tirasse?",
      },
    ],
    tools: ["`pg_amcheck`", "`REINDEX` e `REPACK`", "Agendador do sistema"],
    resources: [
      {
        kind: "documentacao",
        title: "PostgreSQL: reconstrução de índices de rotina",
        url: "https://www.postgresql.org/docs/current/routine-reindex.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: REINDEX",
        url: "https://www.postgresql.org/docs/current/sql-reindex.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: REPACK",
        url: "https://www.postgresql.org/docs/current/sql-repack.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: política de versões",
        url: "https://www.postgresql.org/support/versioning/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Entregue ao assistente a sua agenda atual e peça o motivo de cada linha. A que nem ele nem você defenderem com um sintoma real sai, e a que falta entra com a medida que a justifica.",
      prompt:
        "Revise a agenda de manutenção de um PostgreSQL. Uso: [volume, horários livres, existe réplica]. Agenda atual:\n\n```text\n[tarefa, frequência, duração]\n```\n\nPara cada tarefa, diga qual problema evita, o que trava, que espaço pede e como verificar o efeito. Aponte tarefas sem motivo, as que faltam e conflitos de horário com cópia e carga. Não invente prazo legal de retenção: onde depender de lei, escreva que preciso consultar quem responde por isso na organização.",
    },
    challenge:
      "Monte o calendário do laboratório com pelo menos oito linhas, automatize duas (conferência de integridade e exclusão por prazo em lotes) e faça cada uma gravar o resultado. Provoque uma falha e mostre que o registro a mostra. Entregue o calendário, os roteiros e um relatório de um mês simulado.",
    mastery: [
      "Justifica cada tarefa com o problema que ela evita.",
      "Reconstrói índice e reescreve tabela sem parar o sistema.",
      "Apaga por prazo em lotes, com volta planejada.",
      "Distingue tarefa que rodou de tarefa que funcionou.",
    ],
    selfCheck: [
      {
        question: "Por que não reconstruir todos os índices toda madrugada?",
        answer:
          "Gasta janela, disco e registro sem benefício quando não há inchaço nem defeito, e pode atrasar a réplica e a cópia. Reconstrói-se quando a medida mostra necessidade.",
      },
      {
        question: "Qual é a diferença entre atualizar de 19.0 para 19.1 e de 18 para 19?",
        answer:
          "A menor mantém o formato dos dados e se faz trocando o programa e reiniciando. A maior pede conversão (`pg_upgrade`, cópia lógica ou replicação lógica), ensaio e plano de volta próprios.",
      },
      {
        question: "Como saber se a conferência de integridade semanal é útil?",
        answer:
          "Ela termina com registro do que conferiu e do resultado, o alarme dispara se não rodar, e já foi testada contra um banco com defeito plantado no laboratório.",
      },
    ],
  }),
  defineTopic("bd-dia-ruim", {
    summary:
      "Os quatro defeitos que param um banco e o que fazer em cada um: disco cheio, conexões esgotadas, consulta que derruba tudo e ponto de replicação esquecido, na ordem estancar, entender, avisar e registrar.",
    why: "Sob pressão, a primeira ideia é a que mais estraga: apagar arquivos grandes, matar processos, reiniciar. Um roteiro curto, ensaiado antes, troca o pânico por passos que não pioram, e deixa o registro que evita o mesmo dia de novo.",
    subtopics: [
      {
        id: "bd-dia-ruim--estancar-depois-entender",
        text: "Primeiro pare o dano sem destruir evidência: cortar a carga que não é urgente, encerrar a sessão culpada, liberar espaço que é seguro liberar. Depois entenda. Antes de cada ação, guarde `pg_stat_activity`, o fim do registro e o `df`: meia hora depois ninguém lembra o que havia",
      },
      {
        id: "bd-dia-ruim--o-que-nunca-fazer",
        text: 'Nunca apague arquivo dentro de `pg_wal`, nunca use `kill -9` no servidor ou em seus processos, nunca rode `pg_resetwal` para "destravar" e não reinicie sem olhar o motivo: o reinício esvazia a memória, desfaz evidência e pode demorar mais que a falha. Faça uma cópia da pasta parada antes de qualquer reparo',
      },
      {
        id: "bd-dia-ruim--disco-cheio",
        text: "No laboratório, com disco de 400 MB e um ponto de replicação sem consumidor, o registro cresceu até `PANIC: could not write to file ... No space left on device`, e o servidor não voltou. Aumente o volume ou libere arquivos que não são do banco; depois remova o ponto órfão e rode `CHECKPOINT`, que é quando o registro solto sai do disco. `max_slot_wal_keep_size` põe teto",
      },
      {
        id: "bd-dia-ruim--o-que-cresceu",
        text: "Procure em ordem: `pg_wal` (ponto parado, arquivamento falhando), temporários de consulta, registro de texto sem rotação, tabelas e índices (`pg_total_relation_size`). `pg_ls_waldir()` e `pg_replication_slots` respondem sem entrar no disco. Apague dados só com o que puder restaurar",
      },
      {
        id: "bd-dia-ruim--conexoes-esgotadas",
        text: "Entre como superusuário pela vaga reservada, agrupe por papel, programa e estado e encerre as sessões paradas com `pg_terminate_backend`. Se a origem é uma fila atrás de uma trava, derrubar conexões só abre lugar para outras que vão esperar: resolva a raiz da fila primeiro",
      },
      {
        id: "bd-dia-ruim--consulta-que-derruba",
        text: "Uma junção sem condição ou um relatório sem filtro ocupam processador e disco temporário. Cancele, confirme se o programa não repete e proteja: `statement_timeout` e `temp_file_limit` por papel. Se o plano mudou de ontem para hoje, veja estatísticas recentes e compare planos antes de criar índice às pressas",
      },
      {
        id: "bd-dia-ruim--avisar-e-anotar",
        text: "Diga a quem usa o que está parado, o que funciona e quando volta a falar, sem prometer prazo que não sabe. Anote hora, comando e resultado numa linha cada, enquanto acontece. A linha do tempo é o que permite decidir sem repetir tentativas e explicar depois",
      },
      {
        id: "bd-dia-ruim--relato-e-ensaio",
        text: "Feche com um relato sem culpado: o que aconteceu, por que o sistema permitiu, como foi percebido e a ação com dono e data que impede ou antecipa o próximo. Depois ensaie os quatro defeitos no laboratório a cada semestre, com alguém cronometrando e sem olhar o relato antigo",
      },
    ],
    tools: [
      "`psql` com as visões de acompanhamento",
      "`df` e o registro do servidor",
      "Contêiner descartável para o ensaio",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "PostgreSQL: acompanhar o uso de disco",
        url: "https://www.postgresql.org/docs/current/diskusage.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: funções de administração",
        url: "https://www.postgresql.org/docs/current/functions-admin.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: parâmetros de replicação lógica",
        url: "https://www.postgresql.org/docs/current/logical-replication-config.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use o assistente no ensaio, e não como comandante no dia real: ele faz o papel do defeito e revela uma pista por vez, só a partir da próxima pergunta que você fizer.",
      prompt:
        "Simule um dia ruim num PostgreSQL de estudo para eu treinar. Escolha em segredo um destes: disco cheio, conexões esgotadas, consulta que consome tudo ou ponto de replicação esquecido.\n\nDescreva só o sintoma que um usuário relataria. Eu digo o comando que rodaria, e você responde com uma saída plausível. Se o comando for destrutivo, pare e me pergunte o que ele apaga. No fim, revele a causa e liste os passos que sobraram ou faltaram na minha condução.",
    },
    challenge:
      "Suba um contêiner descartável com disco pequeno, em que o servidor não é o processo principal (se o contêiner parar, o `--tmpfs` some com os dados): `docker run -d --name mel-cheio --entrypoint sleep -u postgres --tmpfs '/disco:size=400m,uid=999,gid=999' postgres:19 infinity`. Com `docker exec mel-cheio`, rode `initdb -D /disco/dados`, `pg_ctl -D /disco/dados -o '-c max_wal_size=128MB' -l /tmp/log start` e `dd if=/dev/zero of=/disco/lastro bs=1M count=50`. No `psql`, `SELECT pg_create_physical_replication_slot('orfao', true);` cria o ponto parado e `SELECT count(pg_logical_emit_message(false, 'x', repeat('m', 1000000))) FROM generate_series(1, 400);` enche o disco de registro. Recupere sem apagar nada de `pg_wal`: remova o lastro, suba, remova o ponto (`pg_drop_replication_slot`) e rode `CHECKPOINT`. Depois esgote as conexões e solte-as. Cronometre os dois. Entregue a linha do tempo, os comandos, o roteiro revisado de uma página e a ação preventiva de cada caso.",
    mastery: [
      "Segue a ordem estancar, entender e registrar sem destruir evidência.",
      "Acha o que encheu o disco e libera espaço com segurança.",
      "Recupera acesso quando as conexões se esgotam.",
      "Escreve relato sem culpado com ação verificável.",
    ],
    selfCheck: [
      {
        question: "O disco encheu e `pg_wal` é a maior pasta. O que você não faz e o que faz?",
        answer:
          "Não apaga arquivos de `pg_wal`. Descobre o que os segura (ponto de replicação, arquivamento falhando), remove ou conserta a causa e, se preciso, aumenta o volume para o servidor subir.",
      },
      {
        question: "Por que encerrar todas as conexões pode não resolver o esgotamento?",
        answer:
          "Se todas esperam uma trava ou o programa reabre em seguida, o conjunto enche de novo em segundos. É preciso achar a raiz: a sessão que segura ou o conjunto mal dimensionado.",
      },
      {
        question: "Para que anotar hora e comando durante o incidente?",
        answer:
          "Para saber o que já foi tentado, relacionar cada efeito à ação que o causou, passar o caso a outra pessoa sem repetir passos e escrever depois um relato verdadeiro.",
      },
    ],
  }),
];
