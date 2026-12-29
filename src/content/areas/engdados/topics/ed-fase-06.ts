import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const ED_FASE_06: Topic[] = [
  defineTopic("ed-por-que-orquestrar", {
    summary:
      "Por que agendadores simples como `cron` não sustentam plataformas de dados com múltiplas etapas, e como orquestradores usam grafos de dependência (DAGs), retentativas, alertas e histórico de execuções.",
    why: "No começo da Rota Verde Fluvial, três entradas no `cron` rodavam em horários escalonados: extração às 02:00, limpeza às 02:30 e dbt às 03:00. Num dia em que a API de nível dos rios atrasou quarenta minutos, a limpeza rodou sobre o arquivo incompleto de ontem, o dbt publicou um fechamento vazio e ninguém soube até a diretoria reclamar às nove da manhã. Orquestração substitui palpites de relógio por dependências explícitas, retentativas controladas e visibilidade.",
    subtopics: [
      {
        id: "ed-por-que-orquestrar--limites-do-cron",
        text: "Limites práticos do `cron` em pipelines de dados: não entende dependência entre etapas, não impede que a tarefa seguinte rode quando a anterior falha ou atrasa, não registra histórico centralizado de logs nem facilita reprocessar datas antigas",
      },
      {
        id: "ed-por-que-orquestrar--grafo-de-dependencias-dag",
        text: "Conceito de DAG (Directed Acyclic Graph, Grafo Acíclico Dirigido): cada nó é uma tarefa ou ativo e cada seta é uma dependência obrigatória; ser acíclico garante que nenhuma tarefa espera por si mesma direta ou indiretamente",
      },
      {
        id: "ed-por-que-orquestrar--retentativas-e-backoff",
        text: "Retentativas automáticas com espera crescente (backoff): distinguir falhas transitórias de rede ou limite de taxa (que merecem novas tentativas) de erros de código ou contrato de esquema (que devem falhar rápido e acionar alerta)",
      },
      {
        id: "ed-por-que-orquestrar--dependencias-externas",
        text: "Dependências externas e janelas de chegada: esperar que um arquivo de manifesto chegue ao bucket ou que outra equipe conclua uma tabela antes de disparar o restante do grafo, em vez de adivinhar um horário fixo",
      },
      {
        id: "ed-por-que-orquestrar--idempotencia-como-pre-requisito",
        text: "Idempotência como base da orquestração: um orquestrador só pode tentar de novo com segurança se reexecutar a mesma tarefa para a mesma data produzir exatamente o mesmo estado final sem duplicar registros",
      },
      {
        id: "ed-por-que-orquestrar--visibilidade-e-auditoria",
        text: "Visibilidade operacional: painel centralizado mostrando quais tarefas estão rodando, tempo histórico de duração, logs capturados por tentativa e quem disparou manualmente um reprocessamento",
      },
      {
        id: "ed-por-que-orquestrar--sla-e-alertas-acionaveis",
        text: "Acordos de nível de serviço (SLA, Service Level Agreement) e alertas: avisar a equipe quando uma entrega crítica passa do horário combinado (por exemplo, fechamento fluvial após 06:30) ou falha definitivamente, evitando tanto silêncio quanto excesso de alarmes",
      },
      {
        id: "ed-por-que-orquestrar--panorama-ferramentas",
        text: "Panorama de orquestradores abertos: Apache Airflow (foco em tarefas e ecossistema amplo), Dagster (foco em ativos de dados e testabilidade local) e Prefect (fluxos Python dinâmicos com baixa fricção inicial)",
      },
    ],
    tools: ["Apache Airflow", "Dagster", "Prefect"],
    resources: [
      {
        kind: "documentacao",
        title: "Apache Airflow: conceitos centrais de DAGs",
        url: "https://airflow.apache.org/docs/apache-airflow/stable/core-concepts/dags.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Dagster: conceitos essenciais de orquestração",
        url: "https://docs.dagster.io/getting-started/concepts",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Prefect: introdução à orquestração de fluxos em Python",
        url: "https://docs.prefect.io/v3/get-started/index",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Descreva seus scripts agendados atuais para o assistente e peça que ele simule três modos de falha em cadeia (atraso na origem, erro no meio e reexecução manual) para revelar onde a falta de orquestração quebraria a entrega.",
      prompt:
        "Tenho quatro jobs da Rota Verde Fluvial hoje disparados por horário fixo no `cron`: [liste cada job, horário, entrada, saída e duração média]. Desenhe o DAG equivalente em texto indicando dependências paralelas e sequenciais, defina a política de retentativa e backoff adequada para cada nó (separando falhas transitórias de erros de dados) e descreva três cenários de atraso ou falha parcial em que o `cron` publicaria dados incorretos enquanto o orquestrador protegeria os consumidores.",
    },
    challenge:
      "Pegue um fluxo de quatro etapas da Rota Verde Fluvial (extrair API de nível do rio, extrair manifestos do PostgreSQL, rodar transformação `dbt build` e publicar resumo diário). Desenhe o DAG com dependências explícitas, defina tempo limite (timeout), número de retentativas e regra de alerta para cada etapa, e documente por escrito o que acontece se apenas a API de nível do rio ficar fora do ar por 20 minutos.",
    mastery: [
      "Aponta falhas concretas de agendamentos baseados apenas em relógio (`cron`) diante de atrasos e falhas parciais",
      "Modela um pipeline como grafo acíclico dirigido separando etapas paralelas e sequenciais",
      "Define políticas de retentativa, timeout e alertas coerentes com a natureza transitória ou permanente de cada erro",
      "Explica por que idempotência das tarefas é pré-requisito para retentativas automáticas seguras",
    ],
    selfCheck: [
      {
        question:
          "Se a tarefa de carga já possui retentativa automática configurada no orquestrador, o que pode dar errado se ela usar `INSERT` simples sem limpeza prévia?",
        answer:
          "Se a primeira tentativa falhar depois de gravar metade das linhas (por exemplo, queda de rede no final), a segunda tentativa inserirá tudo de novo e duplicará silenciosamente os registros já gravados.",
      },
      {
        question:
          "Por que erros de validação de esquema não devem ter cinco retentativas espaçadas antes de alertar a equipe?",
        answer:
          "Porque uma coluna removida ou um tipo incompatível no arquivo da origem não se resolve sozinho com o tempo; repetir várias vezes só atrasa o alerta e consome recursos sem chance de sucesso.",
      },
    ],
  }),

  defineTopic("ed-empacotamento-de-jobs-em-conteiner", {
    summary:
      "Como empacotar scripts Python e projetos dbt em imagens de contêiner enxutas com dependências travadas, configuração por variáveis de ambiente e separação rigorosa entre código e dados.",
    why: "O script de ingestão da Rota Verde Fluvial rodava perfeitamente no notebook de desenvolvimento, mas falhou no servidor do orquestrador porque a versão do `pyarrow` instalada lá era outra e faltava uma biblioteca do sistema para conectar ao PostgreSQL. Empacotar cada job em contêiner garante o mesmo ambiente exato da bancada local até a produção e impede que conflitos de pacotes entre pipelines derrubem o orquestrador.",
    subtopics: [
      {
        id: "ed-empacotamento-de-jobs-em-conteiner--isolamento-de-dependencias",
        text: "Por que isolar cada job de dados em sua própria imagem: evita conflito de dependências (por exemplo, `dbt-core` exigindo uma versão de pacote incompatível com um conector de API) e torna a execução reproduzível em qualquer máquina",
      },
      {
        id: "ed-empacotamento-de-jobs-em-conteiner--dockerfile-enxuto",
        text: "Escrever um `Dockerfile` limpo para Python e dbt: partir de imagem base mínima (`python:3.12-slim`), ordenar camadas do que muda menos (dependências) para o que muda mais (código do job) para aproveitar o cache de build e usar `.dockerignore`",
      },
      {
        id: "ed-empacotamento-de-jobs-em-conteiner--versoes-travadas",
        text: "Fixação determinística de versões: travar dependências com arquivo de lock ou `requirements.txt` fixado em vez de pacotes sem versão, impedindo que uma nova versão lançada de madrugada quebre o build de produção",
      },
      {
        id: "ed-empacotamento-de-jobs-em-conteiner--usuario-nao-root",
        text: "Princípio do menor privilégio no contêiner: criar e executar o job com um usuário sem privilégios administrativos (`USER`), reduzindo impacto caso uma biblioteca externa tenha vulnerabilidade",
      },
      {
        id: "ed-empacotamento-de-jobs-em-conteiner--configuracao-e-segredos",
        text: "Injeção de configuração e credenciais em tempo de execução: nunca copiar arquivos `.env` ou chaves privadas para dentro da imagem (`COPY`); passar parâmetros por variáveis de ambiente ou arquivos montados em tempo de execução pelo orquestrador",
      },
      {
        id: "ed-empacotamento-de-jobs-em-conteiner--separacao-imagem-e-dados",
        text: "Separação entre imagem imutável e dados persistentes: a imagem contém apenas código e bibliotecas; arquivos de entrada, saída e bancos locais são montados via volumes ou lidos de armazenamento de objetos (como MinIO/S3)",
      },
      {
        id: "ed-empacotamento-de-jobs-em-conteiner--docker-compose-laboratorio",
        text: "Laboratório local com Docker Compose: subir juntos o PostgreSQL de origem (com `-e POSTGRES_HOST_AUTH_METHOD=trust` em `127.0.0.1` no ambiente de estudo), o MinIO e o contêiner do job em uma rede interna reproduzível",
      },
      {
        id: "ed-empacotamento-de-jobs-em-conteiner--saude-logs-e-codigos-de-saida",
        text: "Contrato de execução do contêiner com o orquestrador: enviar logs estruturados para `stdout`/`stderr` sem buffer (`PYTHONUNBUFFERED=1`) e encerrar com código de saída zero no sucesso e diferente de zero em qualquer falha",
      },
    ],
    tools: [
      "Docker Engine / Docker Desktop",
      "Docker Compose",
      "Python (`pyproject.toml` / lockfile) e dbt Core",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Docker: visão geral de contêineres e imagens",
        url: "https://docs.docker.com/get-started/overview/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Docker: boas práticas para escrever Dockerfiles enxutos e seguros",
        url: "https://docs.docker.com/build/building/best-practices/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Docker Compose: documentação oficial para ambientes multi-serviço",
        url: "https://docs.docker.com/compose/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Entregue seu `Dockerfile` e `.dockerignore` ao assistente para auditar tamanho da imagem, ordem de cache, vazamento acidental de credenciais ou dados brutos e comportamento de código de saída.",
      prompt:
        "Revise este `Dockerfile` e este `compose.yaml` que empacotam um job Python + dbt da Rota Verde Fluvial: [cole os dois arquivos sem nenhum segredo real]. Aponte: (1) problemas na ordem das camadas que invalidam o cache de dependências a cada edição de código; (2) risco de copiar arquivos de dados ou credenciais para dentro da imagem; (3) se o processo roda como root ou sem `PYTHONUNBUFFERED=1`; (4) proponha a versão corrigida explicando cada mudança.",
    },
    challenge:
      "Empacote um job de limpeza de despachos da Rota Verde Fluvial em um `Dockerfile` multi-stage ou `slim` rodando com usuário não-root e dependências travadas. Crie um `compose.yaml` com um PostgreSQL local (restrito a `127.0.0.1` com `POSTGRES_HOST_AUTH_METHOD=trust`) e o serviço do job lendo o caminho da data por argumento de linha de comando, e valide que o contêiner retorna código 0 no sucesso e código 1 quando recebe um CSV corrompido.",
    mastery: [
      "Escreve Dockerfiles otimizados para cache de dependências e com usuário não-root para pipelines Python e dbt",
      "Mantém credenciais, parâmetros de ambiente e dados brutos completamente fora das camadas da imagem",
      "Sobe um laboratório local reproduzível com Docker Compose conectando banco, armazenamento e job",
      "Garante logs sem buffer em `stdout`/`stderr` e códigos de saída corretos para integração com orquestradores",
    ],
    selfCheck: [
      {
        question:
          "Por que copiar primeiro o arquivo de dependências (`pyproject.toml` / lockfile), instalar pacotes e só depois copiar o código-fonte do pipeline?",
        answer:
          "Porque o Docker reutiliza o cache das camadas que não mudaram; assim, alterar uma linha de um script SQL ou Python não força baixar e reinstalar todas as bibliotecas a cada build.",
      },
      {
        question:
          "Se você apagar um arquivo de credenciais no comando `RUN rm .env` dentro do mesmo `Dockerfile` depois de tê-lo copiado, a imagem fica segura?",
        answer:
          "Não. Cada instrução cria uma camada imutável na imagem; quem inspecionar as camadas anteriores ainda recupera o arquivo original. Credenciais jamais devem entrar no contexto de build.",
      },
    ],
  }),

  defineTopic("ed-airflow-fundamentos", {
    summary:
      "Arquitetura prática do Apache Airflow, escrita de DAGs com TaskFlow API, escolha de operadores, uso correto do intervalo lógico (`data_interval_start`/`end`) e boas práticas de conexões e XComs.",
    why: "Apache Airflow é amplamente usado para coordenar plataformas de dados, mas erros clássicos de iniciantes — como colocar consultas pesadas no topo do arquivo do DAG, transferir DataFrames inteiros via XCom ou usar `datetime.now()` dentro da tarefa — travam o agendador e quebram reprocessamentos. Dominar seus fundamentos evita transformar o orquestrador no principal ponto de falha da Rota Verde Fluvial.",
    subtopics: [
      {
        id: "ed-airflow-fundamentos--arquitetura-componentes",
        text: "Arquitetura do Airflow: Scheduler (lê arquivos de DAG e agenda execuções), Workers (executam as tarefas), Webserver/API (interface e consultas), Triggerer (tarefas assíncronas) e Metadata Database (guarda estado de execuções, conexões e XComs)",
      },
      {
        id: "ed-airflow-fundamentos--parsing-do-dag",
        text: "Regra de ouro do arquivo de DAG: o Scheduler analisa os arquivos Python periodicamente; chamadas a bancos, APIs ou leitura de arquivos pesados no nível superior do módulo atrasam todo o agendador e devem ficar apenas dentro do corpo da tarefa",
      },
      {
        id: "ed-airflow-fundamentos--taskflow-api",
        text: "TaskFlow API com decoradores `@dag` e `@task`: forma moderna e legível de declarar fluxos em Python passando valores leves entre funções sem boilerplate excessivo de `PythonOperator` manual",
      },
      {
        id: "ed-airflow-fundamentos--operadores-classicos",
        text: "Escolha de operadores: `PythonOperator` / `@task` para lógica leve, `BashOperator` para CLIs simples e `DockerOperator` / `KubernetesPodOperator` para isolar jobs pesados (como dbt ou Spark) em contêineres próprios sem poluir o ambiente do Airflow",
      },
      {
        id: "ed-airflow-fundamentos--intervalo-logico",
        text: "Intervalo lógico (`data_interval_start` e `data_interval_end`): uma execução diária agendada para cobrir 10 de abril só roda após o fim do intervalo (início de 11 de abril), garantindo que todos os eventos do dia 10 já ocorreram",
      },
      {
        id: "ed-airflow-fundamentos--conexoes-e-variaveis",
        text: "Conexões (`Connections`) e Variáveis (`Variables`): armazenar endereços e credenciais em backends de segredos ou conexões gerenciadas, e acessar variáveis apenas dentro das tarefas (ou via templates Jinja `{{ var.value... }}`) para não consultar o banco de metadados durante o parsing",
      },
      {
        id: "ed-airflow-fundamentos--xcoms-e-seu-limite",
        text: "XComs (Cross-Communications): servem para passar pequenos metadados entre tarefas (como caminho `s3://...` do Parquet gerado ou contagem de linhas), nunca arquivos ou DataFrames grandes, pois tudo vai gravado no banco de metadados do Airflow",
      },
      {
        id: "ed-airflow-fundamentos--templates-jinja-airflow",
        text: "Templates Jinja em operadores (`ds`, `data_interval_start`, `params`): injetar a data lógica formatada em comandos e SQLs para que cada execução saiba exatamente qual partição ler e gravar",
      },
      {
        id: "ed-airflow-fundamentos--airflow-como-coordenador",
        text: "Airflow coordena, não processa big data: manter os workers leves disparando computação em motores dedicados (DuckDB em contêiner, BigQuery, Spark, dbt) evita quedas de memória no orquestrador",
      },
    ],
    tools: [
      "Apache Airflow (TaskFlow API, DockerOperator)",
      "Docker Compose para Airflow local",
      "Jinja templates de contexto do Airflow",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Apache Airflow: visão geral de arquitetura e componentes",
        url: "https://airflow.apache.org/docs/apache-airflow/stable/core-concepts/overview.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Apache Airflow: tutorial oficial da TaskFlow API",
        url: "https://airflow.apache.org/docs/apache-airflow/stable/tutorial/taskflow.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Apache Airflow: documentação oficial de XComs e limites de uso",
        url: "https://airflow.apache.org/docs/apache-airflow/stable/core-concepts/xcoms.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Cole o código de um DAG seu no assistente e peça uma revisão focada nos quatro antipadrões clássicos do Airflow: código pesado no top-level, dados grandes no XCom, uso de relógio local em vez de intervalo lógico e mistura de dependências no worker.",
      prompt:
        "Audite este arquivo de DAG do Apache Airflow escrito para a Rota Verde Fluvial: [cole o código Python do DAG]. Verifique rigorosamente: (1) se há qualquer chamada externa ou leitura de `Variable.get()` fora do corpo das tarefas; (2) se alguma tarefa retorna dados volumosos via XCom em vez de retornar apenas o caminho do objeto gravado; (3) se o intervalo lógico (`data_interval_start`/`end`) está sendo usado corretamente; (4) sugira onde trocar `@task` por `DockerOperator` se o job tiver dependências pesadas.",
    },
    challenge:
      "Suba o Apache Airflow localmente via Docker Compose e crie um DAG `ed_rota_verde_diario` usando TaskFlow API com três etapas: `extrair_manifestos` (gera um arquivo JSONL sintético para a partição `{{ ds }}` em um volume compartilhado e retorna apenas o caminho do arquivo via XCom), `validar_e_converter_parquet` (lê o caminho recebido e grava em Parquet) e `resumir_carga` (registra contagem e total de toneladas). Dispare manualmente e inspecione os logs e XComs na interface web.",
    mastery: [
      "Explica o papel de Scheduler, Workers, Triggerer, Webserver e Metadata Database na arquitetura do Airflow",
      "Escreve DAGs limpos com TaskFlow API sem código pesado no nível superior do arquivo",
      "Usa `data_interval_start`/`end` e templates Jinja corretamente em vez de depender do relógio da máquina",
      "Passa apenas referências leves via XCom e delega processamento pesado para contêineres ou motores externos",
    ],
    selfCheck: [
      {
        question:
          "Por que retornar um DataFrame com 200 mil linhas de uma função `@task` no Airflow é uma má prática?",
        answer:
          "Porque o valor de retorno é serializado e salvo como XCom no banco de metadados do Airflow, o que infla o banco, deixa a interface lenta e pode estourar limites de memória ou tamanho de coluna. O correto é gravar o resultado em armazenamento de objetos ou tabela temporária e passar apenas o URI no XCom.",
      },
      {
        question:
          "Um DAG diário tem `data_interval_start = 2026-04-10` e `data_interval_end = 2026-04-11`. Em que momento ele realmente começa a executar?",
        answer:
          "Logo após `2026-04-11 00:00` UTC, no final do intervalo lógico, porque só então o dia 10 de abril inteiro terminou e todos os dados daquele período estão completos para processamento.",
      },
    ],
  }),

  defineTopic("ed-pipelines-idempotentes-e-backfill", {
    summary:
      "Como parametrizar pipelines exclusivamente pela data lógica para reexecutar semanas ou meses de histórico (backfill) sem duplicar linhas, sem contaminar o presente e sem derrubar os sistemas de origem.",
    why: "Dois meses depois de colocar o pipeline da Rota Verde Fluvial no ar, descobre-se um erro de conversão de unidade na balança do porto `PRT-SAN` que afetou sessenta dias de despachos. Se o código usava `date.today()` e apenas dava `INSERT` no destino, reprocessar esses sessenta dias vira um pesadelo manual. Pipelines parametrizados por intervalo lógico e desenhados para backfill permitem corrigir o histórico inteiro com um comando controlado.",
    subtopics: [
      {
        id: "ed-pipelines-idempotentes-e-backfill--nunca-usar-relogio-atual",
        text: "Parametrização estrita pela data lógica: jamais usar `datetime.now()` ou `CURRENT_DATE` para filtrar a origem ou nomear a partição de saída; toda tarefa deve receber `interval_start` e `interval_end` como argumentos explícitos",
      },
      {
        id: "ed-pipelines-idempotentes-e-backfill--idempotencia-por-particao",
        text: "Idempotência por partição no destino: substituir atomicamente a partição da data lógica (via `insert_overwrite`, `DELETE` + `INSERT` em transação ou reescrita de prefixo versionado) garante que rodar o dia 15 três vezes deixe exatamente o mesmo resultado",
      },
      {
        id: "ed-pipelines-idempotentes-e-backfill--catchup-e-backfill",
        text: "Diferença entre `catchup` automático e comando explícito de backfill: manter `catchup=False` por padrão evita tempestade acidental de centenas de execuções ao publicar um DAG com `start_date` antigo; usar o comando de backfill apenas de forma planejada",
      },
      {
        id: "ed-pipelines-idempotentes-e-backfill--protecao-da-origem",
        text: "Proteger bancos e APIs de origem durante backfill: reprocessar noventa dias em paralelo sem limite pode derrubar o PostgreSQL de produção ou estourar cota de API; limitar `max_active_runs`, usar pools dedicados e preferir reler da camada bronze imutável",
      },
      {
        id: "ed-pipelines-idempotentes-e-backfill--backfill-da-bronze-versus-origem",
        text: "Reprocessar a partir da camada bronze versus reextrair da origem: quando o erro foi na regra de transformação, o backfill lê da bronze no object storage sem tocar o banco transacional; só volte à origem quando o dado bruto em si foi perdido ou corrompido",
      },
      {
        id: "ed-pipelines-idempotentes-e-backfill--estado-mutavel-e-armadilhas",
        text: "Armadilha do estado mutável na origem: se a tabela operacional sobrescreveu o status de um despacho há trinta dias e você reextrair da origem hoje, o backfill de dois meses atrás verá o estado atual e não o estado daquela época — por isso snapshots e bronze imutável são essenciais",
      },
      {
        id: "ed-pipelines-idempotentes-e-backfill--dependencia-entre-dias",
        text: "Pipelines com dependência sequencial (`depends_on_past`): quando o cálculo do dia D depende do saldo fechado do dia D-1 (como estoque acumulado), o backfill precisa rodar em ordem cronológica estrita (`max_active_runs=1`) em vez de em paralelo",
      },
      {
        id: "ed-pipelines-idempotentes-e-backfill--validacao-pos-backfill",
        text: "Reconciliação obrigatória após backfill: comparar contagem de linhas, somas de controle e ausência de duplicatas antes e depois nas datas afetadas, registrando em log o intervalo reprocessado",
      },
      {
        id: "ed-pipelines-idempotentes-e-backfill--comunicacao-aos-consumidores",
        text: "Avisar consumidores sobre mudanças retroativas: reprocessar meses fechados altera números que já foram apresentados em relatórios anteriores; comunicar janela afetada e motivo evita desconfiança nos painéis",
      },
    ],
    tools: [
      "Apache Airflow (`backfill`, `max_active_runs`, `depends_on_past`)",
      "Dagster (backfills de partições)",
      "SQL de reconciliação",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Apache Airflow: guia oficial de backfill e reprocessamento",
        url: "https://airflow.apache.org/docs/apache-airflow/stable/core-concepts/backfill.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Apache Airflow: boas práticas de escrita de DAGs idempotentes",
        url: "https://airflow.apache.org/docs/apache-airflow/stable/best-practices.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Dagster: guia oficial de partições e backfills",
        url: "https://docs.dagster.io/guides/build/partitions-and-backfills/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Apresente um script de pipeline existente ao assistente e peça que ele identifique todas as dependências ocultas do relógio atual ou de estado mutável que quebrariam um backfill de 60 dias.",
      prompt:
        "Preciso executar um backfill de 60 dias no pipeline de fechamento diário da Rota Verde Fluvial cujo código está abaixo: [cole o código Python/SQL do job e a configuração do DAG]. Faça uma análise de risco de reprocessamento: (1) aponte toda referência a data/hora atual ou estado mutável que impediria reproduzir o passado fielmente; (2) indique se os 60 dias podem rodar em paralelo ou exigem ordem sequencial; (3) defina o valor seguro de `max_active_runs` e a consulta SQL de conferência para rodar ao final.",
    },
    challenge:
      "Escreva um pipeline local em Python + DuckDB parametrizado por `--data-logica YYYY-MM-DD` que processa uma partição diária de despachos da Rota Verde Fluvial usando substituição atômica da partição (`DELETE` + `INSERT` em transação). Execute um backfill de 10 dias em lote, depois altere a fórmula de conversão de peso, reexecute apenas os dias 3 a 6 e prove via consulta de reconciliação que os dias 1–2 e 7–10 permaneceram intactos e os dias 3–6 foram atualizados sem duplicatas.",
    mastery: [
      "Elimina dependências de `datetime.now()` parametrizando leituras e escritas exclusivamente pelo intervalo lógico",
      "Configura `catchup`, `max_active_runs` e `depends_on_past` conforme o paralelismo seguro de cada pipeline",
      "Distingue quando o backfill deve ler da camada bronze imutável versus reextrair da origem",
      "Executa conferência de reconciliação após reprocessar partições históricas para comprovar ausência de duplicatas",
    ],
    selfCheck: [
      {
        question:
          "Por que deixar `catchup=True` em um DAG com `start_date` de seis meses atrás pode causar um incidente logo no primeiro deploy?",
        answer:
          "Porque o Scheduler disparará imediatamente cerca de 180 execuções históricas de uma só vez, podendo saturar workers, conexões do banco de origem e cotas de API antes de qualquer controle manual.",
      },
      {
        question:
          "Um pipeline calcula o saldo acumulado diário de combustível somando o consumo do dia ao saldo do dia anterior. Posso rodar um backfill de 30 dias em paralelo?",
        answer:
          "Não, porque o dia D depende do resultado recalculado do dia D-1. Esse backfill precisa rodar sequencialmente em ordem cronológica (ou ser reescrito como uma consulta de janela sobre todos os dias em lote único).",
      },
    ],
  }),

  defineTopic("ed-dagster-e-ativos-de-dados", {
    summary:
      "Orquestração orientada a ativos (Software-Defined Assets) com Dagster: modelar tabelas e arquivos produzidos em vez de apenas tarefas imperativas, com partições declarativas, testes locais e integração nativa com dbt.",
    why: "Em orquestradores focados em tarefas, a equipe frequentemente vê 'tarefa `rodar_script_3` falhou' sem enxergar imediatamente quais tabelas da Rota Verde Fluvial ficaram desatualizadas ou qual ativo a jusante depende dela. O Dagster inverte o ponto de vista: você declara os ativos de dados (tabelas, arquivos Parquet, modelos dbt), suas partições e dependências, e o orquestrador sabe exatamente o que precisa ser materializado e como testar tudo localmente sem subir um cluster.",
    subtopics: [
      {
        id: "ed-dagster-e-ativos-de-dados--ativos-versus-tarefas",
        text: "Mudança de paradigma: em vez de encadear passos imperativos ('faça A depois B'), cada função decorada com `@asset` declara o ativo de dados que produz (por exemplo, `bronze_despachos`, `fct_despachos`) e recebe seus ativos pais como parâmetros",
      },
      {
        id: "ed-dagster-e-ativos-de-dados--linhagem-e-frescor-nativos",
        text: "Linhagem nativa e metadados de materialização: a interface do Dagster exibe o grafo de tabelas reais, a última data em que cada ativo foi materializado, contagem de linhas, esquema e avisos quando um ativo ficou atrasado em relação aos pais",
      },
      {
        id: "ed-dagster-e-ativos-de-dados--particoes-declarativas",
        text: "Partições declarativas (`DailyPartitionsDefinition`, `MultiPartitionsDefinition`): declarar que um ativo é particionado por dia ou por `(dia, porto)` permite acompanhar visualmente quais partições estão verdes, ausentes ou falhas e disparar backfills seletivos",
      },
      {
        id: "ed-dagster-e-ativos-de-dados--io-managers-e-recursos",
        text: "Recursos (`Resources`) e `IOManagers`: desacoplar a lógica de transformação da infraestrutura de armazenamento, permitindo trocar DuckDB/disco local nos testes por S3/BigQuery em produção apenas mudando a configuração de recursos",
      },
      {
        id: "ed-dagster-e-ativos-de-dados--testabilidade-local",
        text: "Testes unitários de pipelines sem subir infraestrutura: invocar funções `@asset` diretamente com `pytest` usando recursos simulados valida dependências, tipos e transformações em segundos no computador local",
      },
      {
        id: "ed-dagster-e-ativos-de-dados--integracao-dbt",
        text: "Integração nativa com `dagster-dbt`: importar automaticamente cada modelo `stg_`, `int_` e `fct_` do projeto dbt como um ativo no mesmo grafo das etapas de ingestão em Python, unificando linhagem ponta a ponta",
      },
      {
        id: "ed-dagster-e-ativos-de-dados--asset-checks",
        text: "Verificações de qualidade acopladas ao ativo (`@asset_check`): declarar checagens de volume, nulos ou frescor ligadas diretamente a cada tabela, visíveis ao lado do histórico de materializações",
      },
      {
        id: "ed-dagster-e-ativos-de-dados--comparacao-airflow-versus-dagster",
        text: "Comparação objetiva entre Apache Airflow e Dagster: Airflow oferece maturidade operacional, enorme catálogo de provedores e oferta gerenciada em todas as nuvens; Dagster destaca-se em desenvolvimento local, visibilidade por ativo, partições e integração estreita com dbt",
      },
    ],
    tools: ["Dagster (`dagster dev`, `dagster-dbt`)", "Python e `pytest`", "DuckDB"],
    resources: [
      {
        kind: "documentacao",
        title: "Dagster: definindo Software-Defined Assets",
        url: "https://docs.dagster.io/guides/build/assets/defining-assets",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Dagster: guia de partições e backfills declarativos",
        url: "https://docs.dagster.io/guides/build/partitions-and-backfills/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Dagster: integração oficial com projetos dbt",
        url: "https://docs.dagster.io/integrations/libraries/dbt",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça ao assistente para traduzir um DAG imperativo seu do Airflow em Software-Defined Assets do Dagster e compare quantos detalhes de linhagem e teste ficaram mais claros ou mais verbosos.",
      prompt:
        "Tenho um pipeline da Rota Verde Fluvial hoje estruturado como tarefas imperativas (`extrair_portos >> limpar_despachos >> rodar_dbt >> checar_totais`): [descreva entradas, partições e saídas de cada etapa]. Reescreva esse desenho como Software-Defined Assets no Dagster com `DailyPartitionsDefinition` e um `@asset_check`, explicando qual recurso deve ser injetado para permitir testes locais com `pytest`. Ao final, faça uma comparação honesta dizendo em qual contexto de equipe você escolheria Airflow em vez de Dagster.",
    },
    challenge:
      "Crie um projeto mínimo em Dagster com três ativos da Rota Verde Fluvial (`raw_manifestos`, `prata_manifestos` e `resumo_bacias`) particionados por dia (`DailyPartitionsDefinition`) gravando em DuckDB local, mais um `@asset_check` validando que não há toneladas negativas. Rode `dagster dev`, materialize três dias pela interface web e escreva um teste `pytest` que materializa os ativos em memória sem subir o servidor.",
    mastery: [
      "Modela pipelines como Software-Defined Assets com dependências declarativas entre tabelas e arquivos",
      "Configura partições e recursos desacoplados para testar ativos localmente com `pytest`",
      "Integra modelos dbt no mesmo grafo de linhagem de ativos Python usando `dagster-dbt`",
      "Compara Apache Airflow e Dagster de forma equilibrada considerando equipe, ecossistema e operação",
    ],
    selfCheck: [
      {
        question:
          "Qual problema prático a orquestração orientada a ativos resolve em relação à orquestração puramente orientada a tarefas?",
        answer:
          "Ela vincula cada execução diretamente às tabelas e partições produzidas, mostrando imediatamente qual dado está atualizado ou atrasado e permitindo reprocessar apenas os ativos afetados sem precisar lembrar qual nome de tarefa gera qual tabela.",
      },
      {
        question:
          "Por que injetar conexões de banco ou object storage via `Resources` no Dagster melhora a qualidade dos testes?",
        answer:
          "Porque a lógica do ativo não instancia clientes reais de nuvem dentro da função; nos testes automatizados basta substituir o recurso por um banco DuckDB em memória ou diretório temporário e validar o fluxo completo localmente.",
      },
    ],
  }),

  defineTopic("ed-orquestracao-dinamica-e-sensores", {
    summary:
      "Como reagir à chegada de arquivos sem desperdiçar workers (sensores `reschedule` e operadores deferrable), gerar tarefas dinamicamente conforme a lista de entradas e proteger recursos compartilhados com pools e prioridades.",
    why: "A Rota Verde Fluvial recebe arquivos de um número variável de portos parceiros em horários imprevisíveis. Se o DAG criar um sensor em modo `poke` para cada porto esperando por seis horas, todos os slots do worker ficam travados sem fazer trabalho útil e travam os demais pipelines da cooperativa. Sensores assíncronos, gatilhos por dataset, mapeamento dinâmico e pools mantêm a plataforma responsiva mesmo sob carga variável.",
    subtopics: [
      {
        id: "ed-orquestracao-dinamica-e-sensores--sensores-poke-versus-reschedule",
        text: "Sensores em modo `poke` versus `reschedule`: em `poke`, o sensor ocupa um slot de worker continuamente dormindo entre checagens (aceitável apenas para esperas de poucos segundos); em `reschedule`, libera o slot entre verificações e evita bloqueio (deadlock) de workers",
      },
      {
        id: "ed-orquestracao-dinamica-e-sensores--operadores-deferrable",
        text: "Operadores assíncronos (`deferrable`): delegam a espera longa (como aguardar um job externo no BigQuery ou a chegada de um objeto no S3) ao processo leve `Triggerer` usando Python assíncrono (`asyncio`), liberando completamente os slots dos workers",
      },
      {
        id: "ed-orquestracao-dinamica-e-sensores--gatilhos-por-dataset",
        text: "Agendamento orientado a dados (Data-aware scheduling / Datasets / Assets): em vez de um DAG fazer polling esperando outro DAG terminar, o produtor marca o dataset como atualizado e o orquestrador dispara automaticamente os DAGs consumidores",
      },
      {
        id: "ed-orquestracao-dinamica-e-sensores--dynamic-task-mapping",
        text: "Mapeamento dinâmico de tarefas (`expand` / `partial` no Airflow ou partições dinâmicas no Dagster): gerar em tempo de execução uma instância de tarefa para cada arquivo ou porto encontrado hoje, mantendo paralelismo, retentativa individual e isolamento de falha",
      },
      {
        id: "ed-orquestracao-dinamica-e-sensores--limites-do-mapeamento-dinamico",
        text: "Cuidados com explosão de tarefas dinâmicas: mapear dez mil arquivos minúsculos em dez mil tarefas sobrecarrega o agendador e o banco de metadados; quando a lista é grande, agrupe arquivos em lotes antes de chamar `expand`",
      },
      {
        id: "ed-orquestracao-dinamica-e-sensores--pools-e-concorrencia",
        text: "Controle de concorrência com `Pools`: criar um pool com número fixo de slots (por exemplo, `pool='postgres_origem'` com 3 slots) garante que múltiplos DAGs e backfills nunca abram conexões demais contra o banco transacional",
      },
      {
        id: "ed-orquestracao-dinamica-e-sensores--prioridades-e-filas",
        text: "Pesos de prioridade (`priority_weight`) e filas dedicadas: garantir que o fechamento operacional das 06:00 passe na frente de backfills históricos ou cargas de baixa urgência quando competem pelo mesmo pool",
      },
      {
        id: "ed-orquestracao-dinamica-e-sensores--timeout-e-soft-fail",
        text: "Tempo limite (`timeout`) e `soft_fail` em sensores: definir quanto tempo esperar um arquivo opcional de porto menor antes de marcar a tarefa como ignorada (`skipped`) ou falhar com alerta, evitando execuções presas por dias",
      },
    ],
    tools: [
      "Apache Airflow (Dynamic Task Mapping, Deferrable Operators, Pools, Datasets)",
      "Dagster (Sensors e DynamicPartitionsDefinition)",
      "MinIO / S3 para simular chegada de arquivos",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Apache Airflow: mapeamento dinâmico de tarefas (Dynamic Task Mapping)",
        url: "https://airflow.apache.org/docs/apache-airflow/stable/authoring-and-scheduling/dynamic-task-mapping.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Apache Airflow: operadores deferrable e Triggerer",
        url: "https://airflow.apache.org/docs/apache-airflow/stable/authoring-and-scheduling/deferring.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Apache Airflow: gerenciamento de concorrência com Pools",
        url: "https://airflow.apache.org/docs/apache-airflow/stable/administration-and-deployment/pools.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Descreva uma carga variável com múltiplos DAGs competindo pelos mesmos recursos e peça ao assistente para identificar possíveis gargalos de slots, deadlocks de sensores e oportunidades de agrupamento em lotes.",
      prompt:
        "Na Rota Verde Fluvial, recebemos entre 5 e 120 arquivos CSV por manhã vindos de portos parceiros, além de rodar backfills eventuais contra a réplica do PostgreSQL. Temos 8 slots de worker no Airflow. Avalie este desenho atual: [descreva seus sensores, uso de `expand` e pools]. Aponte: (1) onde sensores em `poke` poderiam causar deadlock; (2) como agrupar os arquivos para evitar explosão de tarefas no `expand`; (3) como configurar pools e `priority_weight` para que a carga matinal nunca fique atrás de um backfill.",
    },
    challenge:
      "No seu Airflow local, crie um DAG com uma tarefa `listar_portos_pendentes` que descobre dinamicamente todos os arquivos `.jsonl` presentes em uma pasta de entrada e usa `.expand()` para processar cada arquivo em paralelo dentro de um pool limitado a 2 slots (`pool='ingestao_portos'`). Adicione um sensor em modo `reschedule` com `timeout` de 60 segundos aguardando o arquivo de manifesto `_SUCCESS` e teste o comportamento tanto quando o arquivo chega quanto quando vence o prazo.",
    mastery: [
      "Escolhe corretamente entre sensores `poke`, `reschedule`, operadores `deferrable` e gatilhos por dataset",
      "Aplica dynamic task mapping para listas variáveis de entradas agrupando lotes para evitar sobrecarga no agendador",
      "Protege sistemas externos contra saturação usando pools de concorrência e pesos de prioridade",
      "Configura `timeout` e `soft_fail` para impedir que sensores travem execuções indefinidamente",
    ],
    selfCheck: [
      {
        question:
          "Como sensores em modo `poke` podem causar um deadlock completo em um ambiente Airflow?",
        answer:
          "Se todos os slots disponíveis nos workers forem ocupados por sensores em modo `poke` esperando tarefas ou arquivos que dependem de outras tarefas do próprio Airflow para serem gerados, nenhuma tarefa produtora consegue slot para rodar e tudo fica travado.",
      },
      {
        question:
          "Por que mapear 5.000 arquivos pequenos individualmente com `.expand()` costuma ser pior do que agrupá-los em 20 lotes de 250 arquivos?",
        answer:
          "Cada tarefa mapeada gera registros no banco de metadados, ciclos de agendamento e overhead de inicialização de processo; agrupar em lotes preserva o paralelismo sem sobrecarregar o Scheduler.",
      },
    ],
  }),
];
