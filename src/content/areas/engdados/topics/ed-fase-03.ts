import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const ED_FASE_03: Topic[] = [
  defineTopic("ed-estrategias-de-carga", {
    summary:
      "Escolher entre carga completa (full load), carga incremental por cursor ou marca d'água (watermark) com janela de sobreposição (lookback) e tratamento explícito de exclusões físicas e lógicas sem perder dados nem sobrecarregar a origem.",
    why: "Reextrair uma tabela inteira de 80 milhões de manifestos todo dia satura a origem e atrasa a entrega; mas fazer carga incremental ingênua com `WHERE updated_at > ultimo_valor` perde silenciosamente transações que ainda estavam abertas na virada do relógio ou registros apagados com `DELETE`. Escolher bem a estratégia de carga define a confiabilidade da ingestão.",
    subtopics: [
      {
        id: "ed-estrategias-de-carga--carga-completa-quando-compensa",
        text: "Carga completa (full load / snapshot): quando compensa manter a simplicidade (tabelas de referência pequenas como `dim_portos` ou `dim_embarcacoes`, ou origens sem coluna confiável de atualização)",
      },
      {
        id: "ed-estrategias-de-carga--incremental-por-id-vs-timestamp",
        text: "Carga incremental por chave monotônica (`id > ultimo_id`, só captura inserções) versus por coluna de atualização (`updated_at >= marca_dagua`, captura inserções e alterações se a aplicação atualizar o campo sempre)",
      },
      {
        id: "ed-estrategias-de-carga--marca-dagua-e-estado",
        text: "Marca d'água (high-watermark) persistida em tabela de controle ou arquivo de estado: atualizar o cursor apenas depois que a escrita no destino foi confirmada, nunca antes",
      },
      {
        id: "ed-estrategias-de-carga--armadilha-transacao-em-andamento",
        text: "Por que `updated_at > max_anterior` perde linhas: uma transação que recebeu timestamp `10:00:01` mas só fez `COMMIT` às `10:00:04` fica invisível para a extração que rodou às `10:00:02` e nunca mais é lida na próxima rodada",
      },
      {
        id: "ed-estrategias-de-carga--janela-de-sobreposicao-lookback",
        text: "Janela de sobreposição (lookback window): recuar a marca d'água em alguns minutos ou horas (`>= ultima_marca - intervalo`) combinada com escrita idempotente (upsert/deduplicação) para capturar transações atrasadas sem duplicar",
      },
      {
        id: "ed-estrategias-de-carga--exclusoes-fisicas-vs-soft-delete",
        text: "Exclusões na origem: `soft delete` (`deleted_at` ou `is_deleted`) aparece naturalmente na carga incremental por `updated_at`; já um `DELETE` físico some sem rastro no polling e exige CDC (captura pelo log) ou reconciliação periódica de chaves",
      },
      {
        id: "ed-estrategias-de-carga--relogio-e-empate-no-cursor",
        text: "Empates no mesmo segundo ou milissegundo: usar `>=` em vez de `>` na fronteira da marca d'água (ou cursor composto `(updated_at, id)`) para não pular registros que compartilham o mesmo timestamp",
      },
      {
        id: "ed-estrategias-de-carga--reprocessamento-e-reset-de-cursor",
        text: "Plano de volta: documentar como recuar o cursor manualmente para reprocessar os últimos N dias quando a origem corrige dados antigos sem atualizar `updated_at`",
      },
    ],
    tools: [
      "SQL (`WHERE updated_at >= ...`, cursor composto) e tabela de estado de ingestão",
      "Biblioteca `dlt` ou script Python com persistência de marca d'água",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "dlt: guia oficial de carga incremental e gerenciamento de estado",
        url: "https://dlthub.com/docs/general-usage/incremental-loading",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Airbyte: modos de sincronização (Full Refresh e Incremental)",
        url: "https://docs.airbyte.com/using-airbyte/core-concepts/sync-modes",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "dbt Docs: modelos incrementais, marca d'água e estratégias de carga",
        url: "https://docs.getdbt.com/docs/build/incremental-models",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Descreva para a IA as colunas, o volume e o padrão de escrita da tabela de origem (se há `UPDATE`, `DELETE` físico ou apenas `INSERT`) e peça uma análise de riscos de perda de dados na fronteira da marca d'água.",
      prompt:
        "Ajude-me a escolher a estratégia de carga adequada para três tabelas da Rota Verde Fluvial e identificar onde cada opção pode perder dados.\n\nTabelas de origem:\n1. [ex.: `portos` — 80 linhas, alterações raras, sem `updated_at`]\n2. [ex.: `manifestos` — 4 milhões de linhas, tem `updated_at`, mas alguns cancelamentos usam `DELETE` físico]\n3. [ex.: `leituras_sensor` — 20 milhões de linhas, somente inserção com `id` sequencial e `evento_ts`]\n\nPara cada tabela, entregue:\n1. Estratégia recomendada (full load, incremental com lookback ou CDC) e justificativa técnica.\n2. Cenário exato em que um filtro `>` simples perderia registros e como a consulta/cursor corrigido evita a perda.\n3. Como validar semanalmente se o destino continua sincronizado com a origem.",
    },
    challenge:
      "Simule em SQLite ou PostgreSQL uma tabela `manifestos_origem` da Rota Verde Fluvial com `id`, `status`, `valor_frete` e `updated_at`. Escreva um carregador incremental em Python que persiste a marca d'água em uma tabela `ingest_state`. Primeiro, reproduza o bug do empate de timestamp usando `>` e mostre que um registro se perde. Depois, corrija aplicando janela de lookback de 5 minutos com `>=` e upsert (`ON CONFLICT`), provando que nenhum registro se perde nem duplica.",
    mastery: [
      "Escolhe entre carga completa, incremental por marca d'água e CDC com base no volume e no padrão de mutação da origem.",
      "Explica por que transações em andamento e empates de timestamp fazem um filtro `>` simples perder registros.",
      "Combina janela de sobreposição (lookback) com escrita idempotente para capturar alterações atrasadas sem duplicar.",
      "Identifica por que `DELETE` físico na origem é invisível ao polling por `updated_at`.",
    ],
    selfCheck: [
      {
        question:
          "Você substituiu `WHERE updated_at > :watermark` por `WHERE updated_at >= :watermark - INTERVAL '10 minutes'`, mas esqueceu de tornar a escrita no destino idempotente. O que acontece?",
        answer:
          "Todos os registros alterados na janela de 10 minutos anteriores são lidos novamente na rodada seguinte e inseridos em duplicidade no destino. A janela de lookback só funciona em par com deduplicação ou upsert (`ON CONFLICT` / `MERGE`) no destino.",
      },
      {
        question:
          "Por que atualizar a tabela de marca d'água antes de confirmar a gravação no destino é um bug grave?",
        answer:
          "Se o processo cair durante a escrita no destino depois que a marca d'água já avançou, a próxima execução vai pular exatamente o intervalo que falhou, criando um buraco permanente e silencioso nos dados.",
      },
      {
        question:
          "Uma tabela de cadastro de 120 portos muda duas vezes por mês e permite `DELETE` físico. Vale implementar carga incremental complexa para ela?",
        answer:
          "Não. Para 120 linhas, uma carga completa diária (ou horária) leva milissegundos, reflete automaticamente qualquer exclusão física e elimina código de controle de estado desnecessário.",
      },
    ],
  }),

  defineTopic("ed-ingestao-de-apis-rest", {
    summary:
      "Extrair dados de APIs HTTP de forma resiliente: paginação por cursor e cabeçalho `Link`, tratamento de limites de taxa (`429` e `Retry-After`), retentativa com backoff exponencial e jitter, salvamento de estado e gravação da resposta bruta.",
    why: "APIs externas caem no meio da página 47, devolvem erro `429 Too Many Requests` quando o loop dispara rápido demais ou mudam a ordem dos itens durante paginação por `offset`. Um extrator sem retentativa controlada, timeout e checkpoint desperdiça horas recomeçando do zero ou toma bloqueio do fornecedor.",
    subtopics: [
      {
        id: "ed-ingestao-de-apis-rest--paginacao-offset-cursor-link",
        text: 'Tipos de paginação em APIs REST: `offset/limit` (pode pular ou duplicar itens quando novos registros entram durante a varredura), cursor opaco (`next_cursor`, estável) e cabeçalho HTTP `Link` (`rel="next"`, RFC 9110/8288)',
      },
      {
        id: "ed-ingestao-de-apis-rest--timeouts-obrigatorios",
        text: "Nunca chamar `requests.get(url)` sem `timeout=(connect, read)`: sem timeout explícito, uma conexão pendurada trava o worker indefinidamente",
      },
      {
        id: "ed-ingestao-de-apis-rest--codigos-http-retentaveis",
        text: "Classificar códigos HTTP corretamente: retentar falhas transitórias (`429`, `500`, `502`, `503`, `504` e timeouts de rede) e falhar rápido em erros permanentes do cliente (`400`, `401`, `403`, `404`)",
      },
      {
        id: "ed-ingestao-de-apis-rest--rate-limit-e-retry-after",
        text: "Respeitar limites de taxa (rate limit): ler cabeçalhos `Retry-After` (segundos ou data HTTP) e limites restantes antes de disparar a próxima página",
      },
      {
        id: "ed-ingestao-de-apis-rest--backoff-exponencial-com-jitter",
        text: "Backoff exponencial com jitter (atraso crescente somado a uma variação aleatória) e limite máximo de tentativas: evita que vários workers sincronizados bombardeiem a API no mesmo segundo",
      },
      {
        id: "ed-ingestao-de-apis-rest--sessao-http-reutilizada",
        text: "Usar `requests.Session()` para reaproveitar conexões TCP/TLS (keep-alive), centralizar cabeçalhos padrão (`User-Agent`, `Accept`) e configurar políticas de retentativa",
      },
      {
        id: "ed-ingestao-de-apis-rest--checkpoint-de-paginacao",
        text: "Salvar o cursor ou última página concluída em disco ou banco após cada bloco gravado: se a extração cair na página 80 de 100, retoma da 81 sem refazer as 80 anteriores",
      },
      {
        id: "ed-ingestao-de-apis-rest--gravar-bruto-antes-de-parsear",
        text: "Gravar o JSON bruto recebido na camada bronze (por exemplo, em JSONL compactado com timestamp de coleta) antes de achatar campos aninhados, permitindo reprocessar sem consumir cota da API novamente",
      },
      {
        id: "ed-ingestao-de-apis-rest--autenticacao-fora-do-codigo",
        text: "Injetar credenciais de autenticação (chaves ou tokens OAuth) exclusivamente via variáveis de ambiente em tempo de execução, nunca no código-fonte nem nos logs de erro HTTP",
      },
    ],
    tools: [
      "Biblioteca `requests` (ou `httpx`) com `Session`, timeouts explícitos e tratamento de `Retry-After`",
      "Servidor local de teste em Python (`http.server`) para simular paginação, erro `429` e falha `503` sem depender de API externa",
      "Biblioteca `dlt` (`rest_api` source) para padronizar paginação e estado",
    ],
    resources: [
      {
        kind: "especificacao",
        title: "RFC 9110: semântica oficial do protocolo HTTP (status codes e Retry-After)",
        url: "https://www.rfc-editor.org/rfc/rfc9110",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Requests (Python): documentação oficial de sessões, timeouts e erros",
        url: "https://docs.python-requests.org/en/latest/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "dlt: fonte declarativa rest_api com paginação e estado",
        url: "https://dlthub.com/docs/dlt-ecosystem/verified-sources/rest_api/basic",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para revisar a lógica de retentativa e paginação em busca de loops infinitos (quando o cursor nunca muda) ou vazamento de cabeçalhos de autorização nos logs, e teste contra um servidor HTTP local que devolve `429` e `503` de propósito.",
      prompt:
        "Revise o extrator de API REST em Python abaixo que coleta boletins de nível dos rios para a Rota Verde Fluvial.\n\nCódigo atual:\n```python\n[cole seu script com loop de paginação]\n```\nComportamento conhecido da API: [ex.: paginação por `next_cursor`, limite de 60 requisições/minuto, envia cabeçalho `Retry-After` em `429`].\n\nAvalie:\n1. Há risco de loop infinito caso a API repita o mesmo cursor ou devolva página vazia com cursor preenchido?\n2. Os timeouts, o backoff exponencial com jitter e o respeito a `Retry-After` estão corretos?\n3. Como adicionar salvamento de checkpoint e gravação do JSON bruto em JSONL sem logar cabeçalhos de autenticação?\n\nRegras:\n- Não inclua credenciais nem tokens fictícios no código de exemplo.",
    },
    challenge:
      "Escreva um pequeno servidor HTTP local em Python (escutando apenas em `127.0.0.1` em uma porta alta livre) que expõe um endpoint paginado por cursor de 10 páginas do boletim de nível dos rios da Rota Verde Fluvial, devolvendo `429` com `Retry-After: 1` na página 3 e `503` uma única vez na página 7. Em seguida, escreva um cliente em Python que consome todas as páginas com `Session`, timeout, backoff com jitter, salvamento de checkpoint por página e gravação do bruto em JSONL, provando que o resultado final contém exatamente todos os registros sem duplicatas.",
    mastery: [
      "Explica por que paginação por cursor é mais estável do que `offset/limit` em conjuntos que sofrem inserções durante a coleta.",
      "Implementa timeout explícito, classificação de erros HTTP retentáveis e backoff exponencial com jitter respeitando `Retry-After`.",
      "Persiste checkpoint de paginação e salva o payload bruto na bronze antes de transformar.",
      "Impede vazamento de cabeçalhos de autorização em mensagens de erro e logs.",
    ],
    selfCheck: [
      {
        question:
          "Você coleta uma API ordenada do mais recente para o mais antigo usando `offset=0&limit=100`, depois `offset=100&limit=100`. Enquanto a página 1 era lida, 5 novos registros foram inseridos no topo. O que acontece na página 2?",
        answer:
          "Os últimos 5 registros da página 1 são empurrados para as posições 100 a 104 e aparecem repetidos na página 2. Se em vez disso 5 registros tivessem sido apagados, 5 registros seriam pulados silenciosamente. Paginação por cursor (baseada no último ID/timestamp visto) evita esse deslocamento.",
      },
      {
        question:
          "Por que retentar imediatamente um erro `401 Unauthorized` ou `400 Bad Request` com backoff exponencial é um erro de implementação?",
        answer:
          "Porque `400`, `401`, `403` e `404` indicam erro de parâmetro, credencial inválida ou recurso inexistente — não vão se resolver sozinhos esperando alguns segundos. Retentar esses códigos atrasa o alerta e pode até acionar bloqueio de segurança na origem.",
      },
      {
        question: "Qual problema o 'jitter' (variação aleatória) resolve no backoff exponencial?",
        answer:
          "Se 20 workers receberem `503` no mesmo instante e todos esperarem exatamente 2, 4 e 8 segundos, todos voltam a atingir a API juntos nos mesmos picos, mantendo o serviço fora do ar (efeito manada / thundering herd). O jitter espalha as retentativas no tempo.",
      },
    ],
  }),

  defineTopic("ed-ingestao-de-bancos-relacionais", {
    summary:
      "Extrair dados de bancos transacionais (como PostgreSQL) sem degradar a aplicação em produção: uso de réplica de leitura, fatiamento por chave ou tempo, cursores do lado do servidor, `COPY` em fluxo e mapeamento fiel de tipos.",
    why: "Rodar um `SELECT *` sem limite em uma tabela gigante do banco primário da cooperativa trava consultas de despacho, estoura o pool de conexões da aplicação e enche a memória do extrator Python. Extrair de OLTP com segurança exige respeitar limites de carga, conexões e tipos de dados.",
    subtopics: [
      {
        id: "ed-ingestao-de-bancos-relacionais--proteger-oltp-replica",
        text: "Proteger o banco primário de produção: apontar extrações analíticas para uma réplica de leitura dedicada com usuário exclusivo de leitura e `statement_timeout` configurado",
      },
      {
        id: "ed-ingestao-de-bancos-relacionais--fatiamento-por-chave-ou-tempo",
        text: "Fatiar extrações grandes em janelas indexadas (`WHERE id BETWEEN a AND b` ou por faixas de `updated_at`) com pequenas pausas se necessário, evitando uma única transação longa que bloqueia limpeza interna (autovacuum) e estoura I/O",
      },
      {
        id: "ed-ingestao-de-bancos-relacionais--evitar-offset-em-banco",
        text: "Por que `LIMIT 10000 OFFSET 5000000` fica cada vez mais lento no banco: o motor precisa varrer e descartar 5 milhões de linhas antes de entregar o bloco; use paginação por chave (keyset pagination: `WHERE id > :ultimo_id ORDER BY id LIMIT 10000`)",
      },
      {
        id: "ed-ingestao-de-bancos-relacionais--cursor-servidor-vs-cliente",
        text: "Cursor do lado do cliente versus cursor nomeado do lado do servidor (`server-side cursor` no Psycopg 3): buscar linhas em blocos controlados (`fetchmany`) para não carregar milhões de tuplas na RAM do cliente Python",
      },
      {
        id: "ed-ingestao-de-bancos-relacionais--copy-to-stdout-fluxo",
        text: "Usar `COPY (...) TO STDOUT` no PostgreSQL (via `cursor.copy()` no Psycopg 3) para extração em massa muito mais rápida e leve do que milhares de `SELECT` paginados",
      },
      {
        id: "ed-ingestao-de-bancos-relacionais--mapeamento-de-tipos",
        text: "Mapeamento fiel de tipos na passagem do relacional para Parquet/analítico: preservar `NUMERIC`/`DECIMAL` (escala exata), `TIMESTAMPTZ` em UTC, `UUID`, `JSONB` e arrays sem degradar tudo para texto genérico",
      },
      {
        id: "ed-ingestao-de-bancos-relacionais--controle-de-conexoes",
        text: "Disciplina de conexões: limitar paralelismo de extração (não abrir 50 conexões simultâneas contra o OLTP), fechar conexões com `with` e evitar manter transações `IDLE IN TRANSACTION` abertas",
      },
      {
        id: "ed-ingestao-de-bancos-relacionais--leitura-direta-duckdb-postgres",
        text: "Quando usar a extensão `postgres` do DuckDB para ler tabelas de réplicas PostgreSQL diretamente para Parquet local com conversão colunar eficiente",
      },
    ],
    tools: [
      "PostgreSQL local em contêiner (com `-e POSTGRES_HOST_AUTH_METHOD=trust` em `127.0.0.1` para laboratório)",
      "Driver Psycopg 3 (`psycopg`, `cursor.copy()` e cursores nomeados)",
      "DuckDB com extensão `postgres` para exportação direta em Parquet",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "PostgreSQL: documentação oficial do comando COPY",
        url: "https://www.postgresql.org/docs/current/sql-copy.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Psycopg 3: suporte oficial a COPY em fluxo no Python",
        url: "https://www.psycopg.org/psycopg3/docs/basic/copy.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "DuckDB: extensão oficial postgres para leitura e exportação",
        url: "https://duckdb.org/docs/stable/extensions/postgres",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça à IA para revisar seu script de extração buscando consultas sem índice, transações longas ou acúmulo em memória com `fetchall()`, e valide o plano real rodando `EXPLAIN` na consulta de fatiamento contra o PostgreSQL local.",
      prompt:
        "Revise o plano de extração de uma tabela PostgreSQL da Rota Verde Fluvial para garantir que não vamos degradar o banco operacional.\n\nTabela: [ex.: `manifestos`, 15 milhões de linhas, PK `id`, índice em `(updated_at, id)`].\nScript atual:\n```python\n[cole seu trecho de extração com Psycopg ou SQL]\n```\n\nAnalise:\n1. O script usa `OFFSET`, `fetchall()` ou mantém transação aberta por muito tempo? Qual é o impacto no PostgreSQL?\n2. Reescreva a extração usando paginação por chave (`keyset`) ou `COPY (...) TO STDOUT` em fluxo com `psycopg` 3.\n3. Liste três salvaguardas de sessão (`statement_timeout`, usuário somente leitura, limite de concorrência) que devo aplicar antes de rodar em réplica de produção.",
    },
    challenge:
      "Suba um PostgreSQL local de estudo vinculado a `127.0.0.1` (usando `-e POSTGRES_HOST_AUTH_METHOD=trust`, sem senhas no código), popule uma tabela `manifestos` com 300.000 linhas contendo `NUMERIC(12,2)` e `TIMESTAMPTZ` e compare duas extrações: (A) paginação com `LIMIT/OFFSET` em passos de 20.000; (B) paginação por chave (`WHERE id > :ultimo_id`) ou `COPY (...) TO STDOUT` via Psycopg 3 gravando em Parquet. Meça o tempo total de cada abordagem e confirme que `NUMERIC` e `TIMESTAMPTZ` chegaram com tipo exato no Parquet.",
    mastery: [
      "Explica por que extrações analíticas devem usar réplica de leitura, usuário dedicado e `statement_timeout`.",
      "Substitui `LIMIT/OFFSET` por keyset pagination ou `COPY TO STDOUT` demonstrando a diferença de desempenho.",
      "Usa cursor do lado do servidor ou `COPY` em fluxo para extrair tabelas grandes sem estourar a memória do cliente.",
      "Preserva precisão de `NUMERIC` e fuso de `TIMESTAMPTZ` ao converter dados do PostgreSQL para Parquet.",
    ],
    selfCheck: [
      {
        question:
          "Você abriu uma única conexão no PostgreSQL, iniciou um `SELECT` que leva 40 minutos para extrair 30 milhões de linhas e deixou a transação aberta enquanto grava em Parquet. Qual risco isso traz mesmo numa réplica de leitura?",
        answer:
          "Na réplica de leitura, uma consulta muito longa pode colidir com a replicação de páginas vindas do primário (causando cancelamento da consulta por conflito de recuperação ou atraso na aplicação do WAL). Fatiar em blocos menores por chave ou usar `COPY` rápido reduz a duração da transação e o risco de cancelamento.",
      },
      {
        question:
          "Por que `cur.fetchall()` em Psycopg funciona no teste de 500 linhas e derruba o processo em produção com 5 milhões de linhas?",
        answer:
          "Porque `fetchall()` traz o conjunto inteiro de resultados da rede para a RAM do Python de uma só vez. Usar cursor nomeado no servidor com `fetchmany(tamanho_lote)` ou `cur.copy()` mantém o consumo de memória pequeno e constante.",
      },
      {
        question:
          "O que torna `WHERE id > :ultimo_id ORDER BY id LIMIT 10000` muito mais eficiente do que `ORDER BY id LIMIT 10000 OFFSET 2000000`?",
        answer:
          "Com índice em `id`, a consulta `id > :ultimo_id` salta diretamente para a posição desejada na árvore B-tree em tempo quase constante. Já `OFFSET 2000000` obriga o banco a ler e descartar os primeiros 2 milhões de registros a cada nova página.",
      },
    ],
  }),

  defineTopic("ed-cdc-captura-de-mudancas", {
    summary:
      "Capturar inserções, atualizações e exclusões em tempo quase real lendo o log de transações do banco (CDC, Change Data Capture) com Debezium: replicação lógica, snapshot inicial, envelope de evento, tombstones e gestão de replication slots.",
    why: "Consultar o banco a cada cinco minutos sobrecarrega a origem e ainda deixa escapar exclusões físicas (`DELETE`) e alterações intermediárias que acontecem entre duas coletas. A captura de mudanças baseada em log (CDC) lê diretamente o WAL (Write-Ahead Log) do PostgreSQL, refletindo cada operação confirmada com mínimo impacto na aplicação.",
    subtopics: [
      {
        id: "ed-cdc-captura-de-mudancas--polling-vs-cdc-por-log",
        text: "Polling por SQL versus CDC baseado em log (WAL no PostgreSQL, binlog no MySQL): por que o CDC captura inserções, atualizações intermediárias e `DELETE` físicos sem rodar consultas pesadas nas tabelas",
      },
      {
        id: "ed-cdc-captura-de-mudancas--decodificacao-logica-postgres",
        text: "Requisitos na origem PostgreSQL para CDC: `wal_level = logical`, publicação (`CREATE PUBLICATION`), `REPLICA IDENTITY` (entender `DEFAULT` versus `FULL` quando se precisa do estado `before` completo) e privilégio de replicação",
      },
      {
        id: "ed-cdc-captura-de-mudancas--snapshot-inicial-e-fluxo",
        text: "Ciclo de vida do conector Debezium: fase de snapshot inicial consistente da tabela seguida da transição contínua para a leitura do fluxo de eventos do WAL sem perder nem duplicar a fronteira",
      },
      {
        id: "ed-cdc-captura-de-mudancas--envelope-debezium",
        text: "Anatomia do envelope de evento do Debezium: campos `before`, `after`, `op` (`r` leitura de snapshot, `c` criação, `u` atualização, `d` exclusão), `source` (LSN, tabela, transação) e `ts_ms`",
      },
      {
        id: "ed-cdc-captura-de-mudancas--exclusoes-e-tombstones",
        text: "Como exclusões chegam no destino: evento `op = 'd'` com `before` preenchido e `after = null`, seguido por um evento tombstone (chave com valor `null`) para compactação de tópicos",
      },
      {
        id: "ed-cdc-captura-de-mudancas--risco-replication-slot",
        text: "Perigo operacional crítico no PostgreSQL: se o consumidor Debezium parar por horas ou dias, o `replication slot` retém arquivos de WAL sem liberar, podendo encher 100% do disco e derrubar o banco de produção",
      },
      {
        id: "ed-cdc-captura-de-mudancas--protecao-slot-e-heartbeat",
        text: "Salvaguardas obrigatórias de slot: monitorar atraso (lag) em bytes do slot, configurar `max_slot_wal_keep_size` no PostgreSQL e ativar tabela de `heartbeat` do Debezium para avançar o LSN mesmo em tabelas pouco movimentadas",
      },
      {
        id: "ed-cdc-captura-de-mudancas--reconstruir-estado-no-destino",
        text: "Materializar o estado atual no destino analítico a partir do log de eventos CDC: deduplicar por chave usando a ordem do LSN/timestamp e tratar `op = 'd'` como exclusão lógica ou remoção",
      },
      {
        id: "ed-cdc-captura-de-mudancas--mudancas-de-ddl-no-cdc",
        text: "Impacto de alterações de esquema (`ALTER TABLE`) na origem durante CDC: como mudanças de coluna aparecem nos eventos seguintes e por que coordenar DDL com o time da aplicação",
      },
    ],
    tools: [
      "PostgreSQL configurado com `wal_level = logical` em laboratório Docker local",
      "Debezium (conector PostgreSQL ou Debezium Server gravando eventos em JSON)",
      "Consultas em `pg_replication_slots` para monitorar retenção de WAL",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Debezium: arquitetura oficial de captura de mudanças",
        url: "https://debezium.io/documentation/reference/stable/architecture.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Debezium: referência oficial do conector PostgreSQL",
        url: "https://debezium.io/documentation/reference/stable/connectors/postgresql.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: explicação oficial de Logical Decoding e replication slots",
        url: "https://www.postgresql.org/docs/current/logicaldecoding-explanation.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para inspecionar um envelope JSON real do Debezium e montar a consulta de reconstrução de estado (incluindo exclusões `op = 'd'`), mas nunca pule a verificação das salvaguardas de `replication slot` na documentação oficial do PostgreSQL.",
      prompt:
        "Ajude-me a projetar um fluxo CDC com Debezium sobre a tabela `manifestos` no PostgreSQL da Rota Verde Fluvial.\n\nRequisitos:\n- Preciso capturar `INSERT`, `UPDATE` e `DELETE` físicos.\n- No destino analítico quero manter tanto o histórico de mudanças (bronze) quanto o estado atual (prata).\n- A tabela recebe poucas escritas de madrugada, mas outras tabelas do mesmo banco têm alto volume.\n\nResponda:\n1. Quais parâmetros do PostgreSQL (`wal_level`, publicação, `REPLICA IDENTITY`, `max_slot_wal_keep_size`) preciso configurar e por quê?\n2. Por que uma tabela pouco movimentada no mesmo banco exige `heartbeat` no Debezium para não acumular WAL?\n3. Escreva a consulta SQL na camada prata que lê o log CDC (`op`, `ts_ms`, `lsn`, `after`, `before`) e produz o retrato atual correto tratando `op = 'd'`.",
    },
    challenge:
      "Configure em laboratório local (Docker Compose ligado a `127.0.0.1` e PostgreSQL com `-e POSTGRES_HOST_AUTH_METHOD=trust` e `wal_level=logical`) uma tabela `manifestos` da Rota Verde Fluvial e um conector Debezium (ou `pg_logical_slot_get_changes` nativo do PostgreSQL). Execute um `INSERT`, um `UPDATE` e um `DELETE`, inspecione os eventos capturados (identificando `before`, `after` e `op`), consulte `pg_replication_slots` para observar o avanço do LSN e escreva a consulta SQL que reconstrói o estado final da tabela a partir do log.",
    mastery: [
      "Explica como o CDC baseado em log captura exclusões físicas e mudanças intermediárias sem fazer polling nas tabelas.",
      "Interpreta todos os campos do envelope Debezium (`before`, `after`, `op`, `source`, `ts_ms`) e o papel dos tombstones.",
      "Descreve o risco de um `replication slot` parado encher o disco do PostgreSQL e configura `max_slot_wal_keep_size` e `heartbeat`.",
      "Reconstrói o estado atual de uma tabela analítica a partir de eventos CDC respeitando ordem de LSN e exclusões.",
    ],
    selfCheck: [
      {
        question:
          "Você ativou CDC com Debezium no PostgreSQL de produção e, no feriado, o processo do conector travou e ficou parado por 36 horas. O que pode acontecer com o banco de produção se não houver limite configurado?",
        answer:
          "O `replication slot` continua retendo todos os segmentos de WAL gerados desde o último ponto confirmado pelo conector para garantir que nenhum evento se perca. Em 36 horas de escrita intensa, o disco do PostgreSQL pode chegar a 100% e derrubar o banco de produção. Monitorar o lag do slot e definir `max_slot_wal_keep_size` evita esse incidente.",
      },
      {
        question:
          "Em um evento de `UPDATE` (`op = 'u'`) vindo do PostgreSQL com `REPLICA IDENTITY DEFAULT`, por que o campo `before` veio `null`?",
        answer:
          "Porque no modo `DEFAULT` o PostgreSQL só registra no WAL os valores antigos das colunas da chave primária quando ela muda, omitindo o restante da linha anterior. Se o consumidor realmente precisa do registro anterior completo no `before`, é necessário alterar a tabela para `REPLICA IDENTITY FULL` (ciente do aumento de volume no WAL).",
      },
      {
        question:
          "Ao reconstruir a tabela prata a partir de eventos CDC com `ROW_NUMBER()`, por que ordenar apenas por `ts_ms` pode escolher a versão errada?",
        answer:
          "Dois eventos na mesma transação ou no mesmo milissegundo podem compartilhar o mesmo `ts_ms`. A ordem autoritativa de aplicação no PostgreSQL é a posição no log de escrita (LSN, Log Sequence Number) presente nos metadados do evento.",
      },
    ],
  }),

  defineTopic("ed-ferramentas-de-ingestao-abertas", {
    summary:
      "Quando trocar scripts artesanais por bibliotecas e plataformas abertas de ingestão — `dlt` (data load tool) e Airbyte — para padronizar conectores, normalização de JSON aninhado, controle de estado e evolução de esquema.",
    why: "Escrever do zero o décimo script de paginação, controle de estado e achatamento de JSON aninhado consome tempo que deveria ir para modelagem e qualidade. Ao mesmo tempo, adotar uma plataforma pesada demais para duas fontes simples cria custo de manutenção desnecessário. Saber escolher entre script próprio, biblioteca em código (`dlt`) e plataforma de conectores (`Airbyte`) evita os dois extremos.",
    subtopics: [
      {
        id: "ed-ferramentas-de-ingestao-abertas--script-vs-dlt-vs-airbyte",
        text: "Critérios de escolha: script Python próprio (fonte muito específica ou protocolo proprietário), `dlt` (biblioteca Python leve versionada em Git, sem servidor extra) e Airbyte (catálogo amplo de conectores prontos com interface e operação dedicada)",
      },
      {
        id: "ed-ferramentas-de-ingestao-abertas--normalizacao-json-aninhado",
        text: "Normalização automática de JSON aninhado no `dlt`: achatar objetos internos e desdobrar listas em tabelas filhas relacionadas com chaves de ligação automáticas",
      },
      {
        id: "ed-ferramentas-de-ingestao-abertas--write-disposition-e-estado",
        text: "Disposições de escrita padronizadas (`append`, `replace` e `merge`) e gerenciamento automático de estado incremental entre execuções sem reinventar tabelas de controle",
      },
      {
        id: "ed-ferramentas-de-ingestao-abertas--arquitetura-conectores-airbyte",
        text: "Arquitetura do Airbyte baseada no protocolo aberto de fontes e destinos em contêineres isolados: permite combinar qualquer conector de origem com bancos, warehouses ou buckets",
      },
      {
        id: "ed-ferramentas-de-ingestao-abertas--evolucao-de-esquema-automatica",
        text: "Como `dlt` e Airbyte lidam com colunas novas e mudanças de tipo na origem, gravando histórico de esquema e oferecendo modos de alerta ou bloqueio",
      },
      {
        id: "ed-ferramentas-de-ingestao-abertas--armadilha-caixa-preta",
        text: "Risco de tratar conectores como caixa-preta: mesmo usando `dlt` ou Airbyte, a equipe ainda precisa monitorar frescor, conferir totais contra a origem e controlar custos de leitura na API ou no banco",
      },
      {
        id: "ed-ferramentas-de-ingestao-abertas--testes-locais-de-ingestao",
        text: "Testar pipelines `dlt` localmente apontando o destino para DuckDB antes de apontar para o Data Warehouse ou bucket de produção",
      },
      {
        id: "ed-ferramentas-de-ingestao-abertas--custo-operacional-conectores",
        text: "Avaliar custo operacional total: manter infraestrutura de plataforma de conectores (memória, atualizações, monitoramento) versus manter código Python simples sob testes automatizados",
      },
    ],
    tools: [
      "dlt (`dlt` em Python carregando para DuckDB ou Parquet local)",
      "Airbyte (protocolo aberto de conectores fonte-destino)",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "dlt: documentação oficial e conceitos iniciais",
        url: "https://dlthub.com/docs/intro",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "dlt: evolução automática de esquema e normalização",
        url: "https://dlthub.com/docs/general-usage/schema-evolution",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Airbyte: documentação oficial da plataforma aberta de conectores",
        url: "https://docs.airbyte.com/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para comparar a matriz de esforço entre script próprio, `dlt` e Airbyte para o seu conjunto real de fontes, e depois construa um protótipo pequeno em `dlt` com DuckDB para verificar como ele normaliza um JSON aninhado na prática.",
      prompt:
        'Ajude-me a decidir entre script Python próprio, `dlt` e Airbyte para a camada de ingestão abaixo.\n\nLista de origens da equipe:\n[liste 4 ou 5 origens, ex.: PostgreSQL interno, 2 APIs REST de clima/combustível, arquivos CSV de portos parceiros, ferramenta SaaS de atendimento]\nTamanho da equipe: [ex.: 2 engenheiros de dados].\nInfraestrutura disponível: [ex.: contêineres Linux e DuckDB/Warehouse na nuvem].\n\nEntregue:\n1. Matriz comparativa cobrindo esforço inicial, manutenção de quebras de API, controle em Git e custo operacional de cada opção.\n2. Recomendação clara (inclusive se fizer sentido combinar duas abordagens).\n3. Exemplo mínimo em Python usando `dlt` carregando um JSON aninhado sintético da Rota Verde Fluvial para DuckDB com `write_disposition="merge"`.',
    },
    challenge:
      'Crie um pipeline em Python usando `dlt` que lê um conjunto sintético de manifestos da Rota Verde Fluvial em JSON aninhado (cada manifesto contendo uma lista de `itens_carga`) e grava em um banco DuckDB local com `write_disposition="merge"` e `primary_key="manifesto_id"`. Execute duas vezes — na segunda, atualize um manifesto e adicione uma coluna nova `prioridade` — e inspecione as tabelas normalizadas e o arquivo de esquema gerados automaticamente pelo `dlt`.',
    mastery: [
      "Justifica objetivamente quando manter um script próprio, quando adotar `dlt` e quando adotar Airbyte.",
      "Explica como a normalização automática transforma listas JSON aninhadas em tabelas filhas relacionáveis.",
      "Configura `write_disposition` (`append`, `replace`, `merge`) de acordo com a natureza incremental da fonte.",
      "Mantém reconciliação e observabilidade independentes mesmo ao usar conectores prontos.",
    ],
    selfCheck: [
      {
        question:
          "Por que adotar uma plataforma completa como o Airbyte pode ser excesso de engenharia para uma equipe de duas pessoas que só consome um PostgreSQL interno e uma API simples?",
        answer:
          "Porque manter uma plataforma de conectores exige operar seus serviços, banco de metadados, atualizações de versão e monitoramento próprio. Quando há poucas fontes bem conhecidas, uma biblioteca em código como `dlt` (versionada em Git e testada com `pytest`) entrega estado incremental, normalização e evolução de esquema sem adicionar infraestrutura extra.",
      },
      {
        question:
          "Como o `dlt` representa em tabelas relacionais um manifesto JSON que possui um array `itens_carga` com 4 elementos dentro dele?",
        answer:
          "Ele cria automaticamente a tabela principal `manifestos` e uma tabela filha `manifestos__itens_carga` ligada por uma chave sintética (`_dlt_parent_id` / `_dlt_id`), permitindo consultar tanto o cabeçalho quanto os itens em SQL sem escrever código manual de achatamento.",
      },
      {
        question:
          "Usar um conector pronto do Airbyte ou `dlt` dispensa as consultas de reconciliação de totais entre origem e destino?",
        answer:
          "Não. Conectores prontos eliminam trabalho repetitivo de paginação e tipagem, mas filtros de API, permissões parciais de usuário na origem ou mudanças silenciosas de regra de negócio ainda podem fazer faltar registros. A conferência de totais continua sendo responsabilidade da engenharia de dados.",
      },
    ],
  }),

  defineTopic("ed-ingestao-de-arquivos-e-webhooks", {
    summary:
      "Receber arquivos de parceiros externos e eventos via webhooks com segurança: zona de pouso (landing zone), conferência de manifesto e hash SHA-256, entrega atômica, detecção de duplicatas, validação de assinatura de webhook e quarentena.",
    why: "Parceiros externos enviam arquivos por SFTP ou bucket compartilhado a qualquer hora — às vezes duas vezes o mesmo arquivo, às vezes um arquivo cortado no meio da transferência porque o job leu antes do upload terminar. Sem manifesto de integridade, entrega atômica e fila de quarentena, dados incompletos entram direto na tabela oficial.",
    subtopics: [
      {
        id: "ed-ingestao-de-arquivos-e-webhooks--zona-de-pouso-landing",
        text: "Zona de pouso (landing zone) isolada por parceiro: prefixo dedicado de entrada (`landing/prt-san/`), separando o espaço onde o parceiro grava da camada bronze imutável controlada pela engenharia",
      },
      {
        id: "ed-ingestao-de-arquivos-e-webhooks--entrega-atomica-e-arquivo-sinal",
        text: "Evitar ler arquivo pela metade: combinar com o parceiro escrita em arquivo temporário (`.tmp` / `.part`) seguida de renomeação atômica, ou uso de um arquivo sinalizador (`_SUCCESS` / manifesto) gravado só após o envio completo",
      },
      {
        id: "ed-ingestao-de-arquivos-e-webhooks--manifesto-e-checksum",
        text: "Arquivo de manifesto e conferência de integridade: validar tamanho em bytes, contagem esperada de linhas e hash SHA-256 (`hashlib.sha256` ou checksum do objeto no S3/GCS) antes de aceitar o lote",
      },
      {
        id: "ed-ingestao-de-arquivos-e-webhooks--deduplicacao-de-arquivos",
        text: "Detecção de arquivo reenviado (duplicado): registrar o hash SHA-256 de cada arquivo já ingerido em uma tabela de controle para ignorar reenvios idênticos sem duplicar dados",
      },
      {
        id: "ed-ingestao-de-arquivos-e-webhooks--quarentena-de-arquivos",
        text: "Quarentena de arquivos inteiros: quando um arquivo falha no checksum, chega truncado ou com cabeçalho inválido, movê-lo para `quarentena/` junto com um relatório JSON do motivo e alertar o responsável",
      },
      {
        id: "ed-ingestao-de-arquivos-e-webhooks--webhooks-recepcao-assincrona",
        text: "Recepção de webhooks em engenharia de dados: responder HTTP `200`/`202` rápido após validar e enfileirar o payload bruto (em fila ou object storage), deixando o processamento pesado para um worker assíncrono",
      },
      {
        id: "ed-ingestao-de-arquivos-e-webhooks--assinatura-e-idempotencia-webhook",
        text: "Segurança e repetição em webhooks: verificar assinatura HMAC do remetente em tempo constante (`hmac.compare_digest`) usando o segredo carregado do ambiente e deduplicar pelo identificador único do evento (webhooks costumam entregar 'ao menos uma vez')",
      },
      {
        id: "ed-ingestao-de-arquivos-e-webhooks--atraso-e-ausencia-de-envio",
        text: "Vigiar a ausência de arquivo: um parceiro que não enviou o lote diário até o horário limite não dispara erro de leitura — é preciso um verificador agendado que alerta quando o arquivo esperado não chegou",
      },
    ],
    tools: [
      "Módulos `hashlib` e `hmac` da biblioteca padrão do Python",
      "Checksums de objetos em Amazon S3, Google Cloud Storage ou MinIO",
      "Tabela de controle de arquivos ingeridos (`ingested_files` com hash, tamanho e status)",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Amazon S3: verificação de integridade de objetos com checksums",
        url: "https://docs.aws.amazon.com/AmazonS3/latest/userguide/checking-object-integrity.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Google Cloud Storage: hashes, ETags e validação de integridade",
        url: "https://cloud.google.com/storage/docs/hashes-etags",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Python 3: módulo hashlib para SHA-256 em fluxo",
        url: "https://docs.python.org/3/library/hashlib.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Python 3: módulo hmac para validação de assinatura de webhooks",
        url: "https://docs.python.org/3/library/hmac.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para redigir o documento técnico de integração com um parceiro (convenção de nome, formato do manifesto JSON, cálculo de SHA-256 e política de quarentena) e depois teste o verificador localmente com um arquivo corrompido de propósito.",
      prompt:
        "Escreva uma especificação curta de entrega de arquivos e um validador em Python para a zona de pouso da Rota Verde Fluvial.\n\nParceiro: [ex.: porto `PRT-SAN`, envia 1 CSV diário até 05:00 UTC].\nRiscos observados: [ex.: reenvio acidental do mesmo arquivo, upload interrompido na metade].\n\nEntregue:\n1. Formato de um arquivo de manifesto `.manifest.json` (nome do arquivo de dados, tamanho em bytes, contagem de linhas e SHA-256).\n2. Função Python que calcula o SHA-256 em blocos (sem carregar o arquivo inteiro na RAM), confere contra o manifesto e verifica se o hash já foi ingerido antes.\n3. Fluxo de decisão: o que vai para `bronze/`, o que vai para `quarentena/` e o que é ignorado como duplicata legítima.",
    },
    challenge:
      "Construa um script Python de recepção para a zona de pouso da Rota Verde Fluvial que processa pares `(dados.csv, dados.manifest.json)`. Teste quatro cenários reais em uma pasta temporária: (1) entrega válida movida para `bronze/` e registrada em `ingested_files`; (2) reenvio idêntico do mesmo arquivo ignorado por hash duplicado; (3) arquivo truncado em 10 bytes desviado para `quarentena/` com motivo `checksum_mismatch`; e (4) arquivo sem `.manifest.json` mantido em espera sem ser processado.",
    mastery: [
      "Calcula SHA-256 em blocos com memória constante e valida integridade contra um manifesto antes de ingerir.",
      "Previne leitura de arquivos incompletos usando arquivo temporário + renomeação ou arquivo manifesto sinalizador.",
      "Impede duplicação de lotes reenviados mantendo histórico de hashes ingeridos.",
      "Explica por que receptores de webhook devem validar assinatura HMAC, responder rápido e processar de forma assíncrona e idempotente.",
    ],
    selfCheck: [
      {
        question:
          "Por que conferir apenas o nome do arquivo (`despachos_20260510.csv`) não basta para detectar se um parceiro reenviou o mesmo arquivo ou mandou uma retificação?",
        answer:
          "Um parceiro pode reenviar exatamente o mesmo conteúdo com outro nome (duplicando os dados se você só olha o nome) ou enviar um arquivo corrigido mantendo o mesmo nome (que seria ignorado por engano). Comparar o hash SHA-256 do conteúdo distingue imediatamente reenvio idêntico de versão retificada.",
      },
      {
        question:
          "Um endpoint de webhook recebe eventos de rastreamento de embarcações e executa 15 segundos de transformação SQL antes de devolver HTTP `200`. O que tende a acontecer?",
        answer:
          "O remetente atinge o timeout esperando resposta, assume que a entrega falhou e reenvia o mesmo evento várias vezes, criando tempestade de duplicatas e podendo até suspender o webhook. O receptor deve validar assinatura, gravar o evento bruto numa fila/storage em milissegundos e responder `200`/`202` imediatamente.",
      },
      {
        question:
          "Por que usar `hmac.compare_digest()` em vez de `==` ao validar a assinatura de um webhook em Python?",
        answer:
          "O operador `==` interrompe a comparação no primeiro byte diferente, vazando informação de tempo (timing attack). `hmac.compare_digest()` compara em tempo constante, reduzindo esse vetor de ataque.",
      },
    ],
  }),

  defineTopic("ed-evolucao-de-esquema-na-entrada", {
    summary:
      "Lidar com mudanças inesperadas de esquema na origem — coluna nova, coluna removida, renomeação ou troca de tipo — escolhendo conscientemente entre `fail fast`, evolução automática e quarentena sem quebrar quem consome.",
    why: "Sistemas de origem evoluem sem avisar o time de dados: uma API acrescenta um campo novo, um porto renomeia `peso` para `peso_bruto_kg` ou muda um código inteiro para alfanumérico. Sem uma política clara de evolução de esquema na entrada, ou o pipeline para toda segunda-feira ou corrompe colunas silenciosamente.",
    subtopics: [
      {
        id: "ed-evolucao-de-esquema-na-entrada--mudancas-compativeis-vs-destrutivas",
        text: "Classificar mudanças de esquema: compatíveis (adicionar coluna opcional, alargar tipo como `INT` para `BIGINT`) versus destrutivas (remover ou renomear coluna usada, estreitar tipo de `STRING` para `INT`, mudar significado sem mudar nome)",
      },
      {
        id: "ed-evolucao-de-esquema-na-entrada--politica-fail-fast",
        text: "Política `fail fast` (congelar esquema / freeze): aborta a carga e dispara alerta assim que qualquer coluna diverge do contrato; ideal para dados financeiros ou regulados onde surpresa não pode entrar",
      },
      {
        id: "ed-evolucao-de-esquema-na-entrada--politica-evolve-controlada",
        text: "Política `evolve` controlada: aceita automaticamente adição de colunas novas anuláveis na bronze/prata e envia alerta de drift (desvio de esquema), mas continua bloqueando remoção ou mudança destrutiva de tipo",
      },
      {
        id: "ed-evolucao-de-esquema-na-entrada--politica-quarantine-e-extra",
        text: "Política de quarentena ou coluna extra (`_extra_fields` em JSON): isolar registros com campos desconhecidos ou guardar campos extras em uma coluna semiestruturada enquanto o contrato oficial é atualizado",
      },
      {
        id: "ed-evolucao-de-esquema-na-entrada--metadados-de-ingestao",
        text: "Colunas técnicas obrigatórias de linhagem na entrada (`_ingested_at`, `_source_file`, `_schema_version`, `_batch_id`) para rastrear exatamente a partir de qual lote uma coluna apareceu ou mudou",
      },
      {
        id: "ed-evolucao-de-esquema-na-entrada--evitar-select-estrela-consumo",
        text: "Isolar consumidores da evolução física: selecionar colunas explicitamente na passagem de bronze para prata/ouro (`SELECT manifesto_id, peso_kg, ...`) para que uma coluna nova na bronze nunca quebre painéis ou modelos a jusante",
      },
      {
        id: "ed-evolucao-de-esquema-na-entrada--schema-drift-e-alertas",
        text: "Detecção automática de schema drift: comparar o esquema inferido do lote atual contra o esquema registrado da rodada anterior e publicar um diff legível para a equipe",
      },
      {
        id: "ed-evolucao-de-esquema-na-entrada--renomeacao-semantica-silenciosa",
        text: "O drift mais perigoso: a coluna mantém o mesmo nome (`peso`) e o mesmo tipo (`NUMERIC`), mas a origem muda a unidade de quilogramas para toneladas — só regras de faixa e perfil estatístico pegam essa mudança",
      },
    ],
    tools: [
      "Contratos de esquema no `dlt` (`schema_contract`: `evolve`, `freeze`, `discard_row`, `discard_value`)",
      "Evolução de esquema em formatos abertos (Apache Iceberg e Delta Lake)",
      "Diff automatizado de esquemas em Python/JSON",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "dlt: contratos de esquema (evolve, freeze e descarte controlado)",
        url: "https://dlthub.com/docs/general-usage/schema-contracts",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Apache Iceberg: regras oficiais de evolução segura de esquema",
        url: "https://iceberg.apache.org/docs/latest/evolution/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Delta Lake: leitura, escrita em lote e evolução de esquema",
        url: "https://docs.delta.io/latest/delta-batch.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Apresente à IA dois esquemas (ontem e hoje) de uma fonte externa e peça para classificar cada diferença em compatível ou destrutiva, mas defina você a política (`freeze`, `evolve` ou quarentena) conforme a criticidade de cada tabela.",
      prompt:
        "Classifique as mudanças de esquema abaixo recebidas de um porto parceiro da Rota Verde Fluvial e defina a reação segura do pipeline.\n\nEsquema esperado (v1): [ex.: `manifesto_id: string`, `peso_kg: decimal`, `porto_origem: string`, `temperatura_c: double`]\nEsquema recebido hoje (v2): [ex.: adicionou `lacre_id: string`, renomeou `peso_kg` para `peso`, mudou `manifesto_id` para conter letras, removeu `temperatura_c`]\n\nEntregue:\n1. Tabela classificando cada alteração como compatível, destrutiva ou ambígua, com o impacto esperado na prata e na ouro.\n2. Política recomendada na bronze versus na prata (`freeze`, `evolve` controlado ou quarentena).\n3. Código curto em Python que compara dois dicionários `{coluna: tipo}` e devolve um relatório estruturado de `added`, `removed` e `type_changed`.",
    },
    challenge:
      "Escreva um detector de schema drift em Python que compara o esquema de entrada de um lote JSONL/CSV da Rota Verde Fluvial contra um contrato salvo em `schema_v1.json` e suporta dois modos configuráveis: `strict` (falha em qualquer alteração) e `evolve_additive` (permite apenas novas colunas opcionais registrando aviso em log JSON, mas bloqueia remoção de coluna obrigatória ou mudança destrutiva de tipo). Teste o detector contra 4 lotes sintéticos diferentes.",
    mastery: [
      "Distingue alterações de esquema compatíveis de alterações destrutivas e explica o impacto de cada uma nos consumidores.",
      "Escolhe entre `fail fast`, evolução aditiva controlada e quarentena de acordo com a criticidade do domínio.",
      "Adiciona metadados de ingestão (`_ingested_at`, `_source_file`, `_batch_id`) e evita `SELECT *` para isolar camadas.",
      "Reconhece drift semântico (mesmo nome e tipo, unidade alterada) e explica por que ele exige validação de faixa além de contrato de tipo.",
    ],
    selfCheck: [
      {
        question:
          "Uma API parceira adicionou a coluna opcional `lacre_codigo` ao JSON diário. Se sua camada prata usa `SELECT *` sobre a bronze e alimenta uma tabela com esquema fixo, o que acontece?",
        answer:
          "A carga quebra ou desloca colunas na prata por causa de uma alteração que deveria ser inofensiva. Selecionar explicitamente as colunas conhecidas na transição da bronze para a prata permite absorver colunas novas na bronze com aviso de drift sem derrubar consumidores.",
      },
      {
        question:
          "Por que alargar uma coluna de `INT32` para `INT64` costuma ser seguro, enquanto estreitar de `STRING` para `INT32` é destrutivo?",
        answer:
          "Todo valor válido em `INT32` cabe perfeitamente em `INT64` sem perda de informação. Já converter `STRING` para `INT32` falha ou corrompe dados assim que encontra texto alfanumérico, zeros à esquerda significativos ou números fora do limite de 32 bits.",
      },
      {
        question:
          "Seu detector de schema drift não acusou nenhuma mudança hoje, mas o peso médio das cargas caiu mil vezes de um dia para o outro. O que provavelmente ocorreu?",
        answer:
          "Drift semântico: a origem manteve o nome e o tipo numérico da coluna, mas mudou a unidade (por exemplo, de quilogramas para toneladas). Contratos de tipo não pegam esse problema — por isso políticas de evolução de esquema precisam trabalhar junto com verificações de faixa e volume.",
      },
    ],
  }),
];
