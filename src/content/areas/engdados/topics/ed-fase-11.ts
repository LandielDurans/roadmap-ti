import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const ED_FASE_11: Topic[] = [
  defineTopic("ed-controle-de-acesso-em-plataformas", {
    summary:
      "Aplicar controle de acesso fino em Data Warehouses e Lakehouses: menor privilégio para pessoas e contas de serviço, RBAC, ABAC baseado em tags, segurança por linha (RLS) e mascaramento dinâmico de colunas.",
    why: "Liberar leitura irrestrita no bucket ou no warehouse porque dá trabalho gerenciar permissões expõe dados financeiros, comerciais e pessoais para qualquer consulta — inclusive para pipelines comprometidos. Controle de acesso granular no motor e no catálogo garante que cada equipe e conta de serviço enxergue apenas as linhas e colunas necessárias ao seu papel.",
    subtopics: [
      {
        id: "ed-controle-de-acesso-em-plataformas--menor-privilegio",
        text: "Princípio do menor privilégio em dados: separar contas humanas (somente leitura na camada ouro) de contas de serviço de pipeline (escrita restrita aos schemas e prefixos de que o job é dono)",
      },
      {
        id: "ed-controle-de-acesso-em-plataformas--rbac-hierarquico",
        text: "Controle baseado em papéis (RBAC): conceder permissões a papéis funcionais (`analista_operacoes`, `pipeline_ingestao`) em vez de usuários avulsos, facilitando entrada, troca de equipe e revogação",
      },
      {
        id: "ed-controle-de-acesso-em-plataformas--abac-por-tags",
        text: "Controle baseado em atributos (ABAC): vincular políticas de acesso a tags de classificação (`sensibilidade=restrito`, `dominio=financeiro`) no catálogo para proteger automaticamente novas colunas marcadas",
      },
      {
        id: "ed-controle-de-acesso-em-plataformas--seguranca-por-linha-rls",
        text: "Segurança em nível de linha (Row-Level Security — RLS): políticas anexadas à tabela que filtram registros dinamicamente conforme o papel do consultante (ex.: cada porto parceiro vê apenas os próprios despachos)",
      },
      {
        id: "ed-controle-de-acesso-em-plataformas--mascaramento-dinamico",
        text: "Mascaramento dinâmico de colunas (Dynamic Data Masking): devolver valor ofuscado, hash ou `NULL` para perfis comuns e valor legível apenas para papéis autorizados, sem duplicar a tabela",
      },
      {
        id: "ed-controle-de-acesso-em-plataformas--acesso-storage-versus-catalogo",
        text: "Fechar o atalho do armazenamento de objetos: de nada adianta configurar RLS e mascaramento no Trino ou Snowflake se o mesmo usuário tem permissão direta de leitura nos arquivos Parquet do bucket S3/GCS",
      },
      {
        id: "ed-controle-de-acesso-em-plataformas--acesso-temporario-e-revisao",
        text: "Elevação temporária (just-in-time) e revisão periódica de acessos: permissões sensíveis expiram automaticamente após a janela de manutenção e são auditadas em ciclos regulares",
      },
      {
        id: "ed-controle-de-acesso-em-plataformas--testar-politicas-atacando",
        text: "Provar a barreira tentando contorná-la: testar consultas com agregações, inferência por `WHERE` em coluna mascarada e acesso direto ao storage com um usuário de perfil restrito",
      },
    ],
    tools: [
      "Políticas de linha e coluna em BigQuery, Snowflake ou Trino",
      "Catálogos com controle fino (Apache Polaris, Unity Catalog, AWS Lake Formation)",
      "Contas de serviço dedicadas por pipeline",
    ],
    resources: [
      {
        kind: "documentacao",
        title:
          "Google Cloud BigQuery: introdução à segurança em nível de coluna e tags de política",
        url: "https://cloud.google.com/bigquery/docs/column-level-security-intro",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Snowflake: visão geral de controle de acesso (RBAC e políticas)",
        url: "https://docs.snowflake.com/en/user-guide/security-access-control-overview",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Trino: visão geral oficial de segurança, autenticação e controle de acesso",
        url: "https://trino.io/docs/current/security.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça à IA para revisar sua matriz de papéis e políticas de linha/coluna procurando atalhos de leitura (como acesso direto ao bucket, views sem proteção ou inferência por filtros `WHERE`), e prove cada barreira executando consultas como usuário restrito.",
      prompt:
        "Revise o desenho de controle de acesso para a plataforma analítica abaixo procurando brechas.\n\nPlataforma (sem dado pessoal): [ex.: Lakehouse Iceberg no S3/MinIO consultado via Trino, ou BigQuery/Snowflake].\nPerfis previstos: [ex.: `analista_porto_manaus`, `analista_geral`, `pipeline_dbt`, `auditoria`].\nRegras desejadas: [ex.: cada porto vê apenas suas linhas; colunas marcadas com tag `restrito` aparecem mascaradas para analistas].\n\nAnalise:\n1. Quais atalhos poderiam burlar as políticas (acesso direto ao bucket, consulta em tabela intermediária, inferência via filtro `WHERE` na coluna mascarada).\n2. Como estruturar papéis RBAC e tags ABAC sem criar explosão de perfis individuais.\n3. Três consultas de teste negativo que devo rodar autenticado como `analista_porto_manaus` para comprovar que a barreira funciona.",
    },
    challenge:
      "Modele uma matriz de controle de acesso para a Rota Verde Fluvial (papéis `pipeline_ingestao`, `pipeline_transformacao`, `analista_porto_man`, `analista_financeiro` e `auditoria`) cobrindo buckets bronze/prata/ouro e tabelas analíticas. Em um PostgreSQL ou Trino local, crie duas tabelas com política de linha por `porto_id` e visão/política de mascaramento para uma coluna sensível de tarifa negociada. Execute testes autenticados com um perfil restrito tentando ler outro porto e filtrar pela coluna mascarada, registrando a saída real que prova o bloqueio.",
    mastery: [
      "Separa privilégios de contas humanas e contas de serviço de pipeline segundo o menor privilégio.",
      "Combina RBAC e ABAC por tags para escalar proteção sem duplicar tabelas por equipe.",
      "Configura segurança por linha e mascaramento dinâmico fechando o acesso direto aos arquivos no object storage.",
      "Valida barreiras de acesso executando testes negativos como usuário restrito.",
    ],
    selfCheck: [
      {
        question:
          "Você ativou mascaramento dinâmico em uma tabela no Trino, mas manteve o grupo de analistas com permissão de leitura direta no bucket S3 onde ficam os arquivos Parquet. A proteção funciona?",
        answer:
          "Não. Qualquer pessoa do grupo pode abrir os arquivos Parquet diretamente com DuckDB ou script Python e ler os valores originais sem passar pelo motor que aplica o mascaramento. Em arquiteturas de Lakehouse, usuários finais não devem ter leitura direta no bucket protegido.",
      },
      {
        question:
          "Qual é a principal vantagem de usar ABAC por tags de classificação junto do RBAC?",
        answer:
          "Em vez de atualizar manualmente permissões em dezenas de tabelas cada vez que surge uma nova coluna sensível, basta aplicar a tag de classificação no catálogo ou no código dbt e a política de mascaramento passa a valer automaticamente.",
      },
      {
        question:
          "Por que dar a mesma conta de serviço com permissão de administrador para todos os jobs do Airflow é um risco grave?",
        answer:
          "Porque uma falha de código ou comprometimento em um único job simples de leitura passa a ter poder para apagar tabelas de produção, alterar políticas de acesso ou exfiltrar dados de domínios que aquele pipeline nunca precisou tocar.",
      },
    ],
  }),

  defineTopic("ed-privacidade-lgpd-e-anonimizacao", {
    summary:
      "Traduzir a LGPD (Lei 13.709/2018) em arquitetura prática de engenharia de dados: minimização na ingestão, separação de chaves para pseudonimização e crypto-shredding, retenção e exclusão real em arquivos Parquet e snapshots de Lakehouse.",
    why: 'Armazenar tudo "para o caso de um dia precisar" em arquivos Parquet imutáveis cria um passivo jurídico e técnico enorme quando chega um pedido legítimo de eliminação de titular. Entender o que a LGPD exige — e como os snapshots e arquivos imutáveis de um Lakehouse se comportam diante de exclusões — evita reescrever terabytes às pressas ou manter dados excluídos vivos em snapshots antigos.',
    subtopics: [
      {
        id: "ed-privacidade-lgpd-e-anonimizacao--escopo-e-exclusoes-lgpd",
        text: "Escopo da LGPD (Lei 13.709/2018, consultada em dezembro de 2026): aplica-se ao tratamento de dados pessoais de pessoas naturais, ficando fora do escopo (art. 4º) uso exclusivamente particular sem fins econômicos, fins estritamente jornalísticos/artísticos/acadêmicos e segurança pública/defesa nacional",
      },
      {
        id: "ed-privacidade-lgpd-e-anonimizacao--minimizacao-na-ingestao",
        text: "Princípio da necessidade e minimização na ingestão: descartar ou mascarar colunas pessoais desnecessárias antes mesmo de gravar na camada prata ou ouro — dado não coletado não vaza nem precisa ser apagado depois",
      },
      {
        id: "ed-privacidade-lgpd-e-anonimizacao--anonimizacao-versus-pseudonimizacao",
        text: "Anonimização irreversível versus pseudonimização (art. 13 §4º): trocar um identificador por token mantendo tabela de correspondência separada é pseudonimização e continua sendo dado pessoal enquanto a reidentificação for possível",
      },
      {
        id: "ed-privacidade-lgpd-e-anonimizacao--direitos-e-hipoteses-guarda",
        text: "Direitos do titular (art. 18) e eliminação com exceções legais (art. 16): distinguir o que deve ser eliminado ao fim do tratamento ou mediante revogação do que precisa ser conservado por obrigação legal ou regulatória (ex.: registros fiscais)",
      },
      {
        id: "ed-privacidade-lgpd-e-anonimizacao--crypto-shredding",
        text: "Separação de chaves e crypto-shredding: cifrar atributos pessoais com chave individual por titular armazenada em cofre separado, de modo que destruir a chave torne os registros antigos ilegíveis mesmo em backups imutáveis",
      },
      {
        id: "ed-privacidade-lgpd-e-anonimizacao--exclusao-em-lakehouse",
        text: "Exclusão real em Apache Iceberg e Delta Lake: um `DELETE` ou `MERGE` cria um novo snapshot, mas os arquivos Parquet antigos continuam no bucket até rodar `expire_snapshots` + `remove_orphan_files` (Iceberg) ou `VACUUM` (Delta)",
      },
      {
        id: "ed-privacidade-lgpd-e-anonimizacao--retencao-e-ciclo-de-vida",
        text: "Políticas de retenção automatizadas: alinhar janela de viagem no tempo, retenção de tópicos Kafka e regras de ciclo de vida do bucket ao prazo máximo de guarda de cada categoria de dado",
      },
      {
        id: "ed-privacidade-lgpd-e-anonimizacao--rastreio-de-pii-por-linhagem",
        text: "Mapear todas as cópias de dados pessoais pela linhagem: garantir que um pedido de exclusão alcance bronze, prata, ouro, caches, feature stores e logs de pipeline (nunca logar CPF ou e-mail em mensagens de erro)",
      },
      {
        id: "ed-privacidade-lgpd-e-anonimizacao--armadilha-hash-simples",
        text: "Por que `SHA-256(cpf)` sem sal secreto não protege: o espaço de CPFs válidos é pequeno o suficiente para ser revertido por força bruta em segundos; usar chave secreta (`HMAC`) com rotação ou cofre de tokens",
      },
    ],
    tools: [
      "Rotinas de manutenção do Iceberg (`expire_snapshots`, `remove_orphan_files`) e Delta (`VACUUM`)",
      "Tabela de cofre de pseudonimização isolada com acesso restrito",
      "Classificação de colunas sensíveis no catálogo de dados",
    ],
    resources: [
      {
        kind: "norma",
        title: "Planalto: texto oficial da Lei nº 13.709/2018 (LGPD)",
        url: "https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "norma",
        title: "ANPD: orientações e guias oficiais da Autoridade Nacional de Proteção de Dados",
        url: "https://www.gov.br/anpd/pt-br",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Apache Iceberg: manutenção de tabelas, expiração de snapshots e remoção de órfãos",
        url: "https://iceberg.apache.org/docs/latest/maintenance/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para mapear fluxos de dados pessoais em uma arquitetura desenhada por você (sempre usando exemplos sintéticos, nunca dados reais) e confira toda citação de artigo da LGPD direto no texto oficial do Planalto.",
      prompt:
        "Audite o fluxo de dados pessoais sintéticos abaixo sob a ótica técnica da LGPD em um Lakehouse.\n\nFluxo (exemplo puramente sintético, sem dado pessoal real): [ex.: cadastro fictício de representantes de portos entra via CDC no Kafka, pousa na bronze Iceberg, passa por dbt para prata/ouro e gera logs de quarentena].\nRequisitos: [prazo de retenção de 90 dias na bronze, atendimento a pedido de exclusão de titular em até 15 dias, obrigação fiscal de manter notas por 5 anos].\n\nIndique:\n1. Em quais pontos do fluxo cópias ocultas do dado pessoal podem sobreviver mesmo após um `DELETE` na tabela prata (snapshots, arquivos órfãos, tópicos Kafka, logs).\n2. Como separar dados cadastrais dos registros fiscais usando tabela de pseudonimização ou crypto-shredding.\n3. A sequência exata de operações de manutenção no Iceberg/Delta para garantir remoção física do arquivo antigo.",
    },
    challenge:
      "Crie uma tabela sintética didática de representantes fictícios da Rota Verde Fluvial (`representante_id`, `nome_ficticio`, `contato_ficticio`, `porto_id`) em uma tabela Apache Iceberg (ou Delta Lake) local. Implemente um fluxo de pseudonimização separando os atributos pessoais em uma tabela cofre e deixe apenas `representante_token` nas tabelas analíticas. Em seguida, simule um pedido de eliminação de um titular fictício: execute o `DELETE`, comprove que o registro ainda é legível via viagem no tempo antes da manutenção, execute a expiração de snapshots e remoção de arquivos órfãos e comprove que o arquivo antigo saiu fisicamente do disco.",
    mastery: [
      "Diferencia anonimização irreversível de pseudonimização e explica por que hash simples sem sal não anonimiza.",
      "Executa a cadeia completa de exclusão física em Lakehouse (`DELETE` + expirar snapshots + remover arquivos órfãos).",
      "Aplica minimização na ingestão e impede que dados pessoais vazem em logs de erro e filas de quarentena.",
      "Combina retenção técnica (Kafka, snapshots, buckets) com distinção entre dado eliminável e guarda por obrigação legal.",
    ],
    selfCheck: [
      {
        question:
          "Você rodou `DELETE FROM prata.representantes WHERE id = 'REP-99'` em uma tabela Apache Iceberg. O dado pessoal daquele registro já foi eliminado do armazenamento de objetos?",
        answer:
          "Não. O `DELETE` apenas cria um novo snapshot que deixa de apontar para aquele registro, mas os arquivos Parquet antigos e os snapshots anteriores continuam no bucket permitindo leitura via time travel. A eliminação física só ocorre após expirar os snapshots antigos e remover os arquivos órfãos (ou reescrever arquivos com merge-on-read seguido de compactação e expiração).",
      },
      {
        question:
          "Aplicar `SHA-256` diretamente sobre um número de documento (sem chave secreta) transforma a coluna em dado anonimizado fora da LGPD?",
        answer:
          "Não. Como o universo de documentos válidos é finito e pequeno, qualquer pessoa pode gerar uma tabela com todos os hashes possíveis em minutos e reverter o valor. Sem controle rigoroso contra reidentificação, trata-se de técnica frágil que não garante anonimização irreversível.",
      },
      {
        question:
          "Se um titular pede a exclusão dos seus dados pessoais, a empresa é obrigada a apagar notas fiscais que a lei tributária manda guardar?",
        answer:
          "Não. O art. 16 da LGPD prevê hipóteses em que a conservação é autorizada, incluindo o cumprimento de obrigação legal ou regulatória pelo controlador. O desenho técnico correto separa os dados estritamente necessários para a obrigação legal (com acesso restrito) dos dados usados para outras finalidades, que devem ser eliminados.",
      },
    ],
  }),

  defineTopic("ed-cifragem-segredos-e-auditoria", {
    summary:
      "Proteger dados e credenciais ao longo do pipeline com cifragem em trânsito e em repouso, autenticação de curta duração via OIDC e papéis IAM, cofres de segredos e trilhas de auditoria imutáveis.",
    why: "Muitos vazamentos em plataformas de dados não vêm de ataques sofisticados ao motor SQL, mas de uma chave de acesso estática esquecida em uma variável do Airflow, um arquivo de configuração commitado no Git ou uma conexão sem TLS entre o conector e o banco. Cifragem correta, credenciais temporárias e logs de auditoria fecham esses vetores sem travar o dia a dia da equipe.",
    subtopics: [
      {
        id: "ed-cifragem-segredos-e-auditoria--cifragem-em-transito",
        text: "Cifragem em trânsito (TLS): exigir verificação de certificado (`sslmode=verify-full` no PostgreSQL, HTTPS em APIs e TLS entre clientes e Kafka/S3) para impedir interceptação na rede",
      },
      {
        id: "ed-cifragem-segredos-e-auditoria--cifragem-em-repouso",
        text: "Cifragem em repouso no armazenamento de objetos e bancos: chaves gerenciadas pelo provedor versus chaves gerenciadas pelo cliente em KMS (Envelope Encryption) com controle de rotação e revogação",
      },
      {
        id: "ed-cifragem-segredos-e-auditoria--credenciais-curta-duracao",
        text: "Credenciais de curta duração em vez de chaves estáticas: usar papéis IAM assumidos pelo workload (IRSA, Workload Identity) e federação OIDC no GitHub Actions para eliminar segredos fixos de longa vida",
      },
      {
        id: "ed-cifragem-segredos-e-auditoria--cofres-de-segredos",
        text: "Integração de orquestradores com cofres de segredos (Secrets Backend no Airflow): buscar credenciais em tempo de execução no cofre em vez de salvá-las no banco de metadados ou em arquivos `.env` compartilhados",
      },
      {
        id: "ed-cifragem-segredos-e-auditoria--prevencao-vazamento-git-logs",
        text: "Impedir vazamento em código e logs: scanner automático de segredos no pre-commit e no CI, mascaramento automático de credenciais na saída do Airflow/CI e zero credenciais em notebooks",
      },
      {
        id: "ed-cifragem-segredos-e-auditoria--rotacao-e-revogacao",
        text: "Rotação sem parada (dual-secret) e plano de revogação rápida: testar a troca de uma credencial de ingestão sem derrubar cargas agendadas",
      },
      {
        id: "ed-cifragem-segredos-e-auditoria--trilhas-de-auditoria",
        text: "Trilhas de auditoria em plataformas de dados: registrar quem consultou qual tabela ou objeto, quando, de qual origem e quantos bytes leu — gravando logs em bucket separado somente de escrita para quem opera o ambiente",
      },
      {
        id: "ed-cifragem-segredos-e-auditoria--alertas-de-acesso-anomalo",
        text: "Detecção de uso anômalo nos logs de auditoria: alertar sobre downloads volumosos fora do padrão, consultas a tabelas restritas fora de horário habitual ou falhas repetidas de autorização",
      },
    ],
    tools: [
      "Secrets Backend do Apache Airflow (conectado a Vault, AWS Secrets Manager ou GCP Secret Manager)",
      "OIDC em GitHub Actions e papéis IAM de workload",
      "Logs de auditoria de nuvem e do motor SQL (`CloudTrail`, `Audit Logs`, `ACCESS_HISTORY`)",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Amazon S3: guia oficial de cifragem em repouso (SSE e KMS)",
        url: "https://docs.aws.amazon.com/AmazonS3/latest/userguide/serv-side-encryption.html",
        free: true,
        lang: "en",
      },
      {
        kind: "norma",
        title: "OWASP: Secrets Management Cheat Sheet",
        url: "https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Apache Airflow: configuração oficial de Secrets Backends",
        url: "https://airflow.apache.org/docs/apache-airflow/stable/security/secrets/secrets-backend/index.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para revisar o inventário de integrações e apontar onde ainda existem chaves estáticas que podem virar OIDC/IAM ou cofre de segredos; nunca cole credenciais reais nem arquivos de chave no prompt.",
      prompt:
        'Faça uma revisão de segurança de credenciais e auditoria para o pipeline abaixo (sem colar nenhum segredo real nem dado pessoal).\n\nComponentes: [ex.: GitHub Actions faz deploy do dbt e DAGs; Airflow lê PostgreSQL de origem, grava em S3/MinIO e chama API externa de cotação].\nSituação atual: [descreva como cada conexão autentica hoje e onde as credenciais ficam guardadas].\n\nEntregue:\n1. Mapa de riscos priorizado (do maior ao menor) apontando chaves estáticas, falta de TLS estrito ou lacunas de auditoria.\n2. Substituição recomendada para cada credencial (OIDC, papel IAM de workload ou Secrets Backend) com passos objetivos.\n3. Quais eventos mínimos a trilha de auditoria precisa registrar para responder "quem leu a tabela X nos últimos 30 dias".',
    },
    challenge:
      "Configure um ambiente local com Docker Compose simulando um pipeline da Rota Verde Fluvial em que o script Python de ingestão nunca recebe credenciais hardcoded no código nem em arquivos versionados: use um arquivo de exemplo `.env.example` documentando apenas os nomes das variáveis, adicione checagem automática de segredos no pre-commit/CI e implemente um módulo de auditoria que registre em JSONL (em pasta separada) usuário/serviço, tabela acessada, instante UTC e contagem de linhas lidas a cada execução, garantindo que nenhuma variável sensível apareça nos logs.",
    mastery: [
      "Exige TLS com verificação de certificado e explica o papel de chaves gerenciadas em KMS para dados em repouso.",
      "Substitui chaves estáticas de longa duração por papéis IAM de workload, OIDC e Secrets Backends.",
      "Configura barreiras contra vazamento de segredos no Git e nos logs de execução do orquestrador.",
      "Desenha trilhas de auditoria protegidas contra adulteração para rastrear acessos a ativos sensíveis.",
    ],
    selfCheck: [
      {
        question:
          "Por que usar OIDC no GitHub Actions para assumir um papel temporário na nuvem é muito mais seguro do que guardar uma chave de acesso estática nos segredos do repositório?",
        answer:
          "A chave estática continua válida indefinidamente até alguém perceber um vazamento e revogá-la, e costuma ser copiada para outros ambientes. Com OIDC, o provedor emite um token efêmero restrito ao repositório e branch específicos que expira automaticamente em minutos.",
      },
      {
        question:
          "Qual o perigo de configurar `sslmode=require` em vez de `verify-full` em conexões de ingestão com PostgreSQL?",
        answer:
          "O modo `require` cifra o tráfego, mas não valida se o certificado apresentado pertence de fato ao servidor esperado, deixando a conexão vulnerável a interceptação por um servidor intermediário (man-in-the-middle). O modo `verify-full` valida tanto a autoridade certificadora quanto o nome do host.",
      },
      {
        question:
          "Por que os logs de auditoria de acesso a tabelas sensíveis não devem ficar no mesmo bucket onde o administrador do pipeline tem permissão de escrita e exclusão?",
        answer:
          "Se uma conta com permissão administrativa for comprometida, quem invadiu poderia apagar ou alterar os próprios rastros nos logs. Trilhas de auditoria precisam ficar em conta ou bucket isolado com política append-only e retenção protegida.",
      },
    ],
  }),

  defineTopic("ed-finops-em-engenharia-de-dados", {
    summary:
      "Medir, atribuir e otimizar gastos em plataformas de dados: etiquetar recursos por domínio, auditar histórico de consultas caras, desligar computação ociosa, mover dados frios no ciclo de vida e adotar o formato aberto FOCUS.",
    why: "Em Data Warehouses e clusters na nuvem, uma única consulta `SELECT *` rodando de hora em hora sobre uma tabela sem particionamento ou um cluster Spark esquecido ligado no fim de semana pode consumir boa parte do orçamento mensal da equipe. FinOps em dados coloca visibilidade de custo ao lado da performance no trabalho diário de engenharia.",
    subtopics: [
      {
        id: "ed-finops-em-engenharia-de-dados--alocacao-por-tags",
        text: "Atribuição de custo (showback/chargeback) por domínio e pipeline: padronizar etiquetas (`dominio`, `pipeline`, `ambiente`, `camada`) em buckets, warehouses, clusters e comentários SQL de jobs",
      },
      {
        id: "ed-finops-em-engenharia-de-dados--auditar-consultas-caras",
        text: "Auditar histórico de consultas (`INFORMATION_SCHEMA.JOBS`, `QUERY_HISTORY`, logs de motor): ordenar por bytes escaneados e tempo de execução para encontrar o pequeno conjunto de consultas que domina a conta",
      },
      {
        id: "ed-finops-em-engenharia-de-dados--custos-ocultos-engenharia",
        text: "Vilões clássicos de gasto em dados: `SELECT *` em tabelas largas, ausência de poda de partição, modelos dbt reprocessando histórico inteiro em vez de incremental, transferência entre regiões (egress) e chamadas de listagem em milhões de arquivos pequenos",
      },
      {
        id: "ed-finops-em-engenharia-de-dados--computacao-elastica-e-auto-suspend",
        text: "Desligamento automático e dimensionamento de computação: configurar auto-suspend em warehouses, encerrar clusters efêmeros logo após o job e usar instâncias spot/preemptíveis em cargas tolerantes a falha",
      },
      {
        id: "ed-finops-em-engenharia-de-dados--ciclo-de-vida-armazenamento",
        text: "Camadas de armazenamento frio e faxina de tabelas mortas: políticas de lifecycle para mover bronze antiga para arquivo frio, expirar snapshots obsoletos e identificar tabelas ouro que ninguém consulta há meses",
      },
      {
        id: "ed-finops-em-engenharia-de-dados--metricas-unitarias",
        text: "Economia unitária (unit economics): medir custo por gigabyte ingerido, por mil manifestos processados ou por usuário ativo em vez de olhar só o total bruto da fatura",
      },
      {
        id: "ed-finops-em-engenharia-de-dados--especificacao-focus",
        text: "Especificação aberta FOCUS (FinOps Open Cost and Usage Specification): esquema padronizado para consolidar dados de faturamento de múltiplos provedores de nuvem e SaaS no próprio Lakehouse",
      },
      {
        id: "ed-finops-em-engenharia-de-dados--limites-e-alertas-anomalia",
        text: "Guardrails preventivos: cotas de bytes por consulta em ambientes de exploração, alertas automáticos de anomalia diária de gasto e estimativa de custo no PR para modelos pesados",
      },
      {
        id: "ed-finops-em-engenharia-de-dados--equilibrio-custo-sla",
        text: "Otimizar sem degradar o negócio: comparar economia técnica com impacto no SLA e no tempo de engenharia — evitar gastar duas semanas otimizando uma consulta barata",
      },
    ],
    tools: [
      "Tabelas de sistema (`INFORMATION_SCHEMA`, `ACCOUNT_USAGE`) e logs de custo",
      "Especificação aberta FOCUS para análise de faturas em SQL",
      "Regras de lifecycle em S3/GCS/MinIO e etiquetas de recursos",
    ],
    resources: [
      {
        kind: "norma",
        title: "FinOps Foundation: framework oficial de práticas de FinOps",
        url: "https://www.finops.org/framework/",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "FOCUS: especificação aberta de dados de custo e uso em nuvem",
        url: "https://focus.finops.org/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Google Cloud BigQuery: guia oficial de boas práticas para controle de custos",
        url: "https://cloud.google.com/bigquery/docs/best-practices-costs",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Leve à IA um resumo anonimizado do histórico de consultas (SQL, frequência diária e bytes escaneados) para priorizar quais 3 modelos atacar primeiro; valide o ganho medindo os bytes escaneados antes e depois.",
      prompt:
        "Priorize oportunidades de redução de custo na plataforma de dados abaixo.\n\nResumo de uso (sem dado pessoal nem valores confidenciais): [liste 5 jobs/tabelas com frequência de execução, volume escaneado por rodada, materialização atual e número de leitores nos últimos 60 dias].\nMotor/arquitetura: [ex.: BigQuery / Snowflake / Spark sobre S3].\n\nEntregue:\n1. Ranking das 3 otimizações de maior retorno dividido por esforço, explicando exatamente o que mudar (particionamento, incremental, desligamento, lifecycle ou aposentadoria de tabela ociosa).\n2. Uma consulta SQL modelo sobre um log no padrão FOCUS ou `INFORMATION_SCHEMA` para acompanhar o gasto semanal por domínio.\n3. Dois guardrails automáticos para impedir que o mesmo desperdício volte.",
    },
    challenge:
      "Gere uma tabela sintética inspirada no esquema FOCUS e no histórico de consultas da Rota Verde Fluvial (30 dias de execuções de ingestão, dbt, Spark e consultas de BI com colunas `dominio`, `pipeline`, `bytes_escaneados`, `duracao_seg`, `ambiente` e `custo_unidades`). Escreva consultas em DuckDB ou PostgreSQL que identifiquem: (1) as 5 consultas mais caras por bytes escaneados acumulados, (2) tabelas materializadas diariamente sem nenhuma leitura nos últimos 30 dias e (3) a economia percentual estimada ao converter a carga completa de `prata_telemetria` em incremental de 3 dias de janela.",
    mastery: [
      "Instrumenta pipelines e recursos com etiquetas consistentes para atribuir gasto por domínio e ambiente.",
      "Consulta histórico de execução para achar consultas sem poda de partição e modelos reprocessados à toa.",
      "Configura auto-suspend, clusters efêmeros e políticas de lifecycle para camadas frias e snapshots.",
      "Usa métricas unitárias e o esquema FOCUS para acompanhar eficiência ao longo do tempo.",
    ],
    selfCheck: [
      {
        question:
          "Por que olhar apenas a consulta individual mais pesada do mês pode deixar escapar o maior ralo de custo da plataforma?",
        answer:
          "Porque uma consulta moderada executada a cada 5 minutos por um painel com atualização automática roda quase 9.000 vezes por mês e frequentemente soma muito mais bytes escaneados e tempo de computação do que um relatório pesado rodado uma única vez.",
      },
      {
        question:
          "Um modelo dbt materializado como `table` reconstrói 4 anos de histórico todo dia, mas só os últimos 7 dias sofrem alteração. Qual ajuste traz maior impacto imediato de FinOps?",
        answer:
          "Convertê-lo para materialização `incremental` com janela de lookback de 7 dias e filtro de partição, evitando reler e reescrever quase quatro anos de dados imutáveis a cada execução diária.",
      },
      {
        question:
          "Qual o papel da especificação aberta FOCUS em uma equipe de plataforma de dados?",
        answer:
          "Padronizar nomes de colunas, métricas e dimensões de faturamento entre diferentes provedores de nuvem e serviços analíticos, permitindo construir um único pipeline de observabilidade de custos sem reescrever regras para cada fornecedor.",
      },
    ],
  }),

  defineTopic("ed-infraestrutura-de-dados-como-codigo", {
    summary:
      "Declarar e versionar recursos da plataforma de dados — buckets, políticas de ciclo de vida, bancos analíticos, catálogos e permissões IAM — com OpenTofu/Terraform, isolando ambientes e protegendo ativos críticos contra destruição acidental.",
    why: "Criar buckets, tabelas e permissões clicando no console gera ambientes de desenvolvimento e produção que divergem silenciosamente — e ninguém sabe reconstruir a plataforma após um erro ou auditoria. Infraestrutura como código (IaC) torna cada recurso revisável em pull request, reproduzível entre ambientes e blindado contra exclusões acidentais.",
    subtopics: [
      {
        id: "ed-infraestrutura-de-dados-como-codigo--recursos-de-dados-em-codigo",
        text: "O que declarar em código numa plataforma de dados: buckets de camadas bronze/prata/ouro, políticas de lifecycle e cifragem, bancos/datasets analíticos, contas de serviço e políticas IAM",
      },
      {
        id: "ed-infraestrutura-de-dados-como-codigo--opentofu-terraform-fluxo",
        text: "Ciclo declarativo com OpenTofu ou Terraform: `init`, `plan` (revisar exatamente o que será criado, alterado ou destruído) e `apply`, mantendo estado remoto com bloqueio para trabalho em equipe",
      },
      {
        id: "ed-infraestrutura-de-dados-como-codigo--ambientes-isolados",
        text: "Separação limpa entre `dev`, `staging` e `prod`: reutilizar os mesmos módulos parametrizados (tamanho menor e retenção curta em `dev`) sem duplicar blocos inteiros nem misturar credenciais",
      },
      {
        id: "ed-infraestrutura-de-dados-como-codigo--protecao-contra-destruicao",
        text: "Proteção de ativos stateful com `lifecycle { prevent_destroy = true }`: impedir que uma mudança de nome de bucket ou dataset no código derrube dados históricos de produção durante um `apply`",
      },
      {
        id: "ed-infraestrutura-de-dados-como-codigo--separar-infra-de-schema",
        text: "Fronteira entre IaC e ferramentas de dados: OpenTofu/Terraform provisiona buckets, catálogos, bancos e permissões; `dbt`, Iceberg e migrações controlam tabelas, colunas e transformações",
      },
      {
        id: "ed-infraestrutura-de-dados-como-codigo--deteccao-de-drift",
        text: "Detecção de drift de configuração: rodar `plan` agendado em modo somente leitura para descobrir quando alguém alterou manualmente uma permissão ou regra de bucket pelo console",
      },
      {
        id: "ed-infraestrutura-de-dados-como-codigo--modulos-com-padrao-seguro",
        text: "Módulos internos com padrões seguros embutidos (paved roads): criar um módulo `data_bucket` que já nasce com bloqueio de acesso público, cifragem, tags de FinOps e política de expiração",
      },
      {
        id: "ed-infraestrutura-de-dados-como-codigo--revisao-de-plan-no-pr",
        text: "Revisão obrigatória da saída do `plan` no pull request: checar símbolos `-` e `-/+` (recriação destrutiva) antes de aprovar qualquer mudança em recursos de armazenamento",
      },
    ],
    tools: [
      "OpenTofu ou Terraform",
      "Provedores de nuvem e de ferramentas de dados (AWS, GCP, Snowflake, MinIO)",
      "Linters de IaC (`tflint`, `checkov`) no CI",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "OpenTofu: documentação oficial da linguagem e fluxo de trabalho",
        url: "https://opentofu.org/docs/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OpenTofu: argumento lifecycle e proteção com prevent_destroy",
        url: "https://opentofu.org/docs/language/meta-arguments/lifecycle/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "AWS Well-Architected: Analytics Lens para plataformas de dados",
        url: "https://docs.aws.amazon.com/wellarchitected/latest/analytics-lens/welcome.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça à IA para gerar o esqueleto de módulos OpenTofu para buckets e permissões com tags e cifragem, e revise sempre a saída real de `tofu plan` procurando recriações destrutivas (`-/+`) antes de aplicar.",
      prompt:
        "Revise o módulo OpenTofu/Terraform abaixo que provisiona armazenamento e permissões para a Rota Verde Fluvial.\n\nRecursos declarados (sem dado pessoal nem segredos): [cole os blocos de bucket, lifecycle, IAM ou dataset].\nAmbientes alvo: [`dev` e `prod`].\n\nVerifique:\n1. Se há risco de destruição acidental de dados (falta de `prevent_destroy` ou atributo que força recriação).\n2. Se estão presentes padrões mínimos de segurança e FinOps (acesso público bloqueado, cifragem, versionamento, lifecycle de objetos temporários e etiquetas de domínio).\n3. Se algum recurso declarado aqui deveria ficar sob responsabilidade do `dbt` em vez do IaC.",
    },
    challenge:
      "Escreva um módulo OpenTofu local (usando o provedor Docker ou MinIO local para rodar sem conta paga em nuvem) que provisione os três buckets da Rota Verde Fluvial (`rvf-bronze`, `rvf-prata`, `rvf-ouro`) com políticas de ciclo de vida distintas, etiquetas de domínio e `prevent_destroy = true` no ambiente `prod`. Rode `tofu plan` para `dev` e `prod`, simule uma tentativa de renomear o bucket de `prod` e registre a mensagem do OpenTofu comprovando que a destruição foi bloqueada.",
    mastery: [
      "Declara buckets, políticas de lifecycle e permissões IAM em módulos reutilizáveis para `dev` e `prod`.",
      "Protege recursos stateful de dados contra exclusão acidental usando `prevent_destroy` e revisão de `plan`.",
      "Separa com clareza o que pertence ao IaC (infraestrutura e acesso) do que pertence ao dbt/catálogo (tabelas e modelos).",
      "Detecta drift causado por alterações manuais no console e mantém padrões seguros nos módulos.",
    ],
    selfCheck: [
      {
        question:
          "Ao revisar um `tofu plan` em produção, você vê o símbolo `-/+` (must be replaced) ao lado do recurso de bucket da camada bronze. O que isso significa e o que fazer?",
        answer:
          "Significa que a alteração proposta exige destruir o bucket atual e criar outro no lugar — o que causaria perda ou indisponibilidade dos dados históricos. Deve-se rejeitar o PR, manter `prevent_destroy = true` e investigar como aplicar a mudança sem recriar o recurso.",
      },
      {
        question:
          "Por que gerenciar colunas de tabelas analíticas diretamente no Terraform costuma gerar atrito com o dbt?",
        answer:
          "Porque duas ferramentas passam a disputar o mesmo objeto: cada alteração de modelo no dbt aparece como drift no Terraform, e um `apply` pode tentar desfazer colunas criadas pelo dbt. O IaC deve criar o banco, o schema e as permissões, deixando a definição das tabelas analíticas com o dbt.",
      },
      {
        question:
          "Qual o benefício de oferecer um módulo interno pronto de bucket de dados para os times em vez de cada pessoa copiar blocos soltos?",
        answer:
          "O módulo centraliza cifragem, bloqueio de acesso público, tags obrigatórias de FinOps e política de expiração de uploads incompletos. Qualquer novo domínio já nasce em conformidade com segurança e custo por padrão.",
      },
    ],
  }),

  defineTopic("ed-ci-cd-para-pipelines-de-dados", {
    summary:
      "Publicar mudanças em SQL, Python e DAGs com segurança usando CI/CD voltado a dados: validação automática em pull requests, ambientes efêmeros, dbt slim CI, comparação de impacto nos dados (`data diff`) e deploy controlado de orquestradores.",
    why: "Subir um `SELECT` alterado direto em produção sem testar contra dados reais ou subir uma DAG com erro de importação que derruba o scheduler inteiro transforma toda entrega em roleta-russa. Um fluxo de CI/CD desenhado para dados executa apenas os modelos afetados em um schema temporário, mede a diferença real nas linhas produzidas e só promove o código depois que testes e linters passam.",
    subtopics: [
      {
        id: "ed-ci-cd-para-pipelines-de-dados--esteira-pr-dados",
        text: "Portões no pull request de dados: formatação e lint (`ruff` em Python, `sqlfluff` em SQL), verificação de tipos, testes unitários (`pytest`) e validação sintática de DAGs sem depender de produção",
      },
      {
        id: "ed-ci-cd-para-pipelines-de-dados--ambientes-efemeros",
        text: "Ambientes efêmeros por PR: criar automaticamente um schema isolado (`pr_142_engdados`) ou branch Iceberg/Nessie temporário durante o CI e destruí-lo no fechamento do PR",
      },
      {
        id: "ed-ci-cd-para-pipelines-de-dados--dbt-slim-ci",
        text: "dbt Slim CI com `--defer` e `state:modified+`: compilar e testar apenas os modelos alterados no PR e seus dependentes imediatos, lendo os modelos não modificados direto de produção para economizar tempo e custo",
      },
      {
        id: "ed-ci-cd-para-pipelines-de-dados--data-diff-antes-do-merge",
        text: "Comparação de resultado nos dados (`data diff`): antes do merge, comparar contagem de linhas, chaves adicionadas/removidas e variação de somas entre o schema do PR e a tabela de produção",
      },
      {
        id: "ed-ci-cd-para-pipelines-de-dados--validacao-de-dags",
        text: "Testes automatizados de DAGs no Airflow/Dagster: verificar tempo de parse do arquivo, ausência de ciclos, presença de tags/donos obrigatórios e bloqueio de consultas pesadas em nível de módulo (top-level code)",
      },
      {
        id: "ed-ci-cd-para-pipelines-de-dados--promocao-segura-e-rollback",
        text: "Deploy contínuo de DAGs e imagens de contêiner: versionar imagens por digest imutável (não `:latest`), promover primeiro para `staging` e manter caminho rápido de rollback",
      },
      {
        id: "ed-ci-cd-para-pipelines-de-dados--cuidados-com-slim-ci-state",
        text: "Armadilhas do `state:modified+`: manter o `manifest.json` de produção atualizado como artefato de referência e lembrar que mudanças em macros ou variáveis podem exigir execução mais ampla",
      },
      {
        id: "ed-ci-cd-para-pipelines-de-dados--separar-deploy-de-backfill",
        text: "Separar deploy de código de reprocessamento de histórico: publicar a nova versão do modelo incremental sem disparar `--full-refresh` automático inesperado em tabelas gigantes",
      },
      {
        id: "ed-ci-cd-para-pipelines-de-dados--checklist-de-revisao-pr",
        text: "Revisão de PR em dados: conferir grão preservado, idempotência, impacto em contratos/linhagem, tamanho estimado de varredura e saída do `data diff` anexada ao PR",
      },
    ],
    tools: [
      "GitHub Actions (workflows de PR e deploy)",
      "dbt Core (`--select state:modified+ --defer --state`)",
      "SQLFluff, Ruff e Pytest para validação de SQL, Python e DAGs",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "dbt Core: fluxos recomendados de desenvolvimento, CI e deploy",
        url: "https://docs.getdbt.com/best-practices/best-practice-workflows",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "dbt Core: seleção por estado (`state:modified`) e ressalvas importantes",
        url: "https://docs.getdbt.com/reference/node-selection/state-comparison-caveats",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "GitHub Actions: documentação oficial de automação de CI/CD",
        url: "https://docs.github.com/en/actions",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para gerar o workflow inicial de GitHub Actions e o script de `data diff` para o seu repositório, mas teste o fluxo completo abrindo um PR de exemplo que introduz propositalmente uma regressão de contagem.",
      prompt:
        "Desenhe um workflow de GitHub Actions para CI/CD de um repositório de engenharia de dados.\n\nEstrutura do repositório (sem dado pessoal nem segredos): [ex.: pasta `ingestion/` em Python com pytest, pasta `transform/` em dbt Core e pasta `dags/` do Airflow].\nAmbiente de destino: [ex.: PostgreSQL/DuckDB local no CI ou warehouse com schemas efêmeros].\n\nEntregue:\n1. O arquivo YAML do workflow de PR rodando lint (`ruff` + `sqlfluff`), testes unitários, teste de integridade das DAGs, `dbt build --select state:modified+` em schema efêmero e resumo de `data diff`.\n2. Etapa de limpeza automática do schema efêmero quando o PR for fechado.\n3. Três falhas comuns de CI de dados (como artefato de `state` desatualizado) e como evitá-las.",
    },
    challenge:
      "Crie um workflow de CI em GitHub Actions (executável também localmente) para um mini-repositório da Rota Verde Fluvial contendo um script Python, dois modelos SQL/dbt sobre DuckDB e uma definição de DAG. Configure o workflow para rodar `ruff`, `pytest`, build em um banco/schema efêmero por PR e um script simples de `data diff` que compare contagem de linhas e soma de `peso_kg` entre a branch principal e a branch do PR. Introduza um filtro errado em um PR de teste e comprove que o `data diff` expõe a divergência antes do merge.",
    mastery: [
      "Monta uma esteira de PR que valida Python, SQL, testes unitários e integridade de DAGs automaticamente.",
      "Explica como `dbt --defer` e `state:modified+` reduzem tempo e custo usando schemas efêmeros.",
      "Executa `data diff` entre a saída do PR e produção para detectar mudanças silenciosas de volume ou soma.",
      "Versiona contêineres por digest imutável e separa deploy de código de backfills pesados.",
    ],
    selfCheck: [
      {
        question:
          "Por que rodar `dbt build` no projeto inteiro em todo pull request se torna inviável em plataformas com centenas de modelos?",
        answer:
          "Porque cada PR passa a demorar dezenas de minutos e consumir computação desnecessária reconstruindo modelos que não foram tocados. Com Slim CI (`state:modified+` e `--defer`), o CI constrói e testa apenas o que mudou e seus dependentes, lendo o resto direto da produção.",
      },
      {
        question:
          "Os testes `unique` e `not_null` do dbt passaram todos no PR, mas uma alteração no `WHERE` removeu 15% dos despachos de um porto. Qual etapa de CI pega isso?",
        answer:
          "O `data diff` entre o schema efêmero do PR e a tabela atual de produção. Ele mostra imediatamente a queda na contagem de linhas e na soma das medidas principais, permitindo ao revisor confirmar se a mudança era intencional ou bug.",
      },
      {
        question:
          "Por que incluir um teste automatizado de importação e parse de DAGs no CI antes de fazer deploy no Airflow?",
        answer:
          "Um erro de sintaxe, importação ausente, ciclo entre tarefas ou chamada de rede no topo do arquivo de DAG pode quebrar o carregamento da DAG no scheduler ou travar o parsing de todas as demais DAGs em produção. Pegar isso no CI evita incidentes bobos de deploy.",
      },
    ],
  }),
];
