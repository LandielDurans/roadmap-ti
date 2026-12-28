import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const BD_FASE_04: Topic[] = [
  defineTopic("bd-pagina-e-linha", {
    summary:
      "Abrir o arquivo de uma tabela por dentro: a página de 8 kB, os ponteiros, o cabeçalho de cada linha, o espaço perdido em alinhamento, o valor grande guardado à parte e a conta que prevê o tamanho antes de a tabela existir.",
    why: "O banco não busca linha no disco: busca a página inteira em que ela está. Quem sabe quantas linhas cabem numa página prevê o tamanho da tabela, entende por que uma consulta lê sete mil páginas para somar uma coluna e descobre que a ordem das colunas muda o espaço gasto sem mudar um único dado.",
    subtopics: [
      {
        id: "bd-pagina-e-linha--pagina-nao-linha",
        text: "Página (ou bloco) é a unidade de leitura e gravação, com 8 kB no PostgreSQL como vem compilado: pedir uma linha traz a página toda para a memória, com as vizinhas junto. Numa medida feita aqui, a tabela `pesagem` com um milhão de linhas inventadas ocupou 7353 páginas, e somar `gramas` leu as 7353. Crie a sua, que as fases 4 e 5 usam: `CREATE TABLE pesagem (id bigint GENERATED ALWAYS AS IDENTITY, colmeia int NOT NULL, lido_em timestamptz NOT NULL, gramas int NOT NULL);` e `INSERT INTO pesagem (colmeia, lido_em, gramas) SELECT (random() * 999)::int, timestamptz '2026-01-01 00:00Z' + n * interval '20 seconds', 20000 + (random() * 9999)::int FROM generate_series(1, 1000000) AS n;`",
      },
      {
        id: "bd-pagina-e-linha--dentro-dos-8kb",
        text: "Dentro da página: 24 bytes de cabeçalho, depois um vetor de ponteiros de 4 bytes que cresce para a frente, o espaço livre no meio e as linhas empilhadas de trás para a frente. Com a extensão `pageinspect` (`CREATE EXTENSION pageinspect;` uma vez por banco, como as outras citadas daqui em diante; só superusuário usa), `page_header(get_raw_page('tambor', 0))` mostra onde o espaço livre começa (`lower`) e termina (`upper`)",
      },
      {
        id: "bd-pagina-e-linha--endereco-ctid",
        text: "A coluna escondida `ctid` é o endereço físico: `(0,3)` quer dizer página 0, ponteiro 3. O índice aponta para esse par, e o ponteiro permite mover a linha dentro da página sem mudar o endereço. Não use `ctid` como identificador: atualizar a linha ou reescrever a tabela troca o valor",
      },
      {
        id: "bd-pagina-e-linha--alinhamento",
        text: "Cada tipo começa em posição múltipla do seu alinhamento, e o buraco antes dele é espaço pago. Numa medida feita aqui, um milhão de linhas com colunas na ordem `boolean, bigint, smallint, timestamptz, int` ocupou 65 MB; na ordem `bigint, timestamptz, int, smallint, boolean`, 50 MB. Colunas de 8 bytes primeiro, de texto e sim ou não no fim",
      },
      {
        id: "bd-pagina-e-linha--valor-grande",
        text: "Linha não atravessa página. Quando passa de cerca de 2 kB, o TOAST comprime o campo grande e, se ainda não couber, corta em pedaços e guarda em uma tabela auxiliar. Numa medida feita aqui, 32 mil caracteres repetidos viraram 169 bytes dentro da própria linha; 64 mil caracteres sem padrão foram para fora. `pg_column_size` e `pg_column_toast_chunk_id` mostram qual foi o caso",
      },
      {
        id: "bd-pagina-e-linha--arquivos",
        text: "Cada tabela e cada índice são arquivos na pasta de dados: `pg_relation_filepath('pesagem')` diz o caminho. Ao lado do arquivo principal ficam `_fsm` (mapa de espaço livre, para achar onde cabe uma linha nova) e `_vm` (mapa de visibilidade, explicado em versões da linha). Olhe, não mexa: apagar arquivo ali corrompe o banco",
      },
      {
        id: "bd-pagina-e-linha--estimar",
        text: "Estimativa antes de criar: 24 bytes de cabeçalho por linha, mais as colunas com seus buracos, arredondado para múltiplo de 8, mais 4 do ponteiro. Para `pesagem` dá 60 bytes; 8168 dividido por 60 são 136 linhas por página; um milhão pede 7353 páginas, cerca de 57 MB. Índice fica fora dessa conta e precisa ser somado",
      },
      {
        id: "bd-pagina-e-linha--medir-o-real",
        text: "Medir o que existe: `pg_relation_size` é só o arquivo principal, `pg_table_size` soma TOAST e mapas, `pg_indexes_size` soma os índices e `pg_total_relation_size` soma tudo, com `pg_size_pretty` para ler. Citar o número errado é como dizer que a tabela tem 57 MB quando a cópia vai carregar o dobro",
      },
      {
        id: "bd-pagina-e-linha--outro-banco",
        text: "A mesma tabela muda de tamanho em outro produto porque o formato muda. O SQLite grava inteiro pequeno em menos bytes que inteiro grande e não reserva alinhamento; o InnoDB, do MySQL, guarda as linhas dentro da árvore da chave primária. Ao comparar dois bancos, compare tabela mais índices mais registro, e não só o arquivo da tabela",
      },
    ],
    tools: ["`psql`", "Extensão `pageinspect`", "Funções `pg_relation_size` e afins"],
    resources: [
      {
        kind: "documentacao",
        title: "PostgreSQL: formato da página",
        url: "https://www.postgresql.org/docs/current/storage-page-layout.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: TOAST, o armazenamento de valores grandes",
        url: "https://www.postgresql.org/docs/current/storage-toast.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: extensão pageinspect",
        url: "https://www.postgresql.org/docs/current/pageinspect.html",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "SQLite: formato do arquivo, para comparar",
        url: "https://www.sqlite.org/fileformat2.html",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "The Internals of PostgreSQL",
        url: "https://www.interdb.jp/pg/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Faça a conta de bytes à mão antes de perguntar e use o assistente para atacar a sua conta. O juiz é `pg_relation_size` na sua máquina, nunca a resposta do chat.",
      prompt:
        "Vou estimar o tamanho de uma tabela PostgreSQL antes de criá-la e quero que você confira a conta sem refazê-la do seu jeito.\n\n```sql\n[cole o CREATE TABLE]\n```\n\nLinhas previstas: [número]. Minha conta de bytes por linha e de linhas por página: [escreva].\n\nAponte só onde errei (cabeçalho, alinhamento, texto variável ou ponteiro), diga qual consulta confirma cada parcela e proponha uma ordem de colunas. Se algum número depender da versão, avise para eu conferir na documentação.",
    },
    challenge:
      "Escolha uma tabela de pelo menos seis colunas de tipos diferentes. Escreva a previsão de bytes por linha e de páginas para 500 mil linhas, gere os dados com `generate_series` e meça. Depois recrie com as colunas reordenadas e meça de novo. Entregue o roteiro SQL e uma tabela com previsto, medido e a explicação da diferença.",
    mastery: [
      "Calcula quantas linhas cabem numa página e confere com `heap_page_items`.",
      "Aponta numa definição de tabela onde nasce o espaço de alinhamento e reordena.",
      "Distingue o tamanho do arquivo principal, o da tabela com TOAST e o total com índices.",
      "Diz se um campo grande ficou na linha ou foi para a tabela auxiliar, e prova.",
    ],
    selfCheck: [
      {
        question: "Uma consulta pede uma única linha de uma tabela. Quanto o banco lê da tabela?",
        answer:
          "Pelo menos uma página inteira, de 8 kB, depois de saber qual é (pelo índice ou varrendo). Ler uma linha ou as 136 da mesma página custa a mesma busca, e por isso linhas usadas juntas que moram juntas saem baratas.",
      },
      {
        question: "Por que mudar a ordem das colunas pode encolher a tabela sem mudar nenhum dado?",
        answer:
          "Porque cada tipo precisa começar num múltiplo do seu alinhamento. Um `boolean` antes de um `bigint` deixa 7 bytes vazios em toda linha. Pondo as colunas largas primeiro, os buracos diminuem. O ganho se mede, e trocar a ordem de uma tabela pronta exige reescrevê-la.",
      },
      {
        question:
          "Duas colunas de texto têm 50 mil caracteres. Uma ocupa 200 bytes e a outra 46 mil. O que explica?",
        answer:
          "Compressão. Texto repetitivo encolhe muito e cabe na própria linha; texto sem padrão encolhe pouco e é cortado em pedaços na tabela TOAST. Estimar pelo número de caracteres erra nos dois casos: é preciso medir com amostra parecida com o dado real.",
      },
    ],
  }),
  defineTopic("bd-memoria-e-disco", {
    summary:
      "Seguir uma página do disco até o plano de execução: a memória do banco e a do sistema, o que é expulso primeiro, quando a página mudada volta para o disco, o que a taxa de acerto esconde e quanta memória cada operação pode tomar.",
    why: "A mesma consulta leva milissegundos ou segundos conforme as páginas estejam ou não na memória, e quem não sabe disso compara duas medidas e conclui que a mudança ajudou quando foi só o cache. Os parâmetros de memória também são onde um ajuste otimista derruba o servidor.",
    subtopics: [
      {
        id: "bd-memoria-e-disco--duas-memorias",
        text: "Há duas camadas: `shared_buffers`, a memória que o PostgreSQL administra, e o cache de arquivos do sistema operacional por baixo. `shared read` no plano quer dizer que a página não estava na primeira, e não que o disco girou: ela pode ter vindo do cache do sistema em microssegundos",
      },
      {
        id: "bd-memoria-e-disco--hit-e-read",
        text: "`EXPLAIN (ANALYZE, BUFFERS)` roda a consulta e conta páginas: `shared hit` achadas na memória do banco, `read` buscadas fora, `dirtied` mudadas. Logo depois de reiniciar, uma varredura de `pesagem` mostrou `read=7353` e nenhum `hit`. A contagem de páginas é comparável entre máquinas; o tempo não é",
      },
      {
        id: "bd-memoria-e-disco--quem-sai",
        text: "Cheia a memória, alguém sai: cada página tem um contador de uso que sobe quando é tocada e desce quando um ponteiro circular passa procurando vaga; sai quem chega a zero. Varredura de tabela grande usa um anel pequeno para não varrer o cache inteiro: aqui, depois de ler as 7353 páginas, só 94 ficaram, segundo a extensão `pg_buffercache`",
      },
      {
        id: "bd-memoria-e-disco--paginas-sujas",
        text: "Mudar uma linha altera a página na memória, que fica suja; o arquivo recebe a gravação mais tarde, por três caminhos: o processo de fundo de escrita, o ponto de controle ou a própria sessão que precisa da vaga. `pg_stat_io` separa quem escreveu. Sessão gravando muito para abrir espaço é sinal de memória apertada",
      },
      {
        id: "bd-memoria-e-disco--ponto-de-controle",
        text: "O ponto de controle grava todas as páginas sujas e marca de onde a recuperação pode partir. Dispara por tempo (`checkpoint_timeout`, 5 min por padrão) ou por volume de registro (`max_wal_size`, 1 GB), e espalha a escrita em 90% do intervalo. Disparos frequentes por volume causam soluços de escrita; a linha `checkpoint complete` do registro do servidor conta quanto gravou",
      },
      {
        id: "bd-memoria-e-disco--taxa-de-acerto",
        text: "`pg_stat_database` dá `blks_hit` e `blks_read`, e a razão vira porcentagem. Ela mede proporção, não trabalho: uma consulta que visita sete mil páginas já na memória para devolver mil linhas tem 100% de acerto e continua desperdiçando. E o total é acumulado desde a última zeragem, então um pico de hoje some na média do mês",
      },
      {
        id: "bd-memoria-e-disco--quanto-dar",
        text: "`shared_buffers` vem com 128 MB. A documentação sugere 25% da memória como ponto de partida num servidor dedicado com 1 GB ou mais, e diz ser improvável que passar de 40% ajude, porque o cache do sistema também trabalha. Mudar exige reiniciar. `effective_cache_size` não reserva nada: só informa ao planejador quanto cache esperar",
      },
      {
        id: "bd-memoria-e-disco--por-operacao",
        text: "`work_mem` (4 MB) vale por operação de ordenar ou de montar tabela de dispersão, não por sessão nem pelo servidor, e a dispersão pode usar o dobro (`hash_mem_multiplier`). Cem sessões com duas operações cada podem pedir 800 MB ou mais. Aumente para uma consulta com `SET work_mem`, e não para todo mundo",
      },
      {
        id: "bd-memoria-e-disco--frio-e-adiantado",
        text: "Depois de reiniciar, o cache está vazio e as primeiras consultas pagam a leitura: meça sempre duas vezes e anote qual foi. A leitura adiantada pede várias páginas antes de precisar (`effective_io_concurrency`), e `pg_prewarm` carrega uma tabela de propósito, útil antes de devolver um servidor reiniciado ao uso",
      },
    ],
    tools: [
      "`psql`",
      "Extensão `pg_buffercache`",
      "Extensão `pg_prewarm`",
      "Visões `pg_stat_io` e `pg_stat_database`",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "PostgreSQL: parâmetros de consumo de recursos",
        url: "https://www.postgresql.org/docs/current/runtime-config-resource.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: extensão pg_buffercache",
        url: "https://www.postgresql.org/docs/current/pgbuffercache.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: registro de escrita e ponto de controle",
        url: "https://www.postgresql.org/docs/current/wal-configuration.html",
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
    ],
    ai: {
      strategy:
        "Leve ao assistente a memória total, o que mais roda na máquina e os contadores medidos. Peça contas que você possa conferir, e recuse valor de parâmetro sem a conta que o sustenta.",
      prompt:
        "Preciso decidir a memória de um PostgreSQL. Máquina: [memória total] e [o que mais roda nela]. Sessões simultâneas no pico: [número]. Saída de `pg_stat_database` e de `pg_stat_io`:\n\n```text\n[cole aqui]\n```\n\nConsulta mais pesada e o plano dela com BUFFERS: [cole].\n\nMostre a conta do pior caso de memória com `work_mem`, diga o que os contadores permitem concluir e o que eles não permitem, e proponha uma mudança só, com a medida que a confirmaria ou derrubaria.",
    },
    challenge:
      "No laboratório, reinicie o servidor e rode a mesma varredura três vezes, anotando `hit`, `read` e tempo. Repita com `ALTER SYSTEM SET shared_buffers = '512MB';` e `docker restart mel-pg`, e desfaça no fim com `ALTER SYSTEM RESET shared_buffers;` e outro reinício. Depois conte em `pg_buffercache` quantas páginas da tabela ficaram. Entregue a tabela das medidas e três frases dizendo o que mudou e o que não mudou.",
    mastery: [
      "Lê um plano com BUFFERS e diz o que veio da memória do banco e o que veio de fora.",
      "Calcula o pior caso de `work_mem` para um número de sessões.",
      "Explica por que uma taxa de acerto alta não absolve uma consulta.",
      "Repete uma medida com cache frio e quente e anota qual é qual.",
    ],
    selfCheck: [
      {
        question:
          "O plano mostra `shared read=7353` e a consulta terminou quase na hora. O disco é tão rápido assim?",
        answer:
          "Não necessariamente. `read` só diz que a página não estava em `shared_buffers`. Ela pode ter saído do cache do sistema operacional, que também é memória. Reiniciar o banco esvazia a primeira camada, não a segunda.",
      },
      {
        question: "Por que subir `work_mem` de 4 MB para 256 MB no servidor inteiro é perigoso?",
        answer:
          "Porque o limite vale para cada ordenação ou dispersão de cada sessão, ao mesmo tempo. Poucas dezenas de sessões com consultas de várias operações somam gigabytes, o sistema passa a trocar para disco ou mata o processo. O caminho é aumentar só na sessão ou no papel que precisa.",
      },
      {
        question: "O que uma varredura de tabela grande faz para não expulsar o cache todo?",
        answer:
          "Recicla um conjunto pequeno de vagas, o anel, em vez de tomar vagas novas. Por isso, depois dela, a tabela continua quase toda fora de `shared_buffers`, e uma segunda execução volta a mostrar muitos `read`.",
      },
    ],
  }),
  defineTopic("bd-registro-de-escrita", {
    summary:
      "O registro de escrita (WAL): anotar a mudança antes de fazê-la, o que o `COMMIT` promete, como o servidor se refaz depois de uma queda, quanto registro cada comando gera e por que cópia, réplica e volta no tempo nascem dele.",
    why: "A energia acaba no meio de uma gravação, o processo é morto, a página sai pela metade. O banco continua certo porque escreveu antes, em outro lugar, o que ia fazer. Sem entender isso, a pessoa desliga a proteção para ganhar velocidade sem saber o que entregou em troca, ou apaga o registro para liberar disco e perde o banco.",
    subtopics: [
      {
        id: "bd-registro-de-escrita--anotar-antes",
        text: "WAL, de write-ahead log: antes de a página mudada chegar ao arquivo, a descrição da mudança já está gravada no registro. O registro é escrito em sequência, o que custa bem menos que espalhar páginas pelo disco, e um arquivo de dados atrasado deixa de ser problema, porque dá para refazer o que falta",
      },
      {
        id: "bd-registro-de-escrita--o-que-o-commit-promete",
        text: 'Quando o `COMMIT` responde, o registro daquela transação foi forçado para o armazenamento, e ela sobrevive à queda. A promessa depende de quem está embaixo: disco ou controladora que responde "gravei" com o dado ainda em memória volátil está mentindo, e `fsync = off` desliga a proteção toda. Nunca faça isso com dado que importa',
      },
      {
        id: "bd-registro-de-escrita--refazer",
        text: "Ao subir depois de uma queda, o servidor parte do último ponto de controle e reaplica o registro até o fim. No registro do servidor aparecem `database system was not properly shut down; automatic recovery in progress`, `redo starts at` e `redo done at`. Transação sem `COMMIT` não aparece para ninguém: os restos dela são versões que nunca valeram",
      },
      {
        id: "bd-registro-de-escrita--lsn",
        text: "LSN é a posição no registro, como `0/21F44838`, e só cresce. `pg_current_wal_lsn()` diz onde estamos e `pg_wal_lsn_diff` mede a distância em bytes entre duas posições. A mesma régua mede o atraso de uma réplica, o volume gerado por um comando e o ponto para onde voltar no tempo",
      },
      {
        id: "bd-registro-de-escrita--pagina-pela-metade",
        text: "Uma página de 8 kB pode ficar gravada só em parte. Por isso, na primeira mudança de cada página depois de um ponto de controle, o registro guarda a página inteira (`full_page_writes`, ligado por padrão). Numa medida feita aqui, atualizar uma linha logo após o ponto de controle gerou 408 bytes; atualizar de novo, 112. `pg_get_wal_records_info`, da extensão `pg_walinspect`, mostra cada registro",
      },
      {
        id: "bd-registro-de-escrita--confirmar-sem-esperar",
        text: "`synchronous_commit = off` responde antes de o registro chegar ao armazenamento. Numa medida feita aqui, um cliente só inserindo uma linha por vez passou de cerca de 500 para 26 mil transações por segundo. O preço: uma queda perde o que foi confirmado nos últimos instantes (até três vezes `wal_writer_delay`, 600 ms no padrão), sem corromper o banco. Serve a dado que se refaz, nunca a pagamento",
      },
      {
        id: "bd-registro-de-escrita--volume",
        text: "Meça com LSN antes e depois. Aqui, inserir 100 mil linhas em uma tabela de 13 MB gerou 15 MB de registro; atualizar todas, 36 MB; apagar todas logo após um ponto de controle, 33 MB, puxados pelas páginas inteiras; `TRUNCATE`, cerca de 10 kB. Carga grande enche o disco de registro e atrasa a réplica antes de encher o de dados",
      },
      {
        id: "bd-registro-de-escrita--derrubar-de-proposito",
        text: "Ensaio no laboratório: grave uma linha confirmada, deixe outra transação aberta e mate o servidor com `docker kill -s KILL mel-pg`. Isso derruba tudo o que roda no contêiner, então faça só ali. Ao religar, a confirmada está lá, a aberta não, e `docker logs` conta a recuperação",
      },
      {
        id: "bd-registro-de-escrita--quem-depende",
        text: "Cópia física, réplica, volta a um instante e replicação lógica leem o mesmo registro. Os arquivos ficam em `pg_wal`, em pedaços de 16 MB, e o servidor os recicla sozinho. Apagar um à mão para liberar espaço pode deixar o banco sem como se recuperar: descubra o que está segurando o registro, em vez de remover",
      },
    ],
    tools: [
      "`psql`",
      "Extensão `pg_walinspect`",
      "`docker logs` e `docker kill`, só no laboratório",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "PostgreSQL: introdução ao registro de escrita",
        url: "https://www.postgresql.org/docs/current/wal-intro.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: confiabilidade e armazenamento",
        url: "https://www.postgresql.org/docs/current/wal-reliability.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: parâmetros do registro",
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
        "Peça ao assistente que preveja o que sobra depois de cada queda que você inventar, escreva a sua previsão ao lado e derrube o servidor para decidir quem acertou.",
      prompt:
        "Vamos fazer um jogo de queda de energia com PostgreSQL. Descrevo a configuração ([synchronous_commit], [fsync], [full_page_writes]) e uma linha do tempo: quais transações confirmaram, quais estavam abertas e quando o último ponto de controle terminou.\n\n```text\n[linha do tempo]\n```\n\nPara cada transação, diga se os dados sobrevivem e por qual mecanismo. Marque o que depende do disco respeitar o pedido de gravação. Depois me dê o roteiro para reproduzir o caso num contêiner descartável, sem tocar em banco real.",
    },
    challenge:
      "Monte o ensaio de queda: três transações confirmadas, uma aberta, `docker kill` e religada. Repita com `synchronous_commit = off` gravando em laço e conte quantas confirmadas sumiram (pode ser zero, e o relatório deve dizer por quê). Entregue o roteiro, o trecho do registro da recuperação e a conta de bytes de registro de uma carga sua.",
    mastery: [
      "Explica a ordem entre gravar o registro, responder ao `COMMIT` e gravar a página.",
      "Mede quanto registro um comando gera usando LSN.",
      "Derruba um servidor de laboratório e lê a recuperação no registro.",
      "Diz o que se perde com `synchronous_commit = off` e o que não se corrompe.",
    ],
    selfCheck: [
      {
        question:
          "O servidor caiu depois de um `COMMIT` respondido, mas antes de a página ir para o arquivo da tabela. A linha se perdeu?",
        answer:
          "Não, com a configuração padrão e um armazenamento honesto. O registro já estava gravado, e a recuperação refaz a mudança na página ao subir. O arquivo de dados pode estar atrasado; o registro não.",
      },
      {
        question:
          "Por que a primeira atualização depois de um ponto de controle gera mais registro que a segunda?",
        answer:
          "Porque leva junto a imagem da página inteira, seguro contra gravação pela metade. As mudanças seguintes na mesma página, até o próximo ponto de controle, só descrevem a diferença. Pontos de controle muito próximos aumentam o volume de registro.",
      },
      {
        question: "Qual é a diferença entre `synchronous_commit = off` e `fsync = off`?",
        answer:
          "O primeiro pode perder as últimas transações confirmadas numa queda, mas o banco volta coerente. O segundo deixa de forçar qualquer gravação e pode corromper o banco de forma sem conserto. Um é troca calculada para dado refazível; o outro só serve para laboratório descartável.",
      },
    ],
  }),
  defineTopic("bd-versoes-da-linha", {
    summary:
      "Como leitura e escrita convivem: cada mudança cria uma versão nova da linha, cada versão diz quem a criou e quem a encerrou, e cada consulta decide pela própria foto qual delas enxerga.",
    why: "Um relatório roda por dez minutos enquanto o entreposto continua vendendo tambor, e mesmo assim soma um número coerente, sem travar a venda. O mesmo mecanismo explica por que a tabela cresce só com atualização, por que contar linhas não é de graça e por que uma transação esquecida aberta atrapalha o banco inteiro.",
    subtopics: [
      {
        id: "bd-versoes-da-linha--atualizar-cria-outra",
        text: "`UPDATE` no PostgreSQL não sobrescreve: grava uma versão nova e marca a antiga como encerrada. `DELETE` só marca. Atualizando o tambor 1, o `ctid` passa de `(0,1)` para um endereço novo, e com `heap_page_items` as duas versões aparecem na página, a velha apontando para a nova",
      },
      {
        id: "bd-versoes-da-linha--quem-criou-e-encerrou",
        text: "Cada transação que escreve recebe um número (`pg_current_xact_id()`). As colunas escondidas `xmin` e `xmax` guardam quem criou a versão e quem a encerrou ou travou. `xmax` preenchido não prova que a linha morreu: depois de um `ROLLBACK` o número continua ali, e o banco sabe que aquela transação não valeu",
      },
      {
        id: "bd-versoes-da-linha--a-foto",
        text: "A foto (snapshot) é a lista do que já tinha acabado quando foi tirada: `pg_current_snapshot()` mostra o menor número ainda aberto, o próximo a ser dado e os abertos no meio. No nível padrão, `READ COMMITTED`, cada instrução tira uma foto nova; os outros níveis vêm na fase de concorrência",
      },
      {
        id: "bd-versoes-da-linha--quatro-casos",
        text: "Visibilidade na mão: (1) criador confirmado antes da foto e ninguém encerrou: vê; (2) criador ainda aberto ou posterior à foto: não vê, a menos que seja você; (3) encerrada por transação confirmada antes da foto: não vê; (4) encerrada por transação aberta, desfeita ou posterior: ainda vê. Teste os quatro com duas janelas do `psql`",
      },
      {
        id: "bd-versoes-da-linha--leitura-nao-segura",
        text: 'Quem lê não espera quem grava a mesma linha, e quem grava não espera quem lê: cada um fica com a sua versão. O que ainda espera é gravação contra gravação na mesma linha, e mudança de estrutura da tabela. Não confunda "não trava" com "vê o último valor": a leitura vê o que a foto permite',
      },
      {
        id: "bd-versoes-da-linha--contar-precisa-olhar",
        text: "Cada transação pode ter uma contagem diferente, então não há um total pronto. O índice não sabe quem vê o quê; o mapa de visibilidade marca páginas em que tudo é visível para todos. Aqui, contar uma colmeia só pelo índice leu 5 páginas; depois de atualizar 1% da tabela, `Heap Fetches: 1025` e 959 acessos",
      },
      {
        id: "bd-versoes-da-linha--atualizacao-hot",
        text: "Se a versão nova cabe na mesma página e nenhuma coluna indexada mudou, o índice não ganha entrada nova (atualização HOT). Aqui, com a página cheia (`fillfactor = 100`), nenhuma de 10 mil atualizações foi HOT; com `fillfactor = 50`, todas; quando a coluna mudada tem índice, nenhuma. `pg_stat_user_tables` mostra `n_tup_hot_upd`",
      },
      {
        id: "bd-versoes-da-linha--outros-jeitos",
        text: "Oracle e o InnoDB resolvem o mesmo problema atualizando no lugar e guardando o valor antigo numa área de desfazer (undo), de onde a leitura antiga é reconstruída. Um paga com versões mortas na tabela; o outro, com área de desfazer que precisa ter tamanho e uma leitura longa que anda para trás",
      },
      {
        id: "bd-versoes-da-linha--o-preco",
        text: "Versão que nenhuma foto enxerga mais é lixo que ocupa página e índice, e alguém precisa recolher: é o assunto da faxina. Enquanto existir uma foto antiga, mesmo de uma sessão parada que não faz nada, as versões posteriores a ela ficam retidas. Transação curta é regra de higiene do banco, não só de estilo",
      },
    ],
    tools: ["Duas janelas do `psql`", "Extensão `pageinspect`", "Visão `pg_stat_user_tables`"],
    resources: [
      {
        kind: "documentacao",
        title: "PostgreSQL: introdução ao controle de versões",
        url: "https://www.postgresql.org/docs/current/mvcc-intro.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: atualizações que não mexem no índice (HOT)",
        url: "https://www.postgresql.org/docs/current/storage-hot.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Oracle: consistência de leitura e área de desfazer",
        url: "https://docs.oracle.com/en/database/oracle/oracle-database/26/cncpt/data-concurrency-and-consistency.html",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "The Internals of PostgreSQL",
        url: "https://www.interdb.jp/pg/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use o assistente como gerador de casos difíceis de visibilidade. Responda primeiro no papel, confira no banco com duas janelas e só então discuta com ele o que ficou diferente.",
      prompt:
        "Quero treinar visibilidade de linha no PostgreSQL. Invente cinco situações com três transações intercaladas sobre uma tabela de tambores de mel, escritas como roteiro numerado de duas ou três sessões em `READ COMMITTED`. Em cada uma, pergunte o que uma consulta específica devolve e não revele a resposta.\n\nDepois que eu responder com [minhas respostas], corrija citando `xmin`, `xmax` e a foto, e diga qual passo eu devo repetir no `psql` para ver com os próprios olhos.",
    },
    challenge:
      "Com duas sessões, produza os quatro casos de visibilidade e guarde, para cada um, a saída de `SELECT ctid, xmin, xmax, *` nas duas janelas. Depois crie uma tabela com `fillfactor` 100 e outra com 70, atualize as duas e compare `n_tup_hot_upd`. Entregue o roteiro com a ordem dos passos numerada e um parágrafo por caso.",
    mastery: [
      "Decide à mão se uma versão é visível dados `xmin`, `xmax` e a foto.",
      "Mostra numa página as versões antiga e nova de uma linha.",
      "Explica por que uma contagem por índice pode precisar visitar a tabela.",
      "Reconhece quando uma atualização deixa de ser HOT e por quê.",
    ],
    selfCheck: [
      {
        question:
          "Uma linha aparece com `xmax` diferente de zero e a consulta ainda a devolve. É defeito?",
        answer:
          "Não. A transação em `xmax` pode estar aberta, ter sido desfeita, ter só travado a linha ou ter confirmado depois da sua foto. Em todos esses casos a versão continua valendo para você.",
      },
      {
        question: "Por que um `UPDATE` de todas as linhas pode quase dobrar o tamanho da tabela?",
        answer:
          "Porque cada linha ganha uma versão nova enquanto a antiga continua no arquivo, à espera da faxina. O espaço antigo só volta a ser usado depois que nenhuma foto o enxerga e o `VACUUM` passa.",
      },
      {
        question: "Que condições permitem a atualização sem entrada nova no índice?",
        answer:
          "A versão nova precisa caber na mesma página e nenhuma coluna usada por índice pode mudar (índices de resumo por bloco, como o BRIN, são a exceção). Folga na página, deixada com `fillfactor`, e índices só no que se busca aumentam a proporção.",
      },
    ],
  }),
  defineTopic("bd-faxina-e-inchaco", {
    summary:
      "O que o `VACUUM` recolhe e para quem, quando o automático dispara, quem o impede de trabalhar, como medir inchaço antes de acusá-lo, como reescrever uma tabela sem parar o sistema e o limite do número de transação.",
    why: "Apagar metade de uma tabela não devolve um byte de disco, e isso assusta na primeira vez. Pior: se a faxina não consegue passar, a tabela incha, as consultas leem lixo e, no extremo, o banco para de aceitar escrita para não perder dado. Tudo isso avisa com antecedência a quem sabe onde olhar.",
    subtopics: [
      {
        id: "bd-faxina-e-inchaco--apagar-nao-encolhe",
        text: "Numa medida feita aqui, uma tabela de 27 MB continuou com 27 MB depois de `DELETE` em 90% das linhas e depois do `VACUUM`, que passou a indicar 87% de espaço livre. Inserir mais 100 mil linhas não aumentou o arquivo: o espaço foi reaproveitado. Só o trecho vazio no fim do arquivo costuma ser devolvido",
      },
      {
        id: "bd-faxina-e-inchaco--o-que-o-vacuum-faz",
        text: "`VACUUM` remove versões mortas, limpa as entradas delas nos índices, atualiza o mapa de espaço livre e o de visibilidade e congela linhas antigas. Roda junto com leitura e escrita. `VACUUM (VERBOSE) tabela` conta quantas tirou e quantas estão mortas mas ainda não podem sair",
      },
      {
        id: "bd-faxina-e-inchaco--analyze-e-outra-coisa",
        text: "`ANALYZE` não limpa nada: amostra a tabela e atualiza as estatísticas que o planejador usa. `VACUUM ANALYZE` faz os dois. Depois de uma carga grande, a falta de `ANALYZE` aparece como plano ruim, e não como arquivo grande; a automática também analisa, quando mudam 50 linhas mais 10% da tabela",
      },
      {
        id: "bd-faxina-e-inchaco--quando-dispara",
        text: "A faxina automática age quando as linhas mortas passam de 50 mais 20% das linhas, com teto de 100 milhões. Em 10 mil linhas são 2050 mortas; em 100 milhões, 20 milhões de mortas antes de agir. Há gatilho próprio para tabela que só recebe inserção, para que o mapa de visibilidade também ande",
      },
      {
        id: "bd-faxina-e-inchaco--ajustar-por-tabela",
        text: 'Para a tabela grande e movimentada, baixe o fator só nela: `ALTER TABLE pesagem SET (autovacuum_vacuum_scale_factor = 0.01)`. Faxinas menores e frequentes pesam menos que uma enorme. Desligar o autovacuum para "sobrar máquina" acumula a dívida e não impede a faxina forçada contra o estouro do número de transação',
      },
      {
        id: "bd-faxina-e-inchaco--quem-segura",
        text: "Se `VERBOSE` diz que há mortas que ainda não podem sair, alguém guarda uma foto antiga: transação longa ou parada (`backend_xmin` ou `backend_xid` em `pg_stat_activity`: em `READ COMMITTED`, quem gravou e ficou parado só preenche o segundo), transação preparada (`pg_prepared_xacts`), ponto de replicação sem uso (`pg_replication_slots`) ou réplica que avisa o que está lendo. Aqui, uma sessão em `REPEATABLE READ` reteve 5 mil versões",
      },
      {
        id: "bd-faxina-e-inchaco--medir-inchaco",
        text: "Antes de acusar, meça: a extensão `pgstattuple` dá a porcentagem de mortas e de espaço livre lendo tudo, e `pgstattuple_approx` estima gastando menos. Espaço livre não é defeito: tabela que atualiza precisa de folga. É problema quando o livre é grande, não volta a encher e as varreduras pagam por ele",
      },
      {
        id: "bd-faxina-e-inchaco--reescrever",
        text: "`REPACK (CONCURRENTLY) tabela` (desde a 19) reescreve tabela e índices com pouca trava no fim; aqui, foi de 27 para 17 MB. Exige chave primária (ou índice único escolhido com `REPLICA IDENTITY`), espaço livre igual ao da tabela mais índices e não roda dentro de transação. A documentação avisa: uma transação com foto anterior pode ver a tabela vazia depois da troca. `VACUUM FULL` é o caminho antigo e trava tudo",
      },
      {
        id: "bd-faxina-e-inchaco--o-numero-que-acaba",
        text: "O número de transação tem 32 bits e dá a volta, por isso linhas antigas precisam ser congeladas. Vigie `age(datfrozenxid)` em `pg_database`: aos 200 milhões o banco força faxina; com 100 milhões restantes começa a avisar e, com menos de 3 milhões, recusa transações que escrevem. Alarme bem antes, e a causa costuma ser quem segura a limpeza",
      },
    ],
    tools: [
      "`VACUUM (VERBOSE)`",
      "Extensão `pgstattuple`",
      "`REPACK`",
      "Visões `pg_stat_user_tables` e `pg_stat_progress_vacuum`",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "PostgreSQL: faxina de rotina",
        url: "https://www.postgresql.org/docs/current/routine-vacuuming.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: comando REPACK",
        url: "https://www.postgresql.org/docs/current/sql-repack.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: extensão pgstattuple",
        url: "https://www.postgresql.org/docs/current/pgstattuple.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: mapa de visibilidade",
        url: "https://www.postgresql.org/docs/current/storage-vm.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Entregue ao assistente os contadores e a lista de sessões, sem o texto das consultas se houver dado pessoal nelas. Peça um diagnóstico em ordem de verificação, não um comando de limpeza.",
      prompt:
        "Uma tabela PostgreSQL parece inchada. Não sugira reescrever antes de diagnosticar.\n\nSaídas que tenho:\n\n```text\n[pg_stat_user_tables da tabela]\n[pgstattuple_approx]\n[idade de backend_xmin e de backend_xid, pontos de replicação e transações preparadas]\n```\n\nPadrão de escrita: [descreva]. Disco livre: [quanto].\n\nListe, na ordem, o que verificar, qual hipótese cada resultado eliminaria e só no fim a ação, com o que ela trava, quanto espaço pede e como saber que funcionou depois.",
    },
    challenge:
      "Reproduza o ciclo completo: crie 200 mil linhas com chave primária, desligue o autovacuum só dessa tabela, apague 90%, meça, rode `VACUUM`, meça e reescreva com `REPACK`. Depois repita com uma segunda sessão segurando uma transação em `REPEATABLE READ` e mostre a faxina impedida. Entregue a tabela de tamanhos em cada passo e religue o autovacuum no fim.",
    mastery: [
      "Explica a diferença entre espaço livre dentro do arquivo e disco devolvido.",
      "Calcula o gatilho da faxina automática para uma tabela de um tamanho dado.",
      "Acha quem impede a limpeza antes de culpar o autovacuum.",
      "Mede inchaço antes e depois de uma reescrita e diz o que ela exigiu.",
      "Monta o alarme de idade do número de transação com folga para agir.",
    ],
    selfCheck: [
      {
        question:
          "Depois de um `DELETE` enorme e de um `VACUUM`, o disco continua igual. A faxina falhou?",
        answer:
          "Não. O `VACUUM` comum libera o espaço para reuso dentro da própria tabela e só devolve ao sistema o trecho vazio no fim do arquivo. Para encolher é preciso reescrever, o que pede espaço temporário e, conforme o comando, uma trava pesada.",
      },
      {
        question:
          "Uma tabela de 50 milhões de linhas quase não recebe faxina automática. Por quê, e o que fazer?",
        answer:
          "Com o fator padrão de 20%, são necessárias cerca de 10 milhões de linhas mortas para disparar. Baixar `autovacuum_vacuum_scale_factor` só nessa tabela faz a limpeza agir em porções menores, sem mexer no resto do servidor.",
      },
      {
        question:
          "O `VACUUM` informa milhares de versões mortas que ainda não podem ser removidas. O que procurar?",
        answer:
          "Quem guarda uma foto antiga: sessão com transação aberta ou parada, transação preparada esquecida, ponto de replicação sem consumidor e réplica que informa o que está lendo. Enquanto a mais antiga existir, repetir o `VACUUM` não muda o resultado.",
      },
    ],
  }),
];
