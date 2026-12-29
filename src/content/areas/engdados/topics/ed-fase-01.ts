import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const ED_FASE_01: Topic[] = [
  defineTopic("ed-python-fluxo-em-memoria", {
    summary:
      "Processar arquivos maiores que a RAM em Python usando iteradores, geradores com `yield`, processamento em lotes (`itertools.batched`), precisão exata com `Decimal` e medição básica de tempo e memória.",
    why: "Carregar um arquivo de despachos inteiro com `readlines()` ou acumular milhões de dicionários em uma lista funciona no teste de 200 linhas e derruba o processo em produção por falta de memória (OOM, Out of Memory). Pensar em fluxo de registros com memória constante é a base de qualquer script de ingestão confiável.",
    subtopics: [
      {
        id: "ed-python-fluxo-em-memoria--iteravel-vs-iterador",
        text: "Diferença entre iterável (lista, arquivo aberto) e iterador (`next()`): por que um gerador só pode ser percorrido uma vez e o que acontece se você tenta iterá-lo duas vezes",
      },
      {
        id: "ed-python-fluxo-em-memoria--yield-em-fluxo",
        text: "Funções geradoras com `yield` para ler, limpar e filtrar um registro por vez sem materializar listas intermediárias na RAM",
      },
      {
        id: "ed-python-fluxo-em-memoria--encadeamento-de-geradores",
        text: "Encadeamento de geradores em estilo pipeline (`ler_linhas -> parsear -> normalizar -> filtrar`): separação limpa de etapas com consumo de memória estável",
      },
      {
        id: "ed-python-fluxo-em-memoria--lotes-com-batched",
        text: "Agrupar registros em lotes de tamanho fixo (por exemplo, 1.000 ou 5.000 linhas) usando `itertools.batched` (desde o Python 3.12) ou `islice` para gravar no banco em bloco sem perder o fluxo constante",
      },
      {
        id: "ed-python-fluxo-em-memoria--decimal-para-valores",
        text: 'Usar `decimal.Decimal` construído a partir de string (`Decimal("12.30")`, nunca de `float`) para valores de frete, tarifas e pesos faturados, evitando erros binários como `0.1 + 0.2`',
      },
      {
        id: "ed-python-fluxo-em-memoria--gerenciamento-recursos-with",
        text: "Abrir e fechar arquivos e conexões com gerenciadores de contexto (`with`) para não vazar descritores de arquivo nem deixar gravações incompletas em caso de exceção",
      },
      {
        id: "ed-python-fluxo-em-memoria--medicao-tempo-e-memoria",
        text: "Medir tempo com `time.perf_counter()` e pico de memória com `tracemalloc` para comprovar se uma mudança reduziu de fato o consumo",
      },
      {
        id: "ed-python-fluxo-em-memoria--armadilhas-materializacao",
        text: "Armadilhas que destroem o fluxo em memória: chamar `list(gen)`, `sorted(gen)` ou `len()` no meio do pipeline e trazer todos os dados de volta para a RAM",
      },
    ],
    tools: [
      "Biblioteca padrão do Python (`itertools`, `decimal`, `tracemalloc`, `time`)",
      "Terminal para gerar arquivos sintéticos de centenas de milhares de linhas",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Python 3: HOWTO de programação funcional (iteradores e geradores)",
        url: "https://docs.python.org/3/howto/functional.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Python 3: módulo itertools (batched, islice e blocos de fluxo)",
        url: "https://docs.python.org/3/library/itertools.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Python 3: módulo decimal para aritmética decimal exata",
        url: "https://docs.python.org/3/library/decimal.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Python 3: módulo tracemalloc para medir alocação de memória",
        url: "https://docs.python.org/3/library/tracemalloc.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça à IA para apontar onde um script Python está materializando listas sem necessidade, mas valide a correção medindo o pico de RAM antes e depois com `tracemalloc` em um arquivo sintético grande.",
      prompt:
        "Audite o script Python abaixo que processa manifestos da Rota Verde Fluvial e reescreva-o para operar em fluxo com memória constante.\n\nCódigo atual:\n```python\n[cole seu script que lê CSV/JSONL e grava lotes]\n```\nTamanho esperado em produção: [ex.: 2 milhões de linhas, 600 MB].\n\nEntregue:\n1. Lista de cada linha do código atual que materializa todos os registros na RAM.\n2. Versão refatorada usando geradores com `yield`, lotes via `itertools.batched` e `Decimal` para valores monetários.\n3. Trecho curto com `tracemalloc` e `time.perf_counter()` para eu comparar o pico de memória antes e depois na minha máquina.\n\nRegras:\n- Use apenas biblioteca padrão do Python.\n- Não use dados pessoais nos exemplos.",
    },
    challenge:
      "Gere um arquivo JSONL sintético com 300.000 lançamentos de frete da Rota Verde Fluvial (`embarcacao_id`, `porto_origem`, `valor_frete`, `peso_kg`). Escreva duas versões de um script que filtra cargas refrigeradas e soma o frete por porto: versão A carregando tudo com `list` e `float`, versão B usando geradores encadeados, lotes de 5.000 registros e `Decimal`. Compare o pico de memória com `tracemalloc` e a diferença exata no centavo entre `float` e `Decimal`.",
    mastery: [
      "Encadeia geradores com `yield` para ler, transformar e gravar arquivos maiores que a RAM disponível.",
      "Agrupa registros em lotes controlados sem perder o processamento em fluxo.",
      "Usa `Decimal` a partir de string para valores monetários e demonstra o erro de arredondamento do `float`.",
      "Identifica e remove chamadas ocultas que materializam todo o fluxo em memória.",
    ],
    selfCheck: [
      {
        question:
          "Você escreveu um gerador `registros = ler_manifestos(caminho)`, contou o total com `sum(1 for _ in registros)` e logo depois iterou `for r in registros:` para gravar no banco, mas nada foi gravado. Por quê?",
        answer:
          "Porque um gerador é um iterador de passagem única: ao contar os itens no primeiro laço, o gerador se esgotou até o fim do arquivo. Para contar e gravar em uma única passagem, incremente um contador dentro do mesmo laço que grava os lotes.",
      },
      {
        question:
          'Por que `Decimal(19.99)` ainda carrega imprecisão, enquanto `Decimal("19.99")` é exato?',
        answer:
          "Porque `19.99` sem aspas já foi convertido pelo Python para `float` binário aproximado antes de chegar ao construtor `Decimal`. Passar a string original vinda do CSV ou JSON evita a conversão intermediária para ponto flutuante.",
      },
      {
        question:
          "Se geradores economizam RAM, por que ainda agrupamos registros em lotes de 1.000 ou 5.000 antes de gravar no banco de dados?",
        answer:
          "Gravar um registro por vez com `COMMIT` individual gera milhares de idas e vindas de rede e disco, deixando a carga lentíssima. Lotes controlados mantêm o uso de RAM baixo e constante enquanto amortizam o custo de transação e I/O em bloco.",
      },
    ],
  }),

  defineTopic("ed-python-validacao-e-esquema", {
    summary:
      "Validar cada registro na entrada do pipeline com `dataclasses`, anotações de tipo, regras de domínio explícitas e encaminhamento de linhas inválidas para uma fila de rejeitados (quarentena) com motivo legível.",
    why: "Quando uma única linha corrompida aborta o lote inteiro de 500 mil despachos, a operação fica sem dados até alguém editar o arquivo na mão. Por outro lado, ignorar erros silenciosamente esconde perda de receita. Validar na entrada e separar válidos de rejeitados com código de motivo resolve os dois problemas.",
    subtopics: [
      {
        id: "ed-python-validacao-e-esquema--contrato-com-dataclasses",
        text: "Modelar o registro esperado com `@dataclass(frozen=True, slots=True)` e anotações de tipo claras para tornar explícito o contrato de saída da etapa de limpeza",
      },
      {
        id: "ed-python-validacao-e-esquema--tipos-estaticos-vs-runtime",
        text: "Atenção crucial em Python: anotações de tipo (`peso_kg: Decimal`) não validam nada em tempo de execução por conta própria; a validação real precisa converter e verificar explicitamente cada campo",
      },
      {
        id: "ed-python-validacao-e-esquema--regras-sintaticas-vs-negocio",
        text: "Separar erros de sintaxe (JSON quebrado, número não conversível, data inválida) de erros de regra de negócio (`peso_kg <= 0`, código de porto fora da lista permitida, data de entrega anterior à de despacho)",
      },
      {
        id: "ed-python-validacao-e-esquema--fila-de-rejeitados",
        text: "Padrão de fila de rejeitados (quarentena / dead-letter): gravar o registro bruto original junto com `linha_origem`, `codigo_erro`, `detalhe` e `timestamp_utc` para auditoria e reprocessamento posterior",
      },
      {
        id: "ed-python-validacao-e-esquema--limiar-de-rejeicao",
        text: "Limiar de corte (circuit breaker de qualidade): aceitar até uma fração mínima de linhas rejeitadas sem parar o lote, mas abortar a publicação se uma parcela grande falhar (sinal de mudança estrutural na origem)",
      },
      {
        id: "ed-python-validacao-e-esquema--normalizacao-controlada",
        text: "O que normalizar versus o que rejeitar: remover espaços sobrando (`strip`) e padronizar maiúsculas em códigos (`prt-man` -> `PRT-MAN`) é seguro; inventar um valor padrão para peso ausente distorce métricas e deve ir para rejeitados",
      },
      {
        id: "ed-python-validacao-e-esquema--json-schema-para-contratos",
        text: "Uso de JSON Schema para documentar e validar contratos de arquivos JSONL compartilhados entre equipes produtoras e consumidoras",
      },
      {
        id: "ed-python-validacao-e-esquema--coleta-de-multiplos-erros",
        text: "Acumular todos os erros de uma mesma linha antes de rejeitá-la, em vez de parar no primeiro campo inválido, facilitando a correção na origem em uma única rodada",
      },
    ],
    tools: [
      "Módulos `dataclasses` e `typing` da biblioteca padrão do Python",
      "JSON Schema para especificação formal de contratos de entrada",
      "Arquivo `.jsonl` de quarentena para inspecionar registros rejeitados com `jq`",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Python 3: documentação oficial do módulo dataclasses",
        url: "https://docs.python.org/3/library/dataclasses.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Python 3: documentação oficial do módulo typing",
        url: "https://docs.python.org/3/library/typing.html",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "Understanding JSON Schema: guia oficial de validação de contratos",
        url: "https://json-schema.org/understanding-json-schema/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para revisar a lista de regras de validação e sugerir casos de borda que passam despercebidos (string só com espaços, `NaN`, peso negativo, campo extra inesperado), mas decida você o que deve ser normalizado e o que deve ser rejeitado.",
      prompt:
        "Projete uma camada de validação em Python puro para registros de despacho fluvial com encaminhamento de erros para quarentena.\n\nCampos esperados no registro:\n[liste os campos, tipos e faixas permitidas, ex.: `manifesto_id`, `porto_origem`, `peso_kg > 0`, `temperatura_c`]\nPolítica de rejeição desejada: [ex.: abortar lote se mais de 5% dos registros falharem].\n\nEntregue:\n1. Uma `@dataclass(frozen=True)` para o registro válido e outra para o registro rejeitado (com motivo estruturado).\n2. Uma função `validar_registro(bruto: dict)` que acumule todos os erros da linha sem lançar exceção não tratada.\n3. Lista de 8 entradas problemáticas que essa função deve barrar, incluindo `NaN`, strings vazias e datas invertidas.\n\nRegras:\n- Não preencha valores faltantes com zero ou média sem justificativa explícita.\n- Use apenas biblioteca padrão e códigos sintéticos sem dado pessoal.",
    },
    challenge:
      "Implemente um validador em Python para um lote sintético de 500 despachos da Rota Verde Fluvial contendo 15 registros propositalmente defeituosos (peso negativo, `peso_kg` igual a `NaN`, código de porto inexistente, data em formato trocado, JSON quebrado). O script deve separar a saída em `validos.jsonl` e `rejeitados.jsonl` (com `linha`, `codigo_erro`, `detalhe` e `bruto`), imprimir o resumo por código de erro e retornar código de saída diferente de zero se a taxa de rejeição ultrapassar o limite configurado.",
    mastery: [
      "Explica por que anotações de tipo em Python não substituem validação em tempo de execução.",
      "Separa registros válidos e inválidos em fluxos distintos registrando o motivo e o dado bruto original na quarentena.",
      "Define um limiar de rejeição que evita tanto parar por uma linha ruim quanto publicar um lote majoritariamente quebrado.",
      "Distingue normalização segura (espaços, caixa) de preenchimento arbitrário que mascara erro de dado.",
    ],
    selfCheck: [
      {
        question:
          'Se você declarou `peso_kg: Decimal` numa `dataclass`, o Python impede alguém de instanciá-la passando `peso_kg="abc"`?',
        answer:
          "Não. As anotações de tipo em Python são metadados para ferramentas de análise estática e documentação; em tempo de execução, `dataclass` aceita qualquer objeto a menos que você escreva a conversão e a validação explícitas (por exemplo, numa função construtora ou em `__post_init__`).",
      },
      {
        question:
          "Por que gravar o registro bruto original dentro do arquivo de rejeitados em vez de salvar apenas o ID e a mensagem de erro?",
        answer:
          "Porque a linha rejeitada muitas vezes nem tem ID válido, ou o valor original pode ter mudado na origem até o momento da investigação. Guardar o payload bruto permite reproduzir o bug localmente e reprocessar exatamente os registros rejeitados depois que a regra ou o parser for corrigido.",
      },
      {
        question: "Quando uma fila de rejeitados sem limite de corte vira um perigo?",
        answer:
          "Se a origem renomear uma coluna obrigatória, 100% das linhas irão para a fila de rejeitados e a tabela principal ficará vazia (ou desatualizada) sem falha do job. Um limiar de rejeição interrompe a publicação quando a proporção de erros indica quebra estrutural.",
      },
    ],
  }),

  defineTopic("ed-python-idempotencia-e-erros", {
    summary:
      "Garantir que reexecutar um pipeline para o mesmo período produza o mesmo resultado no destino usando deletar-e-inserir por partição ou `ON CONFLICT` (upsert), combinado com logs estruturados em JSON e códigos de saída claros.",
    why: "Pipelines falham por motivos fora do seu controle: queda de rede, disco cheio, reinício de máquina ou erro na origem corrigido horas depois. Quando o time precisa rodar o dia novamente, um código que não é idempotente duplica registros e obriga limpeza manual em produção sob pressão.",
    subtopics: [
      {
        id: "ed-python-idempotencia-e-erros--definicao-pratica",
        text: "Idempotência na prática de dados: `f(f(estado)) == f(estado)`; rodar a carga de `2026-05-10` uma, duas ou cinco vezes deixa exatamente o mesmo conjunto de linhas e totais na tabela destino",
      },
      {
        id: "ed-python-idempotencia-e-erros--delete-insert-transacional",
        text: "Padrão deletar-e-inserir por fatia lógica dentro de uma única transação (`BEGIN; DELETE FROM ... WHERE data_operacional = ?; INSERT ...; COMMIT;`): se a inserção falhar no meio, o `ROLLBACK` devolve o estado anterior íntegro",
      },
      {
        id: "ed-python-idempotencia-e-erros--upsert-on-conflict",
        text: "Padrão upsert (`INSERT ... ON CONFLICT(chave) DO UPDATE SET ...`) no SQLite e no PostgreSQL: quando preferir upsert (atualizações esparsas por chave) versus deletar-e-inserir (partição diária fechada que também remove linhas canceladas)",
      },
      {
        id: "ed-python-idempotencia-e-erros--escrita-atomica-arquivo",
        text: "Escrita atômica em arquivos locais: gravar primeiro em um arquivo temporário no mesmo diretório e só no fim fazer `os.replace()` para o nome definitivo, impedindo que outro processo leia um arquivo pela metade",
      },
      {
        id: "ed-python-idempotencia-e-erros--logs-estruturados-json",
        text: "Logs estruturados em JSON com o módulo `logging`: incluir `run_id`, `data_lote`, `etapa`, `lidos`, `gravados`, `rejeitados` e `duracao_ms` para facilitar busca e alerta automático",
      },
      {
        id: "ed-python-idempotencia-e-erros--erros-transitorios-vs-permanentes",
        text: "Separar falhas transitórias (banco ocupado, timeout de rede — candidatas a retentativa controlada) de falhas permanentes (esquema incompatível, erro de permissão — devem falhar rápido)",
      },
      {
        id: "ed-python-idempotencia-e-erros--codigos-de-saida-cli",
        text: "Códigos de saída explícitos no processo (`0` sucesso, diferente de zero em falha ou violação de limiar) para que agendadores e orquestradores saibam quando disparar alerta",
      },
      {
        id: "ed-python-idempotencia-e-erros--tabela-auditoria-execucoes",
        text: "Registrar cada rodada em uma tabela de controle (`pipeline_runs`) com início, fim, status, contagens e hash do arquivo processado para rastrear exatamente o que entrou e quando",
      },
    ],
    tools: [
      "Módulos `sqlite3`, `logging`, `json` e `os` da biblioteca padrão do Python",
      "SQLite como destino transacional local para validar `ON CONFLICT` e `ROLLBACK`",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "SQLite: documentação oficial da cláusula UPSERT (ON CONFLICT)",
        url: "https://www.sqlite.org/lang_upsert.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Python 3: documentação oficial do módulo sqlite3",
        url: "https://docs.python.org/3/library/sqlite3.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Python 3: documentação oficial do módulo logging",
        url: "https://docs.python.org/3/library/logging.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: INSERT com ON CONFLICT para cargas idempotentes",
        url: "https://www.postgresql.org/docs/current/sql-insert.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça à IA para tentar quebrar a idempotência da sua carga simulando falhas no meio da execução (exceção na linha 500, reenvio do mesmo arquivo com um registro alterado e um removido). Só confie na solução depois de rodar o teste de dupla execução localmente.",
      prompt:
        "Analise a função de carga em SQLite/Python abaixo e teste-a contra cenários de reprocessamento e falha parcial.\n\nCódigo de carga:\n```python\n[cole sua função que grava o lote no banco]\n```\nChave única do registro: [ex.: `manifesto_hash`].\nFatia reprocessada: [ex.: `data_operacional`].\n\nResponda:\n1. Se eu rodar essa função duas vezes para o mesmo dia, o que acontece com a contagem de linhas e com registros que foram corrigidos na segunda entrega?\n2. O que acontece se uma exceção ocorrer na metade do lote — o banco fica parcialmente gravado?\n3. Reescreva garantindo atomicidade na transação e adicione um log estruturado em JSON com `run_id`, `lidos`, `gravados`, `rejeitados` e `duracao_ms`.\n\nRegras:\n- Use apenas biblioteca padrão do Python.\n- Não grave credenciais nem dados pessoais nos logs.",
    },
    challenge:
      "Construa um script Python que carrega manifestos da Rota Verde Fluvial em um banco SQLite usando `BEGIN` / `DELETE` por `data_operacional` / `INSERT` em lote / `COMMIT` (ou `ON CONFLICT` quando apropriado) e grava o resumo em `pipeline_runs` e em log JSON. Execute o script duas vezes seguidas para o mesmo dia, depois altere o peso de um manifesto e simule uma falha forçada no meio de uma terceira execução. Comprove por consultas SQL que a contagem não duplicou, a atualização entrou na segunda rodada e o `ROLLBACK` preservou o banco íntegro na terceira.",
    mastery: [
      "Implementa carga idempotente usando transação atômica com deletar-e-inserir por partição ou `ON CONFLICT`.",
      "Escolhe entre deletar-e-inserir e upsert explicando como cada estratégia lida com registros removidos na origem.",
      "Usa `os.replace()` para evitar arquivos parcialmente gravados no disco.",
      "Emite logs estruturados em JSON com métricas de volume e código de saída adequado para automação.",
    ],
    selfCheck: [
      {
        question:
          "Você usa `INSERT ... ON CONFLICT DO UPDATE` para reprocessar o arquivo completo do dia 10, mas um despacho cancelado foi retirado da versão corrigida do arquivo. O que acontece com esse despacho na tabela destino?",
        answer:
          "Ele permanece na tabela destino como um fantasma, porque `ON CONFLICT` só insere ou atualiza chaves presentes no novo lote e nunca apaga o que sumiu. Quando a origem reenvia o retrato completo de uma fatia fechada (como um dia inteiro), deletar-e-inserir a partição dentro de uma transação remove automaticamente os cancelados.",
      },
      {
        question:
          "Por que envolver `DELETE` e `INSERT` na mesma transação em vez de fazer dois commits separados?",
        answer:
          "Se o `DELETE` for confirmado em uma transação separada e o `INSERT` falhar logo depois por falta de disco ou erro de tipo, a partição fica vazia para todos os consumidores até a correção. Na mesma transação, qualquer falha no `INSERT` aciona `ROLLBACK` e mantém a versão anterior intacta.",
      },
      {
        question:
          "Qual é a vantagem de gravar um arquivo temporário e chamar `os.replace()` no final da escrita em disco?",
        answer:
          "No mesmo sistema de arquivos, a troca de nome com `os.replace()` é atômica: outro processo que vigia a pasta vê ou o arquivo antigo completo ou o novo completo, nunca um arquivo truncado no meio da gravação.",
      },
    ],
  }),

  defineTopic("ed-sql-analitico-agregacoes", {
    summary:
      "Escrever consultas analíticas seguras em SQL: respeitar o grão da tabela no `GROUP BY`, aplicar agregações condicionais (`FILTER` e `CASE WHEN`), evitar explosão de linhas (fan-out) em junções e conferir totais antes e depois.",
    why: "Um único `JOIN` com tabela de cardinalidade errada multiplica silenciosamente o valor total de frete por três sem emitir nenhum aviso de sintaxe. Em pipelines analíticos, saber controlar granularidade e conferir somas entre etapas é o que separa uma consulta correta de um incidente de fechamento.",
    subtopics: [
      {
        id: "ed-sql-analitico-agregacoes--grao-e-group-by",
        text: "Pensar pelo grão antes do `SELECT`: declarar o que representa uma linha na entrada e o que representa uma linha na saída do `GROUP BY`, evitando misturar níveis (por exemplo, cabeçalho de viagem com itens de carga)",
      },
      {
        id: "ed-sql-analitico-agregacoes--fanout-em-joins",
        text: "Explosão de linhas (fan-out) em `JOIN`: quando uma tabela no grão de manifesto (1 linha) junta com ocorrências de viagem (N linhas), qualquer `SUM(valor_frete)` fica multiplicado pelo número de ocorrências",
      },
      {
        id: "ed-sql-analitico-agregacoes--pre-agregacao-antes-do-join",
        text: "Prevenir fan-out pré-agregando o lado N antes da junção (em CTE dedicada) para trazer ambas as tabelas ao mesmo grão antes de combinar as métricas",
      },
      {
        id: "ed-sql-analitico-agregacoes--agregacao-condicional",
        text: "Agregação condicional em uma única varredura da tabela: `COUNT(*) FILTER (WHERE status = 'atrasado')` (PostgreSQL, SQLite e DuckDB) e o equivalente portável `SUM(CASE WHEN ... THEN 1 ELSE 0 END)`",
      },
      {
        id: "ed-sql-analitico-agregacoes--nulos-em-agregacoes",
        text: "Comportamento de `NULL` em agregações: `COUNT(*)` conta linhas com nulo, `COUNT(coluna)` ignora nulos, `AVG(coluna)` divide apenas pelos não nulos e `SUM` de zero linhas retorna `NULL` (exigindo `COALESCE` quando o zero faz sentido)",
      },
      {
        id: "ed-sql-analitico-agregacoes--where-vs-having",
        text: "Ordem lógica de execução e diferença entre `WHERE` (filtra linhas antes de agrupar, reduzindo trabalho) e `HAVING` (filtra grupos já agregados)",
      },
      {
        id: "ed-sql-analitico-agregacoes--divisao-inteira-e-zero",
        text: "Armadilhas aritméticas em SQL: divisão inteira truncando taxas para `0` (ex.: `3 / 4 = 0` em PostgreSQL e SQLite) e divisão por zero evitada com `NULLIF(denominador, 0)`",
      },
      {
        id: "ed-sql-analitico-agregacoes--conferencia-de-totais",
        text: "Hábito de conferência de totais (control totals): comparar `COUNT(*)` e `SUM(valor_frete)` antes e depois de cada junção ou transformação para garantir que nenhum centavo apareceu nem sumiu",
      },
    ],
    tools: [
      "DuckDB ou PostgreSQL local para executar consultas analíticas com `FILTER (WHERE ...)`",
      "SQLite para testar comportamento de tipos e divisão inteira",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "PostgreSQL: tutorial oficial de funções de agregação",
        url: "https://www.postgresql.org/docs/current/tutorial-agg.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "SQLite: documentação oficial de funções de agregação e cláusula FILTER",
        url: "https://www.sqlite.org/lang_aggfunc.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "DuckDB: sintaxe oficial de GROUP BY e agregações analíticas",
        url: "https://duckdb.org/docs/stable/sql/query_syntax/groupby",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Mostre à IA o esquema das tabelas (com a chave primária e o grão de cada uma) e peça que ela revise se a sua consulta tem risco de fan-out ou divisão inteira. Sempre confirme rodando a soma de controle antes e depois no banco real.",
      prompt:
        "Revise a consulta SQL analítica abaixo em busca de explosão de linhas (fan-out), erros com `NULL` e problemas de aritmética.\n\nTabelas envolvidas e grão de cada uma:\n- Tabela A: [ex.: `manifestos`, 1 linha por `manifesto_id`]\n- Tabela B: [ex.: `paradas_viagem`, 1 linha por parada de um manifesto]\nConsulta atual:\n```sql\n[cole sua consulta SQL]\n```\n\nEntregue:\n1. Diagnóstico linha a linha: há risco de multiplicar somas no `JOIN`, truncar divisão inteira ou perder grupos por causa de `NULL`?\n2. Versão corrigida usando pré-agregação em CTE e agregação condicional (`FILTER` ou `CASE WHEN`).\n3. Uma consulta curta de conferência de totais que prove que `SUM` e `COUNT` batem com a tabela base.\n\nRegras:\n- Informe em qual dialeto SQL (PostgreSQL, DuckDB ou SQLite) a solução roda.\n- Use apenas dados fictícios sem dados pessoais.",
    },
    challenge:
      "Crie em DuckDB ou SQLite duas tabelas da Rota Verde Fluvial: `manifestos` (20 viagens com `valor_frete` e `peso_kg`) e `ocorrencias` (0 a 4 registros por viagem, alguns com `tipo = 'atraso'`). Primeiro, escreva de propósito um `JOIN` direto com `SUM(valor_frete)` e observe o valor inflado. Depois, corrija pré-agregando `ocorrencias` por `manifesto_id` antes do `LEFT JOIN`, calcule a taxa de viagens com atraso usando `NULLIF` e `1.0 *`, e valide com uma consulta de conferência que o total de frete bate no centavo com a tabela `manifestos`.",
    mastery: [
      "Identifica e corrige fan-out em junções um-para-muitos usando pré-agregação antes do `JOIN`.",
      "Escreve agregações condicionais em uma única varredura usando `FILTER (WHERE ...)` ou `CASE WHEN`.",
      "Previne erros de `NULL` em `COUNT`/`AVG`/`SUM`, divisão inteira truncada e divisão por zero com `NULLIF`.",
      "Valida o resultado de uma transformação comparando totais de controle com a tabela de entrada.",
    ],
    selfCheck: [
      {
        question:
          "Você fez `LEFT JOIN` de `manifestos` (1.000 linhas, soma de `valor_frete` igual a 500.000) com `itens_carga` (3.200 linhas) e rodou `SELECT SUM(m.valor_frete)`. Por que o total deu muito acima de 500.000?",
        answer:
          "Porque cada manifesto se repetiu uma vez para cada item de carga associado. Um manifesto com 4 itens teve seu `valor_frete` somado 4 vezes. A correção é agregar `itens_carga` por `manifesto_id` em uma CTE separada antes de juntar, ou somar apenas colunas que pertencem ao grão de item.",
      },
      {
        question:
          "Por que `AVG(temperatura_c)` pode dar um número diferente de `SUM(temperatura_c) / COUNT(*)` quando existem leituras nulas?",
        answer:
          "`AVG(temperatura_c)` ignora os nulos tanto no numerador quanto no denominador, dividindo apenas pelas leituras presentes. Já `COUNT(*)` conta todas as linhas, incluindo as nulas, puxando a média para baixo. Em relatórios de telemetria, é preciso decidir explicitamente qual denominador representa a regra de negócio.",
      },
      {
        question:
          "Por que escrever `SUM(atrasos) * 1.0 / NULLIF(COUNT(*), 0)` em vez de `SUM(atrasos) / COUNT(*)`?",
        answer:
          "Por dois motivos: multiplicar por `1.0` (ou converter com `CAST(... AS DOUBLE)` / `NUMERIC`) evita que bancos como PostgreSQL e SQLite façam divisão inteira truncando `3 / 10` para `0`; e `NULLIF(COUNT(*), 0)` transforma o denominador zero em `NULL`, evitando erro de divisão por zero quando um filtro retorna zero linhas.",
      },
    ],
  }),

  defineTopic("ed-sql-ctes-e-janelas", {
    summary:
      "Estruturar transformações complexas em SQL com CTEs (Common Table Expressions) legíveis e dominar funções de janela (`ROW_NUMBER`, `RANK`, `DENSE_RANK`, `LAG`, `LEAD` e molduras `ROWS BETWEEN`) para deduplicação e acumulados.",
    why: "Origens reenviam eventos duplicados, bancos registram múltiplas atualizações do mesmo manifesto e métricas de operação precisam comparar a leitura atual com a anterior sem colapsar as linhas. Funções de janela resolvem esses padrões direto em SQL sem subconsultas aninhadas ilegíveis.",
    subtopics: [
      {
        id: "ed-sql-ctes-e-janelas--ctes-encadeadas",
        text: "CTEs (`WITH etapa_1 AS (...), etapa_2 AS (...)`) como blocos nomeados de transformação: ler a consulta de cima para baixo como um pipeline em vez de subconsultas aninhadas",
      },
      {
        id: "ed-sql-ctes-e-janelas--over-partition-order",
        text: "Anatomia da cláusula `OVER (PARTITION BY ... ORDER BY ...)`: calcular métricas por grupo mantendo o grão original de cada linha, ao contrário do `GROUP BY`",
      },
      {
        id: "ed-sql-ctes-e-janelas--deduplicacao-row-number",
        text: "Padrão clássico de deduplicação em pipelines: `ROW_NUMBER() OVER (PARTITION BY chave_entidade ORDER BY atualizado_em DESC, lote_id DESC)` seguido de filtro `rn = 1` (ou `QUALIFY` no DuckDB) com critério de desempate determinístico",
      },
      {
        id: "ed-sql-ctes-e-janelas--row-number-rank-dense-rank",
        text: "Diferença entre `ROW_NUMBER()` (1, 2, 3, 4 sem repetir), `RANK()` (1, 2, 2, 4 pulando posições) e `DENSE_RANK()` (1, 2, 2, 3 sem pular) em empates",
      },
      {
        id: "ed-sql-ctes-e-janelas--lag-e-lead",
        text: "Comparar registros consecutivos com `LAG()` e `LEAD()`: calcular tempo entre leituras de câmara fria, variação de temperatura entre dois pontos e detecção de salto de status",
      },
      {
        id: "ed-sql-ctes-e-janelas--molduras-rows-vs-range",
        text: "Molduras de janela (`ROWS BETWEEN` versus `RANGE BETWEEN`): por que `SUM(peso_kg) OVER (PARTITION BY porto ORDER BY data)` sem moldura explícita usa `RANGE` por padrão e soma empates de data juntos",
      },
      {
        id: "ed-sql-ctes-e-janelas--medias-moveis-e-acumulados",
        text: "Somas acumuladas (`ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW`) e médias móveis de 7 dias (`ROWS BETWEEN 6 PRECEDING AND CURRENT ROW`), com atenção a dias faltantes na série",
      },
      {
        id: "ed-sql-ctes-e-janelas--first-value-e-last-value",
        text: "Armadilha do `LAST_VALUE()`: com a moldura padrão (`RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW`), `LAST_VALUE()` devolve a própria linha atual; para pegar o último da partição é preciso estender a moldura até `UNBOUNDED FOLLOWING`",
      },
      {
        id: "ed-sql-ctes-e-janelas--ordem-execucao-filtro-janela",
        text: "Por que `WHERE ROW_NUMBER() OVER (...) = 1` dá erro de sintaxe no SQL padrão: funções de janela executam depois do `WHERE`, exigindo uma CTE externa ou a cláusula `QUALIFY` nos motores que a suportam",
      },
    ],
    tools: [
      "PostgreSQL, SQLite ou DuckDB local para experimentar funções de janela",
      "Cláusula `EXPLAIN` para observar o custo de ordenação (`Sort`) criado por `OVER (PARTITION BY ... ORDER BY ...)`",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "PostgreSQL: tutorial oficial de funções de janela",
        url: "https://www.postgresql.org/docs/current/tutorial-window.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: consultas WITH (Common Table Expressions)",
        url: "https://www.postgresql.org/docs/current/queries-with.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "SQLite: documentação oficial de Window Functions",
        url: "https://www.sqlite.org/windowfunctions.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "DuckDB: documentação de Window Functions e cláusula QUALIFY",
        url: "https://duckdb.org/docs/stable/sql/functions/window_functions",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para comparar como `ROWS` e `RANGE` ou `RANK` e `ROW_NUMBER` se comportam em uma pequena tabela com empates, e execute a consulta no seu banco local para ver linha a linha o efeito da moldura.",
      prompt:
        "Ajude-me a revisar e fortalecer a consulta SQL com CTEs e funções de janela abaixo.\n\nProblema de pipeline: [ex.: deduplicar atualizações de manifestos da Rota Verde Fluvial e calcular o tempo decorrido desde a leitura anterior de temperatura].\nConsulta atual:\n```sql\n[cole sua consulta com WITH e OVER]\n```\n\nAnalise:\n1. Se duas atualizações do mesmo manifesto chegarem com exatamente o mesmo timestamp, o `ROW_NUMBER()` fica determinístico? Se não, qual critério de desempate devo acrescentar?\n2. Há algum uso implícito de `RANGE` que possa distorcer acumulados em caso de empate, ou uso de `LAST_VALUE()` sem `UNBOUNDED FOLLOWING`?\n3. Monte um conjunto mínimo de 6 linhas sintéticas (incluindo um empate e um valor nulo) e mostre a saída esperada da consulta corrigida.",
    },
    challenge:
      "Crie uma tabela `telemetria_bruta` da Rota Verde Fluvial com 30 leituras de duas embarcações (`EMB-014` e `EMB-022`), incluindo: 3 eventos duplicados com o mesmo `evento_id` em horários de ingestão diferentes, 2 leituras empatadas no mesmo minuto e 1 salto de temperatura acima de 6 graus. Escreva uma consulta em CTEs que: (1) deduplica mantendo o registro mais recente com desempate determinístico; (2) calcula com `LAG()` a diferença de temperatura e o intervalo em minutos desde a leitura anterior; e (3) calcula a média móvel das últimas 3 leituras por embarcação usando `ROWS BETWEEN 2 PRECEDING AND CURRENT ROW`.",
    mastery: [
      "Deduplica eventos em SQL usando `ROW_NUMBER()` com critério de ordenação e desempate determinístico.",
      "Explica a diferença entre `ROW_NUMBER()`, `RANK()` e `DENSE_RANK()` em dados com empate.",
      "Usa `LAG()` e `LEAD()` para comparar estados consecutivos sem recorrer a auto-junções lentas.",
      "Especifica molduras `ROWS BETWEEN` explicitamente e explica a armadilha padrão de `LAST_VALUE()`.",
    ],
    selfCheck: [
      {
        question:
          "Você deduplicou eventos com `ROW_NUMBER() OVER (PARTITION BY manifesto_id ORDER BY updated_at DESC)` e percebeu que, em duas execuções diferentes do mesmo lote, o registro escolhido mudou. O que faltou?",
        answer:
          "Faltou um critério determinístico de desempate no `ORDER BY`. Quando duas linhas têm exatamente o mesmo `updated_at`, o banco pode entregá-las em qualquer ordem física. Acrescentar uma coluna única ou estável no desempate (como `ingested_at DESC, source_row_num DESC`) torna o resultado reproduzível.",
      },
      {
        question:
          "Por que `ROWS BETWEEN 6 PRECEDING AND CURRENT ROW` não é sempre equivalente a uma média móvel de 7 dias corridos?",
        answer:
          "Porque `ROWS` conta linhas físicas, não dias de calendário. Se um porto ficou 2 dias sem despacho e não tem linhas para aqueles dias, `6 PRECEDING` vai buscar datas de 9 dias atrás. Para 7 dias corridos exatos, é preciso preencher a série de datas (calendário completo) antes ou usar moldura `RANGE` baseada em intervalo de tempo.",
      },
      {
        question:
          "Por que `LAST_VALUE(status) OVER (PARTITION BY embarcacao_id ORDER BY evento_ts)` devolveu o status da própria linha em vez do último status da embarcação?",
        answer:
          "Porque, quando há `ORDER BY` na janela sem moldura explícita, o SQL padrão aplica `RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW`: a janela termina na linha atual. Para enxergar até o fim da partição, é necessário declarar `ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING`.",
      },
    ],
  }),

  defineTopic("ed-sql-qualidade-e-reconciliacao", {
    summary:
      "Escrever consultas de auditoria e reconciliação em SQL para detectar buracos de calendário, chaves órfãs, duplicatas silenciosas e divergências de contagem ou valor entre a origem e a camada analítica.",
    why: "Um pipeline pode terminar sem exceção e ainda assim deixar o dia 14 sem carga, perder parte dos manifestos por chave inexistente na dimensão de portos ou duplicar registros de um lote reenviado. Reconciliação automatizada em SQL encontra esses defeitos antes que o usuário de negócio os descubra no painel.",
    subtopics: [
      {
        id: "ed-sql-qualidade-e-reconciliacao--chaves-orfas-anti-join",
        text: "Detectar chaves órfãs entre tabelas (integridade referencial analítica) usando anti-join (`LEFT JOIN ... WHERE dim.id IS NULL` ou `NOT EXISTS`) e por que evitar `NOT IN` quando a subconsulta pode retornar `NULL`",
      },
      {
        id: "ed-sql-qualidade-e-reconciliacao--buracos-de-calendario",
        text: "Achar dias ou horas faltantes gerando uma série contínua de datas (`generate_series` no PostgreSQL/DuckDB ou CTE recursiva no SQLite) e cruzando com `LEFT JOIN` sobre as datas carregadas",
      },
      {
        id: "ed-sql-qualidade-e-reconciliacao--duplicatas-silenciosas",
        text: "Caçar duplicatas no grão esperado (`SELECT chave, COUNT(*) FROM tabela GROUP BY chave HAVING COUNT(*) > 1`) em tabelas analíticas onde o motor não impõe chave primária",
      },
      {
        id: "ed-sql-qualidade-e-reconciliacao--reconciliacao-origem-destino",
        text: "Reconciliação de totais entre camadas (bronze versus prata, ou origem versus destino): comparar contagem de linhas, contagem de chaves distintas e soma de métricas financeiras por dia e por origem",
      },
      {
        id: "ed-sql-qualidade-e-reconciliacao--full-outer-join-diff",
        text: "Usar `FULL OUTER JOIN` por chave (ou combinação de dois `LEFT JOIN` no SQLite antigo) para listar exatamente quais registros só existem na origem, quais só existem no destino e quais divergem em valor",
      },
      {
        id: "ed-sql-qualidade-e-reconciliacao--nulos-e-dominios-invalidos",
        text: "Verificações de perfil de qualidade em SQL: proporção de nulos por coluna crítica, valores fora de faixa (`peso_kg <= 0`) e categorias fora da lista oficial",
      },
      {
        id: "ed-sql-qualidade-e-reconciliacao--consulta-que-retorna-falhas",
        text: "Padrão de consulta de teste em SQL: escrever cada verificação de modo que `0 linhas` signifique aprovado e qualquer linha retornada seja exatamente o registro culpado a investigar",
      },
      {
        id: "ed-sql-qualidade-e-reconciliacao--tolerancia-arredondamento",
        text: "Comparar somas numéricas com tolerância explícita quando há conversão de moeda ou cálculo proporcional, mas exigir diferença zero absoluta em somas diretas de `DECIMAL`/`NUMERIC`",
      },
    ],
    tools: [
      "PostgreSQL ou DuckDB (`generate_series`, `FULL OUTER JOIN`, `NOT EXISTS`)",
      "SQLite (`WITH RECURSIVE` para gerar séries de datas quando não há `generate_series`)",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "PostgreSQL: funções que retornam conjuntos (generate_series)",
        url: "https://www.postgresql.org/docs/current/functions-srf.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: expressões de tabela e tipos de JOIN",
        url: "https://www.postgresql.org/docs/current/queries-table-expressions.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "SQLite: CTEs recursivas com WITH RECURSIVE",
        url: "https://www.sqlite.org/lang_with.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para gerar uma bateria inicial de consultas de reconciliação seguindo o padrão 'zero linhas = aprovado', e teste cada consulta injetando um erro proposital (um dia faltante, uma chave órfã, um centavo a mais) para provar que ela realmente dispara.",
      prompt:
        "Escreva uma suíte de consultas SQL de reconciliação (padrão: 0 linhas retornadas = tudo certo) entre duas camadas da Rota Verde Fluvial.\n\nCamada origem (`bronze_manifestos`): [liste colunas principais e chave].\nCamada destino (`prata_manifestos`): [liste colunas principais e chave].\nDimensão de referência (`dim_portos`): [chave `porto_id`].\n\nCrie quatro consultas prontas para rodar em PostgreSQL ou DuckDB:\n1. Buracos de data nos últimos 30 dias usando `generate_series`.\n2. Chaves `porto_id` órfãs em `prata_manifestos` usando `NOT EXISTS` (explique por que não usar `NOT IN`).\n3. Duplicatas na chave natural esperada em `prata_manifestos`.\n4. Divergência de contagem ou soma de `valor_frete` por dia entre bronze (apenas registros válidos) e prata usando `FULL OUTER JOIN`.\n\nRegras:\n- Cada consulta deve devolver exatamente o detalhe necessário para diagnosticar o erro.",
    },
    challenge:
      "Monte localmente em DuckDB ou PostgreSQL um cenário de 15 dias de despachos da Rota Verde Fluvial com `bronze_manifestos`, `prata_manifestos` e `dim_portos`. Introduza quatro defeitos ocultos: 1 dia inteiro faltando na prata, 2 manifestos com `porto_id` inexistente em `dim_portos`, 1 manifesto duplicado na prata e 1 dia com divergência de 15,00 no total de `valor_frete`. Escreva as quatro consultas de reconciliação que detectam todos os defeitos e, depois de corrigi-los, comprove que todas retornam zero linhas.",
    mastery: [
      "Encontra chaves órfãs com `NOT EXISTS` ou anti-join e explica a armadilha do `NOT IN` com valores `NULL`.",
      "Detecta buracos de data gerando calendário contínuo com `generate_series` ou CTE recursiva.",
      "Reconcilia contagem e soma entre camadas usando `FULL OUTER JOIN` por período e origem.",
      "Escreve consultas de verificação no padrão 'zero linhas = aprovado' e as valida injetando falhas sintéticas.",
    ],
    selfCheck: [
      {
        question:
          "Por que `SELECT * FROM manifestos WHERE porto_id NOT IN (SELECT porto_id FROM dim_portos)` pode retornar zero linhas mesmo existindo portos inválidos?",
        answer:
          "Na lógica de três valores do SQL, se `dim_portos.porto_id` contiver um único `NULL`, a comparação `porto_id <> NULL` resulta em `UNKNOWN` para todas as linhas, fazendo o `NOT IN` inteiro avaliar como falso/desconhecido e retornar zero linhas. `NOT EXISTS` ou `LEFT JOIN ... WHERE dim.porto_id IS NULL` não sofre dessa armadilha.",
      },
      {
        question:
          "Se a contagem total de linhas da tabela prata bate exatamente com a tabela bronze (10.000 linhas em ambas), isso garante que nenhum registro foi perdido?",
        answer:
          "Não. Você pode ter perdido 5 manifestos de um porto e duplicado 5 manifestos de outro, fechando os mesmos 10.000 no total. Por isso a reconciliação precisa cruzar contagem, chaves distintas (`COUNT(DISTINCT ...)`) e somas de controle agrupadas por dia e por origem.",
      },
      {
        question:
          "Por que o padrão 'retornar apenas as falhas (0 linhas = sucesso)' funciona melhor em automação do que retornar uma tabela com colunas `ok/erro`?",
        answer:
          "Porque qualquer ferramenta de orquestração ou script Python pode checar uma regra única (`len(rows) == 0`): se vier alguma linha, o próprio resultado já entrega as chaves ou datas com problema para anexar no alerta, sem precisar escrever uma segunda consulta para investigar.",
      },
    ],
  }),

  defineTopic("ed-testes-de-pipeline-em-python", {
    summary:
      "Testar transformações de dados com `pytest` separando lógica pura de entrada e saída, criando conjuntos sintéticos mínimos para casos de borda e bloqueando regressões de esquema antes de subir alterações.",
    why: "Mudar uma expressão regular de data ou uma regra de cálculo de frete sem testes automatizados costuma consertar o caso de hoje e quebrar silenciosamente um caso de três meses atrás. Testar transformações com dados sintéticos pequenos leva milissegundos e dá segurança para evoluir o pipeline.",
    subtopics: [
      {
        id: "ed-testes-de-pipeline-em-python--separar-logica-de-io",
        text: "Separar funções puras de transformação (recebem registros/estruturas em memória e devolvem registros) das funções de I/O (leitura de arquivo, rede e banco) para testar regras de negócio em milissegundos",
      },
      {
        id: "ed-testes-de-pipeline-em-python--fixtures-e-tmp-path",
        text: "Fixtures do `pytest` e o recurso `tmp_path` para testar leitura de arquivos reais, criação de quarentena e carga em SQLite temporário sem sujar o repositório nem depender de caminhos fixos",
      },
      {
        id: "ed-testes-de-pipeline-em-python--parametrize-casos-de-borda",
        text: "Usar `@pytest.mark.parametrize` para cobrir casos de borda em bloco: arquivo vazio, só cabeçalho, última linha sem quebra de linha, `None`, string vazia, zero, empate, fuso na meia-noite e caractere acentuado",
      },
      {
        id: "ed-testes-de-pipeline-em-python--teste-de-idempotencia",
        text: "Teste automatizado de idempotência: executar a função de carga duas vezes sobre o mesmo banco temporário e afirmar que a tabela final tem o mesmo conjunto de linhas e a mesma soma de frete",
      },
      {
        id: "ed-testes-de-pipeline-em-python--regressao-de-esquema",
        text: "Testes de regressão de esquema: verificar nomes exatos de colunas, tipos esperados e ausência de colunas nulas indevidas na saída antes que uma mudança quebre consumidores",
      },
      {
        id: "ed-testes-de-pipeline-em-python--dados-sinteticos-com-semente",
        text: "Gerar dados sintéticos reproduzíveis com semente fixa (`random.Random(42)` ou `Faker.seed(42)`) para testar volume e propriedades sem depender de arquivos de produção nem expor dados reais",
      },
      {
        id: "ed-testes-de-pipeline-em-python--teste-contra-solucao-preguicosa",
        text: "Garantir que o teste realmente pega bugs: testar também o comportamento de erro (`pytest.raises`), verificar a ordem em empates e checar se o teste falha quando você desliga intencionalmente uma regra",
      },
      {
        id: "ed-testes-de-pipeline-em-python--execucao-rapida-no-fluxo",
        text: "Organizar a suíte entre testes unitários rápidos (rodam a cada alteração) e testes de integração locais (rodam com banco temporário antes do commit)",
      },
    ],
    tools: [
      "pytest (`tmp_path`, `parametrize`, `fixture`, `raises`)",
      "Módulo `unittest` da biblioteca padrão quando não se instala pacote externo",
      "Faker com semente fixa para gerar lotes sintéticos sem dado real",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "pytest: documentação oficial (fixtures, parametrize e tmp_path)",
        url: "https://docs.pytest.org/en/stable/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Python 3: documentação oficial do módulo unittest",
        url: "https://docs.python.org/3/library/unittest.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Faker: documentação oficial para geração de dados sintéticos",
        url: "https://faker.readthedocs.io/en/master/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça à IA para escrever casos de borda que tentam derrubar a sua função de transformação, e depois faça uma alteração proposital de bug no código para provar que a suíte gerada realmente falha quando a regra quebra.",
      prompt:
        "Escreva uma suíte de testes em `pytest` voltada a quebrar a função de transformação de dados abaixo.\n\nCódigo da transformação:\n```python\n[cole sua função de limpeza/validação ou carga]\n```\nContrato de saída esperado: [liste colunas, tipos e comportamento com registros inválidos].\n\nGere:\n1. Um teste parametrizado com `@pytest.mark.parametrize` cobrindo pelo menos 8 casos de borda (vazio, `None`, zero, empate, acento, vírgula decimal, data na meia-noite e última linha sem `\\n`).\n2. Um teste de integração usando `tmp_path` que executa a carga duas vezes e prova idempotência.\n3. Um teste de regressão de esquema que falha se alguma coluna obrigatória mudar de nome ou tipo.\n\nRegras:\n- Todos os dados de teste devem ser sintéticos e pequenos.\n- Não use `sleep` nem acesso externo à rede nos testes.",
    },
    challenge:
      "Pegue o pipeline da Rota Verde Fluvial construído nos tópicos anteriores (leitura, validação com quarentena e carga idempotente em SQLite) e crie uma suíte em `pytest` com pelo menos 10 casos cobrindo: arquivo vazio, última linha sem quebra de linha, valor com vírgula decimal, registro rejeitado com motivo estruturado, dupla execução idempotente em `tmp_path` e regressão de esquema. Em seguida, introduza propositalmente um bug (por exemplo, remover o `DELETE` antes do `INSERT`) e confirme que a suíte pega a falha.",
    mastery: [
      "Refatora um script acoplado separando funções puras de transformação do código de I/O.",
      "Escreve testes parametrizados em `pytest` cobrindo casos de borda clássicos de arquivos e datas.",
      "Usa `tmp_path` para testar escrita de quarentena e carga idempotente em banco temporário.",
      "Valida a qualidade dos próprios testes provando que um bug injetado faz a suíte falhar.",
    ],
    selfCheck: [
      {
        question:
          "Por que usar `tmp_path` do `pytest` em vez de gravar arquivos de teste dentro de `data/test_out.db` no repositório?",
        answer:
          "Arquivos fixos compartilham estado entre execuções: um teste pode passar só porque herdou um banco deixado pela rodada anterior, ou falhar em paralelo. O `tmp_path` cria um diretório isolado e limpo para cada teste automaticamente.",
      },
      {
        question:
          "Por que testar com uma cópia real de 50 MB do banco de produção na suíte unitária costuma ser uma má ideia?",
        answer:
          "Além do risco de vazar dados sensíveis ou pessoais no ambiente de desenvolvimento, testes lentos deixam de ser rodados com frequência e não deixam claro qual caso de borda estão verificando. Conjuntos sintéticos mínimos de 5 a 20 linhas tornam a intenção explícita e rodam em milissegundos.",
      },
      {
        question:
          "Como saber se um teste de pipeline que acabou de passar realmente protege contra regressão?",
        answer:
          "Faça um teste de mutação simples: quebre de propósito a regra que você quer proteger (por exemplo, troque `Decimal` por `float`, remova a deduplicação ou apague o `ROLLBACK`) e rode o `pytest`. Se o teste continuar passando, ele não está verificando o comportamento crítico.",
      },
    ],
  }),
];
