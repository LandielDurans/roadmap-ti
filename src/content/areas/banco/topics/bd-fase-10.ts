import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const BD_FASE_10: Topic[] = [
  defineTopic("bd-alterar-sem-parar", {
    summary:
      "Saber, antes de rodar, se um `ALTER TABLE` só anota no catálogo, lê a tabela para conferir ou a reescreve inteira, qual trava pede e como partir uma mudança pesada em passos que deixam o banco trabalhar.",
    why: "O mesmo comando de uma linha leva milésimos numa coluna e minutos na outra, segurando a tabela. Numa medida feita aqui, com um milhão de linhas, acrescentar coluna com valor fixo levou 4 ms e com valor sorteado, 1,5 s; cem vezes mais linhas, cem vezes mais espera. Quem não sabe qual dos custos está pedindo descobre em produção, com a balança e o escritório parados na fila.",
    subtopics: [
      {
        id: "bd-alterar-sem-parar--tres-custos",
        text: "Três custos de um `ALTER`: anotar no catálogo (milésimos), conferir (lê a tabela toda) ou reescrever (grava tabela e índices de novo, com espaço em dobro no meio). A duração importa porque a trava `ACCESS EXCLUSIVE`, que barra até o `SELECT`, costuma ficar presa até o fim",
      },
      {
        id: "bd-alterar-sem-parar--descobrir-antes",
        text: "Descobrir antes, numa cópia com volume: compare `pg_relation_filenode('pesagem')` antes e depois (mudou, reescreveu) e rode com `SET client_min_messages = debug1`, que mostra `rewriting table` ou `verifying table`. A documentação de `ALTER TABLE` diz o caso geral; o laboratório confirma o seu",
      },
      {
        id: "bd-alterar-sem-parar--coluna-nova",
        text: "Coluna nova: com valor fixo, mesmo `NOT NULL`, o valor fica no catálogo e nada é reescrito; `DEFAULT now()` também, porque é calculado uma vez para as linhas antigas. `DEFAULT random()`, identificador sorteado ou coluna gerada guardada pedem um valor por linha e reescrevem. Saída: criar sem valor, preencher em lotes e depois definir o padrão",
      },
      {
        id: "bd-alterar-sem-parar--trocar-tipo",
        text: "Trocar tipo: aumentar `varchar(100)` para `varchar(200)` ou passar a `text` só anota; `text` para `varchar(100)` e `int` para `bigint` reescrevem. Antes de estreitar, conte o que não cabe: a conversão falha no meio e desfaz tudo, depois de o banco ter parado",
      },
      {
        id: "bd-alterar-sem-parar--duas-etapas",
        text: "Restrição em duas etapas: `ADD CONSTRAINT ... CHECK (...) NOT VALID` vale na hora para linha nova e não lê as velhas; `VALIDATE CONSTRAINT`, em outra transação, lê tudo com trava que deixa gravar. O mesmo serve a chave estrangeira e a `NOT NULL`. Linha velha que viola aparece na validação: corrija e repita",
      },
      {
        id: "bd-alterar-sem-parar--indice-sem-travar",
        text: "Índice sem travar: `CREATE INDEX CONCURRENTLY`, fora de transação, demora mais e espera as transações abertas. Se falhar, sobra um índice inválido, que não serve a consulta e pode custar em toda gravação: ache em `pg_index` com `indisvalid` falso e apague. Restrição única nasce assim: índice primeiro, `ADD CONSTRAINT ... USING INDEX` depois",
      },
      {
        id: "bd-alterar-sem-parar--int-para-bigint",
        text: "De `int` para `bigint` sem parar: coluna nova, gatilho que a preenche, lotes para as antigas, índice único concorrente, `NOT NULL` validado e uma troca curta numa transação (tirar a chave velha e sua sequência, renomear, promover o índice e reiniciar o contador acima do maior). Chaves estrangeiras que apontam para ela seguem o mesmo caminho antes",
      },
      {
        id: "bd-alterar-sem-parar--fila-da-trava",
        text: "Um `ALTER` que espera atrás de um relatório barra quem chega depois, mesmo que só leia. Use `SET lock_timeout = '3s'` e tente de novo mais tarde, poucas vezes e com intervalo. Antes, procure transação longa em `pg_stat_activity`: ela é a causa de a tentativa falhar",
      },
      {
        id: "bd-alterar-sem-parar--tirar-coluna",
        text: "`DROP COLUMN` é rápido porque só marca a coluna como apagada: o espaço volta aos poucos. O risco é quem ainda lê, inclusive `SELECT *`, visão e relatório mensal. Pare de usar, espere o leitor mais raro, e só então apague. Uma mudança por vez, cada uma com o comando de volta escrito ao lado; onde não há volta, diga isso",
      },
    ],
    tools: ["pg_relation_filenode", "client_min_messages", "lock_timeout", "Squawk"],
    resources: [
      {
        kind: "documentacao",
        title: "PostgreSQL: ALTER TABLE, com as notas sobre reescrita",
        url: "https://www.postgresql.org/docs/current/sql-altertable.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: modos de trava e o que combina com o quê",
        url: "https://www.postgresql.org/docs/current/explicit-locking.html",
        free: true,
        lang: "en",
      },
      {
        kind: "ferramenta",
        title: "Squawk: conferidor de migração para PostgreSQL",
        url: "https://squawkhq.com/docs/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Martin Fowler: mudança em paralelo (expandir e contrair)",
        url: "https://martinfowler.com/bliki/ParallelChange.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça ao assistente que classifique cada comando da sua mudança e, para cada classificação, o teste que a desmente. Classificação sem teste não entra no roteiro, porque a resposta dele pode ser de uma versão antiga do banco.",
      prompt:
        "PostgreSQL [versão]. Tabela [nome] com [linhas medidas], gravada [frequência]. Mudança pretendida:\n\n[cole o SQL]\n\nNão suponha o tamanho nem o horário de uso: se faltar, pergunte. Para cada comando, diga: só anota, confere ou reescreve; a trava que pede; e a consulta ou o ajuste que me deixa provar isso numa cópia. Onde reescrever ou travar demais, proponha passos separados, dizendo o que fica válido entre um e outro e como desfazer cada passo. Marque o que não tem volta.",
    },
    challenge:
      "Numa cópia com um milhão de linhas em `pesagem`, acrescente uma coluna de texto para servir de cobaia e preveja por escrito o custo de oito mudanças (coluna com valor fixo, com valor sorteado, `text` para `varchar`, o inverso, `int` para `bigint`, restrição, índice e apagar coluna). Rode cada uma medindo o tempo e conferindo o arquivo. Depois provoque a fila: transação lendo, `ALTER` esperando com `lock_timeout` e um `SELECT` preso atrás. Entregue a tabela com previsão, resultado e os erros da sua previsão.",
    mastery: [
      "Classifica uma mudança antes de rodar e prova a classificação numa cópia.",
      "Acrescenta restrição e índice sem impedir gravação.",
      "Define limite de espera e explica a fila que ele evita.",
      "Entrega cada mudança com o comando de volta, ou diz que não há.",
    ],
    selfCheck: [
      {
        question:
          "A coluna nova com `DEFAULT now()` não reescreveu a tabela. Todas as linhas antigas têm a hora em que foram gravadas?",
        answer:
          "Não. Todas têm a mesma hora, a do `ALTER`: o valor foi calculado uma vez e anotado no catálogo. Se o objetivo era saber quando cada pesagem entrou, essa informação não existe mais, e uma coluna com padrão não a inventa. Para as antigas, deixe vazio ou derive de um dado que já havia.",
      },
      {
        question: "Por que `NOT VALID` seguido de `VALIDATE` ajuda, se no fim lê a tabela igual?",
        answer:
          "A leitura é a mesma; a trava, não. Criar a restrição já validada segura a tabela contra gravação enquanto lê. Em duas etapas, o passo que pede a trava forte dura um instante, e a leitura longa roda depois com uma trava que convive com `INSERT` e `UPDATE`.",
      },
      {
        question:
          "O `CREATE INDEX CONCURRENTLY` falhou por valor repetido. Basta corrigir o dado e rodar de novo?",
        answer:
          "Não só. Ficou um índice inválido com aquele nome, que não é usado em consulta e, conforme o ponto da falha, continua sendo atualizado. Apague com `DROP INDEX CONCURRENTLY`, corrija os repetidos e crie outra vez. Depois confira `indisvalid`, porque o erro pode passar despercebido num roteiro automático.",
      },
    ],
  }),

  defineTopic("bd-mudar-em-lotes", {
    summary:
      "Corrigir ou preencher milhões de linhas em pedaços confirmados um a um, com ponto de retomada, pausa e prova de que terminou.",
    why: "Numa medida feita aqui, um único `UPDATE` em dez milhões de linhas levou 57 segundos com todas elas travadas, levou a tabela de 422 MB para 920 MB e gerou 2,9 GB de registro, que a réplica ainda precisa engolir. Em lotes de dez mil, ninguém ficou travado por mais que um pedaço. O tempo total foi maior, 73 segundos, e o espaço quase o mesmo: o lote compra convivência, não economia.",
    subtopics: [
      {
        id: "bd-mudar-em-lotes--o-estrago",
        text: "O que uma instrução enorme cobra: linhas travadas até o `COMMIT`, uma versão nova de cada uma (inchaço), registro de escrita em volume, réplica atrasada, faxina que não recolhe nada do que morreu desde que a transação começou e, se falhar no minuto quarenta, tudo desfeito",
      },
      {
        id: "bd-mudar-em-lotes--pela-chave",
        text: "Pedaços pela chave: pegue os próximos N `id` maiores que o último feito, atualize essa faixa e guarde o fim. `OFFSET` relê tudo o que já passou e pula linha quando alguém apaga no meio. Filtro sem índice, como `WHERE kg IS NULL` repetido, procura cada vez mais longe",
      },
      {
        id: "bd-mudar-em-lotes--laco",
        text: "O laço dentro do banco: um `PROCEDURE` em PL/pgSQL com `COMMIT` a cada volta, chamado por `CALL preencher(10000, 0.05)` fora de transação. Uma tabela `progresso`, gravada na mesma transação do lote, garante que o feito e o anotado nunca discordam",
      },
      {
        id: "bd-mudar-em-lotes--tamanho",
        text: "Tamanho do pedaço por medida: rode três tamanhos, anote duração de cada lote, espera de quem grava ao mesmo tempo e atraso da réplica. Escolha pelo tempo que um usuário pode esperar numa linha travada, e não pelo total. Revise quando a tabela crescer",
      },
      {
        id: "bd-mudar-em-lotes--freio",
        text: "Freio automático: entre lotes, leia o atraso em `pg_stat_replication` e a fila de espera; passou do combinado, durma mais. A pausa também dá chance à faxina automática de reaproveitar o espaço das versões velhas. Deixe um jeito de parar sem matar: uma marca na tabela `progresso` que o laço consulta",
      },
      {
        id: "bd-mudar-em-lotes--retomar",
        text: "Retomar: interrompido por prazo, queda ou pessoa, o trabalho recomeça do último `id` confirmado. Aqui, um `statement_timeout` cortou a chamada no meio e a anotação marcava 480 mil, o mesmo número de linhas preenchidas. A condição `kg IS NULL` dentro do lote torna a repetição inofensiva",
      },
      {
        id: "bd-mudar-em-lotes--linha-nova",
        text: "Linha que chega durante: o laço pela chave pode passar antes dela ou nunca alcançar quem atualiza uma linha já feita. Primeiro faça o programa, ou um gatilho, gravar o valor certo daqui para a frente; só depois preencha o passado. Na ordem inversa, sobra um buraco",
      },
      {
        id: "bd-mudar-em-lotes--provar",
        text: "Provar que terminou: conte as linhas em que o novo difere do esperado, com `IS DISTINCT FROM`, que enxerga o vazio. Zero nessa consulta vale mais que o fim do laço. Guarde-a no roteiro e rode de novo no dia seguinte, antes de passar a ler o valor novo",
      },
      {
        id: "bd-mudar-em-lotes--apagar",
        text: "Apagar em volume segue o mesmo laço (`DELETE` por faixa de chave), e o arquivo não encolhe. Se o que sai é um período inteiro de uma tabela particionada, destaque a partição; se é quase a tabela toda, copiar o que fica para uma nova e trocar os nomes pode ser mais barato, com as chaves estrangeiras na conta",
      },
      {
        id: "bd-mudar-em-lotes--prever",
        text: "Prever o total: meça cem lotes numa cópia do tamanho real, com a carga ligada, e multiplique, somando as pausas. Cheque o disco livre para o registro e para o inchaço antes de começar. Um trabalho de horas precisa de hora marcada, dono, aviso e critério para parar",
      },
    ],
    tools: ["PL/pgSQL", "pg_stat_replication", "pg_stat_activity"],
    resources: [
      {
        kind: "documentacao",
        title: "PostgreSQL: UPDATE",
        url: "https://www.postgresql.org/docs/current/sql-update.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: controle de transação dentro de procedimento",
        url: "https://www.postgresql.org/docs/current/plpgsql-transactions.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: carregar muito dado de uma vez",
        url: "https://www.postgresql.org/docs/current/populate.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: visões de estatística",
        url: "https://www.postgresql.org/docs/current/monitoring-stats.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Deixe o assistente escrever o laço e escreva você as três provas: interrompido retoma, rodado de novo não muda nada e linha nova não escapa. Código de lote que só foi lido, e não interrompido de propósito, não foi testado.",
      prompt:
        "PostgreSQL [versão]. Preciso preencher a coluna [nome] da tabela [nome], com [linhas], chave [coluna], a partir de [expressão]. O sistema grava nela durante o dia [como].\n\nEscreva um procedimento que avance pela chave, confirme por lote, anote o progresso na mesma transação, pare a pedido e desacelere se a réplica passar de [limite]. Depois liste o que acontece se: o processo morrer no meio, o procedimento for chamado duas vezes ao mesmo tempo e uma linha antiga for alterada depois de processada.",
    },
    challenge:
      "Gere dez milhões de linhas e preencha uma coluna calculada de duas formas: num `UPDATE` só e num procedimento em lotes. Meça tempo, tamanho da tabela e bytes de registro (`pg_wal_lsn_diff` entre duas posições). Durante cada uma, deixe outra sessão atualizando linhas sorteadas e anote a maior espera. Interrompa o procedimento no meio, confira que a anotação bate com o feito e retome. Termine com a consulta que prova zero divergências.",
    mastery: [
      "Escreve um lote pela chave que retoma sem repetir nem pular.",
      "Escolhe o tamanho do pedaço mostrando as medidas.",
      "Ordena gravação nova e preenchimento do passado sem deixar buraco.",
      "Prova o término por uma consulta, e não pelo fim do programa.",
    ],
    selfCheck: [
      {
        question: "O preenchimento em lotes terminou e a tabela dobrou de tamanho. O lote falhou?",
        answer:
          "Não. Cada linha atualizada ganha uma versão nova, em lote ou não, e o espaço das velhas só é reaproveitado depois que a faxina passa. Sem pausa, o laço anda mais rápido que ela. Pausas, fator de preenchimento e uma faxina no meio reduzem o efeito; devolver o arquivo ao sistema é outro trabalho (`REPACK`).",
      },
      {
        question:
          "Por que anotar o progresso na mesma transação do lote, e não num arquivo do programa?",
        answer:
          "Para as duas coisas valerem ou falharem juntas. Anotado à parte, uma queda entre o `COMMIT` e a escrita do arquivo faz repetir o lote, e a ordem contrária faz pular. Se repetir for inofensivo, o primeiro erro passa; o segundo deixa linhas sem preencher e ninguém percebe até ler.",
      },
    ],
  }),

  defineTopic("bd-subir-de-versao", {
    summary:
      "Aplicar correções e trocar de versão maior do PostgreSQL com o caminho escolhido, o tempo ensaiado, os planos comparados e o ponto sem volta combinado.",
    why: "A versão que você usa hoje sai de suporte numa data conhecida, cinco anos depois de lançada, e a partir dela falha de segurança não é corrigida. Adiar não evita o trabalho, só junta várias mudanças numa noite só. E o susto da subida pode não ser o comando que converte os dados, e sim a extensão que não existe na versão nova, o índice que passou a discordar da ordem alfabética do sistema e a consulta que ficou lenta.",
    subtopics: [
      {
        id: "bd-subir-de-versao--correcao-ou-maior",
        text: "Correção (19.0 para 19.1) troca os programas e reinicia, sem converter dado; aplique na primeira janela depois que ela sai (o projeto publica ao menos a cada dois meses), lendo as notas, que às vezes pedem um passo extra. Versão maior (18 para 19) muda o formato interno e pede conversão. O calendário oficial diz até quando cada uma recebe correção",
      },
      {
        id: "bd-subir-de-versao--notas",
        text: "Ler as notas de todas as versões entre a sua e a de destino, na seção de migração, atrás do que toca este banco. Na 19, por exemplo, `jit` passa a vir desligado, `log_lock_waits` ligado, o login com `md5` gera aviso e `max_locks_per_transaction` dobra",
      },
      {
        id: "bd-subir-de-versao--tres-caminhos",
        text: "Três caminhos: exportar e importar (`pg_dumpall`), simples e lento, parada proporcional ao tamanho; `pg_upgrade`, que converte no lugar e leva minutos; replicação lógica, com parada curta e mais preparo, sem esquema nem sequência indo sozinhos. Escolha pela parada que o trabalho aguenta, medida",
      },
      {
        id: "bd-subir-de-versao--pg-upgrade",
        text: "`pg_upgrade --check` roda antes, sem mudar nada, com os dois clusters parados ou o antigo no ar. `--copy` mantém o antigo inteiro e pede o dobro de disco; `--link` é rápido e, depois que o novo sobe, o antigo não pode mais ser ligado. Numa medida com 95 MB, `--link` levou 9 segundos",
      },
      {
        id: "bd-subir-de-versao--depois-de-converter",
        text: "Depois de converter: rodar o `update_extensions.sql` que ele gera, os dois `vacuumdb` que ele sugere (parte das estatísticas não é levada), conferir contagens e só então apagar o cluster antigo com o roteiro gerado. Copie configuração e regras de entrada: o cluster novo nasce com as dele",
      },
      {
        id: "bd-subir-de-versao--extensoes",
        text: "Extensão precisa existir para a versão de destino, instalada no servidor novo antes da conversão, e algumas só sobem quando o próprio projeto publica. Liste `pg_extension` em cada banco, confira uma a uma e inclua as que vivem em `shared_preload_libraries`",
      },
      {
        id: "bd-subir-de-versao--ordem-alfabetica",
        text: "Ordem alfabética vem de uma biblioteca: trocar de sistema operacional ou de imagem pode mudá-la, e índice de texto passa a não achar linha que existe. O banco avisa quando a versão registrada da colação difere: refaça os índices afetados (`REINDEX`) antes de `ALTER DATABASE ... REFRESH COLLATION VERSION`. A imagem Alpine não registra versão: aqui, um banco criado nela e aberto na imagem comum não avisou, e o índice deixou de achar 2000 nomes. Mudou de imagem, refaça sem esperar aviso",
      },
      {
        id: "bd-subir-de-versao--ensaio-e-planos",
        text: "Ensaio com cópia real: cronometrar cada passo, rodar as consultas principais antes e depois e comparar plano, linhas e tempo. Guarde os planos antigos. Consulta que piorou se investiga como qualquer outra, com estatística em dia primeiro",
      },
      {
        id: "bd-subir-de-versao--sem-volta",
        text: "Ponto sem volta: a primeira gravação aceita pela versão nova. Antes dele, voltar é ligar o antigo; depois, é perder o que entrou ou replicar de volta, preparado de antemão. Escreva quem decide, até que hora e com qual critério. Ter cópia recente testada é condição para começar",
      },
      {
        id: "bd-subir-de-versao--replicas",
        text: "Réplicas não convertem sozinhas. Com `--link`, a documentação traz um procedimento com `rsync` para atualizá-las sem copiar tudo; o outro caminho é refazê-las com `pg_basebackup`. Enquanto não voltam, há um servidor só. Pontos de replicação lógica só atravessam a partir da 17",
      },
    ],
    tools: ["pg_upgrade", "pg_dumpall", "vacuumdb", "REINDEX"],
    resources: [
      {
        kind: "documentacao",
        title: "PostgreSQL: atualizar um cluster",
        url: "https://www.postgresql.org/docs/current/upgrading.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: pg_upgrade",
        url: "https://www.postgresql.org/docs/current/pgupgrade.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: atualizar usando replicação lógica",
        url: "https://www.postgresql.org/docs/current/logical-replication-upgrade.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: política de versões e calendário de suporte",
        url: "https://www.postgresql.org/support/versioning/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL 19: notas de lançamento e o que muda na migração",
        url: "https://www.postgresql.org/docs/19/release-19.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Cole as notas de migração e a lista do que o seu banco usa, e peça o cruzamento. Não pergunte ao assistente o que mudou na versão: ele pode não conhecer a mais nova e responder mesmo assim.",
      prompt:
        "Vou subir um PostgreSQL da versão [origem] para a [destino]. Abaixo: a seção de migração das notas de cada versão no caminho, a lista de extensões, os parâmetros que alterei e como o sistema conecta.\n\n[cole]\n\nListe só os itens das notas que afetam o que está na minha lista, citando a frase da nota. Para cada um, o teste a fazer no ensaio. Depois escreva o roteiro da noite com hora, responsável, ponto sem volta e o que fazer se cada passo falhar. Não acrescente mudança que não esteja no texto colado.",
    },
    challenge:
      "No contêiner, instale também o pacote do PostgreSQL 18 (ou use duas imagens), crie um cluster 18 com o banco do caso e uma extensão. Rode `pg_upgrade --check`, converta com `--copy`, suba o 19, execute o que ele pede e compare contagens, índices e o plano de três consultas. Volte ao 18 e mostre que ele ainda abre. Refaça com `--link` numa cópia descartável e mostre que o antigo não sobe mais. Entregue o roteiro cronometrado.",
    mastery: [
      "Separa correção de versão maior e diz o que cada uma exige.",
      "Escolhe o caminho pela parada aceitável, com tempo medido em ensaio.",
      "Lista o que conferir depois da conversão antes de liberar o banco.",
      "Declara o ponto sem volta e o que ainda dá para fazer depois dele.",
    ],
    selfCheck: [
      {
        question:
          "A conversão com `--link` terminou sem erro e o sistema novo está recusando conexões do programa. Dá para voltar ao antigo?",
        answer:
          "Depende de o novo já ter sido ligado. Antes disso, o antigo ainda pode ser religado, desfazendo a marca que o `pg_upgrade` deixou, como a documentação descreve. Depois que o novo iniciou, os arquivos são os mesmos e foram alterados: a volta é pela cópia de segurança. Por isso a regra de entrada se testa no ensaio.",
      },
      {
        question:
          "Depois de trocar a imagem do contêiner, uma busca por nome não acha um apicultor que aparece na listagem. O que suspeitar?",
        answer:
          "Do índice construído com outra ordem alfabética: a biblioteca do sistema mudou, e a árvore procura no lugar errado. A listagem sem índice mostra a linha. Confira o aviso de versão de colação, sem confiar na falta dele (entre a imagem Alpine e a comum pode não vir), refaça os índices de texto e verifique se entraram duplicatas que o índice único deixou passar.",
      },
    ],
  }),

  defineTopic("bd-mudar-de-banco", {
    summary:
      "Levar um banco MySQL, SQL Server ou Oracle para o PostgreSQL: inventário, tradução de tipos e de código, carga, período em paralelo, conferência e virada com volta.",
    why: "Copiar tabelas é a parte fácil, e até ela engana. Num ensaio feito aqui de MySQL para PostgreSQL com o pgloader, uma linha com uma opção vazia fez a tabela inteira de entregas chegar com zero linhas, e o programa terminou com código de sucesso. A data zero virou vazio, o sim-ou-não virou booleano, o gatilho ficou para trás. Quem confere só se a ferramenta rodou entrega um banco menor que o antigo.",
    subtopics: [
      {
        id: "bd-mudar-de-banco--vale-a-pena",
        text: "Quando não vale: sistema estável, equipe que domina o atual, produto comprado que só roda nele, ganho que ninguém sabe medir. Escreva o motivo, o custo (reescrever, treinar, rodar em paralelo) e o que encerraria o projeto. Trocar de banco não conserta modelo ruim",
      },
      {
        id: "bd-mudar-de-banco--inventario",
        text: "Inventário antes de tudo: tabelas e volume, visões, procedimentos, gatilhos, funções próprias do banco de origem usadas no SQL do programa, tarefas agendadas, usuários, quem conecta (planilha do escritório inclusive) e o que sai dele para outros sistemas. O que ficar fora da lista aparece na virada",
      },
      {
        id: "bd-mudar-de-banco--tipos",
        text: "Tipos que enganam: data zero do MySQL não existe no PostgreSQL; no Oracle, texto vazio é o mesmo que ausente; `TINYINT(1)` pode ser sim-ou-não ou número; `ENUM` vira tipo que recusa o que o antigo engoliu; `DATETIME` sem fuso precisa de uma decisão sobre qual fuso era",
      },
      {
        id: "bd-mudar-de-banco--comportamento",
        text: "Comportamento que muda sem mudar o dado: comparação de texto que no MySQL costuma ignorar maiúscula (`'ZEFA' = 'zefa'` é verdadeiro lá e falso aqui), conversão automática de texto em número, ordem de vazios, nomes em maiúscula no Oracle. Teste as consultas, não só as linhas",
      },
      {
        id: "bd-mudar-de-banco--codigo",
        text: "Código dentro do banco se reescreve: PL/SQL e T-SQL têm parentes em PL/pgSQL, com diferenças em pacote, exceção, cursor e transação. Ora2Pg converte parte e estima o esforço num relatório; pgloader leva tabela, índice e chave de MySQL e SQL Server, não as regras em código. Cada peça convertida ganha teste",
      },
      {
        id: "bd-mudar-de-banco--carga",
        text: "Carga: ensaiada várias vezes, cronometrada, com usuário de leitura na origem. A ferramenta precisa conversar com a versão exata: aqui o pacote do pgloader não autenticou no MySQL 8.4, e outra compilação dele funcionou. Leia o resumo por tabela (coluna de erros) e os arquivos de rejeitados",
      },
      {
        id: "bd-mudar-de-banco--enquanto-muda",
        text: "O que muda durante a carga: ou se para o sistema pelo tempo medido, ou se captura as mudanças e aplica depois, ou o programa grava nos dois. A escrita dupla cria o caso em que um aceita e o outro recusa: decida qual manda e como reconciliar, antes de ligar",
      },
      {
        id: "bd-mudar-de-banco--paralelo",
        text: "Rodar os dois e comparar: as mesmas perguntas nos dois bancos, todo dia, com a diferença listada linha a linha. O `postgres_fdw` e extensões parecidas para outras origens permitem consultar de um lado só, mas conferem-se os resultados, não se presume que a tradução da consulta é fiel",
      },
      {
        id: "bd-mudar-de-banco--conferir",
        text: "Conferência em três níveis: contagem por tabela, soma e mínimo e máximo por coluna e amostra de linhas inteiras comparadas campo a campo, incluindo as estranhas (acento, vazio, zero, data antiga). Reinicie as sequências acima do maior valor e recrie permissões e restrições que faltaram",
      },
      {
        id: "bd-mudar-de-banco--virada",
        text: "Virada: hora, critério para seguir, critério para voltar e o ponto depois do qual voltar custa perder dado novo. A equipe precisa saber antes o que muda no dia a dia: onde ver plano, quem faz faxina, como se restaura. A origem fica só de leitura por um prazo combinado",
      },
    ],
    tools: ["pgloader", "Ora2Pg", "postgres_fdw"],
    resources: [
      {
        kind: "documentacao",
        title: "pgloader: migrar de MySQL",
        url: "https://pgloader.readthedocs.io/en/latest/ref/mysql.html",
        free: true,
        lang: "en",
        note: "Leia as regras padrão de conversão de tipos antes da primeira carga.",
      },
      {
        kind: "documentacao",
        title: "pgloader: documentação",
        url: "https://pgloader.readthedocs.io/en/latest/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Ora2Pg: documentação",
        url: "https://ora2pg.darold.net/documentation.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: postgres_fdw, consultar outro servidor",
        url: "https://www.postgresql.org/docs/current/postgres-fdw.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "O assistente traduz procedimento e consulta com rapidez e sem saber se está certo. Dê um trecho por vez, peça os casos em que o comportamento difere e transforme cada um em linha de teste que roda nos dois bancos.",
      prompt:
        "Traduza de [MySQL, SQL Server ou Oracle, com a versão] para PostgreSQL [versão] o trecho abaixo, que não contém dado real:\n\n[cole o código e o CREATE TABLE envolvido]\n\nDepois da tradução, liste cada ponto em que o resultado pode diferir: vazio, texto vazio, maiúscula, arredondamento, fuso, ordem, erro engolido e transação. Para cada um, escreva três linhas de entrada e o resultado esperado na origem, para eu rodar nos dois. Se não souber o comportamento da origem, diga.",
    },
    challenge:
      "Suba um MySQL em contêiner sem publicar porta e crie duas tabelas do caso com armadilhas de propósito: data zero, opção vazia num `ENUM`, texto com maiúsculas trocadas e um gatilho. O MySQL atual recusa as duas primeiras: rode `SET sql_mode = '';` antes, na mesma sessão, para imitar um servidor antigo. Migre com o pgloader (se a versão do pacote não conectar, registre o erro e a saída que achou). Compare contagem, soma e amostra, liste o que sumiu ou mudou, ajuste a origem ou as regras de conversão e repita até bater. Entregue o roteiro da virada em uma página.",
    mastery: [
      "Entrega um inventário que inclui código, tarefas e quem conecta.",
      "Aponta as conversões de tipo que mudam o significado e decide cada uma.",
      "Prova a carga por contagem, soma e amostra, sem confiar no resumo da ferramenta.",
      "Escreve virada com critério, hora e volta.",
    ],
    selfCheck: [
      {
        question:
          "O pgloader terminou sem erro fatal. O que falta para dizer que os dados chegaram?",
        answer:
          "Ler a coluna de erros do resumo e contar. Um lote com linha inválida pode deixar a tabela vazia ou incompleta enquanto o processo encerra normalmente. Compare a contagem de cada tabela com a origem, depois somas e amostra. Gatilhos, procedimentos e tarefas também não vêm, e nenhuma contagem revela a falta deles.",
      },
      {
        question:
          "A busca por nome funcionava no banco antigo e agora não acha o cliente. Os dados estão iguais. Por quê?",
        answer:
          "A origem provavelmente comparava sem diferenciar maiúscula, pela ordenação da coluna, e o PostgreSQL diferencia por padrão. O conserto é uma decisão: comparar com `lower()` e índice sobre a mesma expressão, usar colação que ignora maiúscula ou o tipo `citext`. E vale procurar duplicatas que só diferem na caixa.",
      },
    ],
  }),
];
