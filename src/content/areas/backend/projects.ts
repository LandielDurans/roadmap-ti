import type { Project } from "@/domain/content";
import { defineProject } from "./blueprint";

// Os 8 projetos do blueprint, na mesma ordem. `withoutHardware` = ambiente mínimo para fazer em casa.
export const PROJECTS: Project[] = [
  defineProject("be-p01-cli-de-financas", {
    summary:
      "Programa de linha de comando que registra receitas e despesas e responde perguntas como gasto por categoria e saldo do mês. São duas etapas: com a Fase 1, você faz o domínio e o terminal; com a Fase 2, acrescenta build, arquivo JSON, importação de CSV e testes completos. Sem framework, para provar domínio da linguagem.",
    extraTopicIds: [
      "be-java-moderno",
      "be-lambdas-e-streams",
      "be-excecoes-e-erros",
      "be-testes-unitarios",
      "be-build-com-maven-e-gradle",
    ],
    components: [
      "JDK em versão LTS vigente",
      "Etapa 1: projeto criado pela IDE com JUnit, sem outra dependência",
      "Etapa 2: Maven ou Gradle com wrapper no repositório",
      "Etapa 2: JUnit e AssertJ para testes, Jackson para gravar e ler JSON (única dependência de produção)",
      "Etapa 2: GitHub Actions ou equivalente, com um workflow mínimo pronto",
    ],
    withoutHardware:
      "Um computador com JDK, Git e um editor é suficiente. Não precisa de banco, contêiner nem internet depois de baixar as dependências. Use extratos inventados, nunca os seus dados bancários reais no repositório.",
    architecture: [
      "Etapa 1, domínio puro no centro: `Lancamento`, `Categoria`, `Dinheiro` (com `BigDecimal`) e `Periodo` como records ou classes que se validam, sem saber de arquivo nem de terminal.",
      "Etapa 1, terminal: um laço lê comandos como `adicionar`, `listar` e `relatorio`, chama o domínio e traduz exceções em mensagem clara. Os dados ficam em memória, atrás da interface `RepositorioDeLancamentos`.",
      "Etapa 1, relatórios calculados com Streams sobre os lançamentos; o mês de referência chega como parâmetro, para o teste não depender do dia em que roda.",
      "Etapa 2, arquivo: outra implementação da mesma interface grava em JSON, com arquivo temporário e troca no fim, para não corromper os dados se o programa cair. Os comandos passam a vir nos argumentos do programa, com código de saída, e a data atual vem de um `Clock` injetado.",
      "Etapa 2, integração contínua pronta: na aba Actions do GitHub, escolha o modelo `Java with Maven` ou `Java with Gradle`, ajuste a versão do Java em `actions/setup-java` e troque o comando de build por `./mvnw -B verify` ou `./gradlew build`. Por enquanto ela é só uma rede de segurança: o que cada passo faz, e por quê, vem na Fase 6.",
    ],
    deliverables: [
      {
        id: "comandos-funcionando",
        text: "Etapa 1: comandos para adicionar, listar e gerar relatório mensal por categoria, com ajuda e mensagem clara em caso de erro.",
      },
      {
        id: "testes-do-dominio",
        text: "Etapa 1: testes das regras e dos limites do domínio, como arredondamento, mês sem lançamentos e valor negativo.",
      },
      {
        id: "gravacao-segura",
        text: "Etapa 2: lançamentos gravados em JSON que sobrevivem a uma queda no meio da gravação, com testes para arquivo vazio e data inválida, e código de saída correto em caso de erro.",
      },
      {
        id: "importacao-tolerante",
        text: "Etapa 2: importador de CSV que aceita linhas inválidas sem parar, informa número da linha e motivo, e não duplica lançamentos se o mesmo arquivo for importado duas vezes.",
      },
      {
        id: "build-reproduzivel",
        text: "Etapa 2: build que compila, testa e gera o executável num clone limpo com um comando, com o workflow mínimo rodando a cada envio.",
      },
      {
        id: "readme-com-decisoes",
        text: "Etapa 2: README com exemplos de uso copiados de uma execução real, diagrama simples das classes e três decisões explicadas.",
      },
    ],
    proves:
      "Que você modela um domínio com objetos que se protegem, usa coleções e Streams com critério, trata erro e arquivo sem perder dados e entrega um projeto que outra pessoa consegue rodar.",
    stretchGoals: [
      "Adicionar orçamento por categoria com aviso quando passar do limite.",
      "Trocar o arquivo JSON por SQLite implementando a mesma interface, sem alterar o domínio nem os testes dele.",
      "Rodar teste de mutação e eliminar os mutantes sobreviventes das regras de cálculo.",
    ],
  }),

  defineProject("be-p02-api-de-biblioteca", {
    summary:
      "API de uma biblioteca com acervo, exemplares, leitores, empréstimos, devoluções e multas. O desafio está nas regras e na concorrência: dois leitores não podem levar o mesmo exemplar.",
    extraTopicIds: [
      "be-sql-e-modelagem",
      "be-postgresql-na-pratica",
      "be-jpa-e-hibernate",
      "be-validacao-erros-e-openapi",
      "be-testes-de-integracao",
    ],
    components: [
      "Spring Boot com Spring MVC, Spring Data JPA e validação",
      "PostgreSQL em contêiner",
      "Flyway ou Liquibase para as migrações",
      "Testcontainers, JUnit e AssertJ",
      "springdoc-openapi para gerar o contrato",
    ],
    withoutHardware:
      "Computador com JDK e Docker, ou outro ambiente de contêineres compatível. O PostgreSQL sobe com Docker Compose e não precisa ser instalado. Se a máquina for modesta, rode só o banco em contêiner e a aplicação pela IDE.",
    architecture: [
      "Pacotes por assunto (acervo, leitores, empréstimos), cada um com controller, serviço, repositório e DTOs próprios; nenhum controller devolve entidade JPA.",
      "Migrações versionadas criam o esquema inteiro, com restrições no banco: um índice único parcial garante no máximo um empréstimo aberto por exemplar, mesmo se a aplicação falhar.",
      "Regras de empréstimo (limite por leitor, bloqueio por multa, renovação) em um serviço transacional, com `@Version` ou atualização condicional para a disputa pelo exemplar.",
      "Erros em `ProblemDetail` com código estável e contrato OpenAPI gerado e guardado no repositório.",
    ],
    deliverables: [
      {
        id: "api-documentada",
        text: "API com cadastro, busca paginada com filtros, empréstimo, renovação e devolução, e contrato OpenAPI com exemplos e respostas de erro.",
      },
      {
        id: "migracoes-do-zero",
        text: "Migrações que criam o banco do zero e uma migração posterior que altera o esquema sem perder os dados de exemplo.",
      },
      {
        id: "teste-de-concorrencia",
        text: "Teste de integração em que várias tentativas simultâneas pelo mesmo exemplar resultam em um único empréstimo.",
      },
      {
        id: "prova-sem-n-mais-1",
        text: "Teste que conta as consultas da listagem e falha se houver N+1, com o log antes e depois da correção.",
      },
      {
        id: "consulta-otimizada",
        text: "Plano de execução da busca com pelo menos 500 mil registros gerados, antes e depois do índice, com explicação.",
      },
      {
        id: "sobe-com-um-comando",
        text: "Docker Compose e README que permitem subir tudo e fazer a primeira requisição seguindo só as instruções.",
      },
    ],
    proves:
      "Que você constrói uma API com contrato claro, banco modelado com restrições, transações corretas sob disputa e testes contra o banco de verdade: o núcleo do trabalho diário de back-end.",
    stretchGoals: [
      "Reservar um livro indisponível com fila de espera e prazo para retirada.",
      "Busca textual em português com o recurso de busca do PostgreSQL.",
      "Tarefa agendada que calcula multas e não executa em duplicidade com duas instâncias rodando: `@Scheduled` com trava no banco e cálculo que pode se repetir sem cobrar duas vezes.",
    ],
  }),

  defineProject("be-p03-autenticacao-e-permissoes", {
    summary:
      "Proteção completa de uma API com um provedor de identidade local: login por OpenID Connect, tokens validados no servidor, papéis, permissão por recurso e trilha de auditoria.",
    extraTopicIds: ["be-validacao-erros-e-openapi", "be-seguranca-de-aplicacoes"],
    components: [
      "Spring Boot com Spring Security como servidor de recursos",
      "Keycloak em contêiner ou o servidor de autorização do Spring Security",
      "PostgreSQL em contêiner",
      "`spring-security-test`, Testcontainers e JUnit",
      "Um cliente pequeno para o fluxo de código com PKCE",
    ],
    withoutHardware:
      "Computador com JDK e contêineres. O provedor de identidade roda localmente com usuários inventados, então não é preciso conta em serviço externo. Use certificados e segredos só de desenvolvimento, fora do repositório.",
    architecture: [
      "Provedor de identidade cuida de senha, login e emissão de tokens; a API nunca vê a senha e apenas valida assinatura, emissor, audiência e validade.",
      "Cadeia de filtros que nega por padrão, com rotas públicas listadas uma a uma e escopos convertidos em autoridades.",
      "Autorização em duas camadas: por papel na rota e por dono do recurso na consulta ao banco, para que trocar o identificador na URL não revele dados de outra pessoa.",
      "Auditoria em tabela só de inclusão: quem, o quê, quando, resultado e identificador de correlação, sem guardar token.",
    ],
    deliverables: [
      {
        id: "login-com-pkce",
        text: "Login funcionando com código de autorização e PKCE, com um diagrama de sequência explicando cada troca.",
      },
      {
        id: "matriz-de-permissoes",
        text: "Tabela de rotas por papel e por dono do recurso, com um teste automatizado para cada célula, inclusive as negadas.",
      },
      {
        id: "testes-de-token",
        text: "Testes que recusam token vencido, com assinatura inválida, de outro emissor e de outra audiência.",
      },
      {
        id: "acesso-entre-servicos",
        text: "Um segundo serviço que chama a API com credenciais do cliente e escopo restrito.",
      },
      {
        id: "analise-de-ameacas",
        text: "Documento curto com cinco ameaças, a defesa de cada uma, o teste que a comprova e o que ficou fora do escopo. Adiantado em relação à Fase 6, com roteiro mínimo: em cada rota, pergunte quem poderia se passar por outro, ver ou alterar o que não é seu, negar o que fez ou derrubar o serviço.",
      },
    ],
    proves:
      "Que você sabe a diferença entre autenticar e autorizar, usa protocolos padronizados em vez de inventar login e comprova cada regra de acesso com teste.",
    stretchGoals: [
      "Trocar o cliente por um BFF, em que o navegador só recebe um cookie protegido, e tratar CSRF.",
      "Exigir segundo fator para operações sensíveis.",
      "Rotacionar a chave de assinatura no provedor e mostrar que a API acompanha sem reiniciar.",
    ],
    safety:
      "Teste ataques somente contra a sua própria aplicação, rodando na sua máquina. Não reutilize senhas, chaves ou certificados deste projeto em ambiente real.",
  }),

  defineProject("be-p04-pedidos-com-kafka", {
    summary:
      "Pedidos, estoque e pagamento como serviços que conversam por eventos. O objetivo é sobreviver ao que dá errado: mensagem repetida, serviço fora do ar, falha entre gravar no banco e publicar.",
    extraTopicIds: [
      "be-arquitetura-hexagonal-e-ddd",
      "be-postgresql-na-pratica",
      "be-testes-de-integracao",
    ],
    components: [
      "Três serviços Spring Boot com um PostgreSQL próprio para cada um",
      "Apache Kafka em contêiner, em modo KRaft",
      "Spring for Apache Kafka",
      "Testcontainers com Kafka e PostgreSQL",
      "Interface web para inspecionar tópicos, como o Kafbat UI",
    ],
    withoutHardware:
      "Computador com contêineres; recomenda-se memória suficiente para Kafka, três bancos e três aplicações ao mesmo tempo. Se faltar, use um único PostgreSQL com três bancos separados e rode um serviço por vez, deixando os eventos acumularem no tópico: o próprio projeto mostra que isso funciona.",
    architecture: [
      "Outbox transacional: o serviço grava o pedido e o evento na mesma transação do banco; um processo separado lê a tabela com `FOR UPDATE SKIP LOCKED` e publica no Kafka. Comece com um publicador só: dois podem publicar eventos do mesmo pedido fora de ordem.",
      "Consumidor idempotente: cada serviço registra o identificador do evento processado na mesma transação da mudança, porque a entrega pode se repetir.",
      "Saga coreografada: pedido criado, estoque reservado, pagamento aprovado ou recusado, com ação de compensação que devolve o estoque.",
      "Chave da mensagem é o identificador do pedido: ela mantém a ordem dentro da partição se o publicador respeitar a ordem do pedido e se a nova tentativa bloquear a partição, em vez de passar por um tópico de retry. Falhas temporárias são repetidas com intervalo crescente e as definitivas vão para um tópico de mensagens mortas.",
    ],
    deliverables: [
      {
        id: "fluxo-completo",
        text: "Fluxo de pedido aprovado e de pedido compensado, com diagrama de eventos e estados do pedido.",
      },
      {
        id: "prova-de-idempotencia",
        text: "Teste que entrega o mesmo evento várias vezes e comprova um único efeito em estoque e pagamento.",
      },
      {
        id: "prova-de-queda",
        text: "Roteiro reproduzível que derruba cada serviço e o Kafka no meio do fluxo e mostra que nenhum pedido se perde.",
      },
      {
        id: "tratamento-de-mensagem-morta",
        text: "Tópico de mensagens mortas com motivo da falha e um comando para reprocessar depois da correção.",
      },
      {
        id: "contrato-dos-eventos",
        text: "Documento dos eventos com versão, campos e regra de evolução, mais um teste que lê um evento da versão anterior.",
      },
    ],
    proves:
      "Que você projeta para falha: entende entrega repetida, consistência eventual e compensação, e sabe demonstrar com experimento que o sistema se recupera.",
    stretchGoals: [
      "Trocar o publicador da outbox por captura de alterações do banco com Debezium e comparar os dois.",
      "Reescrever a saga com um orquestrador e discutir o que ficou mais fácil e mais difícil.",
      "Medir o atraso do consumidor e aumentar partições e instâncias até a recuperação caber no prazo definido por você.",
    ],
  }),

  defineProject("be-p05-entrega-continua-observavel", {
    summary:
      "Leva a API de biblioteca do commit ao ar: pipeline com testes e verificações de segurança, imagem pequena sem root, implantação com volta rápida e painel que mostra a saúde do serviço.",
    extraTopicIds: [
      "be-seguranca-de-aplicacoes",
      "be-kubernetes-essencial",
      "be-performance-e-testes-de-carga",
    ],
    components: [
      "Uma aplicação sua já testada, como a API de biblioteca",
      "GitHub Actions ou GitLab CI e um registro de imagens",
      "Docker e, para a implantação local, kind ou k3d",
      "OpenTelemetry, Prometheus e Grafana em contêineres",
      "Trivy para analisar imagem e dependências, k6 para gerar carga",
    ],
    withoutHardware:
      "Dá para fazer tudo sem conta em nuvem: a implantação acontece num Kubernetes local (kind ou k3d) ou em Docker Compose, e a observabilidade roda em contêineres. O runner do GitHub não enxerga a sua máquina: suba o kind dentro do próprio job, faça o ambiente local buscar a imagem nova (pull) ou use runner próprio só em repositório privado. Repositórios públicos costumam ter integração contínua incluída; confira os limites do seu plano antes de contar com isso.",
    architecture: [
      "Pipeline em etapas: compilar e testar, analisar código e dependências, construir a imagem identificada pelo commit, publicar e implantar; a mesma imagem segue de um ambiente para o outro.",
      "Imagem em vários estágios ou por buildpack, com camadas separadas para dependências e aplicação, usuário sem privilégios e limites de memória coerentes com a JVM.",
      "Instrumentação com OpenTelemetry: logs em JSON com o identificador do trace, métricas de taxa, erro e duração, e traces que atravessam a aplicação e o banco.",
      "Implantação gradual com verificação de prontidão e volta automática se a nova versão falhar; migração de banco compatível com a versão anterior.",
    ],
    deliverables: [
      {
        id: "pipeline-que-barra",
        text: "Pipeline que falha por teste quebrado, vulnerabilidade acima do limite definido e segredo no código, com um exemplo de cada bloqueio.",
      },
      {
        id: "imagem-enxuta",
        text: "Imagem sem root, com tamanho e tempo de início medidos antes e depois das melhorias.",
      },
      {
        id: "painel-e-alerta",
        text: "Painel com taxa, erros e latência por percentil, e um alerta baseado em objetivo de serviço, exportados como código.",
      },
      {
        id: "volta-ensaiada",
        text: "Demonstração de uma versão com defeito sendo implantada, detectada e revertida, com o tempo de cada passo.",
      },
      {
        id: "relatorio-de-incidente",
        text: "Relatório sem culpados de uma falha provocada por você, chegando da métrica ao trace e do trace ao log.",
      },
    ],
    proves:
      "Que você entrega software até o fim: automatiza verificação, implanta sem susto e descobre a causa de um problema com dados, não com palpite.",
    stretchGoals: [
      "Assinar a imagem, gerar a lista de componentes (SBOM) e recusar imagem sem assinatura na implantação.",
      "Implantação canário com parte do tráfego e decisão automática pelas métricas.",
      "Teste de carga no pipeline que reprova quando a latência piora em relação à versão anterior.",
    ],
  }),

  defineProject("be-p06-triagem-com-claude", {
    summary:
      "Serviço que recebe chamados de suporte em texto livre e devolve categoria, urgência, resumo e próxima ação, usando o Claude com saída estruturada, validação, limites de custo e revisão humana. São duas etapas: na Fase 7, o serviço funcionando; na Fase 8, avaliação, comparação de prompts e orçamento.",
    extraTopicIds: [
      "be-fundamentos-de-llms",
      "be-avaliacao-e-observabilidade-de-ia",
      "be-seguranca-e-custos-de-ia",
    ],
    components: [
      "Spring Boot e PostgreSQL",
      "SDK Java oficial da Anthropic",
      "WireMock com respostas gravadas para os testes",
      "Chamados inventados por você: alguns bastam na primeira etapa, o conjunto rotulado é da segunda",
      "Fila simples no banco ou RabbitMQ para o processamento",
    ],
    withoutHardware:
      "Computador com JDK e contêineres. A API do Claude é paga por uso e exige chave, então o projeto é desenhado para funcionar sem ela: a chamada fica atrás de uma interface, os testes usam respostas gravadas e há uma alternativa com modelo local (por exemplo via Ollama) para desenvolver. A qualidade do modelo local é outra: avalie cada um em separado.",
    architecture: [
      "Porta `ClassificadorDeChamados` no domínio com três adaptadores: Claude, modelo local e respostas gravadas; a regra de negócio não conhece o fornecedor.",
      "Saída estruturada a partir de um tipo Java, validada outra vez pela aplicação: categoria dentro da lista, urgência coerente e texto dentro do limite. Resposta recusada ou cortada, vista pelo motivo de parada, vai para revisão humana.",
      "Processamento assíncrono com tempo limite, novas tentativas com intervalo crescente apenas em falhas temporárias e limite de chamadas simultâneas.",
      "O texto do chamado é dado não confiável: vai separado das instruções, o modelo não tem ferramentas nem acesso a outros dados, e dados pessoais são mascarados antes do envio.",
      "Registro por chamada: versão do prompt, modelo, tokens de entrada e saída, duração e resultado. Na segunda etapa, um orçamento diário lê esse registro e interrompe o uso.",
    ],
    deliverables: [
      {
        id: "servico-de-triagem",
        text: "API que recebe o chamado, processa em segundo plano e expõe resultado, sinal de dúvida e situação de revisão. O sinal de dúvida vem de regra sua: categoria `OUTRO`, trecho citado que não existe no texto, campo não informado. Se usar uma nota dada pelo modelo, compare com o acerto no conjunto rotulado antes de confiar nela.",
      },
      {
        id: "testes-sem-rede",
        text: "Suíte que roda sem chave e sem internet, cobrindo resposta inválida, recusa, corte por limite de tokens, erro 429 e lentidão.",
      },
      {
        id: "revisao-humana",
        text: "Tela ou endpoint para corrigir a classificação, guardando a correção, que vira caso de avaliação na segunda etapa.",
      },
      {
        id: "conjunto-de-avaliacao",
        text: "Segunda etapa, na Fase 8: pelo menos 60 chamados rotulados, incluindo ambíguos e maliciosos, com relatório de acerto por categoria e comparação entre duas versões do prompt.",
      },
      {
        id: "controle-de-uso",
        text: "Segunda etapa, na Fase 8: painel ou relatório de tokens por funcionalidade, com teste que comprova o bloqueio ao atingir o orçamento.",
      },
    ],
    proves:
      "Que você integra um modelo de linguagem como dependência externa que pode errar, demorar e custar, com validação, medição e uma saída segura quando ele falha.",
    stretchGoals: [
      "Comparar modelos de tamanhos diferentes da família Claude no mesmo conjunto e escolher pelo equilíbrio entre acerto, latência e uso.",
      "Usar cache de prompt para as instruções longas e medir o efeito no consumo de tokens.",
      "Sugerir uma resposta ao cliente que só é enviada depois da aprovação de uma pessoa.",
    ],
    safety:
      "Use apenas chamados inventados. A chave da API fica em variável de ambiente, com limite de gasto configurado na conta, e nunca no repositório nem no log.",
  }),

  defineProject("be-p07-rag-sobre-documentos", {
    summary:
      "Assistente que responde perguntas sobre um conjunto de documentos, cita o trecho usado e diz que não sabe quando a resposta não está lá, com qualidade medida por um conjunto de avaliação.",
    extraTopicIds: [
      "be-spring-ai-e-langchain4j",
      "be-spring-security-oauth2-e-jwt",
      "be-seguranca-e-custos-de-ia",
    ],
    components: [
      "Spring Boot com Spring AI ou LangChain4j",
      "PostgreSQL com a extensão pgvector em contêiner",
      "Um modelo de embeddings (serviço externo ou local)",
      "Claude ou um modelo local para gerar a resposta",
      "Documentos públicos, como manuais e normas de órgãos oficiais",
    ],
    withoutHardware:
      "Computador com JDK e contêineres. Para evitar custo durante o desenvolvimento, use embeddings e modelo locais (por exemplo via Ollama) e respostas gravadas nos testes; a API do Claude é paga por uso e pode ficar só para a avaliação final. Sem placa de vídeo os modelos locais ficam lentos, então comece com poucos documentos.",
    architecture: [
      "Ingestão reprocessável: extrair texto, dividir respeitando seções, guardar metadados (documento, página, versão, quem pode ver) e gravar o vetor junto com o identificador do modelo de embeddings.",
      "Recuperação híbrida: busca vetorial com pgvector e busca textual do PostgreSQL combinadas, filtro de permissão aplicado na consulta e, se a medição justificar, reordenação dos melhores trechos.",
      "Geração com regras claras: responder só com base nos trechos, citar o identificador de cada um e recusar quando a evidência for fraca; a aplicação confere se as citações existem.",
      "Avaliação separada para recuperação (o trecho certo veio?) e para resposta (é fiel ao trecho?), executada a cada mudança de divisão, modelo ou prompt.",
    ],
    deliverables: [
      {
        id: "resposta-com-fonte",
        text: "Resposta em fluxo com citações que abrem o documento no trecho usado, e recusa clara quando não há base.",
      },
      {
        id: "conjunto-de-perguntas",
        text: "Pelo menos 50 perguntas com o trecho esperado, incluindo perguntas sem resposta nos documentos e perguntas de quem não tem permissão.",
      },
      {
        id: "experimentos-comparados",
        text: "Tabela com pelo menos três configurações de divisão e busca, comparadas por métrica de recuperação e de fidelidade, com a decisão explicada.",
      },
      {
        id: "atualizacao-de-documentos",
        text: "Reprocessamento que atualiza e remove trechos quando o documento muda ou sai do ar, sem duplicar.",
      },
      {
        id: "teste-de-permissao",
        text: "Teste que prova que um usuário nunca recebe trecho, citação nem indício de documento que não pode ver.",
      },
      {
        id: "teste-de-injecao",
        text: "Documento de teste com instruções maliciosas e a demonstração do que a arquitetura impede e do que ainda é risco.",
      },
    ],
    proves:
      "Que você constrói RAG como engenharia: ingestão confiável, busca medida, resposta verificável, controle de acesso e consciência dos limites.",
    stretchGoals: [
      "Comparar busca exata com índice HNSW em volume maior e medir o que se perde em acerto.",
      "Reescrever a pergunta usando o histórico da conversa e medir se a recuperação melhora.",
      "Coletar avaliação dos usuários e transformar respostas ruins em novos casos de teste.",
    ],
    safety:
      "Use documentos públicos ou que você tenha autorização para processar. Não envie dado pessoal ou sigiloso a serviço externo sem base legal e contrato que permitam.",
  }),

  defineProject("be-p08-plataforma-completa", {
    summary:
      "Projeto final de portfólio: atendimento de uma loja com serviços de pedidos, catálogo e suporte, eventos entre eles e um agente com o Claude que consulta e age por ferramentas MCP, com permissão, aprovação humana e auditoria.",
    extraTopicIds: [
      "be-rag-com-java",
      "be-mensageria-kafka-e-rabbitmq",
      "be-observabilidade",
      "be-portfolio-e-documentacao",
    ],
    components: [
      "Três serviços Spring Boot e um front-end mínimo",
      "PostgreSQL com pgvector e Kafka",
      "Servidor MCP em Java que expõe as ferramentas do domínio",
      "Provedor de identidade local com OAuth 2.0 e OIDC",
      "OpenTelemetry, Prometheus e Grafana",
      "Pipeline de entrega contínua reaproveitado do projeto 5",
    ],
    withoutHardware:
      "Computador com JDK e contêineres; com pouca memória, suba só o conjunto de cada cenário usando perfis do Docker Compose. A API do Claude é paga por uso: desenvolva e teste com respostas gravadas ou modelo local, e deixe a API real para a demonstração e a avaliação. A publicação em nuvem é opcional: um vídeo curto e um comando que sobe tudo localmente já provam o trabalho.",
    architecture: [
      "Serviços divididos por contexto de negócio, cada um dono dos próprios dados, com chamadas síncronas só onde a resposta é imediata e eventos com outbox no restante.",
      "Agente com ferramentas estreitas por MCP (consultar pedido, buscar política, propor reembolso): cada ferramenta valida entrada, aplica a permissão do usuário que está conversando e não aceita SQL nem endereço livre.",
      "Ações que mudam dados viram proposta: a pessoa aprova, o servidor executa com chave de idempotência e registra quem pediu, quem aprovou e o que mudou.",
      "Limites do agente: número máximo de passos, tempo, orçamento de tokens e tratamento de falha que encaminha para atendimento humano.",
      "Um trace único atravessa front-end, agente, ferramentas, serviços e banco, com o conteúdo sensível mascarado.",
    ],
    deliverables: [
      {
        id: "sobe-com-um-comando",
        text: "Repositório que sobe tudo com um comando e dados de demonstração, testado por outra pessoa num clone limpo.",
      },
      {
        id: "servidor-mcp",
        text: "Servidor MCP com pelo menos quatro ferramentas documentadas, autenticação e testes de permissão e de entrada inválida.",
      },
      {
        id: "avaliacao-do-agente",
        text: "Pelo menos 40 cenários automatizados que verificam ferramenta escolhida, resultado final e ação que nunca deveria ocorrer.",
      },
      {
        id: "decisoes-registradas",
        text: "Registros de decisão de arquitetura (ADR), incluindo por que cada serviço é separado e uma parte que deveria ter ficado no monólito.",
      },
      {
        id: "relatorio-de-operacao",
        text: "Relatório com teste de carga, latência e uso de tokens por atendimento, uma falha provocada e a recuperação.",
      },
      {
        id: "apresentacao",
        text: "Vídeo de até cinco minutos e README que conta problema, desenho, limites conhecidos e próximos passos.",
      },
    ],
    proves:
      "Que você desenha, entrega e opera um sistema de ponta a ponta, coloca IA dentro de limites seguros e defende cada decisão numa conversa técnica.",
    stretchGoals: [
      "Teste adversarial com tentativas de injeção vindas de mensagens e de documentos, com relatório do que passou.",
      "Implantação em nuvem com infraestrutura descrita em código e plano para desligar tudo depois.",
      "Permitir trocar o modelo por configuração e comparar os resultados no mesmo conjunto de cenários.",
    ],
    safety:
      "Trabalhe com clientes, pedidos e pagamentos fictícios. Nenhuma ação do agente deve alcançar sistema real, e as credenciais dele devem ter só as permissões das ferramentas.",
  }),
];
