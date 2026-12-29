import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const ED_FASE_04: Topic[] = [
  defineTopic("ed-oltp-versus-olap", {
    summary:
      "Por que tabelas desenhadas para gravar operações do dia a dia (OLTP) travam relatórios históricos (OLAP), e como separar responsabilidades por meio de desnormalização controlada.",
    why: "No sistema transacional da Rota Verde Fluvial, cada despacho de carga gera linhas em seis tabelas normalizadas no PostgreSQL para evitar anomalia de escrita. Quando a diretoria pede o total de toneladas por bacia e faixa térmica nos últimos doze meses direto nesse banco, a consulta exige junções pesadas, compete por memória com a emissão de novos manifestos e não preserva atributos antigos quando uma embarcação muda de categoria. Separar o modelo analítico protege a operação e entrega histórico íntegro.",
    subtopics: [
      {
        id: "ed-oltp-versus-olap--padroes-de-acesso",
        text: "Contraste de padrões de acesso: sistemas transacionais (OLTP, Online Transaction Processing) fazem muitas leituras e escritas curtas em poucas linhas por chave primária; sistemas analíticos (OLAP, Online Analytical Processing) varrem milhões de linhas agregando poucas colunas por período",
      },
      {
        id: "ed-oltp-versus-olap--custo-da-normalizacao-em-analise",
        text: "Por que a terceira forma normal atrapalha consultas analíticas: espalhar embarcação, frota, porto, município e bacia em tabelas encadeadas multiplica junções e obriga cada analista a conhecer chaves internas da aplicação",
      },
      {
        id: "ed-oltp-versus-olap--desnormalizacao-controlada",
        text: "Desnormalização controlada na camada analítica: agrupar atributos descritivos próximos ao ponto de leitura reduz junções repetitivas sem abrir mão de consistência, porque a escrita passa por pipelines controlados e não por usuários concorrentes",
      },
      {
        id: "ed-oltp-versus-olap--desacoplamento-da-aplicacao",
        text: "Desacoplamento entre aplicação e relatórios: quando painéis leem direto das tabelas internas do sistema operacional, qualquer refatoração de coluna pela equipe de software quebra fechamentos financeiros no dia seguinte",
      },
      {
        id: "ed-oltp-versus-olap--historico-versus-estado-atual",
        text: "Estado atual versus memória histórica: bancos transacionais costumam sobrescrever o status e a capacidade da embarcação `EMB-014` no lugar; modelos analíticos registram eventos e versões para responder como a operação estava em qualquer data passada",
      },
      {
        id: "ed-oltp-versus-olap--contratos-de-camada-analitica",
        text: "Separação de responsabilidades por camada: a aplicação garante integridade da transação; a engenharia de dados traduz o esquema operacional em tabelas estáveis, com nomes de negócio e regras documentadas para consumo",
      },
      {
        id: "ed-oltp-versus-olap--modelo-dimensional-como-lingua",
        text: "Modelagem dimensional como ponte entre negócio e código: organizar dados em eventos mensuráveis (fatos) e contextos de filtro (dimensões) facilita perguntas recorrentes e mantém consultas previsíveis",
      },
      {
        id: "ed-oltp-versus-olap--quando-nao-duplicar",
        text: "Quando ainda não vale construir um banco analítico separado: em operações pequenas com baixo volume e sem impacto de contenção na réplica de leitura, consultas sobre visões dedicadas podem bastar até surgirem exigências de histórico ou múltiplas origens",
      },
    ],
    tools: [
      "PostgreSQL (origem OLTP)",
      "DuckDB (laboratório analítico local)",
      "Diagramas de entidade-relacionamento e esquema dimensional",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "dbt Labs: glossário técnico de modelagem dimensional",
        url: "https://docs.getdbt.com/terms/dimensional-modeling",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: definição de dados e tabelas (DDL)",
        url: "https://www.postgresql.org/docs/current/ddl.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Google Cloud BigQuery: desnormalização e estruturas aninhadas",
        url: "https://cloud.google.com/bigquery/docs/best-practices-performance-nested",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use o assistente para simular um esquema transacional complexo e desafiar suas decisões de desnormalização, verificando sempre quais perguntas de negócio ficariam mais lentas ou ambíguas.",
      prompt:
        "Atue como revisor de arquitetura de dados. Tenho um banco OLTP da cooperativa Rota Verde Fluvial com as tabelas: [liste suas tabelas operacionais, chaves primárias e estrangeiras]. Preciso desenhar a camada analítica para responder às perguntas de negócio: [liste 3 perguntas recorrentes com período e recorte]. Não escreva o modelo completo de uma vez; primeiro aponte três riscos concretos de consultar o banco transacional diretamente, indique quais atributos perderiam histórico se sobrescritos e proponha quais tabelas devem ser consolidadas em um primeiro corte analítico, justificando pelo padrão de leitura.",
    },
    challenge:
      "Pegue um esquema transacional com cinco tabelas normalizadas (por exemplo: `despachos`, `itens_carga`, `embarcacoes`, `portos`, `bacias`) no DuckDB ou SQLite, popule com 500 registros sintéticos da Rota Verde Fluvial e escreva a mesma consulta de toneladas por bacia primeiro sobre o esquema normalizado e depois sobre um recorte analítico desnormalizado. Compare quantidade de junções, legibilidade e o que acontece quando uma embarcação muda de bacia.",
    mastery: [
      "Diferencia padrões de leitura e escrita entre cargas OLTP e OLAP com exemplos concretos",
      "Explica por que consultar tabelas internas da aplicação cria acoplamento frágil para relatórios",
      "Justifica quando desnormalizar atributos para leitura analítica sem introduzir ambiguidade",
      "Identifica sinais de que uma operação precisa sair de consultas na réplica para uma camada analítica dedicada",
    ],
    selfCheck: [
      {
        question:
          "Se a cooperativa já possui uma réplica de leitura do PostgreSQL, por que ainda faz sentido modelar tabelas analíticas separadas?",
        answer:
          "A réplica de leitura reduz o impacto de CPU e disco no banco principal, mas mantém exatamente o mesmo esquema operacional normalizado, sem histórico de atributos sobrescritos e acoplado a mudanças de coluna da aplicação. A camada analítica resolve semântica, histórico e integração com outras fontes, além do desempenho.",
      },
      {
        question:
          "Desnormalizar na camada analítica traz de volta as anomalias de atualização que a normalização evita?",
        answer:
          "Não da mesma forma, porque tabelas analíticas não recebem edições pontuais de dezenas de telas de usuário. Elas são reconstruídas ou atualizadas em lote por pipelines determinísticos a partir da camada prata, o que mantém a consistência sob controle do código.",
      },
    ],
  }),

  defineTopic("ed-tabelas-fato-e-grao", {
    summary:
      "Como declarar o grão de uma tabela fato antes de escrever SQL, classificar medidas aditivas, semi-aditivas e não-aditivas e escolher entre fato transacional, foto periódica e acúmulo de etapas.",
    why: "Sem declarar o que uma única linha representa, uma tabela de despachos da Rota Verde Fluvial mistura linhas de manifesto inteiro com linhas de lote de carga refrigerada. Quando alguém soma `peso_toneladas`, o valor do manifesto se repete em cada lote e infla o faturamento em silêncio. Definir o grão e o tipo de fato antes da primeira linha de código impede duplicação silenciosa e escolhe a estrutura certa para cada processo.",
    subtopics: [
      {
        id: "ed-tabelas-fato-e-grao--declaracao-explicita-de-grao",
        text: "Declaração explícita do grão: frase objetiva que define o que uma linha representa (por exemplo, um lote de carga embarcado em um manifesto específico), escrita antes de escolher colunas ou chaves estrangeiras",
      },
      {
        id: "ed-tabelas-fato-e-grao--medidas-aditivas",
        text: "Medidas aditivas: valores que podem ser somados livremente ao longo de qualquer dimensão (como `peso_toneladas`, `valor_frete_brl` e `litros_combustivel`), formando a base mais segura para agregações",
      },
      {
        id: "ed-tabelas-fato-e-grao--medidas-semi-aditivas",
        text: "Medidas semi-aditivas: quantidades somáveis em algumas dimensões mas não no tempo, como a ocupação de câmara fria por embarcação ao fim do dia; somar sete dias seguidos distorce o estoque real e pede média ou último valor do período",
      },
      {
        id: "ed-tabelas-fato-e-grao--medidas-nao-aditivas",
        text: "Medidas não-aditivas: razões, temperaturas e percentuais (como temperatura média da câmara ou custo por tonelada); em vez de armazenar só a razão pronta, guardar numerador e denominador aditivos permite recalcular em qualquer nível",
      },
      {
        id: "ed-tabelas-fato-e-grao--fato-transacional",
        text: "Tabela fato transacional: uma linha por evento ocorrido em um instante específico (como a entrega de um lote `CARGA-FRIA-082` em `PRT-SAN`), preservando o detalhe mais fino possível para reconstruir qualquer resumo",
      },
      {
        id: "ed-tabelas-fato-e-grao--foto-periodica",
        text: "Fato de foto periódica (periodic snapshot): uma linha por entidade a cada intervalo regular (por exemplo, posição e ocupação diária de cada embarcação no fechamento de 23:59 UTC), ideal para acompanhar saldos e disponibilidade ao longo do tempo",
      },
      {
        id: "ed-tabelas-fato-e-grao--acumulo-de-etapas",
        text: "Fato de acúmulo de etapas (accumulating snapshot): uma linha por ciclo de vida de processo com múltiplas colunas de data (agendado, embarcado, atracado, descarregado) que são preenchidas conforme o despacho avança, facilitando medir tempos entre marcos",
      },
      {
        id: "ed-tabelas-fato-e-grao--fato-sem-medida",
        text: "Tabela fato sem medida (factless fact): registra apenas a ocorrência de um evento ou cobertura (por exemplo, quais embarcações estavam disponíveis em qual porto em cada dia), onde a contagem de linhas é a própria métrica",
      },
      {
        id: "ed-tabelas-fato-e-grao--erro-de-misturar-graos",
        text: "O perigo de misturar grãos na mesma tabela: trazer `frete_total_manifesto` para uma tabela no grão de item de carga sem rateio faz `SUM(frete_total_manifesto)` multiplicar o valor pelo número de lotes do manifesto",
      },
    ],
    tools: [
      "DuckDB ou PostgreSQL",
      "SQL analítico",
      "Documentação de contratos de tabela (YAML/Markdown)",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "dbt Labs: boas práticas para estruturar modelos marts",
        url: "https://docs.getdbt.com/best-practices/how-we-structure/4-marts",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "dbt Labs: guia de boas práticas de engenharia de analytics",
        url: "https://docs.getdbt.com/guides/best-practices",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "DuckDB: referência de consultas SELECT e agregações",
        url: "https://duckdb.org/docs/stable/sql/query_syntax/select",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Apresente uma especificação de tabela fato com grão e colunas ao assistente e peça que ele invente consultas que quebrem suas medidas (por exemplo, somando semi-aditivas no tempo) para testar se o desenho resiste.",
      prompt:
        "Vou enviar a especificação de uma tabela fato para a cooperativa Rota Verde Fluvial contendo nome, declaração de grão, chaves estrangeiras e medidas candidatas: [cole sua especificação completa]. Avalie se a frase de grão está inequívoca, classifique cada medida em aditiva, semi-aditiva ou não-aditiva e indique se alguma razão pronta deveria ser substituída por numerador e denominador. Aponte qualquer coluna que viole o grão declarado e escreva uma consulta SQL que demonstraria a inflação silenciosa de totais caso alguém agregasse essa coluna de forma ingênua.",
    },
    challenge:
      "Desenhe três tabelas fato no DuckDB para a Rota Verde Fluvial usando dados sintéticos: `fct_lotes_despachados` (transacional), `fct_ocupacao_diaria_embarcacao` (foto periódica) e `fct_ciclo_despacho` (acúmulo de etapas com quatro marcos de data). Para cada uma, escreva em comentário a declaração de grão, uma consulta válida e um exemplo comentado de agregação incorreta que violaria a natureza da medida.",
    mastery: [
      "Redige declarações de grão inequívocas antes de modelar colunas de uma tabela fato",
      "Classifica medidas em aditivas, semi-aditivas e não-aditivas e evita armazenar razões sem seus componentes",
      "Escolhe corretamente entre fato transacional, foto periódica e acúmulo de etapas para um processo de negócio",
      "Detecta e corrige mistura de grãos que inflaria totais em consultas de agregação",
    ],
    selfCheck: [
      {
        question:
          "Por que armazenar `custo_por_tonelada` já dividido em uma tabela fato costuma gerar números errados em painéis?",
        answer:
          "Porque razões são medidas não-aditivas: a média simples das razões por viagem não equivale à soma do custo total dividida pela soma das toneladas (média ponderada). O correto é armazenar `custo_total_brl` e `peso_toneladas` e calcular a razão na camada de consulta ou métrica.",
      },
      {
        question:
          "Qual tipo de tabela fato responde mais facilmente quanto tempo um despacho leva entre o embarque em `PRT-MAN` e a descarga em `PRT-SAN`?",
        answer:
          "O fato de acúmulo de etapas (accumulating snapshot), porque reúne em uma única linha por despacho as datas de cada marco do ciclo de vida e permite subtrair os tempos diretamente sem auto-junções complexas sobre logs de eventos.",
      },
    ],
  }),

  defineTopic("ed-dimensoes-e-chaves-substitutas", {
    summary:
      "Como projetar dimensões descritivas ricas, construir a dimensão calendário, gerar chaves substitutas determinísticas ou sequenciais e manter dimensões conformadas entre diferentes áreas.",
    why: "Se a tabela de despachos usa o código natural do porto (`PRT-MAN`) vindo do sistema operacional e o módulo de manutenção usa o código de um fornecedor externo (`AM-001`), cruzar custo de manutenção com receita de frete vira uma coleção de `CASE WHEN` espalhados por dezenas de consultas. Dimensões bem desenhadas, chaves substitutas desacopladas da origem e dimensões conformadas criam um vocabulário único para toda a cooperativa.",
    subtopics: [
      {
        id: "ed-dimensoes-e-chaves-substitutas--atributos-descritivos",
        text: "Papel das dimensões como contexto de filtro e agrupamento: atributos legíveis em texto completo (bacia hidrográfica, tipo de casco, classe térmica) em vez de códigos opacos que obrigam quem consulta a decorar tabelas auxiliares",
      },
      {
        id: "ed-dimensoes-e-chaves-substitutas--dimensao-calendario",
        text: "Dimensão calendário (`dim_calendario`): tabela pré-gerada com uma linha por dia contendo dia da semana, mês, trimestre, safra ou período de cheia/seca da bacia, feriados nacionais e sinalizadores de dia útil, evitando repetir lógica de data em toda consulta",
      },
      {
        id: "ed-dimensoes-e-chaves-substitutas--chaves-substitutas",
        text: "Chaves substitutas (surrogate keys) versus chaves naturais: por que a chave primária analítica não deve depender diretamente do identificador do sistema de origem, protegendo o modelo contra reutilização de códigos e fusão de múltiplas fontes",
      },
      {
        id: "ed-dimensoes-e-chaves-substitutas--hash-versus-sequencial",
        text: "Chaves substitutas determinísticas (hash) versus sequenciais inteiras: hashes sobre chave natural + fonte + versão permitem cargas paralelas e idempotentes sem coordenar contadores; inteiros ocupam menos espaço e aceleram junções em motores que otimizam chaves numéricas",
      },
      {
        id: "ed-dimensoes-e-chaves-substitutas--dimensoes-degeneradas",
        text: "Dimensões degeneradas: identificadores de documento operacional (como `numero_manifesto`) que ficam diretamente na tabela fato sem precisar de uma tabela de dimensão própria quando não possuem outros atributos descritivos",
      },
      {
        id: "ed-dimensoes-e-chaves-substitutas--dimensoes-conformadas",
        text: "Dimensões conformadas: tabelas compartilhadas entre múltiplos fatos (por exemplo, a mesma `dim_porto` e `dim_embarcacao` ligadas tanto a `fct_despachos` quanto a `fct_manutencoes`), garantindo que o filtro por bacia produza o mesmo recorte em toda a empresa",
      },
      {
        id: "ed-dimensoes-e-chaves-substitutas--dimensoes-lixeira-e-papel",
        text: "Dimensões de bandeiras (junk dimensions) e dimensões de papel (role-playing): agrupar vários sinalizadores booleanos de baixa cardinalidade numa dimensão enxuta, e reutilizar `dim_porto` como porto de origem e porto de destino via visões ou apelidos",
      },
      {
        id: "ed-dimensoes-e-chaves-substitutas--registro-desconhecido",
        text: "Tratamento de chaves ausentes ou chegada tardia: inserir um registro sentinela explícito (`Desconhecido` / `Não informado`) na dimensão evita que `INNER JOIN` descarte silenciosamente linhas válidas da tabela fato",
      },
    ],
    tools: [
      "PostgreSQL ou DuckDB",
      "Funções de hash criptográfico (`md5` / `sha256`)",
      "dbt (conceito de chaves substitutas)",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "dbt Labs: o que são chaves substitutas (surrogate keys)",
        url: "https://docs.getdbt.com/terms/surrogate-key",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "dbt Labs: documentação de snapshots para dimensões",
        url: "https://docs.getdbt.com/docs/build/snapshots",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: módulo pgcrypto e funções de hash criptográfico",
        url: "https://www.postgresql.org/docs/current/pgcrypto.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça ao assistente para revisar os atributos candidatos das suas dimensões e detectar campos que na verdade pertencem ao fato ou que sofreriam colisão ao integrar uma segunda fonte de dados.",
      prompt:
        "Analise minha proposta de dimensões para a Rota Verde Fluvial (`dim_embarcacao`, `dim_porto`, `dim_calendario`): [cole as colunas de cada dimensão, os tipos e a expressão da chave substituta]. Verifique quatro pontos: (1) se há algum atributo volátil demais ou medida disfarçada de dimensão; (2) se a fórmula da chave substituta trata valores nulos e usa delimitador explícito antes do hash para evitar colisões; (3) se existe registro sentinela para chaves ausentes; (4) como `dim_porto` deve ser referenciada em `fct_despachos` para origem e destino sem duplicar a tabela física.",
    },
    challenge:
      "Crie no DuckDB uma `dim_calendario` cobrindo dois anos completos (incluindo coluna de período hidrológico cheia/seca fictício) e uma `dim_porto` com chave substituta gerada por hash determinístico tratando nulos com delimitador explícito, além de um registro sentinela para porto não informado. Faça um `LEFT JOIN` com uma pequena `fct_despachos` que contenha um código de porto ausente e confirme que nenhuma tonelada se perde na soma.",
    mastery: [
      "Constrói uma dimensão calendário completa e explica por que ela substitui cálculos repetidos de data",
      "Compara chaves substitutas por hash determinístico e chaves sequenciais quanto a idempotência e custo de junção",
      "Aplica dimensões conformadas, degeneradas e de papel (origem/destino) em um esquema dimensional coerente",
      "Previne perda silenciosa de fatos usando registros sentinela para chaves ausentes ou tardias",
    ],
    selfCheck: [
      {
        question:
          "Ao concatenar duas colunas de texto para gerar uma chave substituta por hash, por que é necessário usar um separador e tratar nulos?",
        answer:
          "Sem separador, `('AB', 'C')` e `('A', 'BC')` geram a mesma string `'ABC'` e colidem no mesmo hash. Sem substituir `NULL` por um marcador explícito, a concatenação pode virar `NULL` inteiro (dependendo do dialeto SQL) ou igualar combinações distintas.",
      },
      {
        question:
          "Por que manter o registro sentinela `Desconhecido` na dimensão em vez de deixar a chave estrangeira como `NULL` na tabela fato?",
        answer:
          "Deixar `NULL` na chave estrangeira faz com que qualquer `INNER JOIN` feito por ferramentas de BI descarte essas linhas da fato silenciosamente. Apontar para um registro sentinela mantém a integridade referencial e deixa explícito nos relatórios quanto do volume está sem classificação.",
      },
    ],
  }),

  defineTopic("ed-historico-em-dimensoes-scd", {
    summary:
      "Como tratar atributos que mudam ao longo do tempo (Slowly Changing Dimensions — SCD tipos 0, 1, 2 e 3), manter intervalos de vigência corretos e cruzar fatos passados com a versão exata da dimensão.",
    why: "Em março, a embarcação `EMB-014` operava na rota do Rio Madeira com capacidade de 180 toneladas; em julho, passou por reforma, subiu para 240 toneladas e foi transferida para o Rio Tapajós. Se a tabela `dim_embarcacao` simplesmente sobrescrever o registro, todos os despachos de janeiro a junho passam a aparecer no Tapajós, distorcendo a série histórica de volume por bacia. Escolher o tipo certo de SCD decide o que o passado deve mostrar.",
    subtopics: [
      {
        id: "ed-historico-em-dimensoes-scd--scd-tipo-0-e-1",
        text: "SCD Tipo 0 (imutável) e Tipo 1 (sobrescrever): o Tipo 0 impede alterações em atributos fixos como data de construção do casco; o Tipo 1 substitui o valor antigo pelo novo, adequado para corrigir erro de digitação onde manter o errado só atrapalharia",
      },
      {
        id: "ed-historico-em-dimensoes-scd--scd-tipo-2-estrutura",
        text: "SCD Tipo 2 (nova linha por versão): preserva o histórico completo criando um novo registro a cada mudança relevante, com nova chave substituta e colunas de controle `valid_from`, `valid_to` e `is_current`",
      },
      {
        id: "ed-historico-em-dimensoes-scd--scd-tipo-3-e-hibridos",
        text: "SCD Tipo 3 (coluna anterior) e combinações práticas: guardar `bacia_atual` e `bacia_anterior` na mesma linha atende comparações simples de antes-e-depois sem multiplicar linhas, mas não guarda múltiplas transições; na prática, uma mesma dimensão pode usar Tipo 1 em alguns campos e Tipo 2 em outros",
      },
      {
        id: "ed-historico-em-dimensoes-scd--intervalos-sem-sobreposicao",
        text: "Invariantes de vigência no SCD Tipo 2: intervalos semiabertos (`valid_from <= ts < valid_to`) evitam buracos de um segundo e sobreposições; apenas uma versão por chave natural pode ter `is_current = true` e `valid_to IS NULL` (ou data-teto padronizada)",
      },
      {
        id: "ed-historico-em-dimensoes-scd--juncao-temporal-com-fato",
        text: "Junção temporal correta entre fato e dimensão SCD Tipo 2: ao carregar a tabela fato, buscar a chave substituta cuja janela de vigência contém a data do evento (point-in-time lookup), garantindo que fatos antigos apontem sempre para a versão vigente na época",
      },
      {
        id: "ed-historico-em-dimensoes-scd--visao-as-was-versus-as-is",
        text: "Consultar 'como era' (as-was) versus 'como está hoje' (as-is): a chave substituta no fato entrega automaticamente a fotografia histórica; para reclassificar o passado pela estrutura atual, basta cruzar pela chave natural filtrando `is_current = true`",
      },
      {
        id: "ed-historico-em-dimensoes-scd--implementacao-idempotente",
        text: "Implementação idempotente em SQL (`MERGE` e snapshots): comparar hash dos atributos monitorados entre origem e versão vigente, fechar a linha anterior e inserir a nova dentro de uma operação atômica sem duplicar versões ao reexecutar o mesmo dia",
      },
      {
        id: "ed-historico-em-dimensoes-scd--chegada-tardia-e-retroativa",
        text: "Mudanças retroativas e dimensões de chegada tardia: quando uma correção chega dias depois do fato já carregado, é preciso decidir entre reprocessar a partição da fato ou ajustar as janelas de vigência com cuidado para não quebrar a linha do tempo",
      },
      {
        id: "ed-historico-em-dimensoes-scd--custo-de-explosao-de-versoes",
        text: "Evitar explosão de versões no SCD Tipo 2: incluir colunas de alta frequência de mudança (como horímetro do motor atualizado de hora em hora) em uma dimensão Tipo 2 multiplica linhas sem necessidade; atributos voláteis devem ir para uma tabela fato ou mini-dimensão",
      },
    ],
    tools: ["DuckDB ou PostgreSQL", "SQL (`MERGE`, funções de janela `LEAD`)", "dbt Snapshots"],
    resources: [
      {
        kind: "documentacao",
        title: "dbt Labs: implementação de SCD Tipo 2 com Snapshots",
        url: "https://docs.getdbt.com/docs/build/snapshots",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Delta Lake: comandos de atualização e MERGE para dimensões históricas",
        url: "https://docs.delta.io/latest/delta-update.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Apache Iceberg: operações de escrita e MERGE INTO",
        url: "https://iceberg.apache.org/docs/latest/spark-writes/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use o assistente para gerar cenários de borda temporais (duas mudanças no mesmo dia, reexecução do lote, fato anterior à primeira versão) e teste seu SQL SCD Tipo 2 contra cada um deles.",
      prompt:
        "Tenho um script SQL que mantém a dimensão `dim_embarcacao` como SCD Tipo 2 para a cooperativa Rota Verde Fluvial: [cole seu SQL de carga e as colunas de vigência]. Gere quatro casos de teste em formato de linhas de entrada cobrindo: (1) reexecução idempotente do mesmo lote diário; (2) mudança de bacia seguida de retorno ao valor original semanas depois; (3) alteração apenas em atributo Tipo 1; (4) despacho com data exatamente igual à fronteira de vigência. Diga em qual desses casos meu script falharia ou criaria intervalos sobrepostos.",
    },
    challenge:
      "Escreva um script SQL no DuckDB que receba três cargas diárias sucessivas de `dim_embarcacao` (com uma embarcação mudando de bacia no dia 2 e sem mudanças no dia 3) e construa a tabela SCD Tipo 2 com `sk_embarcacao`, `valid_from`, `valid_to` e `is_current`. Depois, rode a carga do dia 3 duas vezes e escreva uma consulta de verificação provando que não há sobreposição de datas, nem buracos, nem duplicação de versões correntes.",
    mastery: [
      "Escolhe entre SCD tipos 0, 1, 2 e 3 conforme a exigência de auditoria e o tipo de mudança de cada atributo",
      "Garante invariantes de vigência (intervalos semiabertos sem lacunas nem sobreposições) em tabelas SCD Tipo 2",
      "Executa junção temporal entre fatos e dimensões históricas distinguindo análises as-was e as-is",
      "Identifica atributos de alta volatilidade que causariam explosão de linhas se monitorados em SCD Tipo 2",
    ],
    selfCheck: [
      {
        question:
          "Por que usar intervalos semiabertos (`valid_from <= data_evento AND data_evento < valid_to`) em vez de `BETWEEN` com data de fim inclusiva?",
        answer:
          "Com `BETWEEN`, uma mudança ocorrida exatamente no instante da fronteira casa com duas versões ao mesmo tempo e duplica a linha da tabela fato na junção. O intervalo semiaberto garante que todo instante pertence a no máximo uma versão.",
      },
      {
        question:
          "Se uma embarcação muda da bacia A para a B em junho e volta para a bacia A em agosto, quantas linhas ela deve ter em uma dimensão SCD Tipo 2?",
        answer:
          "Três linhas distintas, cada uma com sua chave substituta e seu intervalo de vigência: uma para o primeiro período na bacia A, uma para o período na bacia B e uma nova versão corrente para o retorno à bacia A.",
      },
    ],
  }),

  defineTopic("ed-estrela-floco-e-tabelas-largas", {
    summary:
      "Comparação objetiva entre esquema estrela (Star Schema), floco de neve (Snowflake Schema) e tabela larga desnormalizada (OBT) em motores colunares modernos, pesando custo de junção, manutenção e facilidade de consumo.",
    why: "Equipes de dados frequentemente debatem se devem entregar um esquema estrela clássico ou uma única tabela larga (OBT, One Big Table) para o painel da Rota Verde Fluvial. Em bancos orientados a linhas, evitar redundância era prioridade; em motores colunares que comprimem strings repetidas com dicionário e cobram por bytes lidos, o equilíbrio muda. Entender os trade-offs evita tanto junções desnecessárias quanto tabelas gigantes impossíveis de manter.",
    subtopics: [
      {
        id: "ed-estrela-floco-e-tabelas-largas--esquema-estrela",
        text: "Esquema estrela (Star Schema): uma tabela fato central cercada por dimensões desnormalizadas em um único salto de junção; oferece leitura simples, boa reutilização de dimensões conformadas e previsibilidade em ferramentas de BI (Business Intelligence)",
      },
      {
        id: "ed-estrela-floco-e-tabelas-largas--esquema-floco-de-neve",
        text: "Esquema floco de neve (Snowflake Schema): normaliza hierarquias dentro das próprias dimensões (por exemplo, `dim_porto` apontando para `dim_municipio` que aponta para `dim_bacia`), reduzindo repetição textual mas acrescentando camadas de `JOIN` em toda consulta",
      },
      {
        id: "ed-estrela-floco-e-tabelas-largas--tabela-larga-obt",
        text: "Tabela larga desnormalizada (OBT, One Big Table): pré-junta a tabela fato com as principais dimensões em uma única tabela pronta para consumo; elimina `JOIN` na hora da consulta e simplifica filtros em painéis rápidos e pipelines de ciência de dados",
      },
      {
        id: "ed-estrela-floco-e-tabelas-largas--impacto-em-motores-colunares",
        text: "Comportamento em motores colunares (Parquet, BigQuery, ClickHouse, DuckDB): colunas de texto repetidas em OBT comprimem muito bem via codificação de dicionário e RLE, reduzindo o impacto em disco, mas consultas `SELECT *` leem dezenas de colunas caras",
      },
      {
        id: "ed-estrela-floco-e-tabelas-largas--custo-de-manutencao-e-reprocessamento",
        text: "Custo de manutenção e atualização: em um esquema estrela, corrigir um atributo de `dim_porto` (SCD Tipo 1) altera uma tabela pequena; em uma OBT, propagar a correção exige reescrever partições inteiras da tabela fato histórica",
      },
      {
        id: "ed-estrela-floco-e-tabelas-largas--multiplos-fatos-e-conformidade",
        text: "Limites da OBT com múltiplos processos: cruzar despachos com custos de manutenção em duas OBTs separadas perde o ponto único de verdade das dimensões, enquanto o esquema estrela compartilha dimensões conformadas sem duplicar regras",
      },
      {
        id: "ed-estrela-floco-e-tabelas-largas--padrao-hibrido-na-pratica",
        text: "Padrão híbrido comum em plataformas modernas: modelar a camada ouro central como esquema estrela (fonte de verdade governada e reutilizável) e materializar tabelas largas específicas apenas como camada de entrega para painéis de alta concorrência",
      },
      {
        id: "ed-estrela-floco-e-tabelas-largas--estruturas-aninhadas",
        text: "Tipos estruturados e aninhados (`STRUCT` e `ARRAY`): em motores como BigQuery, DuckDB e Parquet, aninhar itens de carga dentro do registro do manifesto preserva hierarquia pai-filho sem explodir linhas antes da agregação",
      },
    ],
    tools: ["DuckDB", "Apache Parquet", "BigQuery / ClickHouse (conceitos colunares)"],
    resources: [
      {
        kind: "documentacao",
        title: "Google Cloud BigQuery: desnormalização e colunas aninhadas",
        url: "https://cloud.google.com/bigquery/docs/best-practices-performance-nested",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "ClickHouse: guia de modelagem e desnormalização",
        url: "https://clickhouse.com/docs/data-modeling/denormalization",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "dbt Labs: estruturação de marts e camada de exposição",
        url: "https://docs.getdbt.com/best-practices/how-we-structure/4-marts",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça ao assistente para defender a opção oposta à sua escolha inicial (estrela versus OBT) em um cenário específico, forçando você a justificar a decisão com base em custo de escrita, leitura e manutenção.",
      prompt:
        "Para o caso da cooperativa Rota Verde Fluvial, decidi entregar o modelo analítico no formato [estrela / floco de neve / OBT] considerando [descreva volume estimado de linhas, frequência de mudança nas dimensões, motor colunar usado e ferramentas de consumo]. Faça o papel de contraponto técnico rigoroso: aponte três cenários práticos em que minha escolha ficaria cara em computação ou difícil de manter, explique o impacto na atualização de atributos descritivos e sugira uma medição concreta que eu possa executar localmente no DuckDB para comparar as alternativas.",
    },
    challenge:
      "Gere um conjunto sintético de 500 mil despachos da Rota Verde Fluvial no DuckDB e salve em Parquet nos dois formatos: esquema estrela (`fct_despachos.parquet` + `dim_porto.parquet` + `dim_embarcacao.parquet`) e tabela larga (`obt_despachos.parquet`). Compare o tamanho total em disco, o tempo de execução de três consultas agregadas e o tempo para atualizar o nome de um porto nos dois desenhos.",
    mastery: [
      "Explica as diferenças estruturais entre esquema estrela, floco de neve e tabela larga desnormalizada",
      "Avalia o impacto da compressão colunar e do custo de reescrita ao escolher entre estrela e OBT",
      "Identifica quando um desenho híbrido (estrela como núcleo + OBT de entrega) equilibra governança e latência",
      "Usa colunas estruturadas (`STRUCT`/`ARRAY`) quando faz sentido preservar relações pai-filho sem multiplicar linhas",
    ],
    selfCheck: [
      {
        question:
          "Por que uma tabela larga (OBT) nem sempre ocupa muito mais disco do que um esquema estrela quando salva em Parquet?",
        answer:
          "Porque formatos colunares aplicam codificação de dicionário e compressão por coluna homogênea; repetir o nome de uma bacia ou porto milhares de vezes custa poucos bytes extras por bloco, embora o custo de reescrever a tabela inteira ao alterar um atributo continue alto.",
      },
      {
        question: "Em que situação o esquema floco de neve traz mais atrito do que benefício?",
        answer:
          "Quando hierarquias rasas e pequenas (como porto, município e estado) são separadas em várias tabelas ligadas por chaves; isso economiza espaço desprezível e obriga toda consulta analítica a encadear múltiplas junções e filtros.",
      },
    ],
  }),

  defineTopic("ed-data-vault-e-modelagem-em-escala", {
    summary:
      "Motivação e blocos centrais do Data Vault 2.0 (Hubs, Links e Satélites) para integrar múltiplas fontes com auditabilidade completa, e critérios objetivos para saber quando sua complexidade não compensa.",
    why: "Quando a Rota Verde Fluvial cresce e passa a integrar dados de três sistemas diferentes de portos parceiros, um ERP financeiro e uma seguradora, cada origem traz regras próprias e muda de formato em ritmos distintos. Modelar direto em esquema estrela força reescrever tabelas inteiras a cada nova fonte. O Data Vault 2.0 separa identidade de negócio, relacionamentos e histórico descritivo para absorver novas origens sem perder trilha de auditoria — mas cobra um preço alto em quantidade de tabelas e junções.",
    subtopics: [
      {
        id: "ed-data-vault-e-modelagem-em-escala--motivacao-e-auditabilidade",
        text: "Motivação do Data Vault 2.0: ambientes regulados ou com dezenas de sistemas de origem onde é obrigatório auditar exatamente qual fonte enviou cada valor, em qual instante, sem sobrescrever registros históricos",
      },
      {
        id: "ed-data-vault-e-modelagem-em-escala--hubs-chaves-de-negocio",
        text: "Hubs: armazenam apenas a lista única de chaves de negócio (como `codigo_embarcacao` ou `codigo_porto`), sua chave hash, data de carga (`load_date`) e origem (`record_source`), sem atributos descritivos",
      },
      {
        id: "ed-data-vault-e-modelagem-em-escala--links-relacionamentos",
        text: "Links: registram relacionamentos muitos-para-muitos entre dois ou mais Hubs (por exemplo, qual embarcação realizou qual despacho em qual porto), permitindo absorver mudanças de cardinalidade sem redesenhar tabelas existentes",
      },
      {
        id: "ed-data-vault-e-modelagem-em-escala--satelites-historico",
        text: "Satélites: guardam os atributos descritivos e seu histórico completo ligados a um Hub ou Link, funcionando em modo somente inserção (insert-only) com detecção de mudança via hash de atributos (`hashdiff`)",
      },
      {
        id: "ed-data-vault-e-modelagem-em-escala--carga-paralela-insert-only",
        text: "Carga paralela orientada a inserção: como Hubs, Links e Satélites são desacoplados por chaves hash determinísticas, pipelines podem carregar novas origens em paralelo sem esperar chaves sequenciais de outras tabelas",
      },
      {
        id: "ed-data-vault-e-modelagem-em-escala--camada-de-informacao",
        text: "Data Vault não é para consulta direta do usuário final: por multiplicar junções entre Hubs, Links e Satélites, exige uma camada de informação acima dele (como tabelas Point-in-Time, Bridges e esquemas estrela) para servir painéis de BI",
      },
      {
        id: "ed-data-vault-e-modelagem-em-escala--quando-nao-usar",
        text: "Quando a complexidade não compensa: equipes enxutas com poucas origens estáveis costumam gastar meses mantendo dezenas de tabelas de Vault que poderiam ser entregues com clareza em camadas bronze, prata e esquema estrela",
      },
    ],
    tools: [
      "PostgreSQL ou DuckDB",
      "dbt Core (padrões de automação de Data Vault)",
      "Modelagem de chaves hash determinísticas",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "dbt Labs: introdução à transformação modular em camadas",
        url: "https://docs.getdbt.com/docs/introduction",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: restrições de integridade e chaves primárias (DDL)",
        url: "https://www.postgresql.org/docs/current/ddl-constraints.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "dbt Labs: glossário de modelagem dimensional para camada de entrega",
        url: "https://docs.getdbt.com/terms/dimensional-modeling",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use o assistente para mapear um conjunto pequeno de entidades em Hubs, Links e Satélites e compare a contagem de tabelas e junções com a versão em esquema estrela do mesmo problema.",
      prompt:
        "Considere que a Rota Verde Fluvial passou a integrar despachos do sistema operacional interno, registros de vistoria de um órgão regulador externo e apólices de uma seguradora, todos referenciando embarcações e portos: [cole as colunas disponíveis em cada origem]. Mapeie essas entidades em Hubs, Links e Satélites do Data Vault 2.0 sem depender de ferramentas proprietárias, liste as colunas obrigatórias de metadados em cada tabela (`load_date`, `record_source`, `hashdiff`) e apresente uma avaliação honesta indicando a partir de que escala esse desenho compensaria frente a um esquema estrela direto.",
    },
    challenge:
      "Modele em SQL no DuckDB um recorte mínimo de Data Vault com dois Hubs (`hub_embarcacao`, `hub_porto`), um Link (`link_escala`) e dois Satélites (`sat_embarcacao_operacao`, `sat_embarcacao_vistoria`) recebendo dados de duas origens fictícias. Em seguida, escreva uma visão que reconstrua uma dimensão estrela de embarcação combinando o estado mais recente dos dois satélites e conte quantas junções foram necessárias.",
    mastery: [
      "Descreve o papel exato de Hubs, Links e Satélites e por que chaves hash permitem carga paralela",
      "Explica por que o Data Vault atua como camada de integração auditável e não como camada final de BI",
      "Constrói um modelo mínimo insert-only com `hashdiff`, `load_date` e `record_source`",
      "Justifica objetivamente quando adotar Data Vault e quando optar pela simplicidade do esquema estrela",
    ],
    selfCheck: [
      {
        question:
          "Por que os atributos descritivos ficam em Satélites separados em vez de morar dentro do próprio Hub?",
        answer:
          "Para isolar a identidade imutável da chave de negócio da volatilidade dos atributos e permitir que origens diferentes (ou grupos de atributos com taxas de mudança distintas) sejam carregados de forma independente sem sobrescrever o histórico.",
      },
      {
        question:
          "Qual o principal risco de adotar Data Vault 2.0 em uma equipe pequena com apenas duas fontes de dados?",
        answer:
          "O custo operacional e cognitivo: o número de tabelas e junções cresce rapidamente e ainda será preciso construir uma camada dimensional por cima para que analistas e ferramentas de BI consigam consultar sem complexidade excessiva.",
      },
    ],
  }),
];
