import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const ED_FASE_10: Topic[] = [
  defineTopic("ed-contratos-de-dados", {
    summary:
      "Formalizar acordos verificáveis entre quem produz e quem consome dados: esquema, semântica, SLA de frescor, dono responsável, política de depreciação e especificação aberta ODCS.",
    why: "Quando o time que mantém o sistema de despachos da Rota Verde Fluvial renomeia uma coluna ou altera a unidade de peso de quilos para toneladas sem avisar, o pipeline analítico falha ou publica números errados sem erro aparente. Contratos de dados transformam suposições informais em arquivos versionados e validados no CI, trazendo a conversa sobre quebras para antes do deploy.",
    subtopics: [
      {
        id: "ed-contratos-de-dados--estrutura-do-contrato",
        text: "Elementos essenciais de um contrato de dados: esquema técnico (colunas, tipos, nulidade), significado de negócio, dono explícito, canal de aviso e acordo de nível de serviço (SLA)",
      },
      {
        id: "ed-contratos-de-dados--especificacao-odcs",
        text: "Open Data Contract Standard (ODCS): formato YAML aberto mantido sob a Linux Foundation para descrever datasets, regras de qualidade, SLA, segurança e ciclo de vida sem prender a ferramenta",
      },
      {
        id: "ed-contratos-de-dados--contratos-no-dbt-e-dlt",
        text: "Aplicação técnica de contratos em `dbt` (model contracts que exigem tipos e restrições antes de materializar) e na ingestão com `dlt` (modos `freeze`, `evolve`, `discard_value`)",
      },
      {
        id: "ed-contratos-de-dados--sla-frescor-e-completude",
        text: "Acordos de frescor, completude e janela de entrega: definir horários concretos (ex.: tabela pronta até 06h30 UTC com tolerância de atraso) em vez de promessas vagas",
      },
      {
        id: "ed-contratos-de-dados--politica-de-depreciacao",
        text: "Política de depreciação e versionamento: período mínimo de aviso antes de remover colunas, estratégia expandir-e-contrair (manter coluna antiga e nova em paralelo) e criação de nova versão",
      },
      {
        id: "ed-contratos-de-dados--revisao-no-ci-produtor",
        text: "Integração no fluxo de pull request do produtor: validar o contrato automaticamente no CI para impedir que uma migração de banco ou alteração de evento rompa consumidores sem aprovação",
      },
      {
        id: "ed-contratos-de-dados--propriedade-e-responsabilidade",
        text: "Separação de papéis entre produtor, plataforma e consumidor: quem responde por corrigir a origem, quem opera o transporte e quem aprova mudanças de semântica",
      },
      {
        id: "ed-contratos-de-dados--quando-formalizar",
        text: "Onde começar com contratos sem criar burocracia: priorizar fronteiras entre equipes distintas e tabelas críticas (camadas prata/ouro) em vez de engessar rascunhos internos",
      },
    ],
    tools: [
      "Open Data Contract Standard (ODCS) em YAML versionado no Git",
      "Model Contracts do dbt Core (`contract: { enforced: true }`)",
      "Schema Contracts do dlt para ingestão controlada",
    ],
    resources: [
      {
        kind: "especificacao",
        title: "Open Data Contract Standard (ODCS): especificação oficial aberta",
        url: "https://bitol-io.github.io/open-data-contract-standard/latest/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "dbt Core: documentação oficial de Model Contracts",
        url: "https://docs.getdbt.com/docs/mesh/govern/model-contracts",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "dlt: contratos de esquema na ingestão de dados",
        url: "https://dlthub.com/docs/general-usage/schema-contracts",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça à IA para redigir o rascunho inicial de um contrato ODCS a partir do esquema real da tabela, mas negocie e confirme SLA, dono e prazo de depreciação diretamente com produtores e consumidores.",
      prompt:
        "Redija um contrato de dados no padrão Open Data Contract Standard (ODCS) para a tabela descrita abaixo.\n\nAtivo (sem dado pessoal): [ex.: `prata.despachos_fluviais` da Rota Verde Fluvial, grão = 1 linha por manifesto].\nColunas e tipos atuais: [liste nomes, tipos, nulidade e chaves].\nConsumidores conhecidos: [ex.: fechamento financeiro, painel de ocupação de portos].\nRestrições operacionais: [horário esperado de entrega, janela de atraso aceitável, prazo de aviso para mudança incompatível].\n\nEntregue:\n1. O contrato em YAML válido com esquema, regras de qualidade, SLA de frescor, dono e política de depreciação.\n2. Três exemplos de alterações que o CI deve bloquear automaticamente e dois exemplos de alterações compatíveis.\n3. Um checklist curto de revisão para o PR do time produtor.",
    },
    challenge:
      "Escreva um contrato de dados em YAML seguindo o ODCS para a tabela `despachos_fluviais` da Rota Verde Fluvial, incluindo esquema tipado, unidade explícita de peso (`kg`), regra de valores aceitos para status, SLA de frescor diário e política de depreciação de 30 dias. Implemente um script Python (ou contrato de modelo no dbt) que valide uma nova versão proposta do esquema contra o contrato, aprovando a adição de uma coluna opcional e falhando o build quando o tipo de `peso_kg` for alterado ou uma coluna contratada for removida.",
    mastery: [
      "Redige um contrato de dados completo com esquema, semântica, SLA de frescor, dono e regra de depreciação.",
      "Distingue mudanças compatíveis de destrutivas e sabe aplicar o padrão expandir-e-contrair.",
      "Configura validação automática de contrato no `dbt` ou no CI antes de publicar uma mudança.",
      "Prioriza contratos nas fronteiras entre equipes e tabelas críticas evitando burocracia desnecessária.",
    ],
    selfCheck: [
      {
        question:
          "Por que validar apenas o nome e o tipo das colunas não basta para garantir um contrato de dados?",
        answer:
          "Porque uma quebra pode ser semântica ou operacional sem mudar tipos: trocar a unidade de `peso` de quilos para toneladas mantém o tipo numérico, mas multiplica ou divide todos os relatórios por mil; entregar os dados 5 horas depois do fechamento também viola o acordo mesmo com esquema intacto.",
      },
      {
        question:
          "Como remover com segurança uma coluna antiga que ainda aparece em um contrato ativo?",
        answer:
          "Seguindo a política de depreciação: anunciar a nova coluna em paralelo (expandir), dar prazo combinado para os consumidores migrarem monitorando o uso real e só remover a coluna antiga (contrair) após o vencimento do prazo ou confirmação dos consumidores.",
      },
      {
        question:
          "O que um model contract do dbt impede que um teste de dados comum depois da carga não impede?",
        answer:
          "Testes comuns rodam depois que a tabela já foi materializada; um contrato reforçado (`enforced: true`) exige que o esquema gerado pela consulta bata exatamente com nomes e tipos declarados durante a criação da tabela, impedindo que a estrutura errada seja publicada.",
      },
    ],
  }),

  defineTopic("ed-validacao-automatizada-de-qualidade", {
    summary:
      "Implantar portões automatizados de qualidade de dados medindo completude, unicidade, validade e consistência, e usando o padrão Write-Audit-Publish (WAP) para barrar lotes corrompidos antes que cheguem aos consumidores.",
    why: "Descobrir que o lote diário veio com metade das linhas zeradas somente depois de sobrescrever a tabela de produção obriga a fazer rollback às pressas com o painel já contaminado. Portões automatizados em camadas isoladas testam o lote novo antes de trocar o ponteiro publicado, mantendo a versão anterior saudável visível até que as regras passem.",
    subtopics: [
      {
        id: "ed-validacao-automatizada-de-qualidade--dimensoes-da-qualidade",
        text: "Dimensões práticas de qualidade: completude (nulos e volume esperado), unicidade (chaves sem duplicata), validade (faixas, formatos e domínios), consistência (somas entre tabelas) e pontualidade",
      },
      {
        id: "ed-validacao-automatizada-de-qualidade--padrao-wap",
        text: "Padrão Write-Audit-Publish (WAP): gravar o novo lote em um branch ou tabela temporária (Write), executar a suíte de validações sobre esse retrato (Audit) e promover atomicamente para produção só se passar (Publish)",
      },
      {
        id: "ed-validacao-automatizada-de-qualidade--wap-no-iceberg",
        text: "WAP nativo em Apache Iceberg: usar branches temporários ou staged snapshots (`write.wap.enabled=true`) para auditar dados sem copiar arquivos e publicar via fast-forward atômico",
      },
      {
        id: "ed-validacao-automatizada-de-qualidade--warn-versus-error",
        text: "Classificar regras entre aviso (`warn`) e bloqueio (`error`): quebras de chave primária, schema ou perda crítica de volume barram a publicação; variações leves de distribuição geram alerta sem parar o dia",
      },
      {
        id: "ed-validacao-automatizada-de-qualidade--soda-core-e-great-expectations",
        text: "Ferramentas abertas de validação: checks declarativos em SodaCL (`Soda Core`), suites de expectativas no `Great Expectations` e testes integrados ao `dbt`",
      },
      {
        id: "ed-validacao-automatizada-de-qualidade--quarentena-de-linhas-versus-lote",
        text: "Rejeitar o lote inteiro versus quarentena por registro: quando isolar linhas inválidas mantendo o restante do carregamento e quando abortar a publicação inteira por erro sistêmico",
      },
      {
        id: "ed-validacao-automatizada-de-qualidade--reconciliacao-entre-camadas",
        text: "Testes de reconciliação entre bronze, prata e ouro: garantir que `validos + quarentena = total_recebido` e que totais financeiros ou de tonelagem não se perderam em junções",
      },
      {
        id: "ed-validacao-automatizada-de-qualidade--evitar-testes-frageis",
        text: "Evitar falsos positivos que fazem a equipe desligar os portões: preferir faixas dinâmicas ou comparação com janela móvel para volume sazonal em vez de limites rígidos arbitrados no chute",
      },
      {
        id: "ed-validacao-automatizada-de-qualidade--historico-de-resultados",
        text: "Persistir os resultados de cada execução de qualidade em tabela própria para acompanhar tendências de degradação e auditoria de SLA",
      },
    ],
    tools: [
      "Soda Core (`soda scan` com arquivos SodaCL)",
      "Great Expectations (GX)",
      "Branches WAP do Apache Iceberg e testes do dbt",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Soda: documentação oficial de validação de qualidade com SodaCL",
        url: "https://docs.soda.io/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Great Expectations: documentação oficial de expectativas e checkpoints",
        url: "https://docs.greatexpectations.io/docs/home/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Apache Iceberg: branching e tags para padrão Write-Audit-Publish",
        url: "https://iceberg.apache.org/docs/latest/branching/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça à IA para sugerir regras de qualidade separadas por severidade (`error` versus `warn`) a partir do grão e das colunas da tabela, e valide cada regra rodando contra um lote bom e um lote propositalmente corrompido.",
      prompt:
        "Crie uma suíte de portões de qualidade usando o padrão Write-Audit-Publish (WAP) para a tabela abaixo.\n\nTabela (sem dado pessoal): [ex.: `ouro.resumo_despachos_diario` da Rota Verde Fluvial].\nGrão e colunas: [descreva chave primária, medidas numéricas, datas e categorias permitidas].\nFerramenta escolhida: [Soda Core / Great Expectations / dbt + SQL].\n\nEntregue:\n1. Lista de validações divididas em bloqueantes (`error` — impede o Publish) e informativas (`warn` — publica e abre alerta), justificando cada classificação.\n2. O código declarativo das regras na ferramenta escolhida.\n3. Três cenários de lote corrompido que eu devo injetar para provar que o portão realmente barra a publicação.",
    },
    challenge:
      "Monte um fluxo Write-Audit-Publish local (com DuckDB ou Apache Iceberg) para os manifestos da Rota Verde Fluvial: grave o lote do dia em uma tabela/branch de staging, rode um arquivo de checks (com Soda Core ou script SQL/Python) verificando unicidade de `despacho_id`, ausência de nulos em `porto_id`, `peso_kg > 0` e reconciliação de soma contra a bronze, e só promova para a tabela publicada se todas as regras bloqueantes passarem. Teste primeiro com um lote limpo e depois com um lote contendo duplicata e peso negativo, comprovando que a tabela publicada manteve a versão íntegra anterior.",
    mastery: [
      "Implementa o fluxo Write-Audit-Publish garantindo que consumidores nunca vejam lotes rejeitados.",
      "Classifica regras entre bloqueio (`error`) e aviso (`warn`) sem criar falsos positivos constantes.",
      "Escreve validações de completude, unicidade, validade e reconciliação entre camadas.",
      "Decide com critério quando usar quarentena linha a linha e quando barrar o lote completo.",
    ],
    selfCheck: [
      {
        question:
          "Qual é a principal diferença entre rodar testes de qualidade depois de gravar na tabela de produção e usar Write-Audit-Publish (WAP)?",
        answer:
          "Testar depois da gravação apenas avisa que o dano já foi exposto aos consumidores e exige rollback manual. No WAP, o lote fica isolado em um branch ou tabela temporária até passar na auditoria; se falhar, a tabela publicada nunca chega a ser contaminada.",
      },
      {
        question:
          "Por que colocar todas as regras de qualidade como bloqueantes (`error`) costuma sair pela culatra?",
        answer:
          "Quando regras sensíveis a sazonalidade (como variação natural de volume em feriados) bloqueiam a carga toda semana sem existir erro real, a equipe passa a ignorar ou desativar os portões. Regras estruturais e de integridade bloqueiam; desvios estatísticos leves devem avisar primeiro.",
      },
      {
        question:
          "Em que situação é melhor rejeitar o lote inteiro em vez de mandar linhas inválidas para a fila de quarentena?",
        answer:
          "Quando a taxa de erro ultrapassa um limiar alto ou indica falha sistêmica — por exemplo, a origem mudou o separador decimal e 40% dos valores vieram zerados. Publicar os 60% restantes daria uma visão incompleta e enganosa para decisões financeiras.",
      },
    ],
  }),

  defineTopic("ed-observabilidade-de-dados", {
    summary:
      "Monitorar continuamente a saúde dos dados em produção pelos pilares de frescor, volume, distribuição, esquema e linhagem, configurando alertas acionáveis sem gerar fadiga na equipe.",
    why: "Testes escritos manualmente só pegam os problemas que você já imaginou antes. Na prática, uma API de nível dos rios pode simplesmente parar de atualizar sem retornar erro HTTP, ou a proporção de nulos em uma coluna opcional pode disparar de poucos registros para quase toda a tabela de um dia para o outro. Observabilidade vigia o comportamento contínuo dos ativos para detectar anomalias silenciosas antes dos usuários.",
    subtopics: [
      {
        id: "ed-observabilidade-de-dados--cinco-pilares",
        text: "Os cinco pilares da observabilidade de dados: frescor (quando atualizou pela última vez), volume (quantas linhas chegaram), esquema (colunas/tipos alterados), distribuição (nulos, médias, valores fora do comum) e linhagem",
      },
      {
        id: "ed-observabilidade-de-dados--monitoramento-de-frescor",
        text: "Frescor (`source freshness` no dbt e sensores de SLA): comparar o maior timestamp de negócio (`medido_em_utc`) — e não apenas o horário de término do job — contra o limite acordado",
      },
      {
        id: "ed-observabilidade-de-dados--anomalias-de-volume",
        text: "Detecção de queda ou pico de volume: usar janelas históricas considerando dia da semana e sazonalidade para perceber quando um porto da Rota Verde Fluvial parou de enviar manifestos",
      },
      {
        id: "ed-observabilidade-de-dados--drift-de-distribuicao",
        text: "Desvio silencioso de distribuição (drift): monitorar taxa de nulos, cardinalidade de categorias e percentis numéricos para capturar bugs de origem que respeitam o esquema",
      },
      {
        id: "ed-observabilidade-de-dados--deteccao-de-schema-drift",
        text: "Monitoramento de mudanças de esquema: comparar metadados de `INFORMATION_SCHEMA` ou catálogo entre execuções para detectar adições, remoções e trocas de tipo inesperadas",
      },
      {
        id: "ed-observabilidade-de-dados--alertas-sem-fadiga",
        text: "Desenho de alertas sem fadiga: todo alerta deve ter severidade clara, dono definido, link para o manual de ação (runbook) e agrupamento por causa raiz para não disparar 30 avisos por uma única tabela quebrada",
      },
      {
        id: "ed-observabilidade-de-dados--painel-de-saude-pipelines",
        text: "Painel de saúde da plataforma de dados: acompanhar taxa de sucesso dentro do SLA, tempo de execução (duração p95), fila de quarentena e alertas abertos por domínio",
      },
      {
        id: "ed-observabilidade-de-dados--testes-versus-observabilidade",
        text: "Relação entre testes de qualidade e observabilidade: testes validam regras conhecidas durante o pipeline; observabilidade mede sinais contínuos e identifica desvios desconhecidos ao longo do tempo",
      },
    ],
    tools: [
      "dbt `source freshness` e metadados de execução (`run_results.json`)",
      "OpenMetadata (módulo de Data Quality e Profiler)",
      "Consultas periódicas sobre `INFORMATION_SCHEMA` e tabelas de auditoria",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "dbt Core: monitoramento oficial de frescor de fontes (source freshness)",
        url: "https://docs.getdbt.com/docs/deploy/source-freshness",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OpenMetadata: guia oficial de qualidade e observabilidade de dados",
        url: "https://docs.open-metadata.org/latest/how-to-guides/data-quality-observability",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "Google SRE Book: monitoramento de sistemas distribuídos e alertas acionáveis",
        url: "https://sre.google/sre-book/monitoring-distributed-systems/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para estruturar uma matriz de alertas e runbooks curtos a partir das suas tabelas críticas, removendo qualquer alerta que não tenha uma ação concreta associada.",
      prompt:
        "Desenhe um plano de observabilidade de dados sem fadiga de alertas para o conjunto de tabelas abaixo.\n\nTabelas críticas (sem dado pessoal): [liste 3 a 5 tabelas da Rota Verde Fluvial, frequência de carga e consumidores].\nProblemas recentes ou temidos: [ex.: porto deixa de enviar arquivo, coluna de temperatura chega nula, atraso de carga noturna].\n\nEntregue:\n1. Uma matriz com: tabela | sinal monitorado (frescor, volume, distribuição, esquema) | critério de disparo | severidade | canal/dono | primeira ação do runbook.\n2. Como evitar tempestade de alertas quando uma tabela bronze atrasa e impacta 10 modelos ouro dependentes.\n3. Quais métricas coletar automaticamente em uma tabela de histórico de execuções.",
    },
    challenge:
      "Implemente um coletor leve de observabilidade em Python + SQL (ou `dbt source freshness`) para três tabelas sintéticas da Rota Verde Fluvial que grave, a cada carga, o atraso em minutos em relação ao maior `medido_em_utc`, a contagem de linhas, o percentual de nulos por coluna e o hash do esquema. Simule dois incidentes silenciosos (carga bem-sucedida mas sem dados novos nos últimos 2 dias; salto de nulos de 1% para 45% em `temperatura_c`) e valide que o monitor dispara alertas distintos com causa provável e sugestão de ação.",
    mastery: [
      "Explica os cinco pilares da observabilidade de dados e por que eles complementam testes unitários.",
      "Mede frescor pelo timestamp do dado de negócio e não apenas pelo horário de execução do job.",
      "Configura alertas roteados por causa raiz e severidade com ação clara para evitar fadiga.",
      "Detecta quedas de volume e desvios de distribuição mesmo quando o pipeline termina sem erro.",
    ],
    selfCheck: [
      {
        question:
          "Um job diário terminou com status de sucesso às 05h00, mas o painel continua mostrando dados de dois dias atrás. Qual sinal de observabilidade pega esse problema?",
        answer:
          "O monitoramento de frescor baseado na coluna de timestamp de negócio (`MAX(atualizado_em)`), e não no horário de conclusão do job. O pipeline pode ter rodado sem erro sobre uma origem congelada ou vazia.",
      },
      {
        question:
          "Por que disparar um alerta separado para cada tabela ouro quando a camada bronze falha cria fadiga na equipe?",
        answer:
          "Porque uma única falha na origem gera dezenas de notificações repetidas nos modelos derivados, soterrando a causa raiz. Usar a linhagem ou dependências do orquestrador para silenciar efeitos secundários e alertar no ponto de origem acelera a triagem.",
      },
      {
        question:
          "Qual a diferença entre monitorar schema drift e monitorar drift de distribuição?",
        answer:
          "Schema drift detecta mudanças estruturais (coluna adicionada, removida ou com tipo alterado). Drift de distribuição detecta mudanças no conteúdo dentro da mesma estrutura — como aumento abrupto de nulos, surgimento de valores negativos ou queda súbita de registros de um porto específico.",
      },
    ],
  }),

  defineTopic("ed-linhagem-de-dados-openlineage", {
    summary:
      "Rastrear automaticamente de onde cada tabela vem e quem depende dela com o padrão aberto OpenLineage, permitindo análise de impacto antes de alterar colunas e acelerando a investigação de incidentes.",
    why: "Alterar uma coluna ou aposentar uma tabela sem conhecer quem a consome a jusante é uma das formas mais rápidas de quebrar relatórios financeiros e modelos de ML sem perceber. A linhagem automatizada — coletada diretamente das execuções do Airflow, dbt e Spark via OpenLineage — substitui planilhas desatualizadas por um mapa vivo de dependências.",
    subtopics: [
      {
        id: "ed-linhagem-de-dados-openlineage--tabela-versus-coluna",
        text: "Linhagem em nível de tabela (quais datasets entram e saem de cada job) versus linhagem em nível de coluna (qual expressão transforma `origem.col_a` em `destino.col_b`)",
      },
      {
        id: "ed-linhagem-de-dados-openlineage--estatica-versus-operacional",
        text: "Linhagem estática (extraída por parser de SQL/dbt no repositório) versus linhagem em tempo de execução (eventos reais emitidos a cada rodada com métricas, versões e facetas)",
      },
      {
        id: "ed-linhagem-de-dados-openlineage--modelo-de-objetos",
        text: "Modelo central do OpenLineage: `Job` (a tarefa/transformação), `Run` (uma execução específica com `runId` e estado `START`/`COMPLETE`/`FAIL`) e `Dataset` (tabelas/arquivos de entrada e saída com namespace)",
      },
      {
        id: "ed-linhagem-de-dados-openlineage--facetas-extensiveis",
        text: "Facetas (Facets) do OpenLineage: metadados padronizados anexados aos eventos, como esquema do dataset, estatísticas de linhas escritas, código SQL executado e linhagem de coluna",
      },
      {
        id: "ed-linhagem-de-dados-openlineage--integracao-airflow-dbt-spark",
        text: "Coleta automática sem reescrever pipelines: provedores oficiais do OpenLineage para Apache Airflow, `dbt-ol` e listener do Apache Spark enviando eventos via HTTP ou Kafka",
      },
      {
        id: "ed-linhagem-de-dados-openlineage--marquez-e-openmetadata",
        text: "Servidores de coleta e visualização: Marquez como implementação de referência da especificação e integração direta com catálogos como OpenMetadata e DataHub",
      },
      {
        id: "ed-linhagem-de-dados-openlineage--analise-de-impacto",
        text: "Análise de impacto pré-mudança (downstream): consultar o grafo antes de renomear uma coluna para listar exatamente quais marts, painéis e jobs serão afetados",
      },
      {
        id: "ed-linhagem-de-dados-openlineage--analise-de-causa-raiz",
        text: "Análise de causa raiz (upstream): partir de um indicador quebrado no painel ouro e percorrer o grafo até o job de ingestão ou tabela bronze que falhou ou atrasou",
      },
    ],
    tools: [
      "OpenLineage (especificação aberta e clientes para Airflow, Spark e dbt)",
      "Marquez (servidor e interface web de linhagem em Docker Compose)",
      "OpenMetadata ou DataHub como backend receptor de eventos OpenLineage",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "OpenLineage: documentação oficial e integrações suportadas",
        url: "https://openlineage.io/docs/",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title:
          "OpenLineage: especificação oficial do modelo de objetos (Job, Run, Dataset e Facets)",
        url: "https://openlineage.io/docs/spec/object-model/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Marquez: servidor aberto de referência para metadados e OpenLineage",
        url: "https://marquezproject.ai/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para inspecionar um evento JSON do OpenLineage ou propor um plano de instrumentação gradual começando pelos pontos centrais (Airflow + dbt), e valide os eventos emitidos no Marquez local.",
      prompt:
        "Ajude a planejar a instrumentação de linhagem com OpenLineage no ambiente abaixo.\n\nStack atual (sem dado pessoal): [ex.: ingestão em Python/dlt -> Lakehouse Iceberg -> dbt Core -> Airflow -> painel de consumo].\nProblema que queremos resolver: [ex.: descobrir impacto antes de alterar colunas na prata e rastrear atraso do painel ouro].\n\nEntregue:\n1. Quais integrações prontas do OpenLineage ativar primeiro e em quais pontos customizados precisaremos emitir eventos manualmente.\n2. Um exemplo mínimo de evento `RunEvent` (JSON) com `inputs`, `outputs` e faceta de esquema para um job de ingestão da Rota Verde Fluvial.\n3. Quais cuidados tomar com a padronização de `namespace` e `name` dos datasets para que o grafo conecte corretamente Airflow, Spark e dbt.",
    },
    challenge:
      "Suba o Marquez localmente via Docker Compose e configure um pipeline simples de duas etapas da Rota Verde Fluvial (ingestão Python emitindo evento OpenLineage para `bronze.manifestos` e transformação SQL/dbt gerando `ouro.frete_por_porto`) para enviar eventos `START` e `COMPLETE`. Abra a interface do Marquez, confira o grafo conectando origem, job e destino com esquema anexado e faça um exercício de análise de impacto listando todos os nós afetados se `peso_kg` for removido da bronze.",
    mastery: [
      "Explica o modelo `Job`, `Run`, `Dataset` e `Facets` do OpenLineage.",
      "Diferencia linhagem em nível de tabela de linhagem em nível de coluna e quando cada uma é necessária.",
      "Padroniza namespaces de datasets para que ferramentas diferentes (Airflow, Spark, dbt) conectem no mesmo grafo.",
      "Usa o grafo de linhagem tanto para análise de impacto pré-mudança quanto para causa raiz em incidentes.",
    ],
    selfCheck: [
      {
        question:
          "Por que duas ferramentas integradas ao OpenLineage (por exemplo, Spark e dbt) podem aparecer desconectadas no grafo mesmo lendo e escrevendo a mesma tabela?",
        answer:
          "Porque a ligação entre nós depende de ambos emitirem exatamente o mesmo `namespace` e `name` para o dataset (por exemplo, `postgres://host:5432` e `db.schema.tabela`). Diferenças de maiúsculas, porta ou nome de catálogo criam dois nós separados no grafo.",
      },
      {
        question:
          "Qual a vantagem de coletar linhagem em tempo de execução com OpenLineage em vez de depender só da documentação estática do dbt?",
        answer:
          "O dbt só enxerga o que está dentro do próprio projeto SQL. O OpenLineage costura o caminho completo — da ingestão externa e jobs Spark até o dbt e os painéis — e registra também histórico de execuções, volume gravado e falhas reais em cada rodada.",
      },
      {
        question: "Como a linhagem em nível de coluna ajuda durante uma revisão de código?",
        answer:
          "Em uma tabela com 80 colunas, saber apenas que um painel depende da tabela gera dezenas de falsos alarmes. A linhagem de coluna mostra se a coluna específica que você quer alterar ou remover realmente alimenta alguma métrica downstream.",
      },
    ],
  }),

  defineTopic("ed-catalogos-e-descoberta", {
    summary:
      "Organizar a descoberta e a governança de ativos com catálogos abertos (OpenMetadata e DataHub): separar catálogo técnico de catálogo de negócio, definir donos, manter glossário vivo e classificar dados sensíveis.",
    why: "À medida que uma plataforma cresce para centenas de tabelas, analistas e engenheiros passam mais tempo perguntando no chat qual tabela é oficial do que respondendo perguntas de negócio — e acabam recriando métricas duplicadas sobre tabelas obsoletas. Um catálogo de dados vivo centraliza busca, documentação, linhagem, dono e classificação de sensibilidade em um único lugar.",
    subtopics: [
      {
        id: "ed-catalogos-e-descoberta--catalogo-tecnico-versus-governanca",
        text: "Catálogo técnico de tabelas (Iceberg REST, AWS Glue, Unity Catalog — usado por motores para achar arquivos e metadados físicos) versus catálogo de descoberta e governança (OpenMetadata, DataHub — usado por pessoas e processos)",
      },
      {
        id: "ed-catalogos-e-descoberta--ingestao-automatica-metadados",
        text: "Coleta automatizada de metadados: conectores que varrem schemas, colunas, descrições do dbt, linhagem e estatísticas de uso para que o catálogo nunca dependa de preenchimento manual do zero",
      },
      {
        id: "ed-catalogos-e-descoberta--ownership-e-dominios",
        text: "Propriedade clara (ownership) e domínios: atribuir cada ativo a uma equipe responsável (não a um único indivíduo que pode sair da empresa) e agrupar tabelas por domínio de negócio",
      },
      {
        id: "ed-catalogos-e-descoberta--glossario-de-negocio",
        text: 'Glossário de negócio vinculado a colunas: conectar termos oficiais (como "Frete Líquido" ou "Viagem Concluída" da Rota Verde Fluvial) diretamente às tabelas e colunas que os implementam',
      },
      {
        id: "ed-catalogos-e-descoberta--classificacao-e-tags-pii",
        text: "Classificação de sensibilidade e tags (PII, Financeiro, Interno, Público): marcar colunas sensíveis no catálogo para orientar mascaramento, acesso e atendimento à LGPD",
      },
      {
        id: "ed-catalogos-e-descoberta--selos-de-confianca-e-ciclo-de-vida",
        text: "Níveis de certificação (Tier 1, Tier 2, Depreciado): sinalizar visualmente quais tabelas ouro são oficiais e mantidas com SLA versus tabelas experimentais em vias de desligamento",
      },
      {
        id: "ed-catalogos-e-descoberta--openmetadata-e-datahub",
        text: "OpenMetadata e DataHub na prática: arquitetura baseada em API e grafo de metadados, busca por texto, integração com dbt/Airflow e alertas de mudança em ativos seguidos",
      },
      {
        id: "ed-catalogos-e-descoberta--evitar-catalogo-cemiterio",
        text: "Como evitar que o catálogo vire um cemitério desatualizado: sincronizar descrições a partir do Git/dbt como fonte de verdade, exigir dono para tabelas Tier 1 e medir buscas sem resultado",
      },
    ],
    tools: [
      "OpenMetadata (deploy local com Docker Compose)",
      "DataHub (plataforma aberta de metadados)",
      "Documentação e metadados do dbt (`manifest.json` e `catalog.json`)",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "OpenMetadata: documentação oficial de catálogo, glossário e governança",
        url: "https://docs.open-metadata.org/latest/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "DataHub: documentação oficial de arquitetura e descoberta de dados",
        url: "https://datahubproject.io/docs/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "dbt Core: documentação viva e metadados junto do código SQL",
        url: "https://docs.getdbt.com/docs/build/documentation",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para sugerir descrições iniciais de colunas e termos de glossário a partir do SQL e dos nomes de campo, mas submeta sempre à revisão da área de negócio antes de marcar o ativo como oficial.",
      prompt:
        "Ajude a estruturar a taxonomia de catálogo e glossário para a plataforma de dados abaixo.\n\nDomínio (sem dado pessoal): [ex.: Rota Verde Fluvial — operações portuárias, frota, câmaras frias e faturamento de fretes].\nTabelas principais: [liste 4 a 6 tabelas e suas colunas centrais].\n\nEntregue:\n1. Proposta de domínios, níveis de certificação (Tier 1 a Tier 3) e tags de classificação de sensibilidade.\n2. Cinco termos de glossário com definição curta, fórmula ou critério de inclusão/exclusão e a tabela/coluna correspondente.\n3. Três regras práticas para manter o catálogo sincronizado com o repositório Git/dbt sem trabalho manual duplicado.",
    },
    challenge:
      "Defina em YAML (compatível com dbt ou metadados do OpenMetadata) a catalogação completa de três tabelas da Rota Verde Fluvial (`bronze_manifestos`, `prata_despachos` e `ouro_desempenho_portos`): atribua domínio, equipe dona, nível de certificação (Tier), tags de sensibilidade, descrição de cada coluna e três termos de glossário vinculados. Se tiver recursos locais, suba o OpenMetadata ou gere `dbt docs` para navegar pela busca e conferir que qualquer pessoa encontra a tabela oficial de faturamento em segundos.",
    mastery: [
      "Diferencia o papel de um catálogo técnico de armazenamento (Iceberg/Glue) de um catálogo de governança (OpenMetadata/DataHub).",
      "Estrutura domínios, equipes donas, selos de certificação e tags de sensibilidade de forma consistente.",
      "Conecta a documentação versionada no código (`dbt`/Git) à ingestão automática de metadados no catálogo.",
      "Identifica por que catálogos preenchidos apenas à mão fracassam e aplica práticas para mantê-los vivos.",
    ],
    selfCheck: [
      {
        question:
          "Por que atribuir a propriedade de uma tabela crítica a uma equipe ou papel em vez de a um único nome de pessoa?",
        answer:
          "Porque pessoas tiram férias, mudam de projeto ou saem da empresa. Quando o dono é uma equipe com canal e escala definidos, dúvidas, aprovações de acesso e alertas de incidente sempre têm quem responda.",
      },
      {
        question:
          "Se já usamos o catálogo do Apache Iceberg (como Polaris ou AWS Glue) para o Spark e o Trino encontrarem as tabelas, por que ainda existe um catálogo como OpenMetadata ou DataHub?",
        answer:
          "O catálogo técnico guarda metadados físicos necessários para os motores lerem e gravarem arquivos com transações ACID. O catálogo de governança e descoberta unifica ativos de várias ferramentas (bancos, tópicos Kafka, modelos dbt, painéis), adiciona glossário de negócio, donos, tags de privacidade e busca voltada a humanos.",
      },
      {
        question:
          "Qual é o risco de editar descrições de colunas direto na interface web do catálogo quando elas já são versionadas nos arquivos YAML do dbt?",
        answer:
          "Cria duas fontes de verdade conflitantes: na próxima sincronização automática do dbt, as edições manuais podem ser sobrescritas ou ficar divergentes do código. O ideal é deixar o repositório como fonte para descrições técnicas e reservar a interface para glossário, tags de governança e certificação.",
      },
    ],
  }),

  defineTopic("ed-incidentes-de-dados-e-sla", {
    summary:
      "Conduzir incidentes de dados do alerta à resolução duradoura: triagem ordenada da origem ao consumo, comunicação transparente com quem usa os painéis, reprocessamento verificado e pós-incidente sem culpa.",
    why: "Um pipeline de dados pode quebrar sem derrubar nenhum site nem retornar erro 500 — o sintoma é um número errado ou atrasado numa reunião da diretoria. A forma como a equipe faz a triagem, avisa os consumidores antes de tomarem decisão com dado corrompido e registra ações preventivas define a confiança da empresa inteira na plataforma de dados.",
    subtopics: [
      {
        id: "ed-incidentes-de-dados-e-sla--classificacao-de-severidade",
        text: "Classificação de severidade em incidentes de dados: separar erro silencioso em tabela financeira ou vazamento de dados (crítico) de atraso pequeno em relatório exploratório (baixo)",
      },
      {
        id: "ed-incidentes-de-dados-e-sla--triagem-ordenada",
        text: "Triagem metódica seguindo a linhagem: confirmar o sintoma no destino, checar frescor e volume camada por camada (ouro -> prata -> bronze -> origem) para isolar onde o desvio nasceu",
      },
      {
        id: "ed-incidentes-de-dados-e-sla--comunicacao-proativa",
        text: "Comunicação rápida e clara com consumidores: avisar imediatamente quais tabelas e painéis estão afetados, qual o intervalo de datas suspeito, se há alternativa segura e quando será a próxima atualização",
      },
      {
        id: "ed-incidentes-de-dados-e-sla--mitigacao-antes-da-causa-raiz",
        text: "Estancar o impacto primeiro: pausar cargas que continuam corrompendo o destino ou reverter o ponteiro para o último snapshot íntegro (viagem no tempo) antes de depurar em profundidade",
      },
      {
        id: "ed-incidentes-de-dados-e-sla--backfill-e-reconciliacao-pos-correcao",
        text: "Correção e reprocessamento verificado: aplicar o conserto em ambiente de teste, rodar o backfill só nas partições afetadas e reconciliar contagens e somas antes de declarar o incidente encerrado",
      },
      {
        id: "ed-incidentes-de-dados-e-sla--sla-slo-sli-dados",
        text: "SLI, SLO e SLA para ativos de dados: medir indicador real (ex.: porcentagem de dias entregues até 06h30), meta interna (SLO) e compromisso acordado com consumidores (SLA)",
      },
      {
        id: "ed-incidentes-de-dados-e-sla--pos-incidente-sem-culpa",
        text: "Pós-incidente sem culpa (blameless postmortem): reconstruir a linha do tempo factual, identificar falhas de processo ou falta de barreira técnica e evitar procurar culpados individuais",
      },
      {
        id: "ed-incidentes-de-dados-e-sla--acoes-preventivas-com-dono",
        text: "Converter cada incidente em barreira permanente: adicionar o teste de qualidade, contrato ou alerta que teria impedido ou detectado a falha minutos após ocorrer, com dono e prazo",
      },
    ],
    tools: [
      "Runbooks versionados no repositório da plataforma",
      "Modelos de comunicado de incidente e de pós-incidente",
      "Ferramenta de acompanhamento de chamados/incidentes e histórico de SLA",
    ],
    resources: [
      {
        kind: "livro-livre",
        title: "Google SRE Book: gestão estruturada de incidentes",
        url: "https://sre.google/sre-book/managing-incidents/",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "Google SRE Book: cultura de pós-incidente sem culpa",
        url: "https://sre.google/sre-book/postmortem-culture/",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "Google SRE Workbook: guia prático de resposta a incidentes",
        url: "https://sre.google/workbook/incident-response/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Durante ou logo após um incidente simulado, peça à IA para revisar seu rascunho de comunicado aos consumidores (garantindo clareza sem jargão) e o documento de pós-incidente (garantindo tom factual e ações mensuráveis).",
      prompt:
        "Revise o rascunho de pós-incidente de dados abaixo.\n\nIncidente simulado (sem dado pessoal): [ex.: atraso de 4 horas e duplicação parcial em `ouro.frete_diario` da Rota Verde Fluvial após mudança de formato de data no porto `PRT-SAN`].\nLinha do tempo e notas brutas:\n```\n[cole os horários, o que foi descoberto, como foi mitigado e como foi corrigido]\n```\n\nEntregue:\n1. Um comunicado curto de status para consumidores de negócio (linguagem direta, tabelas afetadas, período impactado e horário da normalização).\n2. Uma revisão do pós-incidente apontando frases que soam acusatórias e propondo ações preventivas concretas (contrato, teste WAP, alerta ou runbook) que realmente teriam evitado a repetição.",
    },
    challenge:
      "Simule um incidente completo na Rota Verde Fluvial: às 07h10, o time financeiro relata que o frete total do dia anterior caiu 35% no painel. Escreva (1) o roteiro de triagem passo a passo da camada ouro até a origem com as consultas SQL de verificação em cada camada, (2) a mensagem inicial e a mensagem de encerramento para os consumidores, e (3) o documento de pós-incidente sem culpa contendo linha do tempo, causa raiz, plano de backfill com reconciliação e três ações preventivas com critérios de conclusão.",
    mastery: [
      "Executa triagem ordenada ao longo da linhagem para localizar rapidamente a camada onde o erro surgiu.",
      "Redige comunicados objetivos para consumidores informando impacto, recorte de datas e próxima atualização.",
      "Estanca o dano com pausa ou rollback de snapshot antes de iniciar a correção definitiva e o backfill.",
      "Escreve pós-incidentes sem culpa que resultam em barreiras técnicas verificáveis (contratos, testes ou alertas).",
    ],
    selfCheck: [
      {
        question:
          "Por que avisar os consumidores assim que uma divergência crítica é confirmada — mesmo sem saber ainda a causa raiz — é melhor do que esperar ter a correção pronta?",
        answer:
          "Porque impede que gestores ou sistemas tomem decisões operacionais ou financeiras usando números sabidamente corrompidos. Um aviso claro dizendo quais tabelas e datas estão sob revisão protege o negócio e aumenta a confiança na equipe de dados.",
      },
      {
        question:
          "Qual é o primeiro passo seguro ao descobrir que uma carga incremental com bug está rodando a cada hora e corrompendo partições da tabela ouro?",
        answer:
          "Pausar o agendamento do pipeline para interromper novas gravações corrompidas e, se a tabela suportar snapshots (Iceberg/Delta), restaurar o ponteiro para o último snapshot íntegro. Só depois investiga-se a correção e o backfill.",
      },
      {
        question:
          'Em um pós-incidente, por que escrever "o engenheiro esqueceu de rodar o teste antes do merge" é uma má conclusão?',
        answer:
          "Porque culpa uma pessoa em vez de corrigir o sistema. A conclusão útil pergunta por que o processo permitiu fazer merge sem execução automática dos testes no CI — e gera como ação tornar a suíte obrigatória para aprovação de PR.",
      },
    ],
  }),
];
