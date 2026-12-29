import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const ED_FASE_05: Topic[] = [
  defineTopic("ed-elt-versus-etl", {
    summary:
      "Quando transformar dados antes da carga (ETL) ou dentro do motor analítico (ELT), pesando privacidade (LGPD), custo de computação, reprocessamento e colaboração entre engenharia e análise.",
    why: "Na Rota Verde Fluvial, scripts Python misturavam leitura de arquivos dos portos com regras de cálculo de frete líquido antes de gravar no banco analítico. Cada vez que a diretoria ajustava a fórmula de desconto por volume, era preciso reexecutar toda a extração da origem para corrigir o histórico. Separar a ingestão bruta da transformação em SQL versionado (ELT) libera velocidade e rastreabilidade — desde que dados sensíveis continuem protegidos antes de pousar no destino.",
    subtopics: [
      {
        id: "ed-elt-versus-etl--anatomia-etl-versus-elt",
        text: "Diferença estrutural entre ETL (Extract, Transform, Load) e ELT (Extract, Load, Transform): no ETL a transformação roda em um servidor intermediário antes de gravar no destino; no ELT os dados brutos pousam primeiro no armazenamento analítico e o próprio motor SQL executa as transformações",
      },
      {
        id: "ed-elt-versus-etl--por-que-elt-cresceu",
        text: "Por que o ELT ganhou espaço em plataformas modernas: armazenamento de objetos barato e motores analíticos elásticos permitem guardar a camada bronze intacta e reescrever modelos prata/ouro quando regras de negócio mudam sem extrair novamente da origem",
      },
      {
        id: "ed-elt-versus-etl--quando-etl-continua-obrigatorio",
        text: "Casos em que transformar antes da carga (ETL) segue indispensável: mascarar ou descartar dados pessoais (LGPD, Lei Geral de Proteção de Dados) antes de gravar em um lago compartilhado, filtrar payloads gigantes de telemetria e enriquecer registros em tempo real",
      },
      {
        id: "ed-elt-versus-etl--custo-de-computacao-e-armazenamento",
        text: "Equilíbrio de custos: no ELT, consultas SQL mal escritas rodando sobre tabelas brutas enormes consomem créditos ou bytes escaneados rapidamente; no ETL, manter servidores de transformação subutilizados gera custo fixo e gargalos de manutenção",
      },
      {
        id: "ed-elt-versus-etl--sql-versionado-e-revisao",
        text: "Transformação como código de software: tirar regras de negócio de procedimentos manuais ou planilhas e colocá-las em arquivos SQL versionados em Git, com revisão em pull request, testes automatizados e histórico de quem alterou cada fórmula",
      },
      {
        id: "ed-elt-versus-etl--colaboracao-engenharia-e-analise",
        text: "Papel da engenharia de analytics (Analytics Engineering): dividir o trabalho de forma clara — quem cuida de ingestão e plataforma garante dados brutos confiáveis, enquanto modelos SQL modulares permitem que analistas e engenheiros evoluam regras sem bloquear uns aos outros",
      },
      {
        id: "ed-elt-versus-etl--padrao-etlt-hibrido",
        text: "Padrão híbrido EtLT na prática: aplicar uma transformação leve na ingestão (normalização de UTF-8, conversão para UTC, remoção de campos proibidos e geração de metadados) seguida de modelagem analítica completa em SQL dentro do motor",
      },
      {
        id: "ed-elt-versus-etl--reprocessamento-e-auditoria",
        text: "Impacto no reprocessamento histórico: manter o dado bruto sem perda de colunas na camada bronze permite auditar discrepâncias entre o que o porto enviou e o que apareceu no painel, reproduzindo qualquer correção de forma determinística",
      },
    ],
    tools: [
      "DuckDB ou BigQuery (motor analítico para ELT)",
      "Python (etapas leves de extração/higienização)",
      "dbt Core (camada de transformação SQL)",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "dbt Labs: definição técnica de ELT e comparação com ETL",
        url: "https://docs.getdbt.com/terms/elt",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "dbt Labs: introdução à engenharia de analytics e fluxo ELT",
        url: "https://docs.getdbt.com/docs/introduction",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Google Cloud BigQuery: visão geral de arquitetura analítica",
        url: "https://cloud.google.com/bigquery/docs/introduction",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use o assistente para simular um fluxo de dados misto (com campos operacionais, colunas sensíveis e regras financeiras) e validar quais passos pertencem ao pré-carregamento e quais pertencem ao SQL analítico.",
      prompt:
        "Descrevo a seguir três fontes de dados da cooperativa Rota Verde Fluvial que chegam diariamente: [descreva cada fonte, formato, volume e se contém algum campo sensível]. Classifique cada regra de limpeza e negócio entre pré-carga (Et) e pós-carga no motor analítico (T), justificando por privacidade, custo de computação e facilidade de reprocessamento histórico. Ao final, aponte um erro de fronteira comum que deixaria a equipe refazendo extrações desnecessárias.",
    },
    challenge:
      "Pegue um pipeline simples em Python da Rota Verde Fluvial que lê um CSV de despachos, limpa colunas e agrega toneladas por porto antes de gravar no DuckDB (ETL). Refatore o fluxo para EtLT: faça o script Python apenas validar codificação UTF-8, adicionar `_ingested_at` e gravar na tabela `bronze_despachos`, movendo a limpeza de tipos e a agregação para dois arquivos `.sql` versionados. Simule uma mudança na regra de desconto e compare o esforço para reprocessar nos dois desenhos.",
    mastery: [
      "Explica as diferenças operacionais entre ETL, ELT e o padrão híbrido EtLT",
      "Justifica quais transformações exigem execução antes da carga por motivos de privacidade ou volume",
      "Avalia o impacto de custo de computação e de facilidade de reprocessamento ao mover regras para o motor SQL",
      "Descreve como o versionamento de transformações em SQL organiza a colaboração entre engenharia e análise",
    ],
    selfCheck: [
      {
        question:
          "Por que adotar ELT puro sem nenhuma etapa prévia de higiene pode violar requisitos de privacidade (LGPD)?",
        answer:
          "Se dados pessoais desnecessários pousam em texto aberto na camada bronze acessível a vários pipelines e analistas, a organização amplia a superfície de exposição e dificulta o cumprimento de minimização e exclusão. Campos sensíveis sem uso analítico devem ser descartados ou pseudonimizados antes da carga.",
      },
      {
        question:
          "Qual vantagem prática o ELT traz quando a diretoria muda a regra de cálculo de uma métrica de meses anteriores?",
        answer:
          "Como os dados brutos preservados na camada bronze permanecem íntegros no armazenamento analítico, basta ajustar o código SQL da transformação e reexecutar o modelo sobre o histórico já carregado, sem precisar extrair tudo novamente dos sistemas de origem.",
      },
    ],
  }),

  defineTopic("ed-dbt-estrutura-e-camadas", {
    summary:
      "Como organizar um projeto dbt Core em `sources`, `staging`, `intermediate` e `marts`, construir grafos de dependência (DAG) automáticos com `source()` e `ref()` e padronizar estilo SQL em equipe.",
    why: "Sem convenção de pastas nem grafo de dependências, uma pasta com quarenta scripts `.sql` da Rota Verde Fluvial vira um labirinto: ninguém sabe qual tabela precisa rodar antes da outra, e uma coluna renomeada em `despachos` quebra seis consultas a jusante sem aviso. O dbt transforma consultas `SELECT` em um projeto modular com linhagem explícita, ambientes isolados e revisão padronizada.",
    subtopics: [
      {
        id: "ed-dbt-estrutura-e-camadas--anatomia-projeto-dbt",
        text: "Estrutura de um projeto dbt Core: papel de `dbt_project.yml`, pasta `models/`, `tests/`, `macros/`, `seeds/` e `snapshots/`, além de `profiles.yml` fora do repositório para separar credenciais e ambientes (dev e prod)",
      },
      {
        id: "ed-dbt-estrutura-e-camadas--declaracao-de-sources",
        text: "Declaração de origens (`sources`): registrar tabelas brutas da camada bronze em arquivos YAML com descrição e alertas de frescor (`freshness`), acessadas nos modelos apenas via `source('nome_fonte', 'tabela')`",
      },
      {
        id: "ed-dbt-estrutura-e-camadas--camada-staging",
        text: "Camada `staging` (`stg_`): relação estrita de um-para-um com cada tabela de origem; faz apenas renomeação padronizada, conversão de tipos, normalização de datas para UTC e tratamento leve de nulos, sem junções entre fontes diferentes",
      },
      {
        id: "ed-dbt-estrutura-e-camadas--camada-intermediate",
        text: "Camada `intermediate` (`int_`): isola lógicas de negócio reutilizáveis, deduplicações complexas e junções preparatórias entre múltiplas tabelas de staging, evitando que modelos finais virem arquivos gigantes e difíceis de depurar",
      },
      {
        id: "ed-dbt-estrutura-e-camadas--camada-marts",
        text: "Camada `marts` (`fct_` e `dim_`): entrega as tabelas dimensionais e fatos prontas para consumo por BI e analistas, organizadas por domínio de negócio (como `logistica/` e `financeiro/`) com grão claro e contratos estáveis",
      },
      {
        id: "ed-dbt-estrutura-e-camadas--grafo-de-dependencias-ref",
        text: "Construção automática do DAG (Grafo Acíclico Dirigido) com `ref()`: ao substituir nomes fixos de tabela por `ref('stg_fluvial__despachos')`, o dbt resolve a ordem de execução, detecta ciclos e permite rodar subconjuntos com seletores como `+fct_despachos`",
      },
      {
        id: "ed-dbt-estrutura-e-camadas--convencoes-de-nomenclatura",
        text: "Padronização de nomes e legibilidade: prefixos consistentes (`stg_`, `int_`, `fct_`, `dim_`), chaves no padrão `id_` ou `sk_`, timestamps em UTC com sufixo `_at`, datas com `_date` e booleanos com `is_` ou `has_`",
      },
      {
        id: "ed-dbt-estrutura-e-camadas--esquemas-por-ambiente",
        text: "Isolamento de desenvolvimento via targets e schemas: cada desenvolvedor compila e roda o projeto no próprio schema de sandbox (`dev_seu_usuario`) contra dados reais ou sintéticos sem sobrescrever tabelas de produção",
      },
      {
        id: "ed-dbt-estrutura-e-camadas--revisao-e-lint-sql",
        text: "Padronização automática de estilo SQL com linters como `sqlfluff`: impor indentação, ordem de cláusulas, uso de CTEs (Common Table Expressions) explícitas e proibição de `SELECT *` em marts para facilitar code review",
      },
    ],
    tools: [
      "dbt Core com adaptador `dbt-duckdb` ou `dbt-postgres`",
      "SQLFluff (linter de SQL)",
      "Git para versionamento de modelos e YAML",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "dbt Labs: documentação oficial de modelos SQL",
        url: "https://docs.getdbt.com/docs/build/models",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "dbt Labs: guia oficial de estruturação de projetos (staging, intermediate e marts)",
        url: "https://docs.getdbt.com/best-practices/how-we-structure/1-guide-overview",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "dbt Labs: declaração e uso de sources",
        url: "https://docs.getdbt.com/docs/build/sources",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "dbt Labs: sintaxe de seleção de nós no grafo (`dbt run --select`)",
        url: "https://docs.getdbt.com/reference/node-selection/syntax",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Mostre ao assistente a árvore de arquivos e o SQL de dois modelos seus no dbt e peça que ele aponte violações de camada (como junções indevidas no staging ou regras de negócio duplicadas entre marts).",
      prompt:
        "Revise a estrutura do meu projeto dbt para a cooperativa Rota Verde Fluvial: [cole a árvore de pastas de `models/` e o SQL resumido de um modelo `stg_` e um `fct_`]. Verifique: (1) se alguma camada `staging` está fazendo junção ou filtro de regra de negócio que deveria estar em `intermediate` ou `marts`; (2) se todos os acessos usam `source()` e `ref()` sem nomes de schema fixos; (3) proponha dois comandos `dbt build --select` úteis para desenvolver e testar apenas o impacto de uma alteração em `stg_fluvial__despachos`.",
    },
    challenge:
      "Inicialize um projeto dbt Core local usando `dbt-duckdb` com duas tabelas brutas sintéticas da Rota Verde Fluvial (`raw_despachos` e `raw_portos`). Crie `sources.yml`, dois modelos `stg_`, um `int_` que deduplica manifestos e um `fct_despachos` em `marts/`. Execute `dbt build`, inspecione o DAG gerado e teste a execução seletiva rodando apenas `+fct_despachos`.",
    mastery: [
      "Organiza modelos dbt respeitando as responsabilidades de `sources`, `staging`, `intermediate` e `marts`",
      "Substitui nomes rígidos de tabela por `source()` e `ref()` para construir o grafo de dependências automático",
      "Usa seletores de grafo (`+modelo`, `modelo+`) para executar e validar apenas os nós impactados por uma mudança",
      "Aplica convenções consistentes de nomenclatura e estilo SQL para reduzir atrito em revisão de código",
    ],
    selfCheck: [
      {
        question:
          "Por que a camada `staging` deve manter relação de um-para-um com as tabelas de origem e evitar junções entre fontes distintas?",
        answer:
          "Porque o papel do staging é criar uma fronteira limpa e previsível para cada tabela bruta (tipos, nomes e fusos padronizados). Fazer junções ali acopla fontes diferentes cedo demais e dificulta reutilizar a mesma tabela limpa em outros modelos a jusante.",
      },
      {
        question:
          "O que se perde quando um modelo SQL referencia `bronze.despachos` diretamente em vez de usar `source('bronze', 'despachos')`?",
        answer:
          "O dbt deixa de registrar essa dependência no DAG de linhagem, não consegue aplicar checagens de frescor na origem e o modelo perde a portabilidade entre schemas de desenvolvimento e produção.",
      },
    ],
  }),

  defineTopic("ed-materializacoes-e-incrementais", {
    summary:
      "Como escolher entre materializações `view`, `table`, `ephemeral` e `incremental` no dbt, configurar estratégias `merge`, `delete+insert` e `insert_overwrite` e proteger modelos incrementais contra eventos atrasados.",
    why: "No início da Rota Verde Fluvial, reconstruir `fct_telemetria_camara` inteira do zero levava oito segundos. Dois anos depois, com centenas de milhões de leituras de temperatura, rodar `CREATE OR REPLACE TABLE` toda hora estoura o orçamento de computação e atrasa o painel matinal. Passar para modelos incrementais corta o custo — mas sem janela de reprocessamento e estratégia adequada, leituras atrasadas de embarcações que ficaram sem sinal no rio somem do histórico.",
    subtopics: [
      {
        id: "ed-materializacoes-e-incrementais--view-table-ephemeral",
        text: "Materializações básicas: `view` (não armazena dados, executa a consulta a cada leitura — boa para `staging`), `table` (recria a tabela física inteira a cada execução — boa para `marts` pequenos/médios) e `ephemeral` (injetada como CTE no modelo consumidor, sem criar objeto no banco)",
      },
      {
        id: "ed-materializacoes-e-incrementais--como-funciona-incremental",
        text: "Anatomia de um modelo `incremental`: na primeira execução (ou com `--full-refresh`), cria a tabela completa; nas execuções seguintes, o bloco `{% if is_incremental() %}` filtra apenas os registros novos ou alterados desde a última carga",
      },
      {
        id: "ed-materializacoes-e-incrementais--estrategia-append-e-merge",
        text: "Estratégias `append` e `merge`: `append` apenas insere linhas novas (rápido, mas exige garantia absoluta contra duplicatas); `merge` atualiza linhas existentes e insere novas usando `unique_key`, com custo maior de varredura na tabela de destino",
      },
      {
        id: "ed-materializacoes-e-incrementais--delete-insert-e-insert-overwrite",
        text: "Estratégias `delete+insert` e `insert_overwrite`: `delete+insert` apaga primeiro as chaves ou partições presentes no lote e reinsere; `insert_overwrite` substitui partições inteiras atomicamente em motores como BigQuery e Spark, reduzindo custo de `MERGE`",
      },
      {
        id: "ed-materializacoes-e-incrementais--janela-de-lookback",
        text: "Janela de reprocessamento (lookback) para eventos atrasados: filtrar `event_ts >= max(event_ts) - interval '3 days'` (combinado com `unique_key` ou substituição de partição) absorve dados que chegaram atrasados sem reprocessar anos de histórico",
      },
      {
        id: "ed-materializacoes-e-incrementais--esquema-em-mudanca",
        text: "Evolução de colunas em modelos incrementais (`on_schema_change`): configurar políticas como `fail`, `append_new_columns` ou `sync_all_columns` evita que uma nova coluna no SQL seja ignorada silenciosamente na tabela já materializada",
      },
      {
        id: "ed-materializacoes-e-incrementais--full-refresh-controlado",
        text: "Uso controlado de `--full-refresh`: quando uma regra de negócio histórica muda, reconstruir a tabela inteira pode ser necessário, mas em tabelas gigantes exige janela agendada e trava `full_refresh: false` para impedir acidentes em produção",
      },
      {
        id: "ed-materializacoes-e-incrementais--custo-e-trade-off",
        text: "Critério prático de custo versus complexidade: modelos incrementais introduzem risco de deriva entre o estado incremental e o resultado de uma reconstrução completa; só migre uma `table` para `incremental` quando o tempo ou o custo de computação justificarem",
      },
      {
        id: "ed-materializacoes-e-incrementais--verificacao-de-paridade",
        text: "Teste de paridade incremental: validar periodicamente em ambiente de teste que executar o modelo em dois lotes incrementais gera exatamente as mesmas linhas e somas de um `--full-refresh` sobre o mesmo conjunto",
      },
    ],
    tools: [
      "dbt Core (`dbt-duckdb`, `dbt-postgres`, `dbt-bigquery`)",
      "SQL analítico",
      "Planos de execução e medição de tempo/bytes",
    ],
    resources: [
      {
        kind: "documentacao",
        title:
          "dbt Labs: guia completo de materializações (`view`, `table`, `incremental`, `ephemeral`)",
        url: "https://docs.getdbt.com/docs/build/materializations",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "dbt Labs: configuração e boas práticas de modelos incrementais",
        url: "https://docs.getdbt.com/docs/build/incremental-models",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "dbt Labs: estratégias incrementais (`merge`, `delete+insert`, `insert_overwrite`)",
        url: "https://docs.getdbt.com/docs/build/incremental-strategy",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Mostre o SQL de um modelo incremental ao assistente e peça que ele ataque o filtro `is_incremental()` com cenários de atraso, duplicata na origem e troca de estratégia de escrita.",
      prompt:
        "Revise este modelo incremental dbt da Rota Verde Fluvial (`fct_telemetria_camara`): [cole o SQL com `config(...)` e o bloco `is_incremental()`]. Avalie: (1) se uma embarcação ficar 36 horas sem sinal e enviar leituras atrasadas, o filtro atual captura ou perde essas linhas; (2) qual estratégia incremental (`merge`, `delete+insert` ou `insert_overwrite`) reduz mais o volume escaneado no destino considerando partição diária; (3) que teste automatizado posso rodar para provar paridade com `--full-refresh`.",
    },
    challenge:
      "Transforme `fct_despachos` no seu projeto `dbt-duckdb` de `table` para `incremental` usando `unique_key` e janela de lookback de 2 dias. Simule três execuções: carga inicial dos dias 1–5, carga do dia 6 contendo um registro atrasado do dia 5 e uma reexecução idempotente do dia 6. Compare o resultado final com um `--full-refresh` e confirme que contagem e soma de toneladas batem exatamente.",
    mastery: [
      "Escolhe a materialização adequada (`view`, `table`, `ephemeral`, `incremental`) para cada camada do projeto dbt",
      "Implementa blocos `is_incremental()` com janela de lookback para absorver eventos atrasados sem duplicar linhas",
      "Compara `append`, `merge`, `delete+insert` e `insert_overwrite` quanto a custo de escrita e idempotência",
      "Configura `on_schema_change` e testa paridade entre carga incremental e `--full-refresh`",
    ],
    selfCheck: [
      {
        question:
          "Por que usar apenas `WHERE event_ts > (SELECT MAX(event_ts) FROM {{ this }})` sem lookback pode perder dados em pipelines reais?",
        answer:
          "Se uma embarcação envia um registro do dia 10 quando o banco já recebeu registros do dia 11, o `MAX(event_ts)` já está no dia 11 e o filtro descarta permanentemente o registro atrasado do dia 10.",
      },
      {
        question:
          "Quando manter um modelo como `ephemeral` pode atrapalhar a depuração e o desempenho?",
        answer:
          "Como modelos `ephemeral` são injetados como CTEs em cada consumidor, reutilizá-los em muitos modelos a jusante recalcula a mesma lógica várias vezes e dificulta inspecionar os dados intermediários diretamente no banco.",
      },
    ],
  }),

  defineTopic("ed-testes-e-documentacao-no-dbt", {
    summary:
      "Como acoplar testes de dados (genéricos e singulares), testes unitários de lógica SQL, snapshots SCD Tipo 2, contratos de modelo e documentação viva (`dbt docs`) ao mesmo repositório de código.",
    why: "Um modelo SQL pode compilar e rodar sem erro técnico enquanto entrega `peso_toneladas` negativo ou perde metade dos portos em uma junção mal escrita. Além disso, dicionários de dados mantidos em documentos externos ficam desatualizados na semana seguinte. No dbt, testes, contratos de esquema e documentação vivem ao lado do SQL e rodam automaticamente antes de publicar qualquer tabela.",
    subtopics: [
      {
        id: "ed-testes-e-documentacao-no-dbt--testes-genericos",
        text: "Testes genéricos declarados em YAML: `not_null`, `unique`, `accepted_values` (como status permitidos de despacho) e `relationships` (integridade referencial entre chave estrangeira na fato e chave primária na dimensão)",
      },
      {
        id: "ed-testes-e-documentacao-no-dbt--testes-singulares",
        text: "Testes singulares em SQL (`tests/`): consultas customizadas que expressam invariantes de negócio (por exemplo, nenhum despacho pode ter `data_descarga < data_embarque` ou soma de lotes divergindo do manifesto); o teste passa quando a consulta retorna zero linhas",
      },
      {
        id: "ed-testes-e-documentacao-no-dbt--unit-tests-sql",
        text: "Testes unitários de modelos SQL (`unit_tests`): validam a lógica de transformação com entradas sintéticas fixas e saída esperada antes de tocar tabelas grandes, ideais para testar casos de borda como nulos, empates e conversão de fuso",
      },
      {
        id: "ed-testes-e-documentacao-no-dbt--severidade-e-store-failures",
        text: "Severidade (`error` versus `warn`) e armazenamento de falhas (`store_failures`): decidir quais violações devem interromper a publicação do pipeline e quais apenas geram alerta, gravando as linhas reprovadas em uma tabela de quarentena para diagnóstico rápido",
      },
      {
        id: "ed-testes-e-documentacao-no-dbt--snapshots-scd2",
        text: "Snapshots no dbt para SCD Tipo 2: capturar mudanças históricas em tabelas mutáveis da origem usando estratégia `timestamp` (preferível quando há `updated_at` confiável) ou `check` (comparando lista de colunas monitoradas)",
      },
      {
        id: "ed-testes-e-documentacao-no-dbt--contratos-de-modelo",
        text: "Contratos de modelo (`contract: enforced: true`): fixar nomes de colunas, tipos de dados e restrições de nulidade na camada `marts`, impedindo que uma refatoração acidental altere o tipo de uma coluna consumida por painéis",
      },
      {
        id: "ed-testes-e-documentacao-no-dbt--documentacao-viva-dbt-docs",
        text: "Documentação viva com `dbt docs generate`: combinar descrições em YAML, blocos Markdown reutilizáveis (`doc()`), metadados de colunas e o grafo de linhagem em um catálogo navegável sempre sincronizado com o código em produção",
      },
      {
        id: "ed-testes-e-documentacao-no-dbt--dbt-build-como-portao",
        text: "Execução integrada com `dbt build`: rodar modelos, snapshots e testes na ordem topológica do DAG, interrompendo automaticamente a construção de tabelas a jusante quando um teste crítico de uma tabela a montante falha",
      },
    ],
    tools: [
      "dbt Core (`dbt test`, `dbt snapshot`, `dbt build`, `dbt docs`)",
      "YAML de configuração de modelos",
      "DuckDB ou PostgreSQL",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "dbt Labs: guia de testes de dados (genéricos e singulares)",
        url: "https://docs.getdbt.com/docs/build/data-tests",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "dbt Labs: testes unitários de modelos SQL",
        url: "https://docs.getdbt.com/docs/build/unit-tests",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "dbt Labs: documentação viva e catálogo de projetos",
        url: "https://docs.getdbt.com/docs/build/documentation",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "dbt Labs: contratos de modelo (model contracts)",
        url: "https://docs.getdbt.com/docs/mesh/govern/model-contracts",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Entregue um modelo SQL pronto ao assistente e peça que ele liste testes singulares e casos de teste unitário capazes de detectar falhas silenciosas que `not_null` e `unique` sozinhos não pegariam.",
      prompt:
        "Aqui está o modelo `fct_despachos.sql` da Rota Verde Fluvial e seu YAML atual com apenas `not_null` e `unique` na chave primária: [cole o SQL e o YAML]. Proponha: (1) dois testes singulares de regra de negócio em SQL que retornem linhas apenas em caso de inconsistência; (2) um `unit_test` em YAML cobrindo um caso de borda com data em fuso local ou valor nulo; (3) quais colunas merecem `contract: enforced: true` para proteger os painéis consumidores.",
    },
    challenge:
      "No seu projeto `dbt-duckdb` da Rota Verde Fluvial, adicione: testes `not_null`, `unique`, `accepted_values` e `relationships` em `marts/`, um teste singular verificando que `peso_toneladas > 0` e `data_descarga >= data_embarque`, um `unit_test` validando a deduplicação e um snapshot SCD Tipo 2 para `raw_embarcacoes`. Introduza propositalmente um registro inválido, rode `dbt build --store-failures` e inspecione a tabela de falhas gerada.",
    mastery: [
      "Combina testes genéricos, testes singulares de regra de negócio e testes unitários no mesmo projeto dbt",
      "Configura severidade e `store_failures` para diagnosticar registros rejeitados sem paralisar análises secundárias",
      "Aplica contratos de modelo para impedir quebras silenciosas de esquema na camada de entrega",
      "Gera e navega pela documentação viva (`dbt docs`) vinculada ao grafo de linhagem",
    ],
    selfCheck: [
      {
        question: "Qual a diferença prática entre um data test e um unit test no dbt?",
        answer:
          "O data test valida os dados reais já materializados nas tabelas (por exemplo, se a origem trouxe duplicatas ou nulos hoje); o unit test valida a lógica do seu código SQL usando entradas sintéticas controladas antes mesmo de rodar o modelo em dados de produção.",
      },
      {
        question: "Por que preferir `dbt build` em vez de rodar `dbt run` seguido de `dbt test`?",
        answer:
          "No `dbt run` seguido de `dbt test`, todos os modelos a jusante são construídos mesmo se uma tabela de staging já estiver corrompida. O `dbt build` intercala execução e testes na ordem do DAG e bloqueia os dependentes assim que um teste com severidade `error` falha.",
      },
    ],
  }),

  defineTopic("ed-macros-jinja-e-padroes-sql", {
    summary:
      "Como usar Jinja e macros no dbt para eliminar repetição mecânica em SQL, reaproveitar pacotes como `dbt_utils` e inspecionar o código compilado sem sacrificar a legibilidade.",
    why: "Quando vinte modelos SQL da Rota Verde Fluvial repetem a mesma fórmula de vinte linhas para converter centavos em reais ou montar uma chave substituta, qualquer ajuste exige editar vinte arquivos e arrisca esquecer um deles. Macros em Jinja centralizam esses padrões — mas exagerar em laços e condicionais dinâmicos transforma SQL legível em código impossível de depurar durante um incidente.",
    subtopics: [
      {
        id: "ed-macros-jinja-e-padroes-sql--sintaxe-jinja-essencial",
        text: "Sintaxe básica do Jinja no dbt: expressões `{{ ... }}` para imprimir valores e chamadas de função, instruções `{% ... %}` para controle de fluxo (`if`, `for`, `set`) e comentários `{# ... #}` que não vão para o SQL final",
      },
      {
        id: "ed-macros-jinja-e-padroes-sql--escrever-macros-reutilizaveis",
        text: "Escrever macros em `macros/`: encapsular padrões repetitivos como conversão padronizada de fuso para `America/Sao_Paulo`, normalização de códigos de porto ou cálculo de faixa térmica com parâmetros claros e valores padrão",
      },
      {
        id: "ed-macros-jinja-e-padroes-sql--pacotes-e-dbt-utils",
        text: "Uso criterioso de pacotes em `packages.yml`: aproveitar macros testadas pela comunidade (como `generate_surrogate_key`, `date_spine` e `star` do `dbt_utils`) fixando intervalos de versão para evitar quebras inesperadas ao rodar `dbt deps`",
      },
      {
        id: "ed-macros-jinja-e-padroes-sql--auditar-sql-compilado",
        text: "Inspeção do SQL compilado (`dbt compile` e `target/compiled/`): toda macro Jinja é expandida para SQL puro antes de ir ao banco; ler o arquivo compilado é a primeira técnica para depurar erros de sintaxe, vírgulas sobrando e desempenho",
      },
      {
        id: "ed-macros-jinja-e-padroes-sql--controle-de-espacos-e-virgulas",
        text: "Boas práticas de geração de SQL em laços: usar `{%- ... -%}` para controlar espaços em branco e `{% if not loop.last %},{% endif %}` para evitar vírgulas finais inválidas em listas geradas dinamicamente",
      },
      {
        id: "ed-macros-jinja-e-padroes-sql--dispatch-entre-motores",
        text: "Portabilidade entre dialetos SQL com `adapter.dispatch`: entender como pacotes escrevem implementações específicas para DuckDB, PostgreSQL ou BigQuery sem duplicar a assinatura da macro nos modelos",
      },
      {
        id: "ed-macros-jinja-e-padroes-sql--operacoes-run-operation",
        text: "Executar macros administrativas com `dbt run-operation`: acionar tarefas utilitárias fora dos modelos (como conceder permissões de leitura em schemas ou limpar tabelas temporárias antigas) de forma versionada",
      },
      {
        id: "ed-macros-jinja-e-padroes-sql--limites-da-abstracao",
        text: "Limites da abstração em Jinja: quando um modelo inteiro vira laços aninhados lendo metadados dinâmicos do banco, a equipe perde clareza e rastreabilidade; regra prática é usar macros para expressões pequenas e manter a estrutura das CTEs explícita em SQL",
      },
    ],
    tools: [
      "dbt Core (`dbt compile`, `dbt deps`, `dbt run-operation`)",
      "Motor de templates Jinja",
      "Pacote `dbt-labs/dbt_utils`",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "dbt Labs: guia oficial de Jinja e macros",
        url: "https://docs.getdbt.com/docs/build/jinja-macros",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "dbt Labs: gerenciamento de pacotes e `packages.yml`",
        url: "https://docs.getdbt.com/docs/build/packages",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Jinja: documentação oficial do motor de templates",
        url: "https://jinja.palletsprojects.com/en/stable/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça ao assistente para simplificar uma macro Jinja complexa que você escreveu ou para comparar a versão com macro contra SQL explícito, avaliando qual das duas seria mais rápida de depurar às três da manhã.",
      prompt:
        "Escrevi esta macro Jinja no dbt para a Rota Verde Fluvial: [cole o código da macro e um exemplo de uso no modelo]. Faça três verificações: (1) mostre exatamente qual SQL puro seria gerado após `dbt compile` para dois argumentos de exemplo, verificando vírgulas e tratamento de `NULL`; (2) aponte se há excesso de abstração que prejudicaria a leitura por alguém novo na equipe; (3) sugira uma forma mais simples ou um equivalente padrão do `dbt_utils` caso exista.",
    },
    challenge:
      "Crie duas macros no seu projeto `dbt-duckdb`: `gerar_chave_fluvial(colunas)` (que trata nulos, concatena com delimitador `|` e gera hash) e `classificar_faixa_termica(coluna_temp)` (que mapeia temperaturas de câmara fria em categorias padronizadas). Use ambas em `fct_despachos`, rode `dbt compile`, inspecione o SQL puro em `target/compiled/` e adicione um `unit_test` provando que a macro trata corretamente valores nulos e limites de faixa.",
    mastery: [
      "Escreve macros Jinja limpas e parametrizadas para eliminar repetição mecânica em modelos SQL",
      "Usa `dbt compile` e lê `target/compiled/` para auditar e depurar o SQL efetivamente enviado ao banco",
      "Integra pacotes de comunidade com versões travadas em `packages.yml` sem reinventar utilitários básicos",
      "Reconhece o limite em que abstração em Jinja piora a manutenção frente a SQL explícito",
    ],
    selfCheck: [
      {
        question:
          "Por que ler o arquivo em `target/compiled/` costuma resolver erros de sintaxe em modelos com Jinja muito mais rápido do que olhar apenas o arquivo fonte?",
        answer:
          "Porque o banco de dados não executa Jinja, mas sim o SQL expandido; no arquivo compilado ficam imediatamente visíveis vírgulas sobrando, nomes de tabela mal montados ou blocos `if` que produziram cláusulas vazias.",
      },
      {
        question:
          "Quando é melhor repetir cinco linhas de SQL explícito em três modelos do que criar uma macro genérica?",
        answer:
          "Quando as regras pertencem a domínios diferentes que podem divergir no futuro ou quando a macro exigiria vários parâmetros condicionais (`if/else`) que esconderiam a lógica real de quem lê o modelo.",
      },
    ],
  }),

  defineTopic("ed-camada-semantica-e-metricas", {
    summary:
      "Como centralizar definições declarativas de métricas, dimensões e entidades em uma camada semântica (como MetricFlow/dbt Semantic Layer e Cube) para eliminar divergência de indicadores entre painéis.",
    why: "Na reunião mensal da Rota Verde Fluvial, o painel financeiro mostrou receita líquida de frete bem diferente do relatório operacional. Os dois liam a mesma `fct_despachos`, mas um excluía despachos cancelados após atracação e o outro não. Quando fórmulas de negócio vivem duplicadas dentro de cada ferramenta de BI e planilha, cada área constrói sua própria verdade. A camada semântica declara cada métrica uma única vez no código e serve o mesmo cálculo para qualquer consumidor.",
    subtopics: [
      {
        id: "ed-camada-semantica-e-metricas--problema-da-divergencia",
        text: "O problema da divergência de métricas: mesmo com tabelas `marts` limpas, regras de filtro padrão, denominadores de taxas e janelas temporais acabam reescritas em ferramentas de BI, planilhas e cadernos, gerando números conflitantes para o mesmo indicador",
      },
      {
        id: "ed-camada-semantica-e-metricas--conceito-camada-semantica",
        text: "Papel da camada semântica na arquitetura: fica entre as tabelas modeladas (camada ouro) e as ferramentas de consumo (BI, planilhas, APIs), traduzindo pedidos de alto nível ('toneladas por bacia no mês') em SQL consistente e governado",
      },
      {
        id: "ed-camada-semantica-e-metricas--modelos-semanticos-e-entidades",
        text: "Blocos declarativos (MetricFlow / dbt Semantic Layer): definir modelos semânticos sobre `marts` especificando entidades (chaves primárias e estrangeiras para junção automática), dimensões (categóricas e temporais com granularidade) e medidas base",
      },
      {
        id: "ed-camada-semantica-e-metricas--tipos-de-metricas",
        text: "Tipos de métricas declarativas: métricas simples (soma/contagem com filtro padrão), derivadas (expressões combinando outras métricas), de razão (`ratio`, garantindo numerador e denominador agregados antes da divisão) e cumulativas (janelas móveis ou acumulado no ano)",
      },
      {
        id: "ed-camada-semantica-e-metricas--governanca-e-versionamento",
        text: "Governança como código: qualquer alteração na definição de 'taxa de avaria térmica' ou 'receita líquida de frete' passa por revisão em Git, tem dono explícito e propaga automaticamente para todos os painéis conectados",
      },
      {
        id: "ed-camada-semantica-e-metricas--alternativas-abertas-cube",
        text: "Alternativas abertas como Cube: além de declarar modelos de dados e métricas em YAML/JS, oferecem camada de pré-agregação e cache para acelerar painéis interativos e APIs analíticas embutidas com controle de acesso por linha",
      },
      {
        id: "ed-camada-semantica-e-metricas--quando-adotar",
        text: "Maturidade antes de adotar: uma camada semântica não conserta tabelas base bagunçadas nem falta de acordo de negócio; primeiro consolide o esquema dimensional e a definição escrita dos indicadores, depois automatize a distribuição única",
      },
    ],
    tools: [
      "dbt Semantic Layer / MetricFlow",
      "Cube (camada semântica aberta)",
      "YAML declarativo versionado em Git",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "dbt Labs: visão geral da dbt Semantic Layer",
        url: "https://docs.getdbt.com/docs/use-dbt-semantic-layer/dbt-sl",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "dbt Labs: definição de métricas no MetricFlow",
        url: "https://docs.getdbt.com/docs/build/metrics-overview",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Cube: introdução à camada semântica aberta",
        url: "https://cube.dev/docs/product/introduction",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Forneça duas consultas SQL conflitantes de áreas diferentes ao assistente e peça que ele destaque exatamente onde as definições divergem, transformando o acordo final em uma especificação declarativa de métrica.",
      prompt:
        "Na Rota Verde Fluvial, o financeiro e a operação calculam 'custo por tonelada transportada' com duas consultas SQL diferentes que geram números distintos: [cole as duas consultas ou regras]. Liste todas as diferenças de filtro, grão e denominador entre elas, proponha uma definição única de métrica de razão em formato declarativo (entidade, dimensão temporal, medidas base e filtros) e indique duas perguntas que eu preciso confirmar com os donos de negócio antes de congelar a fórmula.",
    },
    challenge:
      "Escolha três indicadores da Rota Verde Fluvial (um simples: `toneladas_entregues`, um de razão: `taxa_atraso_fluvial` e um acumulado: `frete_acumulado_30d`). Escreva em um arquivo YAML o modelo semântico no formato do MetricFlow (ou Cube) apontando para `fct_despachos`, documentando entidade primária, dimensão temporal, medidas base e filtros obrigatórios, e escreva o SQL equivalente que a camada semântica deve gerar para cada um.",
    mastery: [
      "Diagnostica como definições duplicadas em ferramentas de BI causam divergência de indicadores mesmo sobre a mesma tabela",
      "Modela entidades, dimensões, medidas base e métricas (simples, razão e cumulativas) em formato declarativo",
      "Explica como métricas de razão evitam o erro clássico de tirar média de percentuais pré-calculados",
      "Avalia quando o estágio da plataforma justifica introduzir uma camada semântica dedicada",
    ],
    selfCheck: [
      {
        question:
          "Se já existe uma camada `marts` bem modelada no dbt, por que ainda ocorrem divergências de números entre painéis?",
        answer:
          "Porque a tabela `marts` entrega o grão detalhado e as colunas base, mas as agregações, filtros de status excluídos, cálculos de razão e janelas temporais ainda são reescritos separadamente dentro de cada ferramenta de BI ou planilha.",
      },
      {
        question:
          "Como uma camada semântica garante o cálculo correto de uma métrica de razão como `custo_por_tonelada` em qualquer nível de agrupamento?",
        answer:
          "Declarando a métrica como razão entre duas medidas aditivas (`SUM(custo_total)` dividido por `SUM(peso_toneladas)`), de modo que o motor sempre agrega numerador e denominador no recorte escolhido antes de efetuar a divisão.",
      },
    ],
  }),
];
