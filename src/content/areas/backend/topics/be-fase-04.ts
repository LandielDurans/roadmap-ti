import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const BE_FASE_04: Topic[] = [
  defineTopic("be-spring-core-e-boot", {
    summary:
      "Entender o que o Spring faz por você: container, injeção de dependências, ciclo de vida dos beans, proxies, configuração externa, perfis e a autoconfiguração do Spring Boot.",
    why: "Spring é o ambiente mais comum de back-end Java, e quem aprende por cópia de anotação fica refém: quando um bean não é encontrado ou uma transação não funciona, resta tentar combinações. O framework é grande, mas o núcleo é pequeno e lógico. Sabendo como os objetos são criados e embrulhados em proxies, quase todo comportamento estranho passa a ter explicação e diagnóstico.",
    subtopics: [
      {
        id: "be-spring-core-e-boot--container-e-injecao",
        text: "Inversão de controle e injeção: o container cria e liga os objetos; injeção por construtor com campos `final`, e por que evitar `@Autowired` em campo",
      },
      {
        id: "be-spring-core-e-boot--beans-e-escopos",
        text: "Beans: `@Component`, `@Service`, `@Repository`, `@Configuration` com `@Bean`; escopo único por padrão e o perigo de guardar estado de requisição nele",
      },
      {
        id: "be-spring-core-e-boot--varios-candidatos",
        text: "Vários candidatos: `@Primary`, `@Qualifier`, injeção de lista ou mapa de implementações e dependência circular como sinal de desenho a corrigir",
      },
      {
        id: "be-spring-core-e-boot--proxies-e-aop",
        text: "Proxies: `@Transactional`, `@Cacheable` e `@Async` funcionam porque a chamada passa por um objeto intermediário; chamar o método de dentro da mesma classe não passa por ele",
      },
      {
        id: "be-spring-core-e-boot--autoconfiguracao",
        text: "Autoconfiguração: condições sobre classes, beans e propriedades; ver o relatório com `--debug` e substituir uma escolha declarando o seu próprio bean",
      },
      {
        id: "be-spring-core-e-boot--starters-e-versoes",
        text: "Starters e versões: dependências alinhadas por BOM, projeto gerado em start.spring.io, linha mínima de Java e pacotes `jakarta.*`; desde o Spring Boot 4, os starters são divididos por tecnologia",
      },
      {
        id: "be-spring-core-e-boot--configuracao-externa",
        text: "Configuração externa: `application.yml`, variáveis de ambiente, ordem de prioridade e `@ConfigurationProperties` com record e validação, em vez de `@Value` espalhado",
      },
      {
        id: "be-spring-core-e-boot--perfis-e-segredos",
        text: "Perfis para diferenças de ambiente e segredos fora do repositório; falhar na inicialização se faltar configuração obrigatória",
      },
      {
        id: "be-spring-core-e-boot--actuator-e-ciclo-de-vida",
        text: "Actuator (saúde, métricas, beans e condições), inicialização, encerramento ordenado e exposição restrita dos endpoints de gestão",
      },
    ],
    tools: [
      "Spring Initializr em start.spring.io",
      "IntelliJ IDEA ou VS Code com suporte a Spring",
      "Spring Boot Actuator e a opção `--debug`",
      "Spring Boot DevTools e suporte a Docker Compose em desenvolvimento",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Spring Boot: sua primeira aplicação",
        url: "https://docs.spring.io/spring-boot/tutorial/first-application/index.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Spring Framework: o container e os beans",
        url: "https://docs.spring.io/spring-framework/reference/core/beans.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Spring Boot: autoconfiguração",
        url: "https://docs.spring.io/spring-boot/reference/using/auto-configuration.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Spring Boot: configuração externa",
        url: "https://docs.spring.io/spring-boot/reference/features/external-config.html",
        free: true,
        lang: "en",
        note: "Traz a lista de prioridade entre as fontes de configuração.",
      },
      {
        kind: "curso",
        title: "Guias oficiais do Spring",
        url: "https://spring.io/guides",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Informe sempre a versão do Spring Boot: a IA mistura exemplos de gerações diferentes, com pacotes `javax`, classes removidas e starters de nome antigo. Peça que ela explique qual autoconfiguração agiu e confirme no relatório de condições ou no Actuator, que mostram o que de fato aconteceu.",
      prompt:
        "Atue como instrutor de Spring que explica o mecanismo antes da receita. Versões: Spring Boot [número], Java [número]. Situação: [bean não encontrado, propriedade ignorada, anotação sem efeito]. Código e log de inicialização, sem segredos:\n\n```text\n[cole aqui]\n```\n\nTarefa: explique a causa e corrija. Regras: (1) descreva o que o container fez, em ordem: varredura, criação, injeção, proxy; (2) diga em qual desses passos o problema ocorreu e qual linha do log mostra isso; (3) use só API existente na minha versão e aponte a página da documentação oficial; se tiver dúvida sobre o nome de uma classe ou propriedade, diga; (4) prefira injeção por construtor; (5) se a causa for chamada interna que não passa pelo proxy, mostre a alternativa mais simples; (6) indique como confirmar com `--debug` ou com o Actuator.",
    },
    challenge:
      "Escreva primeiro um container mínimo em Java puro: uma classe que registra tipos, resolve dependências do construtor por reflexão (vista em Java moderno, na Fase 1) e devolve instâncias únicas. Depois faça a mesma aplicação com Spring Boot: três implementações de uma interface de notificação, escolhidas por propriedade, configuração validada com `@ConfigurationProperties` e falha clara na inicialização se faltar um valor. Mostre no relatório de condições uma autoconfiguração que agiu e outra que não agiu, e explique por quê. Entregue os dois projetos e a comparação.",
    mastery: [
      "Explica o caminho da inicialização até o primeiro bean pronto para uso.",
      "Descobre por que uma autoconfiguração agiu ou não, com evidência.",
      "Identifica uma anotação sem efeito por chamada interna e corrige.",
      "Organiza configuração por ambiente sem segredo no repositório.",
      "Troca uma implementação padrão do Spring Boot declarando o próprio bean.",
    ],
    selfCheck: [
      {
        question: "Por que injeção por construtor é melhor que por campo?",
        answer:
          "Porque deixa as dependências explícitas, permite campos `final`, impede criar o objeto incompleto e dispensa o Spring para testar: basta passar os dublês no construtor. Um construtor com muitos parâmetros também avisa que a classe faz coisas demais.",
      },
      {
        question: "Um `@Service` guarda o usuário da requisição num campo. Qual é o problema?",
        answer:
          "O escopo padrão é único: a mesma instância atende todas as requisições ao mesmo tempo. Um usuário sobrescreve o outro, com risco de mostrar dado alheio. Passe o dado como parâmetro ou use o mecanismo de contexto adequado; o serviço deve ficar sem estado por requisição.",
      },
      {
        question:
          "`metodoA()` chama `this.metodoB()`, que é `@Transactional`, e não abre transação. Por quê?",
        answer:
          "A transação é aplicada por um proxy em volta do bean. Chamadas externas passam por ele, mas `this` aponta para o objeto real, então a anotação não é vista. Mova `metodoB` para outro bean, anote o método de entrada ou use `TransactionTemplate`.",
      },
    ],
  }),

  defineTopic("be-apis-rest-com-spring", {
    summary:
      "Projetar e implementar APIs REST com Spring MVC: recursos, métodos, status, DTOs, paginação, versionamento, concorrência e chamada a outras APIs com `RestClient`.",
    why: "A API é o produto que outros sistemas consomem, e contrato publicado é difícil de mudar. URL confusa, status errado, entidade do banco exposta e lista sem paginação viram dívida no dia em que o primeiro cliente integra. O Spring facilita publicar um endpoint em minutos, mas não decide por você o que é um bom contrato. Essa parte é projeto, e é ela que diferencia a entrega.",
    subtopics: [
      {
        id: "be-apis-rest-com-spring--recursos-e-urls",
        text: "Recursos e URLs: substantivos no plural, hierarquia curta, filtros por parâmetro e ações de negócio modeladas como recurso (`POST /pedidos/{id}/cancelamento`)",
      },
      {
        id: "be-apis-rest-com-spring--controllers",
        text: "Controllers: `@RestController`, `@GetMapping`, `@PathVariable`, `@RequestParam`, `@RequestBody`; o controller traduz HTTP, a regra mora no serviço",
      },
      {
        id: "be-apis-rest-com-spring--dtos",
        text: "DTOs com records para entrada e saída: não expor entidade JPA, evitar que o cliente altere campos que não deveria (atribuição em massa) e poder mudar o banco sem mudar o contrato",
      },
      {
        id: "be-apis-rest-com-spring--status-e-cabecalhos",
        text: "Status e cabeçalhos: 201 com `Location`, 204 sem corpo, 404, 409 e 422; `ResponseEntity` quando a resposta varia",
      },
      {
        id: "be-apis-rest-com-spring--paginacao-e-filtros",
        text: "Paginação obrigatória em lista, tamanho máximo imposto pelo servidor, paginação por cursor para dados que mudam e ordenação por lista permitida",
      },
      {
        id: "be-apis-rest-com-spring--concorrencia-e-idempotencia",
        text: "Concorrência e repetição: `ETag` com `If-Match` contra sobrescrita e chave de idempotência em `POST` que cobra ou cria",
      },
      {
        id: "be-apis-rest-com-spring--versionamento",
        text: "Evolução: mudanças compatíveis primeiro, versão por caminho ou cabeçalho quando inevitável, prazo de desativação; suporte a versionamento no próprio Spring desde o Framework 7",
      },
      {
        id: "be-apis-rest-com-spring--chamar-outras-apis",
        text: "Chamar outras APIs: `RestClient` para código imperativo, `WebClient` para reativo, interface declarativa com `@HttpExchange`; `RestTemplate` está descontinuado",
      },
      {
        id: "be-apis-rest-com-spring--timeouts-e-threads",
        text: "Tempo limite de conexão e leitura em todo cliente, nova tentativa só no que é idempotente e `spring.threads.virtual.enabled` para atender com virtual threads",
      },
    ],
    tools: [
      "Spring MVC pelo `spring-boot-starter-webmvc` (em projeto antigo, `spring-boot-starter-web`)",
      "`curl`, Bruno ou o cliente HTTP da IDE com coleção versionada",
      "WireMock para simular API de terceiros",
      "MapStruct ou métodos simples para converter entre entidade e DTO",
    ],
    resources: [
      {
        kind: "curso",
        title: "Guia Spring: construindo um serviço REST",
        url: "https://spring.io/guides/gs/rest-service",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Spring Framework: Spring Web MVC",
        url: "https://docs.spring.io/spring-framework/reference/web/webmvc.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Spring Framework: clientes REST",
        url: "https://docs.spring.io/spring-framework/reference/integration/rest-clients.html",
        free: true,
        lang: "en",
        note: "Mostra a situação de `RestTemplate` e a equivalência com `RestClient`.",
      },
      {
        kind: "especificacao",
        title: "RFC 9110: HTTP Semantics",
        url: "https://www.rfc-editor.org/rfc/rfc9110.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OWASP: segurança em REST",
        url: "https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Discuta o contrato antes do código: peça que a IA use a sua API como cliente e reclame. Depois deixe que ela gere controllers e DTOs a partir do contrato aprovado. Verifique se não apareceu entidade no retorno, lista sem limite ou cliente HTTP sem tempo limite, três omissões comuns em código gerado.",
      prompt:
        "Atue como projetista de APIs. Domínio e casos de uso: [descreva em até 10 linhas]. Quem consome: [aplicativo, parceiro, front-end próprio]. Tarefa: revise ou proponha o contrato antes de qualquer código. Regras: (1) apresente uma tabela com método, caminho, corpo, resposta de sucesso e cada erro com status; (2) para cada operação, diga se é idempotente e o que acontece se o cliente repetir por tempo limite; (3) toda lista tem paginação com limite máximo; (4) aponte campos que não devem ser aceitos do cliente nem devolvidos a ele; (5) mostre uma mudança futura provável e se ela seria compatível; (6) escreva três exemplos de requisição com `curl`; (7) só depois da minha aprovação gere o controller para Spring Boot [versão], com DTOs em records e sem regra de negócio dentro dele.",
    },
    challenge:
      "Projete e implemente uma API de reservas de salas: criar, consultar com filtros, alterar e cancelar. Escreva primeiro a tabela do contrato e peça a alguém para tentar usá-la só com ela. Implemente com paginação limitada, `ETag` com `If-Match` na alteração e chave de idempotência na criação (adiantado: aqui basta guardar chave e resposta num mapa em memória; a versão no banco vem na Fase 5). Consulte uma API externa de feriados com `RestClient`, tempo limite e resposta alternativa quando ela falhar, simulada com WireMock. Entregue a coleção de requisições cobrindo sucesso e todos os erros previstos.",
    mastery: [
      "Escreve o contrato de uma API nova antes de implementar e justifica cada status.",
      "Impede que o cliente altere um campo protegido e prova com teste.",
      "Evita sobrescrita simultânea com `ETag` e devolve 412 quando a versão não confere.",
      "Chama uma API externa com tempo limite e comportamento definido para falha.",
      "Avalia se uma mudança de contrato é compatível com quem já integra.",
    ],
    selfCheck: [
      {
        question: "Por que não devolver a entidade JPA direto no controller?",
        answer:
          "Porque amarra o contrato público à tabela, pode vazar campos internos, dispara carregamento tardio durante a geração do JSON e pode entrar em ciclo em relacionamentos. Na entrada é pior: o cliente pode preencher campos que não deveria. Um record por operação deixa claro o que entra e o que sai.",
      },
      {
        question: "Qual cliente HTTP usar num projeto Spring novo e imperativo?",
        answer:
          "`RestClient`, que tem API fluente e síncrona e combina com virtual threads. `WebClient` faz sentido em aplicação reativa ou quando se precisa de streaming. `RestTemplate` foi descontinuado em favor do `RestClient` e será removido no futuro, então só aparece em código legado a migrar.",
      },
      {
        question: "Para que serve `If-Match` numa atualização?",
        answer:
          "O cliente manda a `ETag` da versão que leu. Se o recurso mudou desde então, o servidor responde 412 e não grava, evitando que a segunda pessoa apague a alteração da primeira sem saber. É a trava otimista exposta no contrato HTTP.",
      },
    ],
  }),

  defineTopic("be-validacao-erros-e-openapi", {
    summary:
      "Recusar entrada inválida com clareza, responder todo erro no mesmo formato com `ProblemDetail` e manter o contrato OpenAPI sincronizado com o código.",
    why: "Quem integra com a sua API passa mais tempo lidando com erro do que com sucesso. Se cada falha tem um formato, ou se a resposta é um erro 500 com stack trace, o cliente não consegue reagir e ainda ganha informação interna do sistema. Validação na borda, erro padronizado e documentação que nasce do código reduzem suporte e deixam o comportamento previsível.",
    subtopics: [
      {
        id: "be-validacao-erros-e-openapi--bean-validation",
        text: "Jakarta Validation: `@NotBlank`, `@Size`, `@Positive`, `@Email` nos componentes do record e `@Valid` no corpo e nos objetos internos",
      },
      {
        id: "be-validacao-erros-e-openapi--formato-e-regra",
        text: "Duas camadas: formato na borda (campo ausente, tamanho) e regra de negócio no domínio (saldo, disponibilidade); uma não substitui a outra",
      },
      {
        id: "be-validacao-erros-e-openapi--restricao-propria",
        text: "Restrição própria: anotação sua (`@Target`, `@Retention` e `@Constraint`) com `ConstraintValidator`, validação entre campos e grupos quando criar e alterar têm exigências diferentes",
      },
      {
        id: "be-validacao-erros-e-openapi--problem-detail",
        text: "`ProblemDetail` (RFC 9457): `type`, `title`, `status`, `detail`, `instance` e campos extras; resposta em `application/problem+json`",
      },
      {
        id: "be-validacao-erros-e-openapi--tratamento-central",
        text: "Tratamento central com `@RestControllerAdvice` e `ResponseEntityExceptionHandler`; tratar `MethodArgumentNotValidException` e também `HandlerMethodValidationException`",
      },
      {
        id: "be-validacao-erros-e-openapi--erro-sem-vazar",
        text: "Erro sem vazamento: código estável para o cliente, identificador de correlação para achar o log, nenhum stack trace, SQL ou nome de classe na resposta",
      },
      {
        id: "be-validacao-erros-e-openapi--openapi",
        text: "OpenAPI: gerar a partir do código com springdoc ou partir do contrato; exemplos, respostas de erro documentadas e interface de testes desligada em produção quando não for pública",
      },
      {
        id: "be-validacao-erros-e-openapi--contrato-no-pipeline",
        text: "Contrato no pipeline: guardar o arquivo gerado, comparar com a versão anterior e barrar mudança incompatível sem intenção",
      },
    ],
    tools: [
      "Starter de validação do Spring Boot (Hibernate Validator)",
      "springdoc-openapi para gerar o documento e a interface Swagger UI",
      "Comparador de contratos, como o openapi-diff",
      "Gerador de cliente do OpenAPI Generator para testar o contrato",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Spring MVC: respostas de erro e ProblemDetail",
        url: "https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-ann-rest-exceptions.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Spring MVC: validação",
        url: "https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-controller/ann-validation.html",
        free: true,
        lang: "en",
        note: "Explica quando cada uma das duas exceções de validação é lançada.",
      },
      {
        kind: "especificacao",
        title: "RFC 9457: Problem Details for HTTP APIs",
        url: "https://www.rfc-editor.org/rfc/rfc9457.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Aprenda OpenAPI (OpenAPI Initiative)",
        url: "https://learn.openapis.org/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "springdoc-openapi: documentação",
        url: "https://springdoc.org/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça à IA uma lista de entradas hostis e esquecidas para cada campo e transforme em teste parametrizado. Ela também redige bem mensagens de erro claras, desde que você proíba detalhe interno. Compare o OpenAPI gerado com o comportamento real: documentação bonita e falsa é pior que nenhuma.",
      prompt:
        "Atue como testador de APIs exigente. DTOs de entrada e regras de negócio:\n\n```java\n[cole aqui]\n```\n\nSpring Boot [versão]. Tarefa: reforce validação e erros. Regras: (1) para cada campo, liste entradas problemáticas: ausente, nulo, vazio, só espaços, tamanho extremo, formato quase certo, caractere invisível; (2) separe o que é validação de formato do que é regra de domínio e diga onde cada uma fica; (3) proponha o catálogo de erros com `type`, `title`, status e código estável, no formato da RFC 9457; (4) escreva as mensagens em português, dizendo como corrigir, sem citar classe, tabela ou biblioteca; (5) gere um teste parametrizado que cubra a lista; (6) aponte o que falta na documentação OpenAPI para um cliente tratar cada erro sem adivinhar.",
    },
    challenge:
      "Na API de reservas, implemente um tratamento central que devolva `application/problem+json` em todos os casos: validação, recurso inexistente, conflito, JSON malformado, método não permitido e falha inesperada. Inclua a lista de campos inválidos e um identificador que também apareça no log. Gere o OpenAPI, guarde o arquivo no repositório e faça o build falhar se ele mudar sem ser atualizado. Escreva um teste para cada erro e um que prove que nenhuma resposta contém stack trace. Entregue o catálogo de erros documentado.",
    mastery: [
      "Mantém um único formato de erro, inclusive para falhas geradas pelo próprio framework.",
      "Cria uma validação entre dois campos e testa os limites.",
      "Rastreia um erro relatado pelo cliente até o log usando o identificador de correlação.",
      "Detecta no pipeline uma mudança incompatível no contrato.",
    ],
    selfCheck: [
      {
        question: "Anotei `@NotBlank` no DTO e nada foi validado. O que verificar?",
        answer:
          "Se o parâmetro do controller tem `@Valid`, se o starter de validação está no projeto e se as anotações vêm de `jakarta.validation`. Em objetos aninhados, o campo interno também precisa de `@Valid`, porque a validação não desce sozinha.",
      },
      {
        question: "Validação do DTO garante que a regra de negócio está segura?",
        answer:
          "Não. Ela confere a forma do dado naquela entrada. O mesmo caso de uso pode ser chamado por uma fila, por uma tarefa agendada ou por outro endpoint. A regra precisa ser garantida no domínio, e o que envolve concorrência também no banco.",
      },
      {
        question: "O que o cliente deve usar para decidir o que fazer: a mensagem ou o código?",
        answer:
          "Um identificador estável, como o `type` do problema ou um código próprio, junto com o status. A mensagem é para pessoas e pode mudar de redação ou idioma. Se o cliente comparar texto, qualquer revisão de escrita quebra a integração.",
      },
    ],
  }),

  defineTopic("be-spring-data", {
    summary:
      "Usar Spring Data JPA com controle: repositórios, consultas derivadas e escritas à mão, projeções, paginação, transações declarativas e suas armadilhas.",
    why: "O repositório gerado automaticamente resolve o começo e esconde decisões importantes: quantas consultas saem, o que está dentro da transação, o que acontece quando duas pessoas gravam. O `@Transactional` é uma linha de código com muitas regras, e boa parte dos defeitos graves de dados vem de não conhecê-las. Dominar esta camada é o que torna a aplicação confiável sob uso real.",
    subtopics: [
      {
        id: "be-spring-data--repositorios-e-consultas-derivadas",
        text: "Repositórios e consultas derivadas do nome do método: até onde são legíveis e quando trocar por `@Query` com JPQL ou SQL nativo",
      },
      {
        id: "be-spring-data--projecoes",
        text: "Projeções com records ou interfaces: buscar só as colunas necessárias para leitura, sem entidade gerenciada",
      },
      {
        id: "be-spring-data--paginacao",
        text: "Paginação: `Page` executa, em geral, uma contagem extra, `Slice` só diz se há mais, e a rolagem por chave evita `OFFSET` alto",
      },
      {
        id: "be-spring-data--grafos-e-n-mais-1",
        text: "`@EntityGraph` e `JOIN FETCH` no repositório para evitar N+1; `spring.jpa.open-in-view` vem ligado por padrão, então desligue e carregue o necessário no serviço",
      },
      {
        id: "be-spring-data--transactional",
        text: "`@Transactional` na camada de serviço: um caso de uso por transação, `readOnly = true` em leitura e nada de chamada HTTP ou envio de e-mail dentro dela",
      },
      {
        id: "be-spring-data--reversao",
        text: "Reversão: por padrão acontece com `RuntimeException` e `Error`, não com exceção verificada; capturar a exceção dentro do método pode confirmar dado pela metade",
      },
      {
        id: "be-spring-data--propagacao-e-eventos",
        text: "Propagação: `REQUIRED`, `REQUIRES_NEW` (que ocupa uma segunda conexão) e `@TransactionalEventListener` para agir só depois da confirmação",
      },
      {
        id: "be-spring-data--escrita-em-massa-e-versao",
        text: "Alteração em massa com `@Modifying`, que não atualiza as entidades em memória, e `@Version` com tratamento de conflito e nova tentativa",
      },
      {
        id: "be-spring-data--tarefas-agendadas",
        text: "Tarefa agendada: `@Scheduled` (ligado por `@EnableScheduling`) dispara em todas as instâncias da aplicação. Dispute uma trava no banco (`pg_try_advisory_xact_lock`, `FOR UPDATE SKIP LOCKED` por linha ou a biblioteca ShedLock) e mantenha a tarefa idempotente, porque a trava só impede execuções ao mesmo tempo, não uma segunda logo depois. Spring Batch entra quando há volume e é preciso retomar de onde parou",
      },
    ],
    tools: [
      "Spring Data JPA e, quando o modelo for simples, Spring Data JDBC",
      "Log de SQL e contagem de consultas nos testes",
      "Flyway ou Liquibase com `ddl-auto: validate`",
      "PostgreSQL em contêiner pelo Testcontainers",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Spring Data JPA: referência",
        url: "https://docs.spring.io/spring-data/jpa/reference/index.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Spring Data JPA: projeções",
        url: "https://docs.spring.io/spring-data/jpa/reference/repositories/projections.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Spring Framework: uso de @Transactional",
        url: "https://docs.spring.io/spring-framework/reference/data-access/transaction/declarative/annotations.html",
        free: true,
        lang: "en",
        note: "Leia as notas sobre proxy, visibilidade e regras de reversão.",
      },
      {
        kind: "documentacao",
        title: "Spring Framework: execução e agendamento de tarefas",
        url: "https://docs.spring.io/spring-framework/reference/integration/scheduling.html",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "Guia Spring: acessando dados com JPA",
        url: "https://spring.io/guides/gs/accessing-data-jpa",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça que a IA narre a transação: onde abre, o que está gerenciado, quando grava, quando confirma. É a melhor forma de achar falha de fronteira. Desconfie quando ela resolver exceção de carregamento com sessão aberta na web ou colocar `@Transactional` em tudo.",
      prompt:
        "Atue como revisor de camada de dados com Spring Data JPA. Spring Boot [versão]. Serviço, repositório e entidades envolvidas:\n\n```java\n[cole aqui]\n```\n\nTarefa: analise transação e consultas. Regras: (1) escreva uma linha do tempo do caso de uso: abertura da transação, consultas, alterações, `flush`, confirmação; (2) liste as situações em que os dados ficam pela metade, incluindo exceção verificada, exceção capturada e chamada interna que não passa pelo proxy; (3) aponte trabalho externo feito com a transação aberta e mova para depois da confirmação; (4) diga quantas consultas cada método dispara e onde pode haver N+1; (5) avalie o que ocorre com duas execuções simultâneas; (6) para cada problema, escreva um teste de integração com banco real que falhe antes da correção.",
    },
    challenge:
      "Implemente o fechamento de um pedido que baixa estoque, registra o pagamento e agenda um e-mail. Escreva testes com PostgreSQL real que provem: uma falha no pagamento desfaz a baixa, uma exceção verificada não deixa dado pela metade, o e-mail só sai depois da confirmação e dois fechamentos simultâneos do último item resultam em um único sucesso. Desligue `open-in-view` e corrija o que quebrar. Entregue os testes e uma lista de cada armadilha encontrada.",
    mastery: [
      "Mostra com teste em que casos a transação é desfeita e em que casos não é.",
      "Troca uma consulta derivada ilegível por JPQL ou projeção com ganho medido.",
      "Coordena um efeito externo com a confirmação da transação.",
      "Mantém a aplicação funcionando com `open-in-view` desligado.",
      "Resolve conflito de versão com nova tentativa limitada ou resposta clara ao usuário.",
    ],
    selfCheck: [
      {
        question:
          "Um método `@Transactional` lança uma exceção verificada. A transação é desfeita?",
        answer:
          "Por padrão, não: o Spring desfaz com `RuntimeException` e `Error`, e confirma quando sai uma exceção verificada. Use `rollbackFor`, lance uma exceção não verificada no domínio ou altere o comportamento global, disponível desde o Spring Framework 6.2.",
      },
      {
        question: "Por que `REQUIRES_NEW` pode travar a aplicação sob carga?",
        answer:
          "Porque suspende a transação atual, que mantém a conexão dela, e pede outra ao pool. Se todas as conexões estiverem ocupadas por transações externas esperando uma segunda, nenhuma avança. Dimensione para isso ou reorganize para não precisar de duas ao mesmo tempo.",
      },
      {
        question: "Qual é a vantagem de `Slice` em relação a `Page`?",
        answer:
          "`Page` faz, em geral, uma contagem total por página, que pode ser mais cara que a própria busca; o Spring Data só a dispensa quando deduz o total pelo tamanho do resultado. `Slice` busca um item a mais e só informa se existe próxima página. Para rolagem infinita ou listas enormes, a contagem quase nunca é necessária.",
      },
    ],
  }),

  defineTopic("be-spring-security-oauth2-e-jwt", {
    summary:
      "Autenticar e autorizar no servidor com Spring Security: cadeia de filtros, senhas, sessões, OAuth 2.0, OpenID Connect, validação de JWT, CSRF, CORS e controle por recurso.",
    why: "Segurança copiada de tutorial antigo é um dos maiores riscos de um projeto: API com CSRF desligado sem entender por quê, JWT aceito sem validar emissor, rota protegida que mostra dados de outro cliente. São falhas que não aparecem no uso normal. Entender quem emite, quem valida e quem decide o acesso evita criar um sistema próprio de login frágil e permite usar padrões que já foram atacados e corrigidos.",
    subtopics: [
      {
        id: "be-spring-security-oauth2-e-jwt--autenticacao-e-autorizacao",
        text: "Autenticação diz quem é, autorização diz o que pode; 401 e 403, papéis, escopos e o contexto de segurança da requisição",
      },
      {
        id: "be-spring-security-oauth2-e-jwt--cadeia-de-filtros",
        text: "`SecurityFilterChain`: configuração por lambda com `authorizeHttpRequests`, ordem das regras, negar por padrão e mais de uma cadeia para API e telas",
      },
      {
        id: "be-spring-security-oauth2-e-jwt--senhas",
        text: "Senhas: hash lento e com sal (Argon2, scrypt, bcrypt ou PBKDF2) pelo `PasswordEncoder`; nunca cifra reversível, MD5 ou SHA-256 puro; limite de tentativas",
      },
      {
        id: "be-spring-security-oauth2-e-jwt--oauth2-e-oidc",
        text: "OAuth 2.0 delega autorização; a autenticação é papel do OpenID Connect (OIDC), que acrescenta o ID token; servidor de autorização, cliente, servidor de recursos e usuário",
      },
      {
        id: "be-spring-security-oauth2-e-jwt--fluxos",
        text: "Fluxos: código de autorização com PKCE para aplicações com usuário, credenciais do cliente entre serviços; fluxo implícito e fluxo de senha não se usam mais (RFC 9700)",
      },
      {
        id: "be-spring-security-oauth2-e-jwt--jwt",
        text: "JWT: assinado, não cifrado, então qualquer um lê o conteúdo; validar assinatura, algoritmo, `iss`, `aud` e `exp`; duração curta, porque revogar antes do fim é difícil",
      },
      {
        id: "be-spring-security-oauth2-e-jwt--servidor-de-recursos",
        text: "Servidor de recursos no Spring: `issuer-uri`, `audiences`, chaves públicas obtidas pelo JWKS e conversão de declarações em autoridades",
      },
      {
        id: "be-spring-security-oauth2-e-jwt--autorizacao-por-recurso",
        text: "Autorização por recurso: conferir se o pedido é do usuário, não só se ele tem papel; `@PreAuthorize`, filtro na consulta e a falha BOLA do OWASP API Security",
      },
      {
        id: "be-spring-security-oauth2-e-jwt--csrf-cors-e-sessao",
        text: "CSRF importa quando o navegador envia a credencial sozinho (cookie); CORS libera origens; onde guardar tokens no navegador e o padrão BFF, em que o servidor guarda os tokens e o navegador só tem um cookie",
      },
    ],
    tools: [
      "Spring Security e starters de OAuth 2.0 do Spring Boot",
      "Keycloak em contêiner ou o servidor de autorização do próprio Spring Security",
      "`spring-security-test` para simular usuários e tokens",
      "ZAP (analisador de segurança web) contra a própria aplicação, em laboratório",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Spring Security: arquitetura",
        url: "https://docs.spring.io/spring-security/reference/servlet/architecture.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Spring Security: servidor de recursos com JWT",
        url: "https://docs.spring.io/spring-security/reference/servlet/oauth2/resource-server/jwt.html",
        free: true,
        lang: "en",
        note: "Veja a parte sobre audiência: ela precisa ser configurada.",
      },
      {
        kind: "especificacao",
        title: "RFC 9700: boas práticas de segurança do OAuth 2.0",
        url: "https://www.rfc-editor.org/rfc/rfc9700.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OpenID Foundation: como o OpenID Connect funciona",
        url: "https://openid.net/developers/how-connect-works/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OWASP: JWT em Java",
        url: "https://cheatsheetseries.owasp.org/cheatsheets/JSON_Web_Token_for_Java_Cheat_Sheet.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA como atacante da sua configuração, não como autora única. Exemplos dela trazem com frequência API removida (`WebSecurityConfigurerAdapter`, `authorizeRequests`, `and()`) e filtro de JWT escrito à mão quando o Spring já oferece o servidor de recursos. Informe a versão e transforme cada ameaça apontada em teste.",
      prompt:
        "Atue como engenheiro de segurança de aplicações revisando meu próprio projeto. Spring Boot [versão], Spring Security [versão]. Tipo de cliente: [navegador, aplicativo móvel, outro serviço]. Configuração e um controller de exemplo, sem segredos:\n\n```java\n[cole aqui]\n```\n\nTarefa: encontre fraquezas e proponha correção com teste. Regras: (1) comece pela tabela rota, quem deveria acessar, quem consegue hoje; (2) verifique validação de assinatura, emissor, audiência e validade do token; (3) procure acesso a recurso de outro usuário por troca de identificador; (4) diga se CSRF deve ficar ligado neste caso e explique pelo modo como a credencial é enviada; (5) não use API removida na minha versão e cite a página da documentação para cada configuração; (6) não proponha criptografia nem protocolo próprios; (7) para cada fraqueza, escreva o teste que a demonstra e que passa depois da correção.",
    },
    challenge:
      "Suba um provedor de identidade local em contêiner e proteja a API de reservas como servidor de recursos, validando emissor e audiência. Crie dois usuários comuns e um administrador. Escreva testes que provem: sem token devolve 401, token de outra audiência é recusado, usuário comum não acessa rota administrativa, um usuário não lê a reserva do outro mesmo sabendo o identificador e token vencido é recusado. Decodifique um token seu e liste o que não deveria estar nele. Entregue a tabela de rotas e permissões junto com os testes.",
    mastery: [
      "Descreve o fluxo de código com PKCE passo a passo e o que cada parte impede.",
      "Explica por que um JWT não guarda segredo e o que é preciso validar nele.",
      "Impede e testa o acesso a recurso de outro usuário.",
      "Decide se CSRF deve estar ativo pelo tipo de credencial, sem copiar configuração.",
      "Guarda senha com algoritmo adequado e planeja a troca de algoritmo no futuro.",
    ],
    selfCheck: [
      {
        question: "OAuth 2.0 serve para fazer login?",
        answer:
          "Sozinho, não. Ele foi feito para delegar acesso: o access token diz que o cliente pode chamar uma API, não quem é a pessoa. Login é papel do OpenID Connect, que funciona sobre o OAuth 2.0 e entrega o ID token com a identidade, destinado ao cliente. Usar o access token como prova de identidade abre brechas.",
      },
      {
        question: "Posso colocar dados sigilosos dentro de um JWT assinado?",
        answer:
          "Não. A assinatura garante que ninguém alterou o conteúdo, mas ele está apenas codificado em Base64URL e qualquer pessoa com o token pode ler. Inclua o mínimo, como identificador e escopos, e consulte o restante no servidor.",
      },
      {
        question: "Quando é razoável desligar a proteção contra CSRF?",
        answer:
          "Quando a credencial não é enviada automaticamente pelo navegador, como numa API que só aceita token no cabeçalho `Authorization`. Se a autenticação usa cookie, inclusive com JWT dentro dele, outro site pode provocar requisições autenticadas e a proteção continua necessária.",
      },
    ],
  }),

  defineTopic("be-testes-de-integracao", {
    summary:
      "Testar as peças juntas com Spring e Testcontainers: banco real em contêiner, camada web, segurança, integrações simuladas e uma suíte rápida o bastante para rodar sempre.",
    why: "Teste unitário não pega consulta inválida, migração que falha, JSON com nome errado nem regra de segurança ausente. Esses defeitos moram nas ligações. Trocar o PostgreSQL por um banco em memória também engana, porque tipos, travas e sintaxe são diferentes. Com contêineres descartáveis, dá para testar contra o que vai para produção, desde que a suíte seja cuidada para não ficar lenta e instável.",
    subtopics: [
      {
        id: "be-testes-de-integracao--o-que-testar",
        text: "O que testar em cada nível: regra em teste unitário, mapeamento e consulta com banco real, contrato na camada web e poucos caminhos completos de ponta a ponta",
      },
      {
        id: "be-testes-de-integracao--fatias",
        text: "Fatias de contexto: `@WebMvcTest` para a camada web, `@DataJpaTest` para persistência e `@SpringBootTest` para a aplicação inteira",
      },
      {
        id: "be-testes-de-integracao--testcontainers",
        text: "Testcontainers com `@ServiceConnection`: PostgreSQL, Redis ou Kafka na mesma versão da produção, sem configurar endereço à mão",
      },
      {
        id: "be-testes-de-integracao--cache-de-contexto",
        text: "Cache de contexto: o Spring reaproveita contextos iguais; cada combinação diferente de `@MockitoBean`, perfil ou propriedade cria outro, e `@DirtiesContext` joga fora",
      },
      {
        id: "be-testes-de-integracao--isolamento-de-dados",
        text: "Isolamento: reverter transação no fim do teste é prático, mas esconde erro de `flush` e de confirmação; limpar tabelas ou usar dados únicos em testes de fluxo completo",
      },
      {
        id: "be-testes-de-integracao--clientes-de-teste",
        text: "Clientes de teste: `MockMvc`, `RestTestClient` (desde o Spring Framework 7) e servidor real em porta aleatória; verificar status, corpo e cabeçalho",
      },
      {
        id: "be-testes-de-integracao--seguranca-e-integracoes",
        text: "Segurança e integrações: usuário e JWT simulados com `spring-security-test`, WireMock para APIs externas com erro, lentidão e resposta malformada",
      },
    ],
    tools: [
      "Testcontainers com Docker ou outro ambiente compatível",
      "Starters de teste do Spring Boot",
      "WireMock para APIs de terceiros",
      "Awaitility para verificar efeitos assíncronos",
      "ArchUnit ou Spring Modulith para testar limites de módulo",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Spring Boot: testando aplicações",
        url: "https://docs.spring.io/spring-boot/reference/testing/spring-boot-applications.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Spring Boot: Testcontainers",
        url: "https://docs.spring.io/spring-boot/reference/testing/testcontainers.html",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "Guias do Testcontainers",
        url: "https://testcontainers.com/guides/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Spring Framework: cache de contexto nos testes",
        url: "https://docs.spring.io/spring-framework/reference/testing/testcontext-framework/ctx-management/caching.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Martin Fowler: The Practical Test Pyramid",
        url: "https://martinfowler.com/articles/practical-test-pyramid.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça à IA que escolha o menor nível de teste capaz de pegar cada risco, com justificativa. Sem isso, ela põe `@SpringBootTest` em tudo e a suíte fica lenta. Fique atento a nomes antigos: `@MockBean` foi substituído por `@MockitoBean`, e exemplos de versões anteriores não compilam nas novas.",
      prompt:
        "Atue como especialista em testes com Spring. Spring Boot [versão], banco [tipo e versão], integrações externas [liste]. Caso de uso: [descreva o fluxo e os riscos que me preocupam]. Tarefa: monte a estratégia e os testes. Regras: (1) comece com uma tabela risco, menor nível de teste que o detecta, motivo; (2) use o banco real por Testcontainers com `@ServiceConnection`, não banco em memória; (3) mantenha poucas configurações de contexto e diga quais testes compartilham o mesmo; (4) explique como cada teste limpa os dados e o que ficaria escondido se a transação fosse revertida; (5) simule nas integrações externas: sucesso, erro 500, lentidão acima do tempo limite e corpo inválido; (6) nenhuma espera fixa com `Thread.sleep`; (7) para cada teste, diga que alteração no código de produção o faria falhar.",
    },
    challenge:
      "Monte a suíte de integração da API de reservas com PostgreSQL em contêiner, migrações reais e uma API externa simulada. Cubra o caminho feliz, conflito de horário com duas requisições simultâneas, acesso negado e lentidão da API externa. Meça o tempo da suíte, conte quantos contextos do Spring foram criados e reduza para no máximo dois. Rode dez vezes seguidas em ordem aleatória para provar que é estável. Entregue os tempos antes e depois e o que você mudou.",
    mastery: [
      "Escolhe o nível de teste pelo risco e explica o que os outros níveis não pegariam.",
      "Roda a suíte num computador que só tem JDK e contêineres, sem instalar banco.",
      "Reduz o tempo da suíte reaproveitando contexto e contêiner.",
      "Mostra um defeito que passa no banco em memória e falha no PostgreSQL.",
    ],
    selfCheck: [
      {
        question:
          "Um teste com `@Transactional` passa, mas em produção a gravação viola uma restrição. Como?",
        answer:
          "Se a transação do teste é revertida no fim, o SQL pendente pode nunca ser enviado ao banco, e a restrição não chega a ser verificada. Force com `flush`, ou teste o fluxo com transação real confirmada e limpeza dos dados depois.",
      },
      {
        question: "Por que não usar um banco em memória para testar consultas do PostgreSQL?",
        answer:
          "Porque são bancos diferentes: tipos como `jsonb`, índices parciais, travas, funções e até ordenação de texto mudam. O teste pode passar com uma consulta que falha em produção, ou obrigar você a evitar recursos bons. O contêiner custa alguns segundos e testa o banco de verdade.",
      },
      {
        question: "A suíte cresceu e cada classe leva segundos para iniciar. O que investigar?",
        answer:
          "Quantos contextos diferentes são criados. Dublês, propriedades e perfis distintos por classe impedem o reaproveitamento, e `@DirtiesContext` obriga a recriar. Unifique em uma ou duas configurações base, compartilhe os contêineres e mova para teste unitário o que não precisa do Spring.",
      },
    ],
  }),

  defineTopic("be-graphql-grpc-e-websockets", {
    summary:
      "Outros estilos de comunicação além do REST: GraphQL para consultas flexíveis, gRPC entre serviços, WebSocket e eventos enviados pelo servidor para tempo real, com critérios de escolha.",
    why: "REST atende a maioria dos casos, mas não todos: tela que precisa juntar muitos recursos, comunicação intensa entre serviços e atualização em tempo real pedem outro formato. Cada alternativa resolve um problema e traz outro, como consulta cara demais ou conexão que precisa ser mantida. Conhecer as opções permite escolher com argumento, em vez de adotar a novidade ou insistir no que não serve.",
    subtopics: [
      {
        id: "be-graphql-grpc-e-websockets--graphql",
        text: "GraphQL: esquema tipado, consultas, mutações e o cliente escolhendo os campos; um único endpoint muda cache, monitoramento e tratamento de erro",
      },
      {
        id: "be-graphql-grpc-e-websockets--graphql-custo-e-n-mais-1",
        text: "Cuidados com GraphQL: N+1 resolvido com carregamento em lote (`@BatchMapping`), limite de profundidade e de complexidade, autorização por campo",
      },
      {
        id: "be-graphql-grpc-e-websockets--grpc-e-protobuf",
        text: "gRPC: contrato em `.proto`, código gerado, HTTP/2 e formato binário; prazo de resposta (deadline), códigos de erro próprios e streaming nos dois sentidos",
      },
      {
        id: "be-graphql-grpc-e-websockets--evolucao-do-protobuf",
        text: "Evolução do Protocol Buffers: o número do campo é o contrato; nunca reutilizar número, reservar os removidos e só acrescentar campos",
      },
      {
        id: "be-graphql-grpc-e-websockets--websocket",
        text: "WebSocket: conexão aberta nos dois sentidos, autenticação na abertura, verificação de origem, reconexão no cliente e envio para muitos servidores por um intermediário",
      },
      {
        id: "be-graphql-grpc-e-websockets--sse",
        text: "Eventos enviados pelo servidor (SSE): só do servidor para o cliente, sobre HTTP comum, com reconexão pronta no navegador; bom para progresso e respostas de IA em fluxo",
      },
      {
        id: "be-graphql-grpc-e-websockets--como-escolher",
        text: "Como escolher: REST para API pública, gRPC entre serviços sob seu controle, GraphQL para telas variadas, SSE antes de WebSocket quando o fluxo é de mão única",
      },
    ],
    tools: [
      "Spring for GraphQL com GraphiQL em desenvolvimento",
      "Spring gRPC, `protoc` e `grpcurl`",
      "Spring WebSocket e `SseEmitter`",
      "Buf para verificar compatibilidade de arquivos `.proto`",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "GraphQL: aprenda",
        url: "https://graphql.org/learn/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Spring for GraphQL: referência",
        url: "https://docs.spring.io/spring-graphql/reference/index.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "gRPC: introdução",
        url: "https://grpc.io/docs/what-is-grpc/introduction/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Spring Boot: gRPC",
        url: "https://docs.spring.io/spring-boot/reference/io/grpc.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Spring Framework: WebSockets",
        url: "https://docs.spring.io/spring-framework/reference/web/websocket.html",
        free: true,
        lang: "en",
        note: "Inclui uma parte sobre quando WebSocket não é necessário.",
      },
    ],
    ai: {
      strategy:
        "Descreva o problema sem citar tecnologia e peça comparação com critérios que você definir, incluindo operar, monitorar e depurar. Depois peça o argumento contra a opção recomendada. Exemplos de gRPC com Spring variam muito entre bibliotecas da comunidade e o suporte oficial: confirme na documentação qual é qual.",
      prompt:
        "Atue como arquiteto que precisa justificar escolhas. Situação, sem tecnologia: [quem consome, volume, latência aceitável, direção do fluxo, se o cliente é navegador, celular ou serviço]. Equipe: [tamanho e experiência]. Tarefa: compare REST, GraphQL, gRPC, SSE e WebSocket para este caso. Regras: (1) elimine primeiro as que não servem, com o motivo; (2) compare as restantes numa tabela: contrato e evolução, cache, segurança, monitoramento, depuração, suporte no navegador e no balanceador; (3) recomende uma e escreva o melhor argumento contra ela; (4) diga qual é a versão mais simples que resolve hoje; (5) liste o que quebraria a decisão no futuro; (6) proponha um experimento de um dia, com medição, para confirmar antes de adotar.",
    },
    challenge:
      "Exponha a mesma informação de reservas de três jeitos: REST, GraphQL com carregamento em lote e gRPC com prazo de resposta. Escreva para cada um um cliente pequeno e compare tamanho da resposta, número de chamadas para montar uma tela com sala, reservas e responsável, e facilidade de depurar. Em seguida, mostre o andamento de uma importação em tempo real com SSE e explique por que não precisou de WebSocket. Entregue a tabela comparativa e uma recomendação por escrito.",
    mastery: [
      "Escolhe o estilo de comunicação a partir de requisitos e apresenta o contra-argumento.",
      "Resolve N+1 em GraphQL e limita consultas abusivas.",
      "Evolui um `.proto` sem quebrar clientes antigos e explica a regra dos números.",
      "Implementa um fluxo em tempo real que se recupera quando a conexão cai.",
    ],
    selfCheck: [
      {
        question: "Por que não se deve reutilizar o número de um campo removido num `.proto`?",
        answer:
          "Porque o formato binário identifica campos pelo número, não pelo nome. Um cliente antigo que recebesse o número reaproveitado interpretaria o dado novo como o campo velho, sem erro. Marque o número e o nome como `reserved` e use um número inédito.",
      },
      {
        question: "Para mostrar o progresso de uma tarefa no navegador, WebSocket é necessário?",
        answer:
          "Normalmente não. O fluxo é só do servidor para o cliente, e SSE resolve sobre HTTP comum, com reconexão automática no navegador. WebSocket compensa quando os dois lados enviam mensagens com frequência, como em edição colaborativa ou jogo.",
      },
      {
        question: "GraphQL elimina a necessidade de pensar em desempenho no servidor?",
        answer:
          "Não, aumenta. O cliente pode pedir combinações que você não previu e, sem carregamento em lote, cada relação vira muitas consultas ao banco. Também é preciso limitar profundidade e complexidade, porque uma única requisição pequena pode gerar um trabalho enorme.",
      },
    ],
  }),
];
