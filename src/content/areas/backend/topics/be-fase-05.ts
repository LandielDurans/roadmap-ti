import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const BE_FASE_05: Topic[] = [
  defineTopic("be-arquitetura-hexagonal-e-ddd", {
    summary:
      "Separar regra de negócio de framework, banco e protocolo: camadas, portas e adaptadores, e os conceitos de DDD (Domain-Driven Design, projeto guiado pelo domínio) que ajudam a decidir onde cada regra mora e onde um módulo termina.",
    why: "Quando a regra de negócio vive dentro do controller ou da entidade anotada, cada mudança de tela, banco ou fornecedor quebra a regra, e o único teste possível sobe a aplicação inteira. Limites claros deixam a regra ser lida, testada e alterada sozinha. O exagero também custa caro: cinco camadas para um cadastro simples só multiplicam arquivos. Saber dosar é o que se espera de quem desenha um módulo.",
    subtopics: [
      {
        id: "be-arquitetura-hexagonal-e-ddd--camadas-e-dependencia",
        text: "Camadas clássicas (web, aplicação, domínio, infraestrutura) e a regra da dependência: o domínio não importa Spring, JPA nem HTTP; quem está fora conhece quem está dentro, nunca o contrário",
      },
      {
        id: "be-arquitetura-hexagonal-e-ddd--portas-e-adaptadores",
        text: "Arquitetura hexagonal: porta de entrada (caso de uso), porta de saída (interface que o domínio pede, como `RepositorioDePedidos`) e adaptadores que a implementam (controller, JPA, cliente HTTP, consumidor de fila)",
      },
      {
        id: "be-arquitetura-hexagonal-e-ddd--entidade-valor-agregado",
        text: "Blocos táticos do DDD: entidade tem identidade e ciclo de vida; objeto de valor é imutável e comparado pelo conteúdo (um `record Dinheiro`); agregado é a fronteira de consistência, alterada por inteiro numa transação",
      },
      {
        id: "be-arquitetura-hexagonal-e-ddd--contexto-delimitado",
        text: "Contexto delimitado (bounded context) e linguagem ubíqua: a palavra 'cliente' significa coisas diferentes em Vendas e em Cobrança, e cada contexto tem o próprio modelo em vez de uma classe gigante compartilhada",
      },
      {
        id: "be-arquitetura-hexagonal-e-ddd--servico-dominio-x-aplicacao",
        text: "Serviço de aplicação orquestra (abre transação, busca, chama o domínio, salva, publica evento); regra de negócio fica na entidade ou no serviço de domínio. Entidade só com getters e setters é o modelo anêmico",
      },
      {
        id: "be-arquitetura-hexagonal-e-ddd--mapeamento-e-custo",
        text: "Entidade de domínio separada da entidade JPA: o que se ganha (invariantes no construtor, teste sem banco) e o que custa (mapeadores, duas classes); quando uma classe só, com cuidado, é a escolha honesta",
      },
      {
        id: "be-arquitetura-hexagonal-e-ddd--modulos-e-monolito-modular",
        text: "Monólito modular com Spring Modulith: pacotes por capacidade de negócio, API pública do módulo, `ApplicationModules.of(App.class).verify()` no teste e comunicação por eventos entre módulos",
      },
      {
        id: "be-arquitetura-hexagonal-e-ddd--decisao-registrada",
        text: "ADR (Architecture Decision Record, registro de decisão): contexto, opções, decisão e consequências em uma página no repositório, para que a próxima pessoa saiba por que a fronteira está ali",
      },
    ],
    tools: [
      "Spring Modulith para verificar limites entre módulos e gerar a documentação deles",
      "ArchUnit para transformar regra de dependência em teste",
      "JUnit e AssertJ para testar o domínio sem subir contexto do Spring",
      "Quadro branco ou Excalidraw para mapear contextos e fluxos com quem conhece o negócio",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Spring Modulith: documentação de referência",
        url: "https://docs.spring.io/spring-modulith/reference/index.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Bounded Context (Martin Fowler)",
        url: "https://martinfowler.com/bliki/BoundedContext.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Anemic Domain Model (Martin Fowler)",
        url: "https://martinfowler.com/bliki/AnemicDomainModel.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Monolith First (Martin Fowler)",
        url: "https://martinfowler.com/bliki/MonolithFirst.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Architecture Decision Record (Martin Fowler)",
        url: "https://martinfowler.com/bliki/ArchitectureDecisionRecord.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA como contraditório, não como arquiteta. Descreva o domínio com as suas palavras, desenhe a primeira divisão sozinho e peça que ela procure regra vazando para o adaptador, agregado grande demais e camada que não paga o próprio custo. Quem conhece o negócio valida o vocabulário; o modelo só conhece o que você escreveu.",
      prompt:
        "Atue como revisor de arquitetura de um serviço Java com Spring Boot. Contexto do negócio: [descreva em 5 a 10 linhas, com as regras que não podem ser violadas]. Estrutura atual de pacotes e classes principais:\n\n```text\n[cole a árvore de pacotes e as assinaturas das classes]\n```\n\nTarefa: (1) aponte cada regra de negócio que está em controller, repositório ou entidade JPA e diga para onde iria; (2) proponha os agregados e a invariante que cada um protege; (3) liste as portas de saída que o domínio precisa; (4) diga quais camadas ou interfaces são exagero para o tamanho deste problema. Regras: cite a classe e o método em cada apontamento; se faltar regra de negócio para decidir, pergunte em vez de supor; não reescreva o código inteiro, mostre só o antes e depois do trecho mais crítico.",
    },
    challenge:
      "Pegue a API de biblioteca (ou outra sua) e extraia o caso de uso 'emprestar livro' para um núcleo sem nenhum import de `org.springframework` ou `jakarta`. Escreva as invariantes (limite por leitor, exemplar disponível, leitor sem atraso) no agregado, teste cada uma sem subir contexto e crie um teste de arquitetura que falhe se alguém importar JPA no pacote de domínio. Entregue o código, a saída dos testes e um ADR de uma página dizendo o que você decidiu não separar e por quê.",
    mastery: [
      "Desenha portas e adaptadores de um caso de uso e explica a direção de cada dependência.",
      "Testa a regra de negócio em milissegundos, sem banco e sem Spring.",
      "Define o limite de um agregado a partir da invariante, não a partir das tabelas.",
      "Recusa camadas ou interfaces que não resolvem um problema presente e registra o motivo.",
    ],
    selfCheck: [
      {
        question:
          "Toda classe de serviço precisa de uma interface para a arquitetura ser hexagonal?",
        answer:
          "Não. A interface faz sentido onde existe uma fronteira real: uma porta de saída que o domínio define e a infraestrutura implementa, ou uma entrada com mais de um adaptador. Criar `PedidoService` e `PedidoServiceImpl` com uma única implementação, no mesmo lado da fronteira, só dobra arquivos. O teste é perguntar o que a interface permite trocar ou isolar; se a resposta for nada, ela sai.",
      },
      {
        question: "Por que um agregado grande demais vira problema de concorrência?",
        answer:
          "Porque o agregado é carregado, validado e salvo inteiro numa transação, normalmente com trava otimista por versão. Se `Loja` contém todos os pedidos, duas pessoas fechando pedidos diferentes disputam a mesma versão e uma delas falha. Agregados pequenos, referenciados por id, reduzem o conflito; regras que atravessam agregados passam a ser garantidas por evento, com consistência eventual aceita pelo negócio.",
      },
      {
        question: "Um monólito modular já separa os módulos. O que ele não resolve?",
        answer:
          "Ele não dá escala, implantação nem isolamento de falha por módulo: tudo sobe junto, e um vazamento de memória em um módulo derruba os outros. Em troca, mantém transação local, refatoração simples e uma operação só. Se nenhum módulo precisa de ciclo de vida próprio, a troca vale a pena, e os limites verificados por teste deixam a extração futura possível.",
      },
    ],
  }),

  defineTopic("be-mensageria-kafka-e-rabbitmq", {
    summary:
      "Comunicação assíncrona entre serviços: fila e log distribuído, partições, grupos de consumidores, confirmação, reentrega, fila de mensagens mortas e contratos de evento, com Kafka e RabbitMQ no Spring.",
    why: "Uma chamada HTTP direta amarra os dois lados: se o serviço de e-mail cai, o fechamento do pedido cai junto. A mensageria desacopla no tempo e absorve picos, mas troca um erro visível por vários silenciosos: mensagem duplicada, fora de ordem, presa num consumidor que falha sempre. Quem só conhece o caminho feliz perde pedido em produção sem perceber.",
    subtopics: [
      {
        id: "be-mensageria-kafka-e-rabbitmq--fila-x-log",
        text: "Dois modelos: no RabbitMQ a fila entrega e remove a mensagem confirmada; no Kafka o tópico é um log retido por tempo ou tamanho, cada grupo guarda a própria posição (offset) e pode reler",
      },
      {
        id: "be-mensageria-kafka-e-rabbitmq--particoes-e-ordem",
        text: "Kafka por dentro: tópico, partição, réplica e líder; a ordem só existe dentro da partição, então a chave da mensagem (como o id do pedido) decide o que fica em ordem e também o que vira partição quente",
      },
      {
        id: "be-mensageria-kafka-e-rabbitmq--grupos-e-rebalanceamento",
        text: "Grupo de consumidores: cada partição vai para um consumidor do grupo, logo consumidores além do número de partições ficam ociosos; rebalanceamento, `max.poll.interval.ms` e o consumidor lento expulso do grupo. Share groups são a alternativa do Kafka para uso de fila, sem ordem",
      },
      {
        id: "be-mensageria-kafka-e-rabbitmq--durabilidade-do-produtor",
        text: "Lado do produtor: `acks=all` com `min.insync.replicas` para não perder o que foi confirmado, produtor idempotente para o reenvio não duplicar no log; no RabbitMQ, publisher confirms e filas quorum replicadas",
      },
      {
        id: "be-mensageria-kafka-e-rabbitmq--semanticas-de-entrega",
        text: "No máximo uma vez, pelo menos uma vez e exatamente uma vez: o que muda é quando o offset é gravado. A transação do Kafka cobre ler, processar e escrever dentro do Kafka; e-mail, banco e API externa ficam de fora",
      },
      {
        id: "be-mensageria-kafka-e-rabbitmq--consumidor-idempotente",
        text: "Consumidor idempotente é tarefa da aplicação: guardar o id da mensagem processada na mesma transação do efeito, ou usar escrita que pode se repetir sem mudar o resultado",
      },
      {
        id: "be-mensageria-kafka-e-rabbitmq--erros-retry-e-dlq",
        text: "Erro transitório × permanente: nova tentativa com espera, tópico de retry (`@RetryableTopic`) que não bloqueia a partição mas perde a ordem, e fila de mensagens mortas (DLT no Kafka, dead letter exchange no RabbitMQ) com alerta e reprocessamento",
      },
      {
        id: "be-mensageria-kafka-e-rabbitmq--roteamento-rabbitmq",
        text: "RabbitMQ: exchanges `direct`, `topic`, `fanout` e `headers`, routing key, confirmação manual e `prefetch` para limitar o que cada consumidor segura de uma vez",
      },
      {
        id: "be-mensageria-kafka-e-rabbitmq--contrato-de-evento",
        text: "Evento é contrato público: nome no passado (`PedidoPago`), id, instante e versão; esquema com Avro, Protobuf ou JSON Schema e evolução compatível (acrescentar campo opcional, nunca mudar o significado)",
      },
    ],
    tools: [
      "Spring for Apache Kafka (`KafkaTemplate`, `@KafkaListener`, `DefaultErrorHandler`)",
      "Spring AMQP (`RabbitTemplate`, `@RabbitListener`)",
      "Docker Compose para subir os brokers em casa",
      "Testcontainers com broker real nos testes",
      "Utilitários de linha de comando do Kafka e o painel de gestão do RabbitMQ para ver atraso, filas e offsets",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Apache Kafka: design e semânticas de entrega",
        url: "https://kafka.apache.org/43/design/design/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Spring for Apache Kafka: referência",
        url: "https://docs.spring.io/spring-kafka/reference/index.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "RabbitMQ: tutoriais oficiais (há versão com Spring AMQP)",
        url: "https://www.rabbitmq.com/tutorials",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "RabbitMQ: confirmações do consumidor e do publicador",
        url: "https://www.rabbitmq.com/docs/confirms",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Spring Kafka: tópicos de retry e DLT",
        url: "https://docs.spring.io/spring-kafka/reference/retrytopic.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça à IA para gerar cenários de falha, que é onde ela ajuda mais: queda do consumidor entre o efeito e o commit, rebalanceamento no meio do lote, mensagem que nunca vai passar. Não aceite a frase 'exactly-once' sem a fronteira: exija que ela diga quais sistemas estão dentro da transação e confira na página de design do Kafka.",
      prompt:
        "Atue como engenheiro de mensageria revisando um consumidor Kafka em Spring. Contexto: tópico [nome], chave [campo], [n] partições, [n] instâncias do consumidor, efeito colateral do processamento: [ex.: grava no PostgreSQL e chama API de frete]. Código do listener e configuração:\n\n```java\n[cole o listener, o error handler e as propriedades]\n```\n\nTarefa: monte uma tabela com as colunas falha, momento em que ocorre, o que acontece hoje, dado perdido ou duplicado, correção. Cubra pelo menos: queda depois do efeito e antes do commit do offset, processamento mais longo que `max.poll.interval.ms`, mensagem que sempre lança exceção, rebalanceamento durante o lote e reenvio do produtor. Regras: diferencie garantia do Kafka de garantia da aplicação; cite a propriedade ou classe exata e marque com CONFERIR o que eu devo validar na documentação da versão que uso ([versão]).",
    },
    challenge:
      "Suba um broker com Docker Compose e crie um produtor de `PedidoCriado` e um consumidor que grava no PostgreSQL. Depois quebre de propósito: mate o consumidor com `kill -9` entre o efeito e o commit, publique uma mensagem inválida e publique a mesma mensagem duas vezes. Entregue um relatório com o antes e o depois de três correções: tabela de mensagens processadas na mesma transação, DLT com o motivo no cabeçalho e um comando de reprocessamento da DLT. O teste final publica 1.000 pedidos com reinícios no meio e confere 1.000 linhas, sem falta e sem duplicata.",
    mastery: [
      "Explica por que a ordem global não existe no Kafka e escolhe a chave da mensagem com justificativa.",
      "Demonstra, matando o processo, que o consumidor não perde nem duplica efeito.",
      "Diferencia erro transitório de permanente e configura retry, DLT e alerta para cada um.",
      "Escolhe entre Kafka e RabbitMQ pelo padrão de consumo, retenção e ordem, não por moda.",
      "Evolui o esquema de um evento sem quebrar consumidor antigo.",
    ],
    selfCheck: [
      {
        question: "O Kafka tem 'exactly-once'. Por que ainda preciso de consumidor idempotente?",
        answer:
          "Porque a garantia vale para o ciclo ler, processar e escrever dentro do próprio Kafka: o offset e as mensagens produzidas entram na mesma transação, e quem lê com `isolation.level=read_committed` não vê o que foi abortado. Uma linha no PostgreSQL, um e-mail ou uma cobrança não participam dessa transação. Se o processo cair depois do efeito e antes do commit, a mensagem volta, e só a sua aplicação sabe reconhecer que aquilo já foi feito.",
      },
      {
        question:
          "O tópico tem 6 partições e o atraso (lag) cresce. Subi 12 instâncias e nada melhorou. Por quê?",
        answer:
          "Num grupo de consumidores, cada partição é lida por um único membro, então 6 instâncias trabalham e 6 ficam ociosas. As saídas são acelerar o processamento de cada mensagem (lotes, menos idas ao banco), aumentar as partições sabendo que a relação entre chave e partição muda dali em diante, ou usar share groups quando a ordem não importa. Vale checar também se uma chave concentra o volume numa partição só.",
      },
      {
        question: "Quando um tópico de retry é má ideia?",
        answer:
          "Quando a ordem por chave importa. O retry não bloqueante move a mensagem com erro para outro tópico e segue adiante, então `PedidoCancelado` pode ser processado antes do `PedidoCriado` que falhou. Nesses casos, tente de novo bloqueando a partição por um tempo curto, ou torne o consumidor capaz de tratar eventos fora de ordem, comparando a versão do agregado.",
      },
    ],
  }),

  defineTopic("be-microsservicos-e-resiliencia", {
    summary:
      "Quando dividir um sistema em serviços e como fazer cada um sobreviver à falha do vizinho: timeout, nova tentativa com espera aleatória, circuit breaker, bulkhead, limite de carga e degradação planejada.",
    why: "Dividir um monólito transforma chamadas de método em chamadas de rede, que atrasam, falham pela metade e falham em cadeia. Sem timeout e sem limite, um serviço lento segura as threads de todos os que dependem dele e derruba o sistema inteiro. As técnicas de resiliência têm custo e se atrapalham quando combinadas sem critério, por isso é preciso saber que defeito cada uma resolve.",
    subtopics: [
      {
        id: "be-microsservicos-e-resiliencia--quando-dividir",
        text: "Motivos reais para separar um serviço (implantação independente, escala muito diferente, time próprio, isolamento de falha) e o preço: rede, versão de contrato, dados separados e observabilidade obrigatória; começar pelo monólito modular",
      },
      {
        id: "be-microsservicos-e-resiliencia--limites-e-dados",
        text: "Um serviço por capacidade de negócio, dono exclusivo dos próprios dados; banco compartilhado cria um monólito distribuído, com todos os custos e nenhuma independência",
      },
      {
        id: "be-microsservicos-e-resiliencia--timeouts",
        text: "Timeout de conexão e de leitura em toda chamada remota, menor que o do chamador; o valor sai do percentil medido, não do palpite; orçamento de tempo repassado ao longo da cadeia",
      },
      {
        id: "be-microsservicos-e-resiliencia--retry-backoff-jitter",
        text: "Nova tentativa resolve falha passageira e só em operação idempotente: poucas tentativas, espera exponencial e componente aleatório (jitter) para os clientes não voltarem todos juntos. Três camadas com três tentativas cada viram 27 chamadas lá embaixo",
      },
      {
        id: "be-microsservicos-e-resiliencia--circuit-breaker",
        text: "Circuit breaker no Resilience4j: estados fechado, aberto e meio-aberto, janela por contagem ou tempo, taxa de falha e de chamada lenta; ele protege quem chama de esperar à toa e dá fôlego a quem caiu, mas não conserta nada",
      },
      {
        id: "be-microsservicos-e-resiliencia--bulkhead-e-limites",
        text: "Bulkhead e limite de concorrência: separar recursos por dependência para um vizinho lento não consumir tudo. Com virtual threads o limite precisa ser explícito (`Semaphore`, `@ConcurrencyLimit`), porque o pool deixou de ser o freio",
      },
      {
        id: "be-microsservicos-e-resiliencia--fallback-e-degradacao",
        text: "Fallback honesto: cache antigo com aviso, lista vazia que a tela sabe explicar, enfileirar para depois. Fallback que esconde erro de pagamento é defeito, não resiliência",
      },
      {
        id: "be-microsservicos-e-resiliencia--ordem-e-ferramentas",
        text: "Ordem dos decoradores e onde configurar: por padrão, no Resilience4j com Spring o retry envolve o circuit breaker; `@Retryable` e `@ConcurrencyLimit` existem no próprio Spring Framework (desde a versão 7, ativados por `@EnableResilientMethods`)",
      },
      {
        id: "be-microsservicos-e-resiliencia--contratos-e-versoes",
        text: "Contratos entre serviços: evolução compatível, teste de contrato entre consumidor e provedor, API gateway para autenticação e roteamento, descoberta por DNS da plataforma",
      },
    ],
    tools: [
      "Resilience4j com o módulo para Spring Boot",
      "Anotações de resiliência do Spring Framework",
      "Toxiproxy (via Testcontainers) para injetar latência e queda",
      "WireMock para simular respostas de erro do vizinho",
      "Spring Boot Actuator para ver o estado do circuito; painel com Micrometer e Grafana vem na Fase 6",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Azure Architecture Center: padrões de design na nuvem",
        url: "https://learn.microsoft.com/pt-br/azure/architecture/patterns/",
        free: true,
        lang: "pt-BR",
        note: "Circuit Breaker, Bulkhead, Retry e outros, com problema, solução e quando não usar.",
      },
      {
        kind: "documentacao",
        title: "Spring Framework: recursos de resiliência",
        url: "https://docs.spring.io/spring-framework/reference/core/resilience.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Resilience4j: CircuitBreaker",
        url: "https://resilience4j.readme.io/docs/circuitbreaker",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "AWS: timeouts, retries e backoff com jitter",
        url: "https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "Google SRE Book: falhas em cascata",
        url: "https://sre.google/sre-book/addressing-cascading-failures/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "A IA cospe anotações de `@Retry` e `@CircuitBreaker` com números inventados. Forneça as suas medidas (percentil 99, taxa de erro, volume) e peça que ela justifique cada valor a partir delas. Depois prove com injeção de falha: configuração de resiliência que nunca viu uma falha é só esperança.",
      prompt:
        "Atue como engenheiro de confiabilidade. Meu serviço Java [nome] chama [dependência] em [n] requisições por segundo; latência medida p50 [x] ms, p99 [y] ms; taxa de erro normal [z]. A operação é [idempotente ou não, explique]. O usuário espera resposta em até [t] ms. Configuração atual:\n\n```yaml\n[cole timeouts, retry e circuit breaker]\n```\n\nTarefa: (1) calcule o pior tempo total considerando timeout, número de tentativas e espera, e compare com o limite do usuário; (2) calcule a carga extra sobre a dependência se ela falhar por completo; (3) proponha valores para timeout, tentativas, espera com jitter, janela e limiar do circuito, mostrando a conta de cada um; (4) descreva 3 testes de injeção de falha com o resultado esperado. Regras: não proponha retry para operação não idempotente sem chave de idempotência; diga qual biblioteca e propriedade usou e o que devo conferir na documentação.",
    },
    challenge:
      "Monte dois serviços em Docker Compose, Pedidos chamando Frete, com Toxiproxy no meio. O k6 é aprofundado na Fase 6; aqui basta o roteiro mínimo: `k6 new` cria o `script.js`, você troca a URL e roda `k6 run --vus 20 --duration 30s script.js`. Meça três situações: Frete normal, com 5 segundos de atraso e fora do ar. Primeiro sem proteção nenhuma, depois com timeout, em seguida com retry e por fim com circuit breaker e fallback de frete estimado. Entregue uma tabela com latência p95, erros e threads ocupadas em Pedidos em cada combinação, e um parágrafo dizendo qual delas piorou a situação e por quê.",
    mastery: [
      "Calcula o pior tempo de uma chamada com timeout, tentativas e espera, e ajusta ao limite do usuário.",
      "Explica qual defeito cada padrão resolve e o que ele custa.",
      "Provoca uma falha controlada e mostra o circuito abrindo e fechando nas métricas.",
      "Argumenta contra dividir um serviço quando a separação só cria um monólito distribuído.",
    ],
    selfCheck: [
      {
        question: "Por que o jitter importa se já existe espera exponencial?",
        answer:
          "A espera exponencial sozinha mantém os clientes sincronizados: se mil chamadas falharam no mesmo instante, as mil voltam juntas depois de 1 segundo, depois de 2, e o serviço que tentava se levantar recebe picos. O componente aleatório espalha as tentativas no tempo e transforma o pico em carga contínua. Mesmo assim, é preciso limitar o número de tentativas e parar quando o circuito abre.",
      },
      {
        question:
          "Enviei a cobrança com chave de idempotência e as três tentativas deram timeout. O que digo ao usuário e o que faço depois?",
        answer:
          "O resultado é desconhecido, não é uma falha. Grave a cobrança como `EM_VERIFICACAO`, mostre esse estado e não ofereça um botão que gere outra chave, porque aí o usuário pode pagar duas vezes. Depois, uma tarefa em segundo plano consulta o provedor pela mesma cobrança, ou recebe o aviso dele, e fecha o caso como pago ou recusado. Defina um prazo para que o que continuar sem resposta chegue a uma pessoa.",
      },
      {
        question: "Troquei o pool de threads por virtual threads e o banco caiu. O que houve?",
        answer:
          "O pool antigo, de tamanho fixo, limitava sem querer a concorrência que chegava às dependências. Com virtual threads, milhares de requisições avançam ao mesmo tempo e todas disputam conexões do pool do banco ou abrem chamadas remotas. O limite precisa voltar de forma explícita, com semáforo, `@ConcurrencyLimit`, bulkhead ou tamanho do pool de conexões com tempo de espera curto.",
      },
    ],
  }),

  defineTopic("be-consistencia-sagas-e-outbox", {
    summary:
      "Manter dados corretos quando a operação atravessa mais de um banco ou serviço: idempotência, padrão outbox, sagas com compensação e consistência eventual que o negócio aceita e o usuário entende.",
    why: "Gravar no banco e publicar no broker são duas operações: se o processo cai entre elas, o pedido existe e ninguém fica sabendo, ou o evento anuncia um pedido que não foi salvo. Não há `@Transactional` que cubra os dois. Outbox, idempotência e saga resolvem partes diferentes desse problema, cada uma com um custo de complexidade que precisa caber no caso.",
    subtopics: [
      {
        id: "be-consistencia-sagas-e-outbox--dual-write",
        text: "O problema da escrita dupla: banco e broker não compartilham transação, inverter a ordem só troca o tipo de erro, e `@TransactionalEventListener` depois do commit ainda perde o evento se o processo morrer",
      },
      {
        id: "be-consistencia-sagas-e-outbox--outbox",
        text: "Padrão outbox: gravar o evento numa tabela na mesma transação do dado e publicar depois; a entrega passa a ser pelo menos uma vez, portanto o consumidor continua precisando ser idempotente",
      },
      {
        id: "be-consistencia-sagas-e-outbox--publicacao-do-outbox",
        text: "Publicar por varredura periódica (`@Scheduled`) com `FOR UPDATE SKIP LOCKED` ou por captura de mudanças (CDC, como o Debezium); a armadilha do `id > último`: sequências podem ser confirmadas fora de ordem e um evento fica para trás. Duas instâncias com `SKIP LOCKED` podem publicar eventos do mesmo pedido fora de ordem; se a ordem importa, use um publicador só ou divida por agregado",
      },
      {
        id: "be-consistencia-sagas-e-outbox--chave-de-idempotencia",
        text: "Idempotência na entrada: chave enviada pelo cliente, restrição `UNIQUE`, `INSERT ... ON CONFLICT DO NOTHING`, resposta guardada para repetir, prazo de validade e o que fazer se a mesma chave chega com corpo diferente",
      },
      {
        id: "be-consistencia-sagas-e-outbox--saga-coreografia-orquestracao",
        text: "Saga: sequência de transações locais com compensação. Coreografia (cada serviço reage a eventos) é simples com dois ou três passos; orquestração (um coordenador guarda o estado) deixa o fluxo visível e fácil de retomar",
      },
      {
        id: "be-consistencia-sagas-e-outbox--compensacao-e-isolamento",
        text: "Compensar não é desfazer: estornar é uma nova operação, visível no extrato. A saga não tem isolamento, então outros leem estados intermediários; use status como `RESERVADO` e deixe por último o passo que não tem volta",
      },
      {
        id: "be-consistencia-sagas-e-outbox--consistencia-eventual",
        text: "Consistência eventual na tela: mostrar 'processando', ler do próprio serviço o que o usuário acabou de gravar, medir o tempo até convergir e ter uma rotina de conciliação que acha o que ficou pela metade",
      },
    ],
    tools: [
      "PostgreSQL com restrições de unicidade e `SKIP LOCKED`",
      "Spring Modulith e o registro de publicação de eventos",
      "Debezium para captura de mudanças",
      "Kafka ou RabbitMQ em contêiner",
      "Testcontainers para matar e reiniciar no meio do fluxo",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Transactional outbox (microservices.io)",
        url: "https://microservices.io/patterns/data/transactional-outbox.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Saga (microservices.io)",
        url: "https://microservices.io/patterns/data/saga.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Idempotent consumer (microservices.io)",
        url: "https://microservices.io/patterns/communication-style/idempotent-consumer.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Spring Modulith: eventos e registro de publicação",
        url: "https://docs.spring.io/spring-modulith/reference/events.html",
        free: true,
        lang: "en",
        note: "A própria página explica o que a externalização nativa não cobre em relação a um outbox completo.",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: SELECT e a cláusula SKIP LOCKED",
        url: "https://www.postgresql.org/docs/current/sql-select.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Descreva o fluxo passo a passo e peça à IA para 'puxar a tomada' entre cada par de linhas, dizendo o estado de cada sistema. Ela é boa em enumerar combinações e ruim em saber qual inconsistência o seu negócio tolera por cinco minutos: essa decisão é sua, com quem responde pelo produto.",
      prompt:
        "Atue como especialista em sistemas distribuídos. Fluxo de negócio: [ex.: criar pedido, reservar estoque, cobrar cartão, emitir nota]. Cada passo, com o serviço dono e o tipo de efeito:\n\n```text\n1. [passo] - [serviço] - [grava onde] - [reversível? como]\n2. ...\n```\n\nTarefa: (1) para cada intervalo entre passos, suponha queda do processo e descreva o estado final de cada sistema; (2) classifique cada passo em compensável, ponto sem volta ou repetível; (3) proponha a ordem mais segura e as compensações; (4) indique onde entram outbox e chave de idempotência, com o esquema das tabelas; (5) escreva os estados intermediários que o usuário verá. Regras: não use transação distribuída (2PC); diga quando coreografia deixaria de ser suficiente; liste as perguntas de negócio que eu preciso responder antes de implementar.",
    },
    challenge:
      "Implemente um outbox em PostgreSQL com Spring: tabela `outbox`, gravação na mesma transação do pedido e um publicador por varredura com `SKIP LOCKED` rodando em duas instâncias. Escreva um teste com Testcontainers que interrompe o publicador entre o envio e a marcação de publicado, reinicia e comprova que o consumidor recebeu duplicata e aplicou o efeito uma vez só. Publique ainda duas mudanças seguidas do mesmo pedido, mostre em que caso as duas instâncias trocam a ordem e corrija com publicador único ou divisão por agregado. Entregue também uma consulta de conciliação que lista pedidos sem evento e eventos parados há mais de um minuto.",
    mastery: [
      "Explica por que gravar e publicar sem outbox perde ou inventa eventos, seja qual for a ordem.",
      "Implementa uma chave de idempotência que resiste a duas requisições simultâneas.",
      "Desenha uma saga com compensações e identifica o passo sem volta.",
      "Mostra ao usuário e ao suporte em que estado está uma operação incompleta.",
    ],
    selfCheck: [
      {
        question: "O outbox garante entrega exatamente uma vez?",
        answer:
          "Não. Ele garante que o evento não se perde nem é publicado sem o dado, porque os dois nascem na mesma transação. O publicador, porém, pode enviar a mensagem e cair antes de marcar a linha como publicada; ao voltar, envia de novo. O resultado é entrega pelo menos uma vez, e o consumidor precisa reconhecer o id repetido.",
      },
      {
        question:
          "Checar se a chave de idempotência já existe com um `SELECT` antes do `INSERT` é suficiente?",
        answer:
          "Não, porque duas requisições simultâneas fazem o `SELECT`, não encontram nada e as duas prosseguem. Quem resolve a disputa é a restrição `UNIQUE` no banco: tente inserir a chave primeiro, na mesma transação do efeito, e trate o conflito. A requisição que perdeu espera ou devolve o resultado guardado, sem refazer a operação.",
      },
      {
        question: "Por que o passo irreversível deve ficar perto do fim da saga?",
        answer:
          "Porque tudo que vem antes dele ainda pode ser compensado se algo falhar, e tudo que vem depois precisa ser repetível até dar certo. Se o envio da mercadoria acontece antes da cobrança e ela é recusada, não existe compensação barata. Ordenar os passos assim reduz o número de situações em que só um atendimento manual resolve.",
      },
    ],
  }),

  defineTopic("be-system-design", {
    summary:
      "Desenhar um sistema a partir de requisitos: estimar carga, escolher armazenamento, cache, filas e réplicas, decidir o que acontece quando algo falha e defender cada troca com números.",
    why: "Projeto de sistema é o assunto em que respostas decoradas mais aparecem e menos funcionam. Quem começa pela tecnologia ('usaria Kafka e Redis') desenha uma solução para um problema que ninguém tem. Partir de requisito e estimativa mostra que muitas cargas cabem num PostgreSQL bem indexado, e onde está o gargalo quando não cabem.",
    subtopics: [
      {
        id: "be-system-design--requisitos-e-estimativa",
        text: "Começar por requisitos funcionais, não funcionais e volume: leituras e escritas por segundo, pico × média, tamanho do dado e crescimento em um ano; a conta de guardanapo que elimina metade das opções",
      },
      {
        id: "be-system-design--escala-e-estado",
        text: "Escala vertical primeiro, horizontal quando precisa: aplicação sem estado atrás de balanceador (camada 4 × camada 7), sessão fora do processo e verificações de saúde que tiram a instância ruim",
      },
      {
        id: "be-system-design--cache-e-invalidacao",
        text: "Cache em camadas (navegador, CDN, Redis, processo): cache-aside, prazo de validade, invalidação, e as falhas clássicas: avalanche na expiração simultânea, chave quente e dado velho depois da escrita",
      },
      {
        id: "be-system-design--replicas-e-particionamento",
        text: "Banco em escala: réplicas de leitura e o atraso de replicação, particionamento de tabela e sharding por chave; por que sharding é a última opção e como uma chave ruim cria um nó quente",
      },
      {
        id: "be-system-design--cap-e-consistencia",
        text: "Teorema CAP sem slogan: durante uma partição de rede escolhe-se entre responder com dado possivelmente velho ou recusar; fora dela a troca é entre latência e consistência. Isso se decide por operação, não por sistema",
      },
      {
        id: "be-system-design--disponibilidade-e-numeros",
        text: "Disponibilidade em série e em paralelo: duas dependências obrigatórias de 99,9% dão cerca de 99,8%; objetivo de nível de serviço (SLO), ponto único de falha, zonas e o que deixar cair primeiro",
      },
      {
        id: "be-system-design--filas-e-limites",
        text: "Absorver e recusar carga: fila para trabalho adiável, limite de requisições por token bucket ou janela deslizante, descarte de carga e contrapressão; responder 429 ou 503 cedo custa menos que responder tarde",
      },
      {
        id: "be-system-design--ids-e-paginacao",
        text: "Detalhes que decidem: ids ordenáveis no tempo (UUID versão 7) × sequência, paginação por cursor em vez de `OFFSET` grande, upload direto para armazenamento de objetos por URL assinada",
      },
      {
        id: "be-system-design--roteiro-de-defesa",
        text: "Roteiro para expor um desenho: requisitos, estimativa, API e dados, diagrama simples, gargalo, falhas, trocas e o que ficou de fora; dizer o que mudaria a decisão",
      },
    ],
    tools: [
      "Papel, quadro ou Excalidraw para o diagrama",
      "Planilha simples para as estimativas",
      "k6 para confrontar a estimativa com a medida",
      "PostgreSQL e Redis em contêiner para provar um gargalo",
      "Modelo de ADR para registrar as trocas",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Azure Architecture Center: práticas de cache",
        url: "https://learn.microsoft.com/pt-br/azure/architecture/best-practices/caching",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "livro-livre",
        title: "Livros abertos de SRE do Google",
        url: "https://sre.google/books/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "AWS Well-Architected: os pilares de avaliação",
        url: "https://aws.amazon.com/architecture/well-architected/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: alta disponibilidade e replicação",
        url: "https://www.postgresql.org/docs/current/high-availability.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: particionamento de tabelas",
        url: "https://www.postgresql.org/docs/current/ddl-partitioning.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA como entrevistadora ou como usuária do sistema, e não como autora do desenho. Peça que ela esconda requisitos até você perguntar, que contradiga suas estimativas e que derrube um componente por vez. Se ela elogiar tudo, mude as regras: exija três fraquezas antes de qualquer elogio.",
      prompt:
        "Você é uma pessoa entrevistadora sênior conduzindo um projeto de sistema de 45 minutos. Tema: [ex.: encurtador de links, feed de notícias, reserva de ingressos]. Meu nível: [júnior, pleno]. Regras: (1) apresente o problema em duas frases e não revele requisitos que eu não perguntar; (2) responda às minhas perguntas com números coerentes entre si; (3) depois que eu propuser o desenho, derrube um componente por vez e pergunte o que o usuário vê; (4) questione toda tecnologia que eu citar sem dizer que problema ela resolve; (5) uma pergunta por mensagem. No fim, avalie em uma tabela: requisitos, estimativa, modelo de dados, gargalo, falhas, clareza, com um exemplo do que eu disse e do que faltou. Comece agora.",
    },
    challenge:
      "Projete um encurtador de links com 200 leituras por segundo no pico e 5 escritas por segundo. Entregue duas páginas: requisitos, estimativa de armazenamento para dois anos, modelo de dados, diagrama, política de cache e o comportamento quando o Redis cai. Depois implemente a leitura com Spring e PostgreSQL, meça na sua máquina com o roteiro mínimo de k6 do tópico de resiliência e compare com a estimativa. Diga, com o número medido, se o cache era necessário para essa carga.",
    mastery: [
      "Transforma um pedido vago em requisitos e números antes de escolher tecnologia.",
      "Aponta o primeiro gargalo do próprio desenho e o segundo, que aparece quando o primeiro é resolvido.",
      "Descreve o que o usuário vê quando cada componente cai.",
      "Defende uma troca dizendo o que perdeu e que mudança de requisito inverteria a decisão.",
    ],
    selfCheck: [
      {
        question: "Quando adicionar réplica de leitura não ajuda?",
        answer:
          "Quando o gargalo é escrita, porque toda réplica precisa aplicar as mesmas escritas; quando a consulta é lenta por falta de índice, porque ela continua lenta em mais máquinas; e quando a leitura precisa enxergar a escrita que acabou de acontecer, já que a réplica assíncrona pode estar atrasada. Nesse último caso, leia do primário logo depois da gravação do próprio usuário.",
      },
      {
        question:
          "A lista usa cursor por `criado_em` e, de vez em quando, um item some entre duas páginas. Por quê?",
        answer:
          "Porque `criado_em` não é único. Se três pedidos têm o mesmo instante e a página corta no meio deles, `WHERE criado_em < ?` pula os que faltavam, e trocar por `<=` repete os que já saíram. O cursor precisa de um desempate único: ordene por `criado_em` e `id`, compare as duas colunas juntas e tenha um índice nessa mesma ordem. Entregue o cursor como texto opaco, para poder mudar a ordenação sem quebrar o cliente.",
      },
      {
        question:
          "O Redis caiu no pico. A variação aleatória no prazo de validade protege o banco?",
        answer:
          "Não. Ela espalha expirações, mas aqui todas as chaves sumiram juntas e cada leitura vira consulta. O que protege é o limite: tempo de espera curto e circuit breaker na chamada ao Redis, concorrência máxima para o banco e resposta reduzida ou 503 para o excedente. Um cache local pequeno segura as chaves mais lidas. Na volta o cache pode estar vazio, então aqueça as chaves principais ou libere o tráfego aos poucos.",
      },
    ],
  }),

  defineTopic("be-programacao-reativa", {
    summary:
      "O modelo reativo na prática: `Mono` e `Flux` do Reactor, contrapressão, agendadores, WebFlux e a pergunta que decide tudo: isto ainda vale a pena quando existem virtual threads?",
    why: "O estilo reativo nasceu para atender muitas conexões com poucas threads, sem bloquear. Desde o Java 21, virtual threads resolvem boa parte desse problema com código sequencial comum. Sobra ao reativo o que ele faz melhor: fluxos contínuos com contrapressão, composição de eventos e resposta em streaming. Mesmo sem escolher WebFlux você vai encontrar `Flux`, porque é assim que o Spring entrega o streaming de um modelo de linguagem.",
    subtopics: [
      {
        id: "be-programacao-reativa--mono-e-flux",
        text: "`Mono` (zero ou um item) e `Flux` (zero a muitos): nada acontece até alguém assinar (`subscribe`), e montar o pipeline é diferente de executá-lo",
      },
      {
        id: "be-programacao-reativa--operadores",
        text: "Operadores essenciais: `map`, `flatMap` (concorrente, sem ordem), `concatMap` (em ordem), `zip`, `timeout`, `retryWhen` com espera, `onErrorResume`; por que `flatMap` sem limite de concorrência derruba o vizinho",
      },
      {
        id: "be-programacao-reativa--contrapressao",
        text: "Contrapressão: o consumidor pede `n` itens (`request(n)`) e o produtor respeita; quando a fonte não sabe esperar é preciso escolher entre bufferizar, descartar ou falhar (`onBackpressureBuffer`, `onBackpressureDrop`)",
      },
      {
        id: "be-programacao-reativa--agendadores-e-bloqueio",
        text: "`publishOn`, `subscribeOn` e `Schedulers`: bloquear a thread do laço de eventos para o servidor inteiro; isole código bloqueante em `Schedulers.boundedElastic()` e use BlockHound no teste para achar o que escapou (do JDK 13 em diante, ele pede a opção `-XX:+AllowRedefinitionToAddDeleteMethods`)",
      },
      {
        id: "be-programacao-reativa--webflux-e-webclient",
        text: "Spring WebFlux e `WebClient`: controllers que devolvem `Flux`, Server-Sent Events para streaming, acesso a dados com R2DBC e por que JDBC no meio do caminho anula o ganho",
      },
      {
        id: "be-programacao-reativa--virtual-threads-x-reativo",
        text: "Virtual threads × reativo: comparar por legibilidade, depuração, bibliotecas disponíveis e necessidade real de contrapressão; Spring MVC também sabe devolver um `Flux` como resposta em streaming",
      },
      {
        id: "be-programacao-reativa--testes-e-depuracao",
        text: "Testar com `StepVerifier` e tempo virtual; depurar com `checkpoint()` e `log()`, já que o stack trace mostra o motor do Reactor e não a sua linha; contexto do Reactor no lugar de `ThreadLocal`",
      },
    ],
    tools: [
      "Project Reactor e `reactor-test`",
      "Spring WebFlux e `WebClient`",
      "BlockHound para detectar bloqueio",
      "R2DBC para PostgreSQL",
      "`curl -N` para observar o streaming chegando",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Project Reactor: guia de referência",
        url: "https://projectreactor.io/docs/core/release/reference/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Spring WebFlux: documentação",
        url: "https://docs.spring.io/spring-framework/reference/web/webflux.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Spring: quando usar WebFlux ou MVC",
        url: "https://docs.spring.io/spring-framework/reference/web/webflux/new-framework.html",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "JEP 444: Virtual Threads",
        url: "https://openjdk.org/jeps/444",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "JEP 491: synchronized sem prender a thread portadora",
        url: "https://openjdk.org/jeps/491",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça à IA para explicar um pipeline linha a linha: em que thread cada operador roda, quantos itens estão em voo e o que acontece no erro. Desconfie de código que mistura `block()` com `Flux` ou que converte JDBC em reativo só embrulhando com `Mono.fromCallable`: compila, passa no teste e trava sob carga.",
      prompt:
        "Atue como revisor de código reativo com Project Reactor. Trecho:\n\n```java\n[cole o pipeline]\n```\n\nContexto: roda em [WebFlux ou MVC], chama [banco, API], volume esperado [n por segundo]. Tarefa: (1) para cada operador, diga em que thread ou agendador ele executa e quantos itens podem estar em andamento; (2) aponte chamadas bloqueantes, `flatMap` sem limite, erro engolido e assinatura perdida; (3) reescreva só o trecho problemático; (4) escreva a versão equivalente com virtual threads e código sequencial e compare as duas em legibilidade, limite de concorrência e tratamento de erro; (5) dê um veredito sobre qual manter, dizendo o que mudaria a resposta. Não use operador que não exista na API; se tiver dúvida, escreva CONFERIR.",
    },
    challenge:
      "Implemente duas vezes o mesmo endpoint, que consulta três serviços lentos (simulados com WireMock, 300 ms cada) e junta as respostas: uma com WebFlux e `Mono.zip`, outra com Spring MVC e virtual threads. Teste as duas com 500 usuários simultâneos, usando o roteiro mínimo de k6 do tópico de resiliência. Depois troque uma das chamadas do WebFlux por uma bloqueante e meça de novo. Entregue os três resultados e um texto curto dizendo qual versão você manteria num projeto seu.",
    mastery: [
      "Explica por que um `Mono` sem assinatura não executa nada.",
      "Encontra e isola uma chamada bloqueante num pipeline reativo.",
      "Usa `flatMap` com limite de concorrência e sabe quando trocar por `concatMap`.",
      "Justifica a escolha entre WebFlux e virtual threads para um caso concreto.",
    ],
    selfCheck: [
      {
        question:
          "Chamei `repositorio.save(x)` reativo dentro de um método e nada foi gravado. Por quê?",
        answer:
          "Porque `save` devolve um `Mono` que descreve a operação, e ninguém o assinou. No meio de um pipeline, ele precisa ser encadeado, por exemplo com `flatMap`, para que a assinatura do final chegue até ele. Chamar `subscribe()` ali dentro até grava, mas solta a operação do fluxo principal: o erro some e a resposta sai antes de a gravação terminar.",
      },
      {
        question: "Virtual threads substituem a contrapressão?",
        answer:
          "Não. Elas deixam o bloqueio barato, então o próprio bloqueio volta a frear quem produz: uma fila limitada cheia faz a thread esperar, e isso é uma forma simples de contrapressão. Mas não existe um protocolo em que o consumidor pede uma quantidade ao produtor através de todo o pipeline, como no Reactor. Para fluxos contínuos com taxas muito diferentes, esse protocolo ainda é a vantagem do reativo.",
      },
    ],
  }),
];
