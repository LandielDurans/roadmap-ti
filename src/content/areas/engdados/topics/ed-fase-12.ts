import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const ED_FASE_12: Topic[] = [
  defineTopic("ed-pipelines-para-ml-e-feature-stores", {
    summary:
      "Construir pipelines de engenharia de dados para aprendizado de máquina sem contaminar o treino com informações do futuro: junções temporais point-in-time (`ASOF JOIN`), consistência entre loja offline e online e uso de feature stores abertas como Feast.",
    why: "Um modelo de previsão de atraso fluvial pode atingir métricas excelentes em teste e falhar completamente em produção se a tabela de treino cruzou o despacho com um dado que só ficou disponível horas depois da partida — o chamado vazamento temporal (data leakage). Além disso, calcular uma variável em SQL no treino e reescrevê-la em Python na inferência gera divergência silenciosa (training-serving skew). Pipelines de features resolvem esses dois problemas pela raiz.",
    subtopics: [
      {
        id: "ed-pipelines-para-ml-e-feature-stores--bi-versus-ml",
        text: "Diferença entre dados para BI e dados para ML: o painel costuma querer o estado mais recente corrigido; o treino de ML exige exatamente o retrato que era conhecido no instante exato da previsão",
      },
      {
        id: "ed-pipelines-para-ml-e-feature-stores--vazamento-temporal",
        text: 'Vazamento temporal (temporal data leakage): incluir no conjunto de treino colunas preenchidas depois do evento alvo ou médias globais calculadas sobre o período inteiro faz o modelo "espiar o futuro"',
      },
      {
        id: "ed-pipelines-para-ml-e-feature-stores--point-in-time-e-asof-join",
        text: "Junção temporal point-in-time (`ASOF JOIN` no DuckDB/Spark ou janela temporal sobre SCD Tipo 2): buscar para cada entidade o valor de feature com maior timestamp menor ou igual ao instante do evento",
      },
      {
        id: "ed-pipelines-para-ml-e-feature-stores--training-serving-skew",
        text: "Training-serving skew: divergência entre o cálculo usado para gerar a tabela de treino e o cálculo executado em tempo real na inferência (diferença de fuso, tratamento de nulo, janela ou arredondamento)",
      },
      {
        id: "ed-pipelines-para-ml-e-feature-stores--loja-offline-e-online",
        text: "Arquitetura de uma Feature Store: loja offline (Parquet, Iceberg, BigQuery) para gerar grandes conjuntos históricos de treino e loja online (Redis, DynamoDB, SQLite) para consulta de baixa latência por chave na inferência",
      },
      {
        id: "ed-pipelines-para-ml-e-feature-stores--feast-na-pratica",
        text: "Feature store aberta com Feast: declarar entidades, feature views com TTL e materialização incremental da loja offline para a online compartilhando a mesma definição",
      },
      {
        id: "ed-pipelines-para-ml-e-feature-stores--versionamento-de-datasets-treino",
        text: "Reprodutibilidade de treino: registrar o snapshot exato do Lakehouse (ID do Iceberg/Delta) e a versão do código que gerou cada conjunto de features para conseguir auditar e refazer qualquer modelo",
      },
      {
        id: "ed-pipelines-para-ml-e-feature-stores--quando-adotar-feature-store",
        text: "Quando uma tabela bem modelada basta versus quando uma Feature Store compensa: começar com tabelas SCD2/point-in-time no Lakehouse para modelos em lote e adotar loja online quando há inferência de baixa latência ou reuso por vários times",
      },
    ],
    tools: [
      "Feast (feature store aberta em Python)",
      "DuckDB (`ASOF JOIN`) e Apache Spark para junções point-in-time",
      "Apache Iceberg ou Delta Lake para versionar snapshots de treino",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Feast: documentação oficial de feature store offline e online",
        url: "https://docs.feast.dev/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "DuckDB: sintaxe e exemplos oficiais de ASOF JOIN",
        url: "https://duckdb.org/docs/stable/sql/query_syntax/from#asof-joins",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title:
          "Google Developers: Rules of Machine Learning (engenharia de features e consistência)",
        url: "https://developers.google.com/machine-learning/guides/rules-of-ml",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Mostre à IA as tabelas de entrada e a consulta de montagem do dataset de treino pedindo especificamente uma auditoria de vazamento temporal; depois valide o resultado criando um teste com dois registros separados por 1 minuto.",
      prompt:
        "Audite a consulta de construção de features abaixo procurando vazamento temporal (data leakage) e risco de training-serving skew.\n\nProblema de previsão (sem dado pessoal): [ex.: prever atraso na chegada de embarcações da Rota Verde Fluvial no momento da partida do porto].\nTabelas disponíveis e timestamps: [ex.: `despachos(partida_utc, chegada_real_utc)`, `nivel_rio(porto_id, medido_em_utc, altura_m)`, `dim_embarcacao_scd2(valid_from, valid_to)`].\nConsulta atual:\n```sql\n[cole a consulta SQL de montagem do treino]\n```\n\nAponte:\n1. Cada coluna ou junção que vaza informação posterior a `partida_utc` e como reescrevê-la com `ASOF JOIN` ou filtro temporal estrito.\n2. Quais transformações podem divergir entre treino em lote e inferência online.\n3. Um caso de teste unitário mínimo (3 linhas de entrada) que falharia na consulta com vazamento e passa na versão corrigida.",
    },
    challenge:
      "Com DuckDB em máquina local, crie duas tabelas sintéticas da Rota Verde Fluvial: `partidas` (`viagem_id`, `porto_id`, `partida_utc`) e `boletim_nivel_rio` (`porto_id`, `medido_em_utc`, `nivel_m`, com múltiplas medições por dia, inclusive depois da partida). Escreva uma consulta usando `ASOF JOIN` para associar a cada partida exclusivamente a última medição de nível do rio ocorrida em ou antes de `partida_utc` (com janela máxima de 12 horas). Adicione um teste automatizado em `pytest` provando que uma medição gravada 1 minuto após a partida nunca entra na linha de treino.",
    mastery: [
      "Identifica vazamento temporal em consultas de treino e substitui joins comuns por junções point-in-time (`ASOF JOIN`).",
      "Explica training-serving skew e como definições unificadas de features reduzem divergência entre lote e online.",
      "Diferencia o papel da loja offline e da loja online em uma feature store como o Feast.",
      "Vincula conjuntos de treino a snapshots versionados do Lakehouse para garantir reprodutibilidade.",
    ],
    selfCheck: [
      {
        question:
          "Você montou a tabela de treino de previsão de atraso de embarcações fazendo `LEFT JOIN` da tabela de viagens com a tabela atual de capacidade da embarcação (SCD Tipo 1). Onde está o risco?",
        answer:
          "Se uma embarcação passou por reforma meses depois da viagem antiga e teve a capacidade alterada, o SCD Tipo 1 sobrescreveu o valor passado. O modelo acaba treinando viagens antigas com um atributo que não existia naquela época, distorcendo o aprendizado.",
      },
      {
        question: "O que um `ASOF JOIN` resolve de forma direta em pipelines de ML?",
        answer:
          "Para cada linha da tabela esquerda (por exemplo, um despacho em `partida_utc`), ele encontra a linha mais recente da tabela direita com a mesma chave de entidade cujo timestamp seja menor ou igual ao timestamp da esquerda — evitando tanto o vazamento do futuro quanto a explosão cartesiana de registros.",
      },
      {
        question:
          "Todo projeto de machine learning precisa subir uma Feature Store online desde o primeiro dia?",
        answer:
          "Não. Se o modelo faz previsões em lote (por exemplo, uma vez por dia) e uma única equipe mantém o código, tabelas versionadas no Lakehouse com junções point-in-time resolvem com menos complexidade. A loja online passa a compensar quando há inferência de baixa latência ou múltiplos modelos reutilizando as mesmas features.",
      },
    ],
  }),

  defineTopic("ed-dados-nao-estruturados-para-ia", {
    summary:
      "Projetar pipelines confiáveis de dados não estruturados (PDFs, textos, relatórios técnicos e metadados) para sistemas de IA: ingestão incremental, extração reproduzível, fatiamento (chunking) versionado, linhagem de documentos e remoção por revogação ou LGPD.",
    why: "Sistemas de busca semântica e modelos generativos frequentemente falham por causa do pipeline de dados que os alimenta: documentos duplicados, PDFs mal extraídos, versões antigas de normas convivendo com versões novas e arquivos revogados que continuam sendo citados. Aplicar disciplina de engenharia de dados — idempotência, metadados, linhagem e exclusão propagada — transforma um protótipo frágil em acervo confiável.",
    subtopics: [
      {
        id: "ed-dados-nao-estruturados-para-ia--ingestao-incremental-documentos",
        text: "Ingestão incremental de documentos: controlar estado por hash de conteúdo (SHA-256) e timestamp de modificação para reprocessar apenas arquivos novos ou alterados em vez de refazer o acervo inteiro",
      },
      {
        id: "ed-dados-nao-estruturados-para-ia--extracao-reprodutivel",
        text: "Extração reproduzível de texto e tabelas (PDF, DOCX, HTML): registrar qual extrator e versão produziram o texto limpo, preservar estrutura de seções e separar arquivos corrompidos ou ilegíveis em quarentena",
      },
      {
        id: "ed-dados-nao-estruturados-para-ia--fatiamento-e-metadados",
        text: "Fatiamento (chunking) estruturado com metadados ricos: gerar `chunk_id` determinístico ligado a `doc_id`, versão do documento, seção, página, idioma e nível de permissão de acesso (ACL)",
      },
      {
        id: "ed-dados-nao-estruturados-para-ia--deduplicacao-e-versoes",
        text: "Deduplicação exata e controle de versões vigentes: evitar que três cópias do mesmo manual portuário da Rota Verde Fluvial ou uma norma revogada entupam os resultados recuperados",
      },
      {
        id: "ed-dados-nao-estruturados-para-ia--propagacao-de-exclusao",
        text: "Exclusão propagada e conformidade com LGPD: quando um documento é revogado ou precisa ser removido, propagar a deleção por `doc_id` desde o Lakehouse até todos os chunks e índices derivados",
      },
      {
        id: "ed-dados-nao-estruturados-para-ia--linhagem-documento-chunk",
        text: "Linhagem ponta a ponta de documentos com OpenLineage e tabelas Parquet/Arrow: rastrear exatamente qual arquivo original, versão de parser e regra de fatiamento gerou cada lote entregue ao time de IA",
      },
      {
        id: "ed-dados-nao-estruturados-para-ia--controle-acesso-nos-metadados",
        text: "Preservar permissões de origem nos metadados: carregar etiquetas de classificação e grupos autorizados junto de cada documento para que o sistema de busca nunca exponha anexos restritos a perfis sem acesso",
      },
      {
        id: "ed-dados-nao-estruturados-para-ia--entrega-para-busca-e-ajuste",
        text: "Camadas de saída para consumo de IA: publicar datasets versionados em Parquet/JSONL (chunks limpos, metadados e manifestos de auditoria) separados da lógica de inferência ou prompt",
      },
    ],
    tools: [
      "PyArrow Datasets e Parquet para armazenar textos extraídos e metadados",
      "OpenLineage para rastrear origem, parser e versão dos datasets de documentos",
      "Hash criptográfico (`hashlib`) para detecção de alteração e deduplicação",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Apache Arrow (PyArrow): trabalho com datasets tabulares e metadados em escala",
        url: "https://arrow.apache.org/docs/python/dataset.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OpenLineage: rastreamento de linhagem para pipelines de dados e IA",
        url: "https://openlineage.io/docs/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "AWS Well-Architected: Generative AI Lens (camada de dados e governança)",
        url: "https://docs.aws.amazon.com/wellarchitected/latest/generative-ai-lens/welcome.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para desenhar o esquema de metadados dos chunks e os testes de regressão da extração de documentos, mas valide o pipeline rodando sobre documentos sintéticos reais (incluindo arquivos alterados e removidos).",
      prompt:
        "Projete o contrato de saída em Parquet para um pipeline de dados não estruturados que alimentará um sistema de busca interna.\n\nAcervo (sem dado pessoal): [ex.: boletins operacionais de portos, manuais de câmara fria e procedimentos de segurança da Rota Verde Fluvial em PDF e Markdown].\nFrequência de atualização: [ex.: diária, com documentos frequentemente revisados ou revogados].\n\nEntregue:\n1. Esquema recomendado da tabela de documentos (`prata_documentos`) e da tabela de trechos (`ouro_chunks`), incluindo chaves determinísticas, controle de versão, hash de conteúdo, status vigente/revogado e metadados de permissão.\n2. Algoritmo incremental passo a passo para lidar com arquivo novo, arquivo editado (mesmo caminho, novo hash) e arquivo excluído na origem.\n3. Quatro verificações de qualidade automatizadas antes de publicar o lote de chunks.",
    },
    challenge:
      "Escreva um pipeline local em Python + PyArrow para uma pasta com 10 arquivos Markdown/texto sintéticos simulando manuais operacionais da Rota Verde Fluvial. O pipeline deve: (1) calcular SHA-256 de cada arquivo para processar incrementalmente apenas novos ou modificados, (2) gerar chunks com `chunk_id` determinístico, título de seção, versão e status `ativo`, (3) gravar o resultado em Parquet com manifesto de linhagem e (4) ao apagar ou alterar um dos arquivos e rodar novamente, marcar a versão anterior como revogada/removida sem duplicar chunks inalterados.",
    mastery: [
      "Implementa ingestão incremental de documentos usando hash de conteúdo para evitar reprocessamento desnecessário.",
      "Modela chunks com chaves determinísticas, versão, metadados de seção e classificação de acesso.",
      "Propaga atualizações e exclusões de documentos revogados da origem até as tabelas de consumo.",
      "Separa a responsabilidade do pipeline de dados (extração, limpeza, linhagem) da camada de inferência de IA.",
    ],
    selfCheck: [
      {
        question:
          "Se um manual de operação de câmara fria é atualizado mantendo o mesmo nome de arquivo e o pipeline apenas faz `append` dos novos chunks, qual problema acontece no sistema de IA?",
        answer:
          "Os chunks da regra antiga e os chunks da regra nova passam a coexistir no índice como se ambos fossem válidos. O sistema de busca pode recuperar trechos contraditórios ou responder com o procedimento obsoleto.",
      },
      {
        question:
          "Por que carregar tags de permissão (ACL) junto aos metadados já no pipeline de ingestão de documentos é essencial?",
        answer:
          "Porque uma vez que o texto é extraído e misturado numa tabela única de chunks, perde-se a barreira de pastas do repositório original. Sem metadados de controle de acesso propagados, qualquer usuário que consulta a busca pode receber trechos de documentos restritos.",
      },
      {
        question:
          "Como detectar de forma confiável que um arquivo em um bucket não mudou desde a carga anterior sem confiar apenas na data do sistema de arquivos?",
        answer:
          "Comparando o hash criptográfico (como SHA-256) do conteúdo ou o checksum/ETag validado do objeto armazenado em uma tabela de controle de estado; se o hash é idêntico, o documento não precisa ser reextraído nem refatiado.",
      },
    ],
  }),

  defineTopic("ed-arquitetura-de-plataforma-no-quadro", {
    summary:
      "Conduzir o desenho ponta a ponta de uma plataforma de dados no quadro: levantar requisitos reais, fazer estimativas de ordem de grandeza, escolher componentes justificando trade-offs e formalizar decisões em registros de arquitetura (ADRs).",
    why: "Saber usar Spark, Airflow, dbt e Kafka isoladamente não basta quando chega um problema aberto de negócio: é preciso saber o que perguntar antes de desenhar caixas, calcular se o volume pede DuckDB ou cluster distribuído e deixar registrado por que uma opção foi descartada. O desenho estruturado no quadro e o ADR evitam arquiteturas inchadas e decisões perdidas na memória da equipe.",
    subtopics: [
      {
        id: "ed-arquitetura-de-plataforma-no-quadro--levantamento-de-requisitos",
        text: "Levantamento estruturado antes de desenhar: perguntas de negócio (quem consome, qual decisão toma), requisitos não-funcionais (latência/SLA, volume, crescimento, LGPD, orçamento e tamanho da equipe)",
      },
      {
        id: "ed-arquitetura-de-plataforma-no-quadro--estimativa-ordem-grandeza",
        text: "Estimativa rápida de ordem de grandeza (back-of-the-envelope): converter eventos/segundo ou linhas/dia em GB/dia bruto, GB/mês em Parquet comprimido, taxa de crescimento anual e frequência de leitura",
      },
      {
        id: "ed-arquitetura-de-plataforma-no-quadro--desenho-por-camadas",
        text: "Estrutura ponta a ponta no quadro: origens -> ingestão (lote/CDC/streaming) -> armazenamento (bronze/prata/ouro) -> transformação e modelagem -> orquestração -> qualidade/linhagem/segurança -> consumo",
      },
      {
        id: "ed-arquitetura-de-plataforma-no-quadro--tradeoffs-explicitos",
        text: "Trade-offs explícitos sem dogma: DW gerenciado versus Lakehouse aberto, lote versus streaming, ferramenta gerenciada versus auto-hospedada — sempre pesando custo de infraestrutura contra horas de engenharia",
      },
      {
        id: "ed-arquitetura-de-plataforma-no-quadro--modos-de-falha-no-desenho",
        text: "Projetar pensando em falhas: o que acontece se a origem atrasar, se uma coluna mudar, se o backfill rodar por 6 meses ou se chegar um pedido de exclusão da LGPD",
      },
      {
        id: "ed-arquitetura-de-plataforma-no-quadro--diagramas-c4",
        text: "Comunicação visual limpa com o modelo C4: separar visão de contexto (sistemas e pessoas) de visão de contêineres (motores, bancos, orquestrador e fluxos) sem poluir um único diagrama com detalhes demais",
      },
      {
        id: "ed-arquitetura-de-plataforma-no-quadro--escrever-adr",
        text: "Architecture Decision Records (ADRs): documento curto versionado no Git com contexto, decisão tomada, alternativas consideradas e consequências positivas e negativas",
      },
      {
        id: "ed-arquitetura-de-plataforma-no-quadro--evolucao-por-fases",
        text: "Arquitetura evolutiva em fases: propor o que entregar nas primeiras 4 semanas para gerar valor real e quais pontos de extensão permitem trocar motor ou escala depois sem reescrever tudo",
      },
      {
        id: "ed-arquitetura-de-plataforma-no-quadro--armadilhas-no-quadro",
        text: "Armadilhas clássicas em desenho de plataforma: começar citando ferramentas antes dos requisitos, esquecer governança/LGPD/custo ou propor Kafka + Flink + Spark para 50 MB por dia",
      },
    ],
    tools: [
      "Architecture Decision Records (ADRs) em Markdown no Git",
      "Modelo C4 (Contexto e Contêineres) e Mermaid/Excalidraw",
      "Framework Well-Architected Analytics Lens como checklist de revisão",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "ADR: guia comunitário aberto sobre Architecture Decision Records",
        url: "https://adr.github.io/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "C4 Model: guia oficial para diagramas de arquitetura claros",
        url: "https://c4model.com/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "AWS Well-Architected: Analytics Lens para revisão de arquitetura de dados",
        url: "https://docs.aws.amazon.com/wellarchitected/latest/analytics-lens/welcome.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA como banca crítica para atacar sua proposta de arquitetura (testando custo, falha de origem, LGPD e tamanho de equipe) depois de você já ter feito as contas e o desenho inicial sozinho.",
      prompt:
        "Atue como arquiteto(a) revisor(a) desafiando a proposta de plataforma de dados abaixo.\n\nProblema de negócio (sem dado pessoal): [descreva o caso da Rota Verde Fluvial, origens, SLAs, restrições de equipe e orçamento].\nEstimativas de volume que calculei: [GB/dia bruto, GB/ano em Parquet, taxa de eventos de telemetria].\nArquitetura proposta: [liste as camadas e ferramentas escolhidas].\n\nFaça uma revisão dura e construtiva:\n1. Confira minhas contas de ordem de grandeza e aponte se alguma ferramenta está superdimensionada ou subdimensionada.\n2. Faça 4 perguntas difíceis sobre modos de falha (mudança de esquema, backfill, exclusão LGPD e explosão de custo) que minha proposta ainda não respondeu.\n3. Sugira o esqueleto de 2 ADRs que eu deveria escrever para registrar as decisões mais controversas desse desenho.",
    },
    challenge:
      "Desenhe a arquitetura completa da plataforma de dados da Rota Verde Fluvial atendendo simultaneamente: (a) manifestos diários em PostgreSQL (~50 mil linhas/dia), (b) arquivos CSV de 12 portos parceiros, (c) telemetria de câmaras frias a cada 30 segundos para 80 embarcações com alerta em até 2 minutos e (d) equipe enxuta de 2 engenheiros de dados. Entregue: estimativa de ordem de grandeza (GB/dia e GB/ano), diagrama C4 de contexto e contêineres, plano de evolução em 2 fases e dois ADRs formais (um sobre armazenamento/motor e outro sobre lote versus streaming).",
    mastery: [
      "Levanta requisitos funcionais, de SLA, privacidade e equipe antes de escolher qualquer ferramenta.",
      "Calcula ordens de grandeza de volume diário e anual para dimensionar armazenamento e computação.",
      "Defende trade-offs com clareza considerando custo operacional, lock-in e modos de falha.",
      "Documenta decisões importantes em ADRs concisos e diagramas C4 legíveis.",
    ],
    selfCheck: [
      {
        question:
          "Por que perguntar o tamanho e a experiência da equipe muda completamente a arquitetura recomendada para o mesmo volume de dados?",
        answer:
          "Uma equipe de duas pessoas não consegue operar bem um ecossistema auto-hospedado com Kafka, Flink, Spark, Airflow e catálogo próprio ao mesmo tempo sem viver apagando incêndios. Serviços gerenciados ou ferramentas mais simples (como DuckDB/dbt ou DW gerenciado) trocam pequena margem de flexibilidade por foco na entrega de negócio.",
      },
      {
        question:
          "Em um ADR, por que é obrigatório registrar as alternativas rejeitadas e as consequências negativas da decisão escolhida?",
        answer:
          "Porque meses depois alguém novo na equipe vai perguntar por que não usaram a outra opção. Sem as alternativas e os trade-offs registrados, a equipe corre o risco de reabrir a mesma discussão do zero ou ignorar os limites conhecidos da escolha atual.",
      },
      {
        question:
          "Se um sistema gera 500 eventos por segundo com média de 400 bytes em JSON, qual é a ordem de grandeza de volume bruto por dia?",
        answer:
          "500 eventos/s × 400 bytes dá cerca de 200 KB/s, ou aproximadamente 12 MB/min, ~720 MB/hora e perto de 17 GB/dia em JSON bruto — que comprimido em Parquet cai para poucos gigabytes por dia. Essa conta simples já mostra que o volume anual é totalmente gerenciável sem superdimensionar clusters.",
      },
    ],
  }),

  defineTopic("ed-certificacoes-e-estudo-continuo", {
    summary:
      "Comparar objetivamente os guias oficiais das principais certificações de engenharia de dados (AWS, Google Cloud e Databricks), mapear o que já foi dominado no roadmap e estruturar um plano honesto de estudo contínuo com prática em laboratório.",
    why: "Certificações não substituem projetos reais nem garantem contratação, mas servem como currículo estruturado para consolidar serviços gerenciados de nuvem e validar lacunas técnicas — especialmente em consultorias e empresas reguladas. Comparar os guias oficiais antes de investir tempo evita decorar siglas desconectadas da prática.",
    subtopics: [
      {
        id: "ed-certificacoes-e-estudo-continuo--quando-certificacao-faz-sentido",
        text: "Papel realista de uma certificação na carreira: útil para estruturar estudo de um provedor específico e atender requisitos de parceiros/consultorias; nunca substitui código, SQL forte e experiência prática",
      },
      {
        id: "ed-certificacoes-e-estudo-continuo--aws-dea-c01",
        text: "AWS Certified Data Engineer - Associate (`DEA-C01`): quatro domínios oficiais (ingestão e transformação, gerenciamento de armazenamento, operações e suporte de dados, segurança e governança) cobrindo S3, Glue, EMR, Kinesis, Redshift, Lake Formation e IAM",
      },
      {
        id: "ed-certificacoes-e-estudo-continuo--gcp-professional-data-engineer",
        text: "Google Cloud Professional Data Engineer: foco em desenho de sistemas de dados, ingestão e processamento, armazenamento, preparação para análise e manutenção/automação sobre BigQuery, Pub/Sub, Dataflow, Dataproc, Cloud Composer e Dataplex",
      },
      {
        id: "ed-certificacoes-e-estudo-continuo--databricks-dea",
        text: "Databricks Certified Data Engineer Associate: foco na plataforma Lakehouse, Spark SQL e PySpark, Delta Lake, ingestão incremental (Auto Loader), pipelines declarativos, Unity Catalog e governança de dados",
      },
      {
        id: "ed-certificacoes-e-estudo-continuo--mapa-cobertura-roadmap",
        text: "O que você já domina pelos fundamentos abertos do roadmap (Parquet, Iceberg/Delta, Spark, Kafka, Airflow, dbt, modelagem, LGPD, FinOps) versus o que é específico de cada provedor (nomes de serviços, cotas, IAM e políticas nativas)",
      },
      {
        id: "ed-certificacoes-e-estudo-continuo--metodo-de-estudo-pratico",
        text: "Método de preparação baseado no guia oficial do exame: mapear cada tópico do edital, revisar documentação oficial, construir pequenos laboratórios nos serviços do provedor e usar simulados para diagnosticar pontos fracos",
      },
      {
        id: "ed-certificacoes-e-estudo-continuo--estudo-continuo-sem-fomo",
        text: "Estudo contínuo sustentável sem correr atrás de toda novidade: acompanhar release notes dos projetos centrais (Iceberg, Spark, dbt, Airflow, DuckDB), ler postmortems reais e aprofundar fundamentos de sistemas distribuídos",
      },
    ],
    tools: [
      "Guias oficiais de exame (AWS DEA-C01, GCP Professional Data Engineer, Databricks Associate)",
      "Contas sandbox/free tier dos provedores com alerta de orçamento configurado",
      "Notas de revisão espaçada para conceitos de segurança, governança e serviços",
    ],
    resources: [
      {
        kind: "documentacao",
        title:
          "AWS: página e guia oficial do exame AWS Certified Data Engineer - Associate (DEA-C01)",
        url: "https://aws.amazon.com/certification/certified-data-engineer-associate/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Google Cloud: página e guia oficial do Professional Data Engineer",
        url: "https://cloud.google.com/learn/certification/data-engineer",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Databricks: guia oficial do Databricks Certified Data Engineer Associate",
        url: "https://www.databricks.com/learn/certification/data-engineer-associate",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para gerar questões situacionais inspiradas nos domínios oficiais do exame (exigindo justificativa de por que cada alternativa incorreta falha), sempre conferindo detalhes de serviço direto na documentação oficial do provedor.",
      prompt:
        "Crie um plano diagnóstico de estudo para a certificação [AWS DEA-C01 / Google Cloud Professional Data Engineer / Databricks Data Engineer Associate].\n\nMinha base atual (sem dado pessoal): [liste o que já praticou — ex.: SQL, Python, dbt, Airflow, Spark, Iceberg/Delta, Kafka].\nTempo disponível por semana: [horas/semana] durante [número de semanas].\n\nEntregue:\n1. Mapeamento dos domínios oficiais do guia do exame separando o que é fundamento transferível do que é serviço específico do provedor.\n2. Cinco perguntas situacionais no estilo do exame (cenário -> 4 opções -> gabarito explicando por que as outras 3 estão erradas), sem inventar nomes de recursos.\n3. Um roteiro enxuto de 4 laboratórios práticos curtos para fixar os serviços com maior peso no guia oficial.",
    },
    challenge:
      "Escolha uma das três certificações oficiais (AWS DEA-C01, GCP Professional Data Engineer ou Databricks Data Engineer Associate) de acordo com o ecossistema em que deseja atuar. Baixe ou leia o guia oficial do exame, crie uma tabela de autoavaliação em Markdown mapeando cada subdomínio do guia contra os tópicos que você já concluiu neste roadmap, marque suas 5 maiores lacunas específicas do provedor e escreva um plano realista de 4 semanas combinando leitura da documentação oficial e laboratórios práticos.",
    mastery: [
      "Compara o foco de AWS DEA-C01, GCP Professional Data Engineer e Databricks Associate a partir dos guias oficiais.",
      "Separa fundamentos abertos já dominados dos serviços específicos de cada nuvem que exigem estudo dirigido.",
      "Monta um plano de estudo orientado pelo edital oficial e por laboratórios práticos em vez de decoreba.",
      "Mantém rotina sustentável de atualização acompanhando especificações e notas de versão das ferramentas centrais.",
    ],
    selfCheck: [
      {
        question:
          "Por que estudar pelos fundamentos abertos (Parquet, Iceberg/Delta, SQL analítico, orquestração, IAM) antes de focar numa certificação de nuvem reduz muito o tempo de preparo?",
        answer:
          "Porque a maior parte das questões situacionais testa se você sabe escolher padrão de ingestão, particionamento, formato colunar, idempotência e controle de acesso. Os serviços de cada nuvem (Glue, Dataflow, BigQuery, Redshift, Unity Catalog) são implementações gerenciadas desses mesmos conceitos.",
      },
      {
        question:
          "Se você tem tempo limitado para conseguir a primeira vaga como júnior, vale mais investir 8 semanas em uma certificação ou em um projeto prático reproduzível no GitHub?",
        answer:
          "Em geral, um projeto prático bem construído e reproduzível — somado a domínio sólido de SQL e Python — pesa mais nas etapas técnicas porque demonstra capacidade real de resolver problemas. A certificação entra melhor como complemento direcionado quando você já tem a base prática ou mira vagas que a exigem explicitamente.",
      },
      {
        question: "Qual o principal cuidado ao estudar com simulados de certificação?",
        answer:
          "Nunca memorizar o gabarito da pergunta. O valor do simulado está em explicar por que cada alternativa incorreta viola algum requisito do cenário (latência, custo, segurança ou limite do serviço) e conferir o comportamento real na documentação oficial.",
      },
    ],
  }),

  defineTopic("ed-portfolio-e-entrevista-de-engdados", {
    summary:
      "Transformar o aprendizado em evidência verificável: construir um portfólio de engenharia de dados reproduzível com um comando, documentação clara de arquitetura e métricas, e treinar as quatro rodadas clássicas de entrevista técnica.",
    why: "Muitos repositórios de estudo falham em convencer avaliadores porque são apenas notebooks soltos sem instruções de execução, sem testes e sem explicar o porquê das decisões. Da mesma forma, pessoas tecnicamente fortes travam em entrevistas por não treinarem SQL analítico em voz alta, modelagem dimensional no quadro e relato estruturado de incidentes.",
    subtopics: [
      {
        id: "ed-portfolio-e-entrevista-de-engdados--repositorio-reproduzivel",
        text: "Portfólio que roda de verdade: projeto completo da Rota Verde Fluvial que sobe com `docker compose up`, inclui dados sintéticos de exemplo, testes automatizados (`pytest` e `dbt test`) e CI verde no GitHub Actions",
      },
      {
        id: "ed-portfolio-e-entrevista-de-engdados--readme-que-convence",
        text: "README orientado a quem avalia (seguindo princípios do Diátaxis): problema resolvido, diagrama de arquitetura, como executar em 3 comandos, decisões de trade-off (ADRs) e evidências medidas (tempo, volume e poda de partição)",
      },
      {
        id: "ed-portfolio-e-entrevista-de-engdados--rodada-sql-analitico",
        text: "Rodada de SQL ao vivo: esclarecer grão e chaves antes de digitar, resolver deduplicação com `ROW_NUMBER()`, janelas móveis, reconciliação com anti-join e checar fan-out e nulos em voz alta",
      },
      {
        id: "ed-portfolio-e-entrevista-de-engdados--rodada-python-de-dados",
        text: "Rodada de Python para engenharia de dados: manipulação de CSV/JSONL com memória limitada (geradores), uso de `Decimal`, tratamento de fusos UTC, testes de casos de borda e complexidade de estruturas",
      },
      {
        id: "ed-portfolio-e-entrevista-de-engdados--rodada-modelagem-dimensional",
        text: "Rodada de modelagem no quadro: declarar o grão da tabela fato, escolher dimensões conformadas e SCD Tipo 2, evitar métricas ambíguas e validar respondendo 3 perguntas de negócio com SQL sobre o modelo proposto",
      },
      {
        id: "ed-portfolio-e-entrevista-de-engdados--rodada-arquitetura-e-incidentes",
        text: "Rodada de arquitetura e resposta a incidentes: estruturar a conversa por requisitos -> estimativa -> componentes -> falhas/monitoramento -> custo, e relatar um caso real ou de laboratório explicando triagem, mitigação e prevenção",
      },
      {
        id: "ed-portfolio-e-entrevista-de-engdados--comunicacao-de-tradeoffs",
        text: "Comunicação técnica em entrevista: verbalizar suposições, admitir honestamente quando não conhece uma ferramenta específica e conectar a resposta aos princípios que já domina",
      },
      {
        id: "ed-portfolio-e-entrevista-de-engdados--revisao-final-higiene-repo",
        text: "Higiene final do portfólio público: zero credenciais ou dados pessoais reais, histórico de commits limpo e legível, licença clara e problemas conhecidos documentados com transparência",
      },
    ],
    tools: [
      "GitHub (repositório público com GitHub Actions e README estruturado)",
      "Docker Compose para reprodução local em um comando",
      "Cronômetro para treinar rodadas cronometradas de SQL, Python e desenho",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Diátaxis: framework aberto para organizar documentação técnica clara",
        url: "https://diataxis.fr/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "GitHub Docs: guia oficial para escrever bons arquivos README",
        url: "https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-readmes",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "ADR: como documentar decisões de arquitetura no portfólio",
        url: "https://adr.github.io/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA como entrevistador técnico rigoroso em rodadas cronometradas de SQL, modelagem e incidentes — pedindo feedback específico sobre clareza, casos de borda esquecidos e trade-offs, sem aceitar elogios genéricos.",
      prompt:
        "Conduza uma entrevista técnica simulada de engenharia de dados comigo, uma pergunta por vez.\n\nNível alvo: [Júnior / Pleno / Analytics Engineer].\nFoco desta rodada: [SQL analítico com janelas / Python de pipelines / Modelagem dimensional / Arquitetura e incidente de dados].\nDomínio de exemplo (sem dado pessoal): [Rota Verde Fluvial ou logística/e-commerce sintético].\n\nRegras da simulação:\n1. Comece apresentando apenas o enunciado e o esquema mínimo; espere eu fazer perguntas de esclarecimento antes de revelar detalhes ocultos.\n2. Só avance para a próxima etapa após minha resposta.\n3. Ao final, entregue uma avaliação direta listando: o que foi sólido, quais casos de borda deixei passar (nulos, duplicatas, fuso, idempotência, custo) e exatamente o que treinar novamente.",
    },
    challenge:
      "Consolide seu projeto principal da Rota Verde Fluvial em um repositório público limpo que qualquer avaliador consiga rodar localmente com `docker compose up` sobre dados sintéticos, incluindo README com diagrama C4, dois ADRs, suíte de testes passando no GitHub Actions e uma seção de evidências medidas (tempo de execução, poda de partição e teste de idempotência). Em seguida, faça uma simulação cronometrada de 45 minutos cobrindo 2 questões de SQL com janelas e 1 exercício de modelagem dimensional, anotando os pontos em que hesitou para revisar.",
    mastery: [
      "Entrega um repositório de dados reproduzível com dados sintéticos, testes automatizados, CI e documentação clara.",
      "Resolve exercícios de SQL analítico e Python em voz alta validando grão, nulos, empates e idempotência.",
      "Modela um esquema dimensional no quadro e comprova que ele responde às perguntas de negócio sem fan-out.",
      "Relata decisões de arquitetura e incidentes de dados com estrutura clara de causa, mitigação e prevenção.",
    ],
    selfCheck: [
      {
        question:
          "Por que um único projeto ponta a ponta reproduzível com testes, CI e ADRs costuma impressionar mais do que dez repositórios pequenos com notebooks soltos?",
        answer:
          "Porque demonstra maturidade de engenharia próxima do trabalho real: controle de versão limpo, automação, testes, tratamento de erros, clareza de arquitetura e preocupação com quem vai operar e manter o pipeline depois.",
      },
      {
        question:
          "Em uma entrevista ao vivo de SQL analítico, o que você deve confirmar antes de escrever a primeira linha do `SELECT`?",
        answer:
          "O grão de cada tabela envolvida, quais colunas formam a chave única, se podem existir nulos ou duplicatas na chave de junção, qual fuso horário define o recorte de datas e como tratar empates em ordenações.",
      },
      {
        question:
          "Ao apresentar um projeto de portfólio, por que mostrar um erro que você encontrou e corrigiu (como um skew no Spark ou um fan-out em `JOIN`) ajuda na entrevista?",
        answer:
          "Porque mostra como você diagnostica problemas reais usando evidências (planos de execução, métricas, reconciliação) em vez de apenas seguir um tutorial onde tudo funciona de primeira.",
      },
    ],
  }),
];
