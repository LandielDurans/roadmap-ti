import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const ED_FASE_00: Topic[] = [
  defineTopic("ed-papel-da-engenharia-de-dados", {
    summary:
      "Como o dado sai do sistema operacional e chega confiável, rastreável e no prazo para quem analisa, decide ou treina modelos, sem confundir engenharia de dados com administração de banco transacional ou análise de negócio.",
    why: "Equipes de análise e ciência de dados perdem horas limpando planilhas quebradas ou discutindo por que dois painéis mostram faturamentos diferentes quando ninguém responde pela entrega dos dados. A engenharia de dados existe para transformar extrações frágeis em fluxos repetíveis, auditáveis e com prazo combinado.",
    subtopics: [
      {
        id: "ed-papel-da-engenharia-de-dados--ciclo-de-vida",
        text: "Ciclo de vida do dado na plataforma: geração na origem, ingestão, armazenamento durável, transformação em camadas e entrega para consumo analítico ou operacional",
      },
      {
        id: "ed-papel-da-engenharia-de-dados--oltp-vs-analitico",
        text: "Separação entre sistemas transacionais OLTP (Online Transaction Processing, voltados a gravar pedidos e despachos rápido) e cargas analíticas OLAP (Online Analytical Processing, voltadas a ler grandes volumes históricos)",
      },
      {
        id: "ed-papel-da-engenharia-de-dados--fronteira-papeis",
        text: "Fronteira prática de papéis: engenharia de dados constrói e opera a malha de coleta e modelagem; administração de banco cuida do motor OLTP; análise interpreta indicadores e decide experimentos; ciência de dados modela previsões",
      },
      {
        id: "ed-papel-da-engenharia-de-dados--sla-frescor-completude",
        text: "Acordo de nível de serviço (SLA, Service Level Agreement) em dados: definir horário máximo de chegada (frescor), tolerância a registros faltantes (completude) e canal de aviso quando um lote atrasa",
      },
      {
        id: "ed-papel-da-engenharia-de-dados--dado-como-produto",
        text: "Tratar tabelas publicadas como produto com dono claro: esquema documentado, definição de grão, política de aviso antes de mudar colunas e histórico de alterações",
      },
      {
        id: "ed-papel-da-engenharia-de-dados--custo-da-falha-silenciosa",
        text: "Falha barulhenta versus falha silenciosa: um job que cai avisa na hora; uma carga que duplica metade dos manifestos da Rota Verde Fluvial corrompe o fechamento sem disparar alarme se não houver conferência",
      },
      {
        id: "ed-papel-da-engenharia-de-dados--confiabilidade-vs-complexidade",
        text: "Escolher a ferramenta pelo volume e pela equipe: começar por scripts simples, SQL e armazenamento colunar antes de montar clusters distribuídos sem necessidade",
      },
    ],
    tools: [
      "Diagramas de arquitetura em texto (Mermaid) para mapear origens, camadas e consumidores",
      "Planilha ou documento de catálogo inicial para registrar dono, frequência e SLA de cada tabela",
      "Terminal e SQL para validar se a entrega bate com a origem",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "AWS Certified Data Engineer - Associate: página oficial e guia de domínios",
        url: "https://aws.amazon.com/certification/certified-data-engineer-associate/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Google Cloud: visão geral de responsabilidades em engenharia de dados",
        url: "https://cloud.google.com/learn/certification/data-engineer",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "dbt Docs: introdução à engenharia de transformação de dados",
        url: "https://docs.getdbt.com/docs/introduction",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "AWS Well-Architected: Analytics Lens (princípios de plataformas de dados)",
        url: "https://docs.aws.amazon.com/wellarchitected/latest/analytics-lens/welcome.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para criticar um mapa de responsabilidades e levantar cenários de falha silenciosa que você ainda não previu. Nunca terceirize a definição de SLA ou de dono da tabela: esses acordos dependem do negócio real e dos horários da operação.",
      prompt:
        "Avalie o desenho inicial de responsabilidades de dados abaixo e aponte lacunas operacionais.\n\nContexto da operação: [descreva a empresa ou use a Rota Verde Fluvial, com despachos em PostgreSQL e arquivos de portos parceiros].\nConsumidores atuais: [ex.: fechamento financeiro às 8h, painel de ocupação de embarcações].\nFluxo proposto por mim:\n[cole sua lista de origens, etapas e horários]\n\nTarefa:\n1. Classifique cada etapa entre responsabilidade de engenharia de dados, banco transacional ou análise, explicando o porquê de cada fronteira.\n2. Liste cinco falhas silenciosas que podem acontecer nesse fluxo sem gerar erro de execução.\n3. Proponha uma ficha curta de SLA por tabela entregue (frescor, completude, dono e ação quando atrasar).\n\nRegras:\n- Não sugira ferramentas de cluster distribuído nem arquitetura complexa sem justificar pelo volume informado.\n- Não cole nem solicite dados pessoais reais; use apenas códigos sintéticos.",
    },
    challenge:
      "Desenhe em um arquivo Markdown o mapa do ciclo de vida dos dados da Rota Verde Fluvial: três origens (banco de manifestos de despacho, arquivos enviados pelos portos `PRT-MAN` e `PRT-SAN`, e boletim diário de nível do rio), duas camadas intermediárias e dois consumidores (relatório de frete às 7h e alerta de atraso de embarcação). Para cada seta, escreva a frequência esperada, o formato, o dono e dois modos de falha silenciosa que precisam ser vigiados.",
    mastery: [
      "Explica a diferença prática entre o trabalho de engenharia de dados, administração de banco OLTP e análise de dados usando um exemplo concreto.",
      "Redige um acordo de SLA de tabela com frescor, completude, dono e comportamento esperado em caso de atraso.",
      "Distingue uma falha barulhenta de uma falha silenciosa e propõe uma conferência objetiva para detectar cada uma.",
      "Mapeia o ciclo de vida completo de um conjunto de dados desde a geração na origem até o consumidor final.",
    ],
    selfCheck: [
      {
        question:
          "Por que conectar ferramentas de painel diretamente no banco transacional da aplicação costuma virar um problema operacional?",
        answer:
          "Consultas analíticas leem milhares ou milhões de linhas, fazem ordenações e junções pesadas. No banco transacional (OLTP), elas disputam CPU, memória e disco com a gravação de despachos e pedidos em tempo real, podendo travar a operação. Além disso, o banco OLTP guarda apenas o estado atual e não preserva histórico nem modelos limpos para análise.",
      },
      {
        question:
          "O pipeline rodou até o fim com código de saída zero, mas o porto `PRT-SAN` enviou um arquivo vazio naquela madrugada. Isso conta como entrega bem-sucedida?",
        answer:
          "Não. Esse é um exemplo clássico de falha silenciosa: o código não quebrou, mas a tabela publicada ficou incompleta e o fechamento das 7h sai distorcido. Uma plataforma confiável confere volumetria esperada por origem e alerta ou segura a publicação quando um parceiro obrigatório chega com zero linhas.",
      },
      {
        question:
          "Se a equipe de análise já sabe SQL, por que ainda precisa de engenharia de dados?",
        answer:
          "Saber consultar uma tabela pronta é diferente de garantir que dados de várias origens cheguem no horário, sem duplicatas, com tipos consistentes, histórico preservado, controle de custo e recuperação segura quando uma origem cai. A engenharia de dados constrói essa base confiável para que a análise foque em responder perguntas de negócio.",
      },
    ],
  }),

  defineTopic("ed-anatomia-de-um-pipeline", {
    summary:
      "Os blocos fundamentais de qualquer pipeline de dados — extração, área de pouso, transformação, validação e carga —, a diferença estrutural entre ETL e ELT e como projetar etapas que toleram reexecução.",
    why: "Sem separar claramente extração, armazenamento bruto e transformação, qualquer mudança de regra de negócio obriga a buscar os dados novamente na origem, às vezes depois que ela já sobrescreveu ou apagou o histórico. Entender a anatomia de um pipeline evita scripts monolíticos impossíveis de depurar quando uma etapa falha no meio.",
    subtopics: [
      {
        id: "ed-anatomia-de-um-pipeline--etapas-basicas",
        text: "Anatomia em cinco blocos: extração da origem, pouso bruto (staging/landing), limpeza e padronização, validação de regras e carga no destino",
      },
      {
        id: "ed-anatomia-de-um-pipeline--etl-vs-elt-conceito",
        text: "Diferença estrutural entre ETL (Extract, Transform, Load — transformar antes de gravar no destino) e ELT (Extract, Load, Transform — gravar o bruto primeiro e transformar dentro do motor analítico)",
      },
      {
        id: "ed-anatomia-de-um-pipeline--desacoplamento-por-formato",
        text: "Desacoplar etapas com artefatos intermediários imutáveis: se a transformação quebrar na linha 40.000, o dado bruto já foi extraído e não precisa sobrecarregar a origem de novo",
      },
      {
        id: "ed-anatomia-de-um-pipeline--modos-de-falha-origem",
        text: "Modos de falha na origem: indisponibilidade temporária, mudança de nome ou tipo de coluna, arquivo truncado pela metade e registros duplicados no mesmo envio",
      },
      {
        id: "ed-anatomia-de-um-pipeline--modos-de-falha-destino",
        text: "Modos de falha no destino: carga parcial interrompida no meio, estouro de disco ou memória e leitura por consumidores enquanto a escrita ainda não terminou",
      },
      {
        id: "ed-anatomia-de-um-pipeline--idempotencia-objetivo",
        text: "Idempotência como requisito de desenho: executar o pipeline para a mesma data de referência duas ou dez vezes precisa produzir exatamente o mesmo estado final no destino",
      },
      {
        id: "ed-anatomia-de-um-pipeline--metadados-de-execucao",
        text: "Rastro mínimo de cada execução: identificador da rodada, data lógica processada, origem, contagem de lidos, gravados e rejeitados, e duração total",
      },
    ],
    tools: [
      "Python 3 para prototipar etapas isoladas de extração, validação e carga",
      "SQLite ou DuckDB local como destino de laboratório",
      "Logs estruturados em texto ou JSON para auditar cada execução",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Apache Airflow: conceitos centrais de pipelines e tarefas",
        url: "https://airflow.apache.org/docs/apache-airflow/stable/core-concepts/overview.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Dagster: conceitos de pipelines e ativos de dados",
        url: "https://docs.dagster.io/getting-started/concepts",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Python 3: tutorial oficial da linguagem",
        url: "https://docs.python.org/3/tutorial/index.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "dbt Glossary: definição e contexto de ELT",
        url: "https://docs.getdbt.com/terms/elt",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça à IA para decompor um script monolítico em etapas isoladas com contrato de entrada e saída entre elas, e depois teste mentalmente o que acontece se o processo morrer em cada fronteira. Revise com cuidado se a sugestão preserva o bruto antes de transformar.",
      prompt:
        "Decomponha o fluxo de dados descrito abaixo em etapas independentes e resilientes.\n\nDescrição do script atual (tudo num único passo): [descreva o script que lê da origem, limpa e grava direto na tabela final].\nFrequência: [ex.: diária às 04:00 UTC].\nRiscos conhecidos na origem: [ex.: arquivo atrasa, coluna de peso às vezes vem vazia].\n\nEntregue:\n1. Separação em etapas (extração, pouso bruto, transformação, validação e carga), indicando entrada e saída de cada uma.\n2. Tabela de falhas: para cada etapa, o que acontece se ela cair na metade e como retomar sem duplicar dados.\n3. Cinco campos de metadados de execução que devo gravar ao final de cada rodada.\n\nRestrições:\n- Mantenha a solução executável localmente em uma máquina, sem orquestrador distribuído ainda.\n- Evite dados pessoais nos exemplos.",
    },
    challenge:
      "Escreva o desenho técnico de um pipeline diário para os manifestos de carga da Rota Verde Fluvial (`embarcacao_id`, `porto_origem`, `peso_kg`, `data_despacho`), quebrando-o em 4 scripts ou funções independentes (extrair, validar, transformar, carregar). Documente o formato de troca entre cada etapa e simule no papel o que acontece se a etapa 3 falhar após processar metade dos registros e for reexecutada em seguida.",
    mastery: [
      "Separa um fluxo monolítico em extração, pouso bruto, transformação e carga justificando o papel de cada fronteira.",
      "Explica por que gravar o dado bruto antes de transformar reduz retrabalho quando uma regra de negócio muda.",
      "Identifica se um pipeline é idempotente ao analisar o que ocorre em uma reexecução da mesma data.",
      "Lista os metadados mínimos que permitem auditar uma rodada de carga sem abrir o código-fonte.",
    ],
    selfCheck: [
      {
        question:
          "Por que descartar o dado bruto logo após transformar e carregar no destino costuma gerar arrependimento meses depois?",
        answer:
          "Se você descobre um erro na regra de cálculo ou precisa de um campo que antes era ignorado, não consegue reprocessar o histórico localmente. A origem pode já ter sobrescrito os valores ou removido registros antigos. Manter o bruto imutável permite reconstruir as camadas seguintes com segurança.",
      },
      {
        question:
          "Qual é a diferença prática entre um pipeline que só roda bem na primeira vez e um pipeline idempotente?",
        answer:
          "Um pipeline não idempotente faz `INSERT` simples sem limpar ou atualizar a fatia anterior: se você rodar o dia 10 novamente após corrigir um erro, o dia 10 fica dobrado. Um pipeline idempotente substitui a partição do dia 10 ou aplica atualização por chave única, garantindo o mesmo resultado independentemente de quantas vezes rode.",
      },
      {
        question:
          "Quando faz sentido transformar dados antes de gravar no destino (ETL) em vez de carregar bruto e transformar depois (ELT)?",
        answer:
          "Quando existem campos sensíveis ou regulados que não podem sequer pousar no ambiente analítico sem mascaramento ou remoção prévia, ou quando o dado bruto chega em formato tão verboso ou incompatível que precisa de filtro e redução antes de trafegar para o armazenamento de destino.",
      },
    ],
  }),

  defineTopic("ed-terminal-e-arquivos-de-dados", {
    summary:
      "Inspecionar arquivos de dados grandes direto no terminal — contagem de linhas, amostras do início e do fim, distribuição de valores, busca em logs, JSON com `jq` e leitura de arquivos compactados sem abrir tudo na memória.",
    why: "Abrir um CSV de 4 gigabytes num editor gráfico trava a máquina e não responde às perguntas mais urgentes: quantas linhas há, qual é o delimitador, se a última linha veio cortada ou se existe caractere estranho no cabeçalho. O terminal resolve esse diagnóstico em segundos, inclusive por acesso remoto em servidores sem interface gráfica.",
    subtopics: [
      {
        id: "ed-terminal-e-arquivos-de-dados--amostragem-inicio-fim",
        text: "Amostragem instantânea sem carregar o arquivo inteiro: `head -n 20` para conferir cabeçalho e colunas, `tail -n 20` para detectar arquivo truncado no fim e `wc -l` para conferir volume de linhas",
      },
      {
        id: "ed-terminal-e-arquivos-de-dados--pipes-e-filtros",
        text: "Encadeamento com pipe (`|`) para diagnóstico rápido: combinar `cut`, `sort` e `uniq -c` para descobrir valores distintos de uma coluna (como códigos de porto `PRT-MAN` e `PRT-SAN`) e achar grafias inconsistentes",
      },
      {
        id: "ed-terminal-e-arquivos-de-dados--busca-em-logs-grep",
        text: "Busca rápida em arquivos e logs de carga com `grep` (`-n` para número da linha, `-c` para contagem, `-i` sem distinção de maiúsculas e `-E` para padrões estendidos)",
      },
      {
        id: "ed-terminal-e-arquivos-de-dados--inspecao-bytes-codificacao",
        text: "Inspecionar tipo de arquivo, fim de linha (`CRLF` versus `LF`) e marca de ordem de bytes (BOM, Byte Order Mark) com `file` e `head -c 64 | od -c` antes de culpar o parser",
      },
      {
        id: "ed-terminal-e-arquivos-de-dados--jq-para-json-e-jsonl",
        text: "Navegar e filtrar JSON e JSONL com `jq`: inspecionar chaves de um objeto (`keys`), extrair campos aninhados, filtrar registros com `select(...)` e contar ocorrências sem escrever script Python",
      },
      {
        id: "ed-terminal-e-arquivos-de-dados--arquivos-compactados-em-fluxo",
        text: "Ler arquivos compactados sem descompactar em disco: `gzip -dc` (ou `zcat`) e `zstd -dc` encadeados com `head`, `grep` e `wc -l` para economizar espaço e tempo",
      },
      {
        id: "ed-terminal-e-arquivos-de-dados--limites-cut-csv",
        text: "Limites do `cut` em CSV real: `cut -d,` quebra quando um campo entre aspas contém vírgula interna; saiba reconhecer esse limite e passar para Python ou DuckDB quando houver aspas complexas",
      },
      {
        id: "ed-terminal-e-arquivos-de-dados--compatibilidade-windows",
        text: "Diferenças de ambiente no Windows: os comandos GNU acima rodam em Linux, macOS, WSL (Windows Subsystem for Linux) ou Git Bash; no PowerShell nativo, `Get-Content -Head`/`-Tail` substitui `head`/`tail`, e atenção ao redirecionamento `>>` no PowerShell 5.1, que grava em UTF-16 por padrão",
      },
    ],
    tools: [
      "GNU Coreutils (`head`, `tail`, `wc`, `cut`, `sort`, `uniq`, `file`, `od`)",
      "jq para inspeção de JSON e JSONL no terminal",
      "gzip e zstd para compressão e leitura em fluxo",
      "WSL ou Git Bash no Windows para manter os mesmos comandos do servidor Linux",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "GNU Coreutils: manual oficial dos utilitários de linha de comando",
        url: "https://www.gnu.org/software/coreutils/manual/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "jq: manual oficial de filtros e consultas JSON",
        url: "https://jqlang.org/manual/",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "MIT Missing Semester: Data Wrangling na linha de comando",
        url: "https://missing.csail.mit.edu/2020/data-wrangling/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "GNU Grep: manual oficial de busca por padrões",
        url: "https://www.gnu.org/software/grep/manual/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para montar filtros `jq` ou combinações de pipes quando precisar de uma consulta pontual, mas teste sempre o comando com `head -n 5` primeiro para confirmar o efeito antes de rodar sobre um arquivo de vários gigabytes.",
      prompt:
        "Monte comandos de terminal Linux (compatíveis com Bash/WSL) para diagnosticar o arquivo de dados descrito abaixo antes de escrever o código de ingestão.\n\nTipo e formato do arquivo: [ex.: CSV compactado em `.gz` ou JSONL de telemetria].\nAmostra das 3 primeiras linhas (sem dado pessoal):\n[cole 3 linhas sintéticas]\nPerguntas que preciso responder no diagnóstico: [ex.: quantas linhas, quais portos aparecem, há linhas sem campo `peso_kg`?].\n\nPara cada pergunta, forneça:\n1. O comando exato encadeado em fluxo, sem descompactar o arquivo inteiro em disco.\n2. O que cada flag usada faz.\n3. Um caso de borda em que esse comando de terminal pode enganar (por exemplo, vírgula dentro de aspas no CSV) e como confirmar.",
    },
    challenge:
      "Gere localmente um arquivo JSONL sintético com 50.000 eventos de embarcações da Rota Verde Fluvial (`embarcacao_id`, `porto`, `temperatura_c`, `status`) e compacte-o com `gzip`. Sem descompactar o arquivo para disco, use comandos de terminal (`gzip -dc`, `wc -l`, `head`, `tail`, `jq`, `sort`, `uniq -c`) para responder em um relatório curto: total de linhas, lista de portos com contagem ordenada do maior para o menor, e quantos registros têm `temperatura_c` acima de 8.",
    mastery: [
      "Inspeciona cabeçalho, rodapé, codificação e contagem de linhas de um arquivo grande sem abrir editor gráfico.",
      "Constrói um pipeline de terminal com `cut`, `sort` e `uniq -c` para auditar valores distintos de uma coluna simples.",
      "Usa `jq` para extrair campos e filtrar registros de um arquivo JSONL.",
      "Explica em qual situação `cut` falha em CSV e quando trocar para um parser compatível com RFC 4180.",
    ],
    selfCheck: [
      {
        question:
          "Por que olhar tanto `head -n 5` quanto `tail -n 5` antes de ingerir um arquivo enviado por um parceiro?",
        answer:
          "`head` mostra o cabeçalho, o delimitador e a presença de linhas de título extras antes dos dados. `tail` revela dois problemas comuns: arquivos truncados no meio de uma linha por queda de transferência e linhas de rodapé com totais ou avisos que não seguem o esquema das colunas.",
      },
      {
        question:
          "Você rodou `cut -d, -f3 manifestos.csv | sort | uniq -c` e apareceram números misturados com nomes de portos. O que provavelmente aconteceu?",
        answer:
          'Alguma coluna anterior continha uma vírgula dentro de aspas (por exemplo, `"Carga seca, lote A"`). O `cut` não entende aspas de CSV e cortou o texto na vírgula interna, deslocando todas as colunas seguintes naquela linha. Nesse caso, é preciso usar um leitor que siga a RFC 4180, como o módulo `csv` do Python ou DuckDB.',
      },
      {
        question:
          "Como inspecionar um arquivo `.csv.gz` de 10 GB sem precisar de 40 GB livres em disco para descompactá-lo?",
        answer:
          "Use descompressão em fluxo para a saída padrão, como `gzip -dc arquivo.csv.gz | head -n 20`. O comando lê apenas o início do fluxo compactado e para assim que o `head` fecha o pipe, sem gravar o arquivo descompactado em disco.",
      },
    ],
  }),

  defineTopic("ed-formatos-de-texto-e-codificacao", {
    summary:
      "Como funcionam CSV, TSV, JSON e JSONL por baixo dos panos: regras da RFC 4180, escape de aspas e quebras de linha, UTF-8 versus Latin-1 e BOM, separador decimal brasileiro e leitura linha a linha em fluxo.",
    why: "Boa parte das quebras na ingestão acontece antes mesmo da primeira regra de negócio: um porto envia CSV com ponto e vírgula e codificação Windows-1252, outro manda vírgula decimal em campo numérico, e um terceiro envia JSON gigante num único array que estoura a RAM ao fazer `json.load`. Dominar formatos de texto evita horas de depuração cega.",
    subtopics: [
      {
        id: "ed-formatos-de-texto-e-codificacao--rfc-4180-csv",
        text: 'Regras do CSV segundo a RFC 4180: delimitador, campos cercados por aspas duplas quando contêm delimitador ou quebra de linha, e escape de aspas internas dobrando-as (`""`)',
      },
      {
        id: "ed-formatos-de-texto-e-codificacao--delimitadores-e-tsv",
        text: "CSV com vírgula, CSV brasileiro com ponto e vírgula (`;`) e TSV (Tab-Separated Values, separado por tabulação `\\t`): vantagens do TSV quando há texto livre com vírgulas e pontos",
      },
      {
        id: "ed-formatos-de-texto-e-codificacao--utf8-latin1-bom",
        text: "Codificação de caracteres: UTF-8 como padrão da web e de dados modernos, como reconhecer mojibake (ex.: `Ã§` em vez de `ç`) quando um arquivo Latin-1/Windows-1252 é lido como UTF-8, e o papel do `utf-8-sig` no Python para remover o BOM invisível do nome da primeira coluna",
      },
      {
        id: "ed-formatos-de-texto-e-codificacao--quebra-de-linha-em-campo",
        text: "Quebras de linha dentro de campos entre aspas e diferença entre `LF` (`\\n`) e `CRLF` (`\\r\\n`): por que `wc -l` pode contar mais linhas físicas do que registros lógicos em um CSV",
      },
      {
        id: "ed-formatos-de-texto-e-codificacao--virgula-decimal-e-vazios",
        text: 'Armadilhas de tipagem em texto: vírgula decimal (`1250,40` vira texto se o leitor espera ponto), zero à esquerda perdido em códigos (`00412` virando `412`) e distinção entre campo vazio (`""`), `NULL` literal e ausente',
      },
      {
        id: "ed-formatos-de-texto-e-codificacao--json-rfc-8259",
        text: "JSON (RFC 8259) em dados semiestruturados: objetos aninhados, arrays, tipos nativos limitados (sem tipo nativo para data ou decimal exato) e por que um único array JSON gigante obriga a carregar tudo na memória",
      },
      {
        id: "ed-formatos-de-texto-e-codificacao--jsonl-ndjson",
        text: "JSON Lines (JSONL / NDJSON): um objeto JSON completo por linha, permitindo leitura em fluxo, concatenação simples de lotes e recuperação isolada quando uma única linha vem corrompida",
      },
      {
        id: "ed-formatos-de-texto-e-codificacao--leitura-segura-python",
        text: 'Leitura defensiva em Python com `csv.DictReader` (`newline=""`, `encoding="utf-8-sig"`, `delimiter` explícito) e `json.loads` por linha com tratamento de `JSONDecodeError`',
      },
    ],
    tools: [
      "Módulos `csv` e `json` da biblioteca padrão do Python",
      "Utilitários `file` e `iconv` no terminal para conferir e converter codificações",
      "DuckDB CLI para inspecionar CSV e JSONL com detecção de esquema",
    ],
    resources: [
      {
        kind: "especificacao",
        title: "RFC 4180: formato comum e tipo MIME para arquivos CSV",
        url: "https://www.rfc-editor.org/rfc/rfc4180",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "RFC 8259: especificação oficial do formato JSON",
        url: "https://www.rfc-editor.org/rfc/rfc8259",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Python 3: documentação oficial do módulo csv",
        url: "https://docs.python.org/3/library/csv.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Python 3: documentação oficial do módulo json",
        url: "https://docs.python.org/3/library/json.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Mostre à IA os primeiros bytes ou um trecho sintético de um arquivo problemático para levantar hipóteses de codificação, delimitador ou escape. Sempre confirme a hipótese rodando o leitor localmente sobre o arquivo real antes de colocar em produção.",
      prompt:
        "Analise as amostras sintéticas abaixo de arquivos enviados por portos parceiros e diagnostique tudo que pode quebrar a leitura automática.\n\nAmostra A (CSV):\n[cole 5 linhas com ponto e vírgula, aspas, acento ou vírgula decimal]\nAmostra B (JSON ou JSONL):\n[cole 3 registros sintéticos]\n\nResponda:\n1. Quais parâmetros exatos devo passar para `open()` e `csv.DictReader()` em Python para ler a Amostra A sem corromper acentos, zeros à esquerda ou campos com quebra de linha?\n2. Quais campos correm risco de erro silencioso de tipo (como vírgula decimal virando string ou código numérico perdendo zero à esquerda)?\n3. Como converter a Amostra B para JSONL válido linha a linha sem carregar um arquivo grande inteiro em memória?\n\nRegras:\n- Use apenas biblioteca padrão do Python.\n- Não inclua dados pessoais nas amostras nem na resposta.",
    },
    challenge:
      "Crie um CSV sintético desafiador da Rota Verde Fluvial contendo: BOM UTF-8 no cabeçalho, delimitador `;`, uma observação entre aspas com quebra de linha interna, um código de embarcação com zero à esquerda (`0014`), um valor de frete com vírgula decimal (`1250,75`) e uma linha com coluna faltando. Escreva um script Python que leia esse arquivo com `csv.DictReader`, converta o frete sem usar `float`, preserve o zero à esquerda e grave a saída limpa em JSONL UTF-8 sem BOM.",
    mastery: [
      "Diagnostica problemas de codificação (UTF-8, Latin-1/Windows-1252 e BOM) a partir dos sintomas no texto ou no cabeçalho.",
      "Configura `csv.DictReader` em Python para lidar com delimitadores variados, aspas escapadas e quebras de linha dentro de campos.",
      "Explica por que JSONL é preferível a um único array JSON em pipelines de arquivos grandes.",
      "Previne a perda de zeros à esquerda e a leitura incorreta de vírgula decimal ao ingerir arquivos brasileiros.",
    ],
    selfCheck: [
      {
        question:
          "Ao ler um CSV com `csv.DictReader`, o código dá `KeyError: 'porto_id'`, mas você vê `porto_id` escrito certo na primeira coluna do arquivo. O que causou o erro?",
        answer:
          "Um caso típico é o arquivo ter sido salvo em UTF-8 com BOM (os bytes `EF BB BF` antes do primeiro caractere). Quando aberto com `encoding='utf-8'`, a chave do dicionário vira `'\\ufeffporto_id'` em vez de `'porto_id'`. Abrir com `encoding='utf-8-sig'` remove o BOM automaticamente.",
      },
      {
        question:
          "Por que `wc -l arquivo.csv` pode retornar 1.250 linhas enquanto `csv.reader` conta apenas 1.200 registros?",
        answer:
          "Porque a RFC 4180 permite que campos cercados por aspas contenham quebras de linha internas (por exemplo, um campo de observação de despacho com duas linhas). O `wc -l` conta quebras de linha físicas, enquanto o parser de CSV respeita as aspas e agrupa o registro lógico.",
      },
      {
        question:
          "Qual é a vantagem prática de salvar eventos em JSONL em vez de um arquivo JSON com uma lista `[...]`?",
        answer:
          "No JSONL cada linha é um objeto independente. O leitor processa uma linha por vez com memória constante, pode acrescentar novos registros ao fim sem reescrever o arquivo inteiro e consegue isolar uma única linha corrompida na fila de rejeitados sem invalidar o restante do arquivo.",
      },
    ],
  }),

  defineTopic("ed-datas-fusos-e-identificadores", {
    summary:
      "Padronização temporal com ISO 8601, RFC 3339 e UTC, conversão para fusos locais com `zoneinfo` sem perder o fechamento diário, e geração de chaves naturais, substitutas e hashes determinísticos.",
    why: "Um embarque registrado às 22h30 em Manaus (`America/Manaus`, UTC-4) já aconteceu no dia seguinte em UTC, e às 23h30 em São Paulo (`America/Sao_Paulo`, UTC-3) também vira a meia-noite em UTC. Misturar datas sem fuso, formatos `dd/mm/yyyy` com `mm/dd/yyyy` ou chaves que mudam a cada carga produz fechamentos que nunca batem com a operação.",
    subtopics: [
      {
        id: "ed-datas-fusos-e-identificadores--iso8601-rfc3339",
        text: "ISO 8601 e RFC 3339 como padrão de texto para datas e instantes (`2026-04-12T18:30:00Z` ou com deslocamento explícito `-04:00`): ordenação lexicográfica preserva a ordem cronológica quando o fuso é uniforme",
      },
      {
        id: "ed-datas-fusos-e-identificadores--utc-armazenamento-fuso-negocio",
        text: "Regra de ouro temporal: armazenar instantes em UTC (Tempo Universal Coordenado) com fuso explícito e converter para o fuso de negócio (como `America/Manaus` ou `America/Sao_Paulo`) apenas na camada de apresentação ou no cálculo da data contábil",
      },
      {
        id: "ed-datas-fusos-e-identificadores--fronteira-meia-noite",
        text: "Fronteira de meia-noite no fechamento diário: distinguir `event_ts_utc` (instante exato do evento) de `business_date` (data operacional no fuso do porto ou da cooperativa) para não jogar despachos noturnos para o dia seguinte",
      },
      {
        id: "ed-datas-fusos-e-identificadores--naive-vs-aware-python",
        text: "Objetos `datetime` ingênuos (naive, sem fuso) versus cientes de fuso (aware) em Python: usar `zoneinfo.ZoneInfo` com base IANA (nunca deslocamento fixo manual quando há histórico de horário de verão)",
      },
      {
        id: "ed-datas-fusos-e-identificadores--formatos-ambiguos-data",
        text: "Perigo de datas ambíguas (`04/06/2026`): explicitar o formato de entrada no parser (`strptime`), rejeitar datas impossíveis e nunca confiar em adivinhação automática quando a origem alterna padrão brasileiro e americano",
      },
      {
        id: "ed-datas-fusos-e-identificadores--chaves-naturais-vs-substitutas",
        text: "Chaves naturais (código do porto + número do manifesto) versus chaves substitutas: por que IDs autoincrementais de dois bancos locais colidem quando integrados na mesma tabela analítica",
      },
      {
        id: "ed-datas-fusos-e-identificadores--hash-deterministico",
        text: "Chaves determinísticas por hash (`hashlib.sha256`): normalizar campos (maiúsculas, espaços, separador fixo e tratamento explícito de nulos) antes de gerar o hash para que a mesma entidade produza sempre a mesma chave",
      },
      {
        id: "ed-datas-fusos-e-identificadores--uuid-e-ordenacao",
        text: "Quando usar UUID (Universally Unique Identifier) versus chave determinística: UUID aleatório (v4) serve para identificar uma rodada ou evento novo, mas quebra a idempotência se gerado de novo a cada reprocessamento",
      },
    ],
    tools: [
      "Módulos `datetime`, `zoneinfo` e `hashlib` da biblioteca padrão do Python",
      "Base de fusos IANA (`tzdata` no Windows quando o sistema não traz a base embutida)",
      "RFC 3339 como formato de contrato entre produtores e pipelines",
    ],
    resources: [
      {
        kind: "especificacao",
        title: "RFC 3339: formato de data e hora na Internet (perfil da ISO 8601)",
        url: "https://www.rfc-editor.org/rfc/rfc3339",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Python 3: documentação oficial do módulo datetime",
        url: "https://docs.python.org/3/library/datetime.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Python 3: documentação oficial do módulo zoneinfo (fusos IANA)",
        url: "https://docs.python.org/3/library/zoneinfo.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Python 3: documentação oficial do módulo hashlib",
        url: "https://docs.python.org/3/library/hashlib.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para gerar casos de teste de borda temporal (meia-noite entre Manaus e São Paulo, ano bissexto, datas com e sem deslocamento, strings nulas no hash), mas valide os resultados executando o código Python na sua máquina.",
      prompt:
        'Revise a função Python abaixo que normaliza timestamps de despacho e gera uma chave determinística para registros da Rota Verde Fluvial.\n\nCódigo atual:\n```python\n[cole sua função de data e hash]\n```\nFusos presentes nas origens: [ex.: `America/Manaus`, `America/Sao_Paulo` e UTC].\n\nAvalie e responda:\n1. Onde existe risco de `datetime` naive misturado com aware ou de deslocar um despacho noturno para o dia operacional errado?\n2. Dois registros diferentes podem gerar o mesmo hash por falta de separador ou tratamento de campo vazio (por exemplo, `("AB", "C")` vs `("A", "BC")`)?\n3. Proponha seis casos de teste de borda com entrada e saída esperada em RFC 3339 e hash SHA-256.\n\nRegras:\n- Use apenas `datetime`, `zoneinfo` e `hashlib` da biblioteca padrão.\n- Use códigos sintéticos sem dados pessoais.',
    },
    challenge:
      'Escreva uma função Python que receba despachos da Rota Verde Fluvial vindos de `PRT-MAN` (`America/Manaus`) e `PRT-SAN` (`America/Belem`) com horários próximos da meia-noite. Converta todos os instantes para UTC em RFC 3339, calcule a `data_operacional` no fuso de cada porto e gere um `manifesto_hash` com `hashlib.sha256` a partir de `(porto_id, numero_manifesto, data_operacional)` usando separador inequívoco. Prove com testes que rodar a função duas vezes gera exatamente os mesmos hashes e que `("A1", "2")` não colide com `("A", "12")`.',
    mastery: [
      "Converte datas com fuso local para UTC usando `zoneinfo.ZoneInfo` sem criar objetos `datetime` naive.",
      "Separa o instante do evento em UTC da data operacional de fechamento no fuso do negócio.",
      "Explica por que gerar `uuid4()` durante uma transformação quebra a idempotência do reprocessamento.",
      "Implementa uma chave substituta determinística com SHA-256 tratando nulos, espaços e separadores de campo.",
    ],
    selfCheck: [
      {
        question:
          "Um despacho saiu do porto de Manaus às 22h15 do dia 10/05 (`America/Manaus`, UTC-4). Em UTC, isso é 02h15 do dia 11/05. Qual data deve entrar no fechamento diário do porto?",
        answer:
          "O registro deve guardar o instante exato em UTC (`2026-05-11T02:15:00Z`) para ordenação global sem ambiguidade, mas o fechamento diário do porto usa a data operacional convertida para o fuso do negócio (`2026-05-10`). Usar a data extraída direto do UTC deslocaria todos os despachos entre 20h e 23h59 de Manaus para o dia seguinte.",
      },
      {
        question:
          "Por que concatenar `porto + manifesto` sem separador antes de calcular o SHA-256 cria risco de colisão?",
        answer:
          'Porque entradas diferentes podem gerar exatamente a mesma string concatenada: `porto="PRT1"` com `manifesto="23"` vira `"PRT123"`, igual a `porto="PRT"` com `manifesto="123"`. Usar um separador explícito (ou serialização JSON controlada com escape) e diferenciar `None` de string vazia elimina essa ambiguidade.',
      },
      {
        question:
          "Por que evitar deslocamentos fixos como `UTC-3` em código que processa séries históricas de anos anteriores?",
        answer:
          "Regras de horário de verão mudam ao longo do tempo e variam por região. Um deslocamento fixo erra todas as datas históricas em que o horário de verão estava ativo. Identificadores da base IANA (como `America/Sao_Paulo`) consultam o histórico oficial de transições para cada data.",
      },
    ],
  }),

  defineTopic("ed-ambiente-reprodutivel-e-git", {
    summary:
      "Estruturar um repositório de engenharia de dados reproduzível: ambiente virtual Python (`venv`), declaração de dependências em `pyproject.toml`, `.gitignore` para dados brutos e credenciais, variáveis de ambiente e fluxo limpo em Git.",
    why: "Pipelines que só funcionam na máquina de quem escreveu quebram na primeira tentativa de agendar em servidor ou de passar manutenção para um colega. Além disso, subir acidentalmente um CSV de produção ou um arquivo `.env` com credenciais para um repositório Git expõe dados sensíveis e exige rotação imediata de chaves e limpeza de histórico.",
    subtopics: [
      {
        id: "ed-ambiente-reprodutivel-e-git--estrutura-repositorio",
        text: "Estrutura clara de projeto de dados: separar código-fonte (`src/`), testes (`tests/`), consultas SQL (`sql/`), configurações e pastas locais ignoradas para dados brutos (`data/raw/`, `data/out/`)",
      },
      {
        id: "ed-ambiente-reprodutivel-e-git--venv-isolamento",
        text: "Isolamento com `python -m venv .venv`: por que nunca instalar bibliotecas de pipeline no Python global do sistema operacional e como ativar o ambiente em Linux/macOS e Windows",
      },
      {
        id: "ed-ambiente-reprodutivel-e-git--pyproject-e-dependencias",
        text: "Metadados e dependências em `pyproject.toml` (PEP 621) combinados com travamento de versões exatas (`requirements.lock` ou arquivo de lock) para garantir que a instalação hoje e daqui a seis meses use as mesmas versões",
      },
      {
        id: "ed-ambiente-reprodutivel-e-git--gitignore-dados-e-segredos",
        text: "`.gitignore` pensado para engenharia de dados: bloquear `.venv/`, `__pycache__/`, `.env`, arquivos de banco local (`.db`, `.duckdb`), e pastas de dados brutos (`.csv`, `.parquet`, `.jsonl`) para nunca inflar nem vazar o repositório",
      },
      {
        id: "ed-ambiente-reprodutivel-e-git--config-por-ambiente",
        text: "Configuração fora do código com variáveis de ambiente (`os.environ`): versionar um arquivo `.env.example` contendo apenas os nomes das variáveis e comentários explicando o que cada uma espera, sem valores secretos",
      },
      {
        id: "ed-ambiente-reprodutivel-e-git--segredos-no-historico-git",
        text: "Por que apagar uma senha num commit seguinte não resolve o vazamento: o valor continua acessível no histórico do Git, exigindo revogação imediata da credencial",
      },
      {
        id: "ed-ambiente-reprodutivel-e-git--branches-e-commits-claros",
        text: "Fluxo mínimo de trabalho em Git para pipelines: criar branch por mudança, revisar `git diff` antes de `git add`, escrever commits atômicos que explicam o motivo da alteração e evitar `git add .` às cegas",
      },
      {
        id: "ed-ambiente-reprodutivel-e-git--readme-executavel",
        text: "README reproduzível: comandos exatos para criar o ambiente, gerar dados sintéticos de teste, rodar a suíte automatizada e executar o pipeline ponta a ponta em uma máquina limpa",
      },
    ],
    tools: [
      "Python `venv` e `pip` com `pyproject.toml`",
      "Git (`status`, `diff`, `branch`, `commit`, `.gitignore`)",
      "Editor com extensão de linting/formatação para Python (Ruff)",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Python 3: criação de ambientes virtuais com venv",
        url: "https://docs.python.org/3/library/venv.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Python Packaging User Guide: escrevendo pyproject.toml",
        url: "https://packaging.python.org/en/latest/guides/writing-pyproject-toml/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Git: documentação oficial e livro Pro Git (gratuito)",
        url: "https://git-scm.com/doc",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "GitHub Docs: ignorando arquivos com .gitignore",
        url: "https://docs.github.com/en/get-started/git-basics/ignoring-files",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para revisar seu `.gitignore`, seu `pyproject.toml` e seu README em busca de caminhos fixos da sua máquina ou arquivos temporários esquecidos. Teste a reprodutibilidade de fato clonando o repositório em outra pasta limpa.",
      prompt:
        "Revise a estrutura de repositório de dados abaixo antes do meu primeiro commit público.\n\nÁrvore de pastas e arquivos:\n[cole a saída de `find . -maxdepth 3` ou liste suas pastas]\nConteúdo do `.gitignore`:\n[cole seu `.gitignore`]\nConteúdo do `pyproject.toml`:\n[cole seu `pyproject.toml`]\n\nVerifique:\n1. Há risco de versionar dados brutos, bancos locais, caches ou arquivos de credenciais?\n2. As dependências distinguem o que é necessário para rodar o pipeline do que é só para testes/desenvolvimento?\n3. Escreva um roteiro de 5 passos no README para outra pessoa clonar e rodar o projeto do zero.\n\nRegras:\n- Nunca inclua credenciais ou valores de exemplo parecidos com senhas ou chaves no `.env.example`.\n- Indique separadamente o comando de ativação do `.venv` para Linux/macOS e para Windows.",
    },
    challenge:
      "Crie do zero o repositório local `rota-verde-pipeline` com `src/`, `tests/`, `data/raw/` (ignorado no Git), `pyproject.toml`, `.gitignore`, `.env.example` (somente nomes de variáveis sem valores secretos) e `README.md`. Faça um commit inicial limpo, clone o repositório em uma segunda pasta temporária na sua máquina, crie um `.venv` novo seguindo apenas o seu próprio README e confirme que o comando de teste passa sem nenhum ajuste manual.",
    mastery: [
      "Cria um projeto Python com `.venv` e `pyproject.toml` que instala e roda em uma pasta limpa sem ajustes manuais.",
      "Configura `.gitignore` para impedir que arquivos de dados, bancos locais e `.env` entrem no controle de versão.",
      "Explica por que remover uma credencial num commit posterior não elimina a exposição e qual é a ação obrigatória.",
      "Usa `git status` e `git diff` antes de cada commit para garantir que apenas alterações intencionais sejam gravadas.",
    ],
    selfCheck: [
      {
        question:
          "Você colocou `.env` no `.gitignore`, mas o arquivo já tinha sido commitado ontem. O Git vai parar de rastreá-lo automaticamente?",
        answer:
          "Não. O `.gitignore` só impede que arquivos ainda não rastreados sejam adicionados. Um arquivo já commitado continua sendo rastreado até ser removido do índice com `git rm --cached .env`, e qualquer credencial que esteve nele precisa ser revogada e trocada porque permanece no histórico.",
      },
      {
        question:
          "Por que não versionar os CSVs brutos da operação dentro do repositório Git do pipeline?",
        answer:
          "Primeiro por segurança e privacidade: dados reais não pertencem ao controle de versão de código. Segundo por desempenho: o Git guarda o histórico completo de cada alteração, e arquivos de dados grandes inflam o repositório rapidamente. No Git entram apenas amostras sintéticas minúsculas para testes automatizados.",
      },
      {
        question:
          "Qual é a diferença entre listar `pytest` e `duckdb` soltos em `pyproject.toml` versus manter um arquivo de versões travadas?",
        answer:
          "No `pyproject.toml` você declara as dependências diretas e faixas compatíveis; no arquivo de travamento (lock) ficam fixadas as versões exatas inclusive das dependências transitivas. Sem travamento, uma atualização automática de biblioteca pode mudar comportamento ou quebrar o pipeline em produção meses depois.",
      },
    ],
  }),
];
