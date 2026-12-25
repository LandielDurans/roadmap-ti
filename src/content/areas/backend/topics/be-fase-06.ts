import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const BE_FASE_06: Topic[] = [
  defineTopic("be-docker-para-java", {
    summary:
      "Empacotar uma aplicação Java numa imagem pequena, reproduzível e sem root: Dockerfile em etapas, camadas do Spring Boot, memória da JVM dentro do contêiner, sinais de parada e Docker Compose para o ambiente local.",
    why: "O clássico 'na minha máquina funciona' costuma ser diferença de JDK, variável ou biblioteca do sistema. A imagem congela tudo isso, mas uma imagem mal feita traz outros problemas: centenas de megabytes a cada commit, processo rodando como root, segredo gravado numa camada e a JVM morta pelo sistema porque ninguém calculou a memória.",
    subtopics: [
      {
        id: "be-docker-para-java--imagem-camada-container",
        text: "Imagem, camada, contêiner, volume e rede: o que fica gravado, o que some quando o contêiner é removido e por que cada instrução do Dockerfile é um ponto de cache",
      },
      {
        id: "be-docker-para-java--multi-stage",
        text: "Dockerfile em etapas: compilar numa imagem com JDK e Maven, copiar só o resultado para uma imagem com JRE; copiar o `pom.xml` antes do código para não baixar dependências a cada mudança",
      },
      {
        id: "be-docker-para-java--camadas-do-spring-boot",
        text: "Camadas do Spring Boot: `java -Djarmode=tools -jar application.jar extract --layers` separa dependências (mudam pouco) do seu código (muda sempre), e só a última camada viaja no deploy",
      },
      {
        id: "be-docker-para-java--buildpacks-e-jib",
        text: "Alternativas ao Dockerfile: `./mvnw spring-boot:build-image` com Buildpacks e o Jib, que dispensa o daemon do Docker; o que cada um decide por você e como fixar a versão do Java",
      },
      {
        id: "be-docker-para-java--memoria-da-jvm",
        text: "Memória: a JVM enxerga o limite do contêiner, mas heap não é tudo. Metaspace, pilhas de threads e buffers diretos também contam; `-XX:MaxRAMPercentage`, saída 137 (morto por falta de memória) × `OutOfMemoryError`. Contêiner de 512 MB cai no coletor Serial até o Java 26: confira com `-Xlog:gc`",
      },
      {
        id: "be-docker-para-java--pid1-e-parada",
        text: "Processo 1 e parada limpa: `ENTRYPOINT` em forma de lista para o Java receber o `SIGTERM`, desligamento gracioso do Spring Boot e o tempo de espera antes do `SIGKILL`",
      },
      {
        id: "be-docker-para-java--seguranca-da-imagem",
        text: "Imagem segura: `USER` sem privilégio, base mínima atualizada e fixada por digest, `.dockerignore`, segredo de build com `--mount=type=secret` (nunca `ARG` ou `ENV`) e varredura de vulnerabilidades",
      },
      {
        id: "be-docker-para-java--compose-local",
        text: "Docker Compose para desenvolver: aplicação, PostgreSQL e broker com `healthcheck` e `depends_on` com `condition: service_healthy`; o suporte do Spring Boot a Compose e a Testcontainers na inicialização",
      },
    ],
    tools: [
      "Docker Engine com BuildKit ou Podman",
      "Docker Compose",
      "Plugin do Spring Boot para Maven ou Gradle (Buildpacks)",
      "Trivy ou Docker Scout para varrer a imagem",
      "`docker history` e dive para inspecionar camadas",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Docker: aprender os conceitos passo a passo",
        url: "https://docs.docker.com/learn/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Docker: boas práticas de build",
        url: "https://docs.docker.com/build/building/best-practices/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Spring Boot: Dockerfiles com camadas",
        url: "https://docs.spring.io/spring-boot/reference/packaging/container-images/dockerfiles.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Spring Boot: Cloud Native Buildpacks",
        url: "https://docs.spring.io/spring-boot/reference/packaging/container-images/cloud-native-buildpacks.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Docker Compose",
        url: "https://docs.docker.com/compose/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "A IA costuma devolver o Dockerfile de um tutorial antigo: uma etapa só, imagem base descontinuada, root e `java -jar` em forma de texto. Dê a versão do Java, a ferramenta de build e as restrições, peça a justificativa de cada linha e verifique com `docker history`, `docker exec ... id` e um `docker stop` cronometrado.",
      prompt:
        "Atue como engenheiro de plataforma. Projeto: Spring Boot [versão], Java [versão LTS], build com [Maven ou Gradle], limite de memória do contêiner [ex.: 512 MB]. Meu Dockerfile:\n\n```dockerfile\n[cole aqui]\n```\n\nTarefa: revise linha a linha e devolva uma tabela com linha, problema, risco (tamanho, cache, segurança, parada, memória) e correção. Depois escreva a versão corrigida, com etapas separadas, camadas do Spring Boot, usuário sem privilégio e `ENTRYPOINT` que receba SIGTERM. Regras: não invente nome de imagem; indique a base por família e me peça para conferir a tag vigente; explique o cálculo de memória (heap mais o que fica fora dele); liste os comandos que comprovam cada melhoria.",
    },
    challenge:
      "Empacote a sua API de três formas: Dockerfile de uma etapa, Dockerfile em etapas com camadas e Buildpacks. Entregue uma tabela com tamanho da imagem, tempo de build depois de mudar uma linha de código, usuário do processo e número de vulnerabilidades na varredura. Inclua a prova de que `docker stop` termina uma requisição em andamento e de que nenhuma camada contém segredo.",
    mastery: [
      "Escreve um Dockerfile em etapas em que mudar o código não refaz o download das dependências.",
      "Calcula o limite de memória do contêiner a partir de heap, metaspace, threads e buffers.",
      "Prova que o processo não roda como root e encerra com calma ao receber `SIGTERM`.",
      "Sobe o ambiente completo de desenvolvimento com um comando, com espera por saúde.",
    ],
    selfCheck: [
      {
        question:
          "Reduzi o heap e o contêiner continua morrendo com código 137. Como descubro o que cresce fora dele?",
        answer:
          "Ligue o Native Memory Tracking com `-XX:NativeMemoryTracking=summary`, marque o ponto de partida com `jcmd <pid> VM.native_memory baseline` e compare mais tarde com `summary.diff`. Veja que categoria cresceu: threads demais, classes carregadas ou buffers diretos, que têm teto próprio em `-XX:MaxDirectMemorySize`. Se a soma da JVM fica estável e o processo continua crescendo, suspeite de biblioteca nativa, que essa medição não enxerga. A medição custa desempenho: ligue para investigar e desligue depois.",
      },
      {
        question:
          "Apaguei o arquivo com a senha numa instrução `RUN rm` posterior. A imagem está limpa?",
        answer:
          "Não. Cada instrução gera uma camada, e a camada anterior continua na imagem com o arquivo dentro; qualquer pessoa com acesso à imagem o recupera. O segredo não pode entrar em camada nenhuma: use `RUN --mount=type=secret` durante o build ou forneça o valor só na execução. Se já vazou, troque a senha, porque apagar a imagem não desfaz as cópias.",
      },
      {
        question: "Por que `ENTRYPOINT java -jar app.jar` atrapalha a parada?",
        answer:
          'Na forma de texto, o Docker executa o comando por meio de um shell, que vira o processo 1 e pode não repassar o `SIGTERM` ao Java. A aplicação não inicia o desligamento gracioso, o prazo termina e o Docker envia `SIGKILL`, cortando requisições e transações no meio. A forma de lista, `["java", "-jar", "application.jar"]`, faz do Java o processo 1.',
      },
    ],
  }),

  defineTopic("be-ci-cd", {
    summary:
      "Do commit ao ar com segurança: pipeline que compila, testa, analisa e publica um único artefato, estratégias de implantação e o caminho de volta quando algo dá errado.",
    why: "Integração contínua sem teste confiável só automatiza a publicação de defeitos, e entrega sem retorno rápido transforma todo deploy em evento de risco. Um pipeline bem montado reduz o tamanho da mudança e o tempo até descobrir o erro. Ele também é alvo de ataque: roda código de terceiros com acesso às suas credenciais.",
    subtopics: [
      {
        id: "be-ci-cd--etapas-do-pipeline",
        text: "Etapas em ordem de custo: compilar, testes unitários, análise estática, integração com Testcontainers, imagem, varredura, publicação; falhar cedo e manter o retorno em poucos minutos",
      },
      {
        id: "be-ci-cd--github-actions-java",
        text: "GitHub Actions para Java: gatilhos, jobs, `actions/setup-java` com cache do Maven, `./mvnw -B verify`, matriz de versões e relatório de teste guardado como artefato",
      },
      {
        id: "be-ci-cd--artefato-unico",
        text: "Compilar uma vez e promover: a mesma imagem, identificada por digest, passa por homologação e produção; o que muda entre ambientes é configuração, não binário",
      },
      {
        id: "be-ci-cd--estrategias-de-deploy",
        text: "Rolling, blue-green e canário: o que cada um exige de capacidade, compatibilidade e métricas; feature flag separa publicar o código de liberar a função",
      },
      {
        id: "be-ci-cd--banco-no-deploy",
        text: "Migração sem parada: expandir, migrar os dados, contrair. A versão antiga e a nova convivem durante o deploy, então renomear coluna num passo só quebra uma das duas",
      },
      {
        id: "be-ci-cd--rollback",
        text: "Voltar atrás: reimplantar o digest anterior, quando avançar com correção é mais seguro, e por que migração destrutiva elimina o rollback",
      },
      {
        id: "be-ci-cd--seguranca-do-pipeline",
        text: "Pipeline seguro: `permissions` mínimas, ações de terceiros fixadas por SHA do commit, OIDC (OpenID Connect) no lugar de chave de nuvem guardada, cuidado com `pull_request_target`, SBOM e proveniência do artefato. Runner próprio fica fora de repositório público: um pull request de estranho rodaria código na sua máquina",
      },
    ],
    tools: [
      "GitHub Actions ou GitLab CI",
      "Maven Wrapper ou Gradle Wrapper versionado no repositório",
      "Testcontainers para integração no próprio pipeline",
      "SpotBugs, Error Prone ou SonarQube",
      "Dependabot ou Renovate para atualizar dependências",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "GitHub Actions: documentação",
        url: "https://docs.github.com/pt/actions",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "GitHub Actions: compilar e testar Java com Maven",
        url: "https://docs.github.com/en/actions/tutorials/build-and-test-code/java-with-maven",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "GitHub Actions: referência de uso seguro",
        url: "https://docs.github.com/en/actions/reference/security/secure-use",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "GitHub Actions: OpenID Connect para nuvem",
        url: "https://docs.github.com/en/actions/concepts/security/openid-connect",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "Google SRE Workbook: lançamentos em canário",
        url: "https://sre.google/workbook/canarying-releases/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Deixe a IA escrever o primeiro YAML e revise como quem revisa código com acesso à produção: que credencial cada passo enxerga, que código de terceiros executa e o que acontece num pull request de fork. Para falha de pipeline, cole o log inteiro do passo e peça hipóteses ordenadas, não 'a correção'.",
      prompt:
        "Atue como engenheiro de entrega contínua com foco em segurança. Projeto Java [versão] com [Maven ou Gradle], testes de integração com Testcontainers, imagem publicada em [registro], implantação em [destino]. Workflow atual:\n\n```yaml\n[cole o arquivo]\n```\n\nTarefa: (1) liste os riscos de segurança por linha: permissões amplas, ação sem SHA, segredo exposto a pull request externo, comando montado com texto vindo do evento; (2) mostre o que pode rodar em paralelo e o que o cache deveria guardar; (3) reescreva o workflow com permissões mínimas, um único artefato e uma aprovação antes de produção; (4) escreva o passo a passo do rollback. Regras: explique cada permissão concedida; onde precisar de SHA de ação, deixe um marcador para eu preencher após conferir no repositório oficial.",
    },
    challenge:
      "Monte um pipeline que, a cada pull request, roda testes unitários e de integração em menos de 10 minutos e, ao entrar na `main`, publica a imagem com o digest e implanta num ambiente seu. O runner hospedado do GitHub é uma máquina na nuvem e não enxerga o seu computador: suba um cluster kind dentro do próprio job, faça o seu ambiente buscar a imagem nova (pull) ou use runner próprio só em repositório privado. Depois publique de propósito uma versão com defeito, detecte pela verificação de saúde e volte à anterior. Entregue o link do pipeline, o tempo de cada etapa e o tempo medido entre notar o defeito e restaurar.",
    mastery: [
      "Lê um workflow e aponta que segredo cada passo consegue acessar.",
      "Publica o mesmo digest em todos os ambientes.",
      "Planeja uma mudança de coluna em três deploys sem derrubar a versão antiga.",
      "Restaura a versão anterior com um comando ensaiado e mede quanto demora.",
    ],
    selfCheck: [
      {
        question: "Por que fixar uma ação de terceiros por SHA e não pela tag `v4`?",
        answer:
          "Porque a tag é um ponteiro que o dono do repositório, ou quem invadir a conta dele, pode mover para outro commit. No dia seguinte o seu pipeline executa código diferente com as mesmas credenciais. O SHA completo identifica um conteúdo imutável. A manutenção continua possível: ferramentas como o Dependabot abrem o pull request com o novo SHA, e você revisa a mudança.",
      },
      {
        question:
          "O teste de integração falha uma vez a cada dez execuções. Basta reexecutar o job?",
        answer:
          "Reexecutar esconde o problema e ensina o time a ignorar vermelho. Teste intermitente quase sempre indica dependência de tempo, de ordem, de porta fixa ou de dado compartilhado, e às vezes uma condição de corrida real no código. Isole o teste para não bloquear os outros, registre a tarefa com prazo, reproduza rodando em repetição e troque `Thread.sleep` por espera por condição.",
      },
      {
        question:
          "No meio da troca de `nome` por `nome_completo`, a versão que grava nas duas colunas falhou e você voltou à que só conhece `nome`. Que dado fica errado?",
        answer:
          "O que for gravado enquanto a versão antiga estiver de volta: ela atualiza `nome` e deixa `nome_completo` nulo ou velho. O rollback funciona, mas a cópia que já tinha terminado deixa de ser confiável. Antes de avançar de novo, repita a cópia em lotes, compare as duas colunas com uma consulta que precisa devolver zero diferenças e só então publique a versão que lê da nova. Remova a coluna antiga apenas quando voltar para uma versão que a usa não for mais uma opção.",
      },
    ],
  }),

  defineTopic("be-observabilidade", {
    summary:
      "Entender um sistema em produção pelo que ele emite: logs estruturados, métricas com Micrometer, traces distribuídos com OpenTelemetry, objetivos de serviço e alertas que valem acordar alguém.",
    why: "Em produção não existe depurador: quando um usuário reclama de lentidão, só há o que o sistema registrou. Log em texto solto não responde 'quais requisições passaram de 2 segundos e onde gastaram o tempo'. Instrumentar antes do incidente, com um identificador que atravessa todos os serviços, é a diferença entre investigar com perguntas e chutar com reinícios.",
    subtopics: [
      {
        id: "be-observabilidade--logs-estruturados",
        text: "Log estruturado em JSON com SLF4J: um evento por linha com campos (`pedidoId`, `duracaoMs`), níveis com critério e formato ligado por `logging.structured.format.console` no Spring Boot; nada de senha, token ou dado pessoal",
      },
      {
        id: "be-observabilidade--correlacao",
        text: "Correlação: `traceId` propagado no cabeçalho `traceparent` (W3C Trace Context), colocado no MDC para aparecer em cada linha; o que se perde ao trocar de thread ou passar por uma fila",
      },
      {
        id: "be-observabilidade--metricas-e-tipos",
        text: "Métricas no Micrometer: contador, medidor (gauge), temporizador e distribuição; quatro sinais de ouro: latência, tráfego, erros e saturação",
      },
      {
        id: "be-observabilidade--percentis-e-histograma",
        text: "Percentil em vez de média: p95 e p99 mostram quem sofre; percentis de instâncias diferentes não se somam nem se tiram em média, por isso se publica histograma e se calcula no Prometheus",
      },
      {
        id: "be-observabilidade--cardinalidade",
        text: "Cardinalidade: cada combinação de rótulos é uma série temporal; `usuarioId` como rótulo derruba o Prometheus. Identificador único vai no log ou no trace",
      },
      {
        id: "be-observabilidade--traces-distribuidos",
        text: "Traces com OpenTelemetry: trace, span, atributos e amostragem; achar no gráfico a consulta repetida, a chamada em série que podia ser paralela e o tempo gasto esperando conexão",
      },
      {
        id: "be-observabilidade--slo-e-alertas",
        text: "SLI, SLO e orçamento de erro: definir 'bom' pela visão do usuário e alertar por sintoma e velocidade de consumo do orçamento, não por CPU alta; todo alerta com roteiro de ação",
      },
      {
        id: "be-observabilidade--actuator-e-paineis",
        text: "Spring Boot Actuator: `health`, `metrics` e `prometheus`, observações próprias com `ObservationRegistry` ou `@Observed`, e por que esses endpoints não ficam abertos na internet",
      },
    ],
    tools: [
      "Spring Boot Actuator e Micrometer",
      "OpenTelemetry com exportador OTLP",
      "Prometheus e Grafana em Docker Compose",
      "Grafana Tempo ou Jaeger para traces e Loki para logs",
      "`jq` para consultar log em JSON no terminal",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Spring Boot: observabilidade",
        url: "https://docs.spring.io/spring-boot/reference/actuator/observability.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OpenTelemetry: documentação",
        url: "https://opentelemetry.io/pt/docs/",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Prometheus: histogramas e resumos",
        url: "https://prometheus.io/docs/practices/histograms/",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "Google SRE Book: monitorar sistemas distribuídos",
        url: "https://sre.google/sre-book/monitoring-distributed-systems/",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "Google SRE Workbook: alertas a partir de SLO",
        url: "https://sre.google/workbook/alerting-on-slos/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "A IA escreve PromQL e consultas de log com rapidez, mas troca nomes de métricas sem avisar. Cole a lista real do seu `/actuator/prometheus` no contexto e valide cada consulta contra um valor que você sabe calcular à mão. Em incidente, use-a para levantar hipóteses e o próximo dado a coletar, sem mandar log com dado pessoal.",
      prompt:
        "Atue como engenheiro de confiabilidade me ajudando num incidente. Sintoma: [o que o usuário relata, desde quando]. Métricas disponíveis (nomes reais):\n\n```text\n[cole as linhas relevantes de /actuator/prometheus]\n```\n\nTrecho de log ou trace, já sem dados pessoais:\n\n```text\n[cole aqui]\n```\n\nTarefa: (1) liste de 3 a 5 hipóteses em ordem de probabilidade, cada uma com a evidência que a sustenta e a que a contradiz; (2) para cada uma, escreva a consulta PromQL ou de log que a confirma ou descarta, usando só os nomes que colei; (3) diga a ação reversível de menor risco para aliviar agora; (4) sugira a métrica ou o span que faltou para achar isto mais rápido. Não conclua a causa sem dado: se faltar informação, peça.",
    },
    challenge:
      "Suba dois serviços, Prometheus, Grafana e um backend de traces com Docker Compose. Introduza três defeitos escondidos: uma consulta N+1, um pool de conexões pequeno demais e uma dependência que às vezes demora 3 segundos. Peça a um colega (ou espere uma semana) e encontre cada um usando só painéis, traces e logs. Entregue o painel com os quatro sinais, um SLO escrito, um alerta que dispara no terceiro defeito e o relato de como cada causa foi achada.",
    mastery: [
      "Segue uma requisição por dois serviços a partir de um único `traceId`.",
      "Escolhe o que é log, métrica ou trace e justifica pela cardinalidade.",
      "Escreve um SLO do ponto de vista do usuário e o alerta correspondente.",
      "Acha a causa de uma lentidão pelos dados, sem reiniciar nem acrescentar log às pressas.",
    ],
    selfCheck: [
      {
        question:
          "O tempo médio de resposta é 80 ms e os usuários reclamam de lentidão. Como os dois podem ser verdade?",
        answer:
          "A média esconde a cauda. Se a maior parte responde em 40 ms e uma pequena fração leva 4 segundos, a média continua baixa, mas quem faz várias requisições por tela encontra a lenta quase sempre. Olhe p95 e p99, separados por rota, e o trace das requisições mais demoradas. O percentil deve sair de histograma, para que a soma entre instâncias seja correta.",
      },
      {
        question: "Por que não alertar quando a CPU passa de 80%?",
        answer:
          "Porque CPU alta pode ser só bom aproveitamento da máquina, e o usuário pode estar sofrendo com CPU baixa, por exemplo esperando conexão do banco. Alerta que não exige ação ensina o time a ignorar alertas. Alerte pelo sintoma, como taxa de erro ou latência consumindo o orçamento do SLO, e deixe a CPU no painel como pista para a investigação.",
      },
      {
        question:
          "O trace termina no produtor do Kafka e o consumidor aparece como outro trace. O que falta?",
        answer:
          "Falta propagar o contexto pela mensagem: o produtor precisa gravar o `traceparent` nos cabeçalhos do registro e o consumidor precisa lê-lo para continuar, ou ligar, o trace. No Spring Kafka isso depende de habilitar a observação no template e no contêiner do listener. A mesma perda acontece ao trocar de thread sem propagar o contexto.",
      },
    ],
  }),

  defineTopic("be-cloud-para-back-end", {
    summary:
      "O que um back-end precisa saber de nuvem sem virar especialista: computação, rede, identidade, banco gerenciado, armazenamento de objetos, infraestrutura como código e controle de custo.",
    why: "A nuvem resolve em minutos o que levava semanas, e com a mesma facilidade expõe um banco à internet ou gera uma conta inesperada. Boa parte dos incidentes nasce de permissão ampla demais, chave de acesso esquecida no código e recurso criado à mão que ninguém sabe refazer. Conhecer os blocos comuns permite ler qualquer provedor.",
    subtopics: [
      {
        id: "be-cloud-para-back-end--modelos-e-responsabilidade",
        text: "Máquina virtual, contêiner gerenciado, plataforma e função sem servidor: o que você deixa de operar em cada degrau e o modelo de responsabilidade compartilhada (o provedor protege a nuvem; a configuração é sua)",
      },
      {
        id: "be-cloud-para-back-end--regioes-zonas-rede",
        text: "Região, zona de disponibilidade, rede virtual, sub-rede pública e privada, regras de firewall e balanceador; por que o banco fica em sub-rede privada",
      },
      {
        id: "be-cloud-para-back-end--identidade-e-menor-privilegio",
        text: "IAM (gestão de identidade e acesso): usuário, papel e política; aplicação com papel temporário em vez de chave fixa, menor privilégio e autenticação em dois fatores na conta raiz",
      },
      {
        id: "be-cloud-para-back-end--banco-e-armazenamento",
        text: "Serviços gerenciados: PostgreSQL com backup, réplica e janela de manutenção; armazenamento de objetos com URL assinada para upload direto; teste de restauração, porque backup não testado é suposição",
      },
      {
        id: "be-cloud-para-back-end--config-12-fatores",
        text: "Aplicação pronta para nuvem segundo os doze fatores: configuração no ambiente, processo sem estado, log na saída padrão, descarte rápido; segredos num cofre, não em variável no repositório",
      },
      {
        id: "be-cloud-para-back-end--infra-como-codigo",
        text: "Infraestrutura como código com Terraform ou OpenTofu: declarar, revisar o `plan`, aplicar e guardar o estado com trava e acesso restrito; recurso criado no console vira diferença invisível",
      },
      {
        id: "be-cloud-para-back-end--java-sem-servidor",
        text: "Java em função ou em contêiner que escala a zero: partida a frio, AOT cache, imagem nativa com GraalVM e quando manter uma instância sempre ligada é mais simples",
      },
      {
        id: "be-cloud-para-back-end--custo-e-limites",
        text: "Custo como requisito: alerta de orçamento no primeiro dia, etiquetas por projeto, tráfego de saída, recurso ocioso e o hábito de destruir o laboratório ao terminar",
      },
    ],
    tools: [
      "Conta em um provedor (AWS, Google Cloud ou Azure) com alerta de orçamento ligado",
      "Terraform ou OpenTofu",
      "Interface de linha de comando do provedor",
      "LocalStack ou emuladores para praticar sem conta",
      "Cofre de segredos do provedor",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Os doze fatores",
        url: "https://12factor.net/pt_br/",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "AWS: modelo de responsabilidade compartilhada",
        url: "https://aws.amazon.com/compliance/shared-responsibility-model/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "AWS IAM: boas práticas de segurança",
        url: "https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Google Cloud: visão geral",
        url: "https://cloud.google.com/docs/overview",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Spring Boot: implantação em nuvem",
        url: "https://docs.spring.io/spring-boot/how-to/deployment/cloud.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça à IA o Terraform de um cenário pequeno e use o `plan` como juiz: você precisa explicar cada recurso antes de aplicar. Ela tende a liberar tudo (`0.0.0.0/0`, política com `*`) para 'funcionar'. Nunca cole chave de acesso, arquivo de estado ou saída de comando que contenha segredo.",
      prompt:
        "Atue como arquiteto de nuvem revisando um ambiente pequeno. Provedor: [AWS, Google Cloud ou Azure]. Aplicação: API Java em contêiner, PostgreSQL gerenciado, upload de arquivos, cerca de [n] requisições por minuto. Código de infraestrutura:\n\n```hcl\n[cole sem segredos]\n```\n\nTarefa: (1) desenhe em texto quem consegue falar com quem, da internet até o banco; (2) aponte toda permissão ou regra de rede mais ampla que o necessário e escreva a versão mínima; (3) diga o que se perde se uma zona cair; (4) liste os itens que geram custo mesmo sem uso e como detectá-los; (5) escreva a ordem para destruir tudo sem deixar sobra. Regras: não informe preços; indique a página oficial da calculadora; marque com CONFERIR os nomes de recursos que mudam com frequência.",
    },
    challenge:
      "Descreva em Terraform (ou OpenTofu) um ambiente com rede, contêiner da sua API, PostgreSQL gerenciado e um local para arquivos; pode ser em emulador local se você não quiser usar conta. Crie o alerta de orçamento antes de qualquer outra coisa. Entregue o repositório, o desenho da rede, a política de acesso mínima da aplicação, a prova de que o banco não aceita conexão de fora e o registro do `destroy` no fim.",
    mastery: [
      "Desenha o caminho de uma requisição da internet até o banco e aponta cada controle no trajeto.",
      "Dá à aplicação só as permissões que ela usa, sem chave de acesso fixa.",
      "Recria o ambiente do zero a partir do código e destrói sem deixar sobra.",
      "Escolhe entre máquina, contêiner e função pelo perfil de carga e pela operação que o time aguenta.",
    ],
    selfCheck: [
      {
        question: "O provedor é certificado em segurança. Então minha aplicação está segura?",
        answer:
          "Não por isso. A certificação cobre a parte do provedor: instalações, hardware e a operação do serviço gerenciado. Continuam com você a configuração da rede, as permissões, a criptografia que precisa ser ligada, a atualização da sua imagem e o código. Um armazenamento de objetos deixado público é falha do cliente, mesmo na nuvem mais certificada.",
      },
      {
        question:
          "Por que usar papel temporário em vez de uma chave de acesso em variável de ambiente?",
        answer:
          "A chave fixa vale até alguém trocá-la, aparece em log, em cópia de configuração e em histórico do Git, e quem a encontra usa de qualquer lugar. O papel associado à instância ou ao contêiner entrega credenciais de curta duração, renovadas pela plataforma, sem nada para guardar. Se vazarem, expiram sozinhas em pouco tempo, e a trilha de auditoria mostra quem as assumiu.",
      },
    ],
  }),

  defineTopic("be-kubernetes-essencial", {
    summary:
      "O suficiente de Kubernetes para colocar e manter uma aplicação Java: Pod, Deployment, Service, configuração, recursos, sondas de saúde, atualização sem queda e diagnóstico.",
    why: "Muitas equipes entregam em Kubernetes, e o desenvolvedor é quem recebe a mensagem 'o seu Pod está reiniciando'. Os manifestos copiados funcionam até a primeira carga: limite de memória que mata a JVM, sonda que derruba tudo quando o banco oscila, deploy que corta requisições. Conhecer o básico resolve a maior parte desses casos e ajuda a decidir quando ele é demais para o problema.",
    subtopics: [
      {
        id: "be-kubernetes-essencial--modelo-declarativo",
        text: "Modelo declarativo: você descreve o estado desejado e os controladores trabalham para chegar nele; Pod, ReplicaSet, Deployment e por que não se cria Pod solto",
      },
      {
        id: "be-kubernetes-essencial--servico-e-entrada",
        text: "Service e DNS interno, tipos de Service, Ingress e Gateway API: como a requisição de fora chega ao Pod certo",
      },
      {
        id: "be-kubernetes-essencial--config-e-segredos",
        text: "ConfigMap e Secret como variável ou arquivo; o Secret é só codificado em base64, então proteção vem de RBAC (controle de acesso por papéis), criptografia em repouso e cofre externo",
      },
      {
        id: "be-kubernetes-essencial--requests-e-limits",
        text: "`requests` decide onde o Pod cabe; `limits` corta: memória acima do limite mata o processo, CPU acima do limite é estrangulada e aparece como latência. Como casar isso com o heap da JVM",
      },
      {
        id: "be-kubernetes-essencial--sondas-de-saude",
        text: "Sondas: `startup` para a partida lenta, `readiness` tira do balanceamento, `liveness` reinicia. O Spring Boot expõe `/actuator/health/readiness` e `/actuator/health/liveness`; banco fora do ar não pode reprovar a liveness",
      },
      {
        id: "be-kubernetes-essencial--deploy-sem-queda",
        text: "Atualização sem queda: `maxSurge` e `maxUnavailable`, desligamento gracioso, `terminationGracePeriodSeconds` maior que o tempo de desligamento e uma pequena espera em `preStop` até o Pod sair do balanceamento",
      },
      {
        id: "be-kubernetes-essencial--escala-e-disponibilidade",
        text: "HorizontalPodAutoscaler por CPU ou métrica própria, PodDisruptionBudget e distribuição entre nós; escalar Pods não adianta se o gargalo é o banco",
      },
      {
        id: "be-kubernetes-essencial--diagnostico",
        text: "Diagnóstico em ordem: `kubectl get events`, `describe`, `logs --previous`, `kubectl debug`; ler `CrashLoopBackOff`, `ImagePullBackOff`, `OOMKilled` e `Pending`",
      },
    ],
    tools: [
      "kind ou minikube para um cluster local",
      "`kubectl` com contexto e namespace visíveis no prompt",
      "Helm ou Kustomize",
      "k9s para navegar no terminal",
      "Validador de manifestos no pipeline, como kubeconform",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Kubernetes: documentação",
        url: "https://kubernetes.io/pt-br/docs/home/",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "curso",
        title: "Kubernetes: tutorial básico interativo",
        url: "https://kubernetes.io/pt-br/docs/tutorials/kubernetes-basics/",
        free: true,
        lang: "pt-BR",
      },
      {
        kind: "documentacao",
        title: "Kubernetes: recursos de Pods e contêineres",
        url: "https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Kubernetes: sondas de liveness, readiness e startup",
        url: "https://kubernetes.io/docs/tasks/configure-pod-container/configure-liveness-readiness-startup-probes/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Helm: documentação",
        url: "https://helm.sh/docs/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça à IA o manifesto mínimo e acrescente um campo por vez, provocando a falha que ele evita. Para diagnóstico, cole a saída de `describe` e `logs --previous` e peça a leitura dos eventos em ordem cronológica. Valide todo YAML com `kubectl apply --dry-run=server`, que recusa campo inexistente antes de aplicar. Desconfie de ferramenta que envia com a validação desligada (`--validate=ignore`) ou que só mostra aviso: ali o campo inventado some calado.",
      prompt:
        "Atue como engenheiro de plataforma Kubernetes. Aplicação: Spring Boot com partida de cerca de [n] segundos, heap máximo de [x] MB, desligamento gracioso de [n] segundos, dependências: [PostgreSQL, Kafka]. Manifesto e sintoma:\n\n```yaml\n[cole Deployment e Service]\n```\n\n```text\n[cole kubectl describe pod e logs --previous]\n```\n\nTarefa: (1) conte em ordem cronológica o que os eventos dizem; (2) aponte a causa mais provável e o campo exato que a provoca; (3) confira a coerência entre heap, limite de memória, sondas e tempo de desligamento, mostrando as contas; (4) proponha o menor diff possível; (5) dê os comandos para comprovar a correção. Regras: não aumente recursos sem mostrar a evidência; não use campo que não exista na API; se faltar dado, diga o comando que eu devo rodar.",
    },
    challenge:
      "Num cluster local com kind, publique a sua API com duas réplicas, sondas, recursos e um PostgreSQL. Rode k6 enquanto troca a versão da imagem e prove que nenhuma requisição falhou; depois retire a espera do `preStop` ou o desligamento gracioso e mostre os erros que aparecem. Provoque também um `OOMKilled` e uma liveness mal configurada que reinicia tudo quando o banco para. Entregue os manifestos, os três relatórios do k6 e a explicação de cada falha.",
    mastery: [
      "Diagnostica `CrashLoopBackOff`, `OOMKilled` e `Pending` pelos eventos e logs.",
      "Configura as três sondas com papéis distintos e justifica o que cada uma verifica.",
      "Troca de versão sob carga sem perder requisição.",
      "Argumenta quando um serviço de contêiner gerenciado basta e o Kubernetes sobra.",
    ],
    selfCheck: [
      {
        question: "Por que a liveness não deve verificar o banco de dados?",
        answer:
          "Porque a reação à liveness reprovada é reiniciar o contêiner, e reiniciar a aplicação não conserta o banco. Numa oscilação do PostgreSQL, todas as réplicas falham na sonda e reiniciam ao mesmo tempo, perdem o cache, abrem conexões juntas e pioram a recuperação. A liveness responde se o processo está travado; a dependência indisponível pertence à readiness ou, melhor ainda, à lógica de degradação.",
      },
      {
        question:
          "O deploy usa RollingUpdate e mesmo assim algumas requisições falham com conexão recusada. Por quê?",
        answer:
          "Quando o Pod é encerrado, o envio do `SIGTERM` e a retirada dele da lista de endpoints acontecem em paralelo. Por alguns instantes o balanceamento ainda manda tráfego para um processo que já parou de aceitar conexões. Uma curta espera em `preStop`, seguida do desligamento gracioso, dá tempo para a remoção se propagar. O prazo total precisa caber em `terminationGracePeriodSeconds`.",
      },
      {
        question:
          "A latência subiu e a CPU do Pod fica em metade do limite na média. Pode ser CPU?",
        answer:
          "Pode. O limite de CPU é aplicado em janelas muito curtas: uma rajada de threads, como as do coletor de lixo ou do JIT, consome a cota no começo da janela e o processo fica parado até a próxima. A média por minuto não mostra isso. Verifique a métrica de estrangulamento do contêiner e avalie aumentar ou retirar o limite de CPU, mantendo o `request` correto.",
      },
    ],
  }),

  defineTopic("be-performance-e-testes-de-carga", {
    summary:
      "Medir antes de otimizar: percentis, modelo de carga, k6 e Gatling, perfil da JVM, consultas lentas e a disciplina de mudar uma variável por vez.",
    why: "Otimização sem medida troca código legível por código complicado que não ficou mais rápido. O gargalo raramente está onde se imagina: costuma ser consulta sem índice, chamadas em série ou espera por conexão. Um teste de carga mal feito também engana, porque mede o gerador, o cache quente ou um cenário que não existe.",
    subtopics: [
      {
        id: "be-performance-e-testes-de-carga--metas-e-tipos-de-teste",
        text: "Começar pela meta: vazão, p95 e taxa de erro aceitável por rota; tipos de teste: fumaça, carga, estresse, pico e resistência (horas, para achar vazamento)",
      },
      {
        id: "be-performance-e-testes-de-carga--modelo-aberto-x-fechado",
        text: "Modelo fechado (usuários que esperam a resposta) × aberto (chegadas por segundo, `constant-arrival-rate` no k6): no fechado, o servidor lento reduz a própria carga e esconde a fila; isso se chama omissão coordenada",
      },
      {
        id: "be-performance-e-testes-de-carga--cenario-realista",
        text: "Cenário realista: massa de dados do tamanho da produção, mistura de rotas, tempo de aquecimento da JVM descartado, gerador em outra máquina e critério de aprovação escrito antes (`thresholds`)",
      },
      {
        id: "be-performance-e-testes-de-carga--little-e-pool",
        text: "Lei de Little: requisições em andamento = vazão × tempo de resposta. Aplicada ao pool de conexões: 200 consultas por segundo de 10 ms ocupam em média 2 conexões; pool maior nem sempre é mais rápido",
      },
      {
        id: "be-performance-e-testes-de-carga--perfil-da-jvm",
        text: "Achar o gargalo na JVM: Java Flight Recorder e async-profiler, gráfico de chamas, tempo de CPU × tempo de espera, alocação e pausas do coletor; JMH para microbenchmark, porque laço com `System.nanoTime()` mede o JIT",
      },
      {
        id: "be-performance-e-testes-de-carga--banco-e-rede",
        text: "Achar o gargalo no banco: `pg_stat_statements`, `EXPLAIN (ANALYZE, BUFFERS)`, N+1 e excesso de idas e voltas; chamadas remotas em série que podiam ser paralelas ou em lote",
      },
      {
        id: "be-performance-e-testes-de-carga--metodo-e-regressao",
        text: "Método: hipótese, uma mudança, nova medida, registro. Repetir várias vezes para conhecer o ruído e guardar um teste curto no pipeline contra regressão",
      },
    ],
    tools: [
      "k6 ou Gatling",
      "Java Flight Recorder e JDK Mission Control",
      "async-profiler",
      "JMH",
      "`pg_stat_statements` no PostgreSQL",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "k6: documentação",
        url: "https://grafana.com/docs/k6/latest/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "k6: modelo aberto e modelo fechado",
        url: "https://grafana.com/docs/k6/latest/using-k6/scenarios/concepts/open-vs-closed/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Gatling: documentação",
        url: "https://docs.gatling.io/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: pg_stat_statements",
        url: "https://www.postgresql.org/docs/current/pgstatstatements.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL: como usar o EXPLAIN",
        url: "https://www.postgresql.org/docs/current/using-explain.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Dê à IA o dado, não a impressão: gráfico de chamas em texto, plano de execução, resultado do k6. Peça hipóteses com o experimento que derruba cada uma. Recuse sugestões genéricas ('use cache', 'aumente o pool') sem a conta que as sustenta, e rode carga só contra ambiente seu ou com autorização por escrito.",
      prompt:
        "Atue como engenheiro de performance Java. Meta: [rota] com p95 abaixo de [x] ms a [n] requisições por segundo. Resultado atual do teste e ambiente:\n\n```text\n[cole o resumo do k6, CPU, memória, tamanho do pool, versão do Java]\n```\n\nEvidências:\n\n```text\n[cole as consultas mais pesadas de pg_stat_statements, o plano de execução ou o topo do perfil]\n```\n\nTarefa: (1) diga se o teste é confiável: modelo de chegada, aquecimento, massa de dados, gerador saturado; (2) use a lei de Little para estimar concorrência e conexões necessárias; (3) liste até 4 hipóteses de gargalo com a evidência de cada uma; (4) para cada hipótese, um experimento que muda uma única variável e o resultado que a confirmaria; (5) ordene por ganho esperado e risco. Não sugira mudança sem evidência correspondente.",
    },
    challenge:
      "Escolha a rota mais lenta de um projeto seu e escreva a meta antes de medir. Popule o banco com 1 milhão de linhas, rode k6 com taxa de chegada constante e registre p50, p95, p99 e erros. Encontre o gargalo com perfil da JVM ou plano de execução, faça três melhorias, uma por vez, e meça depois de cada uma. Entregue a tabela com as quatro medições, os gráficos e a melhoria que você reverteu por não compensar.",
    mastery: [
      "Escreve um teste com taxa de chegada, aquecimento e critério de aprovação definidos antes.",
      "Lê um gráfico de chamas e um plano de execução e aponta onde está o tempo.",
      "Dimensiona um pool pela conta e confirma com medida.",
      "Reverte uma otimização que não trouxe ganho acima do ruído.",
    ],
    selfCheck: [
      {
        question:
          "O teste com 100 usuários virtuais mostra p99 ótimo, mas a produção trava no pico. O que pode estar errado?",
        answer:
          "Se os usuários virtuais esperam a resposta antes de enviar a próxima requisição, um servidor lento passa a receber menos carga e a medição nunca registra a fila que se formaria. Na produção, as pessoas continuam chegando. Use um executor com taxa de chegada fixa, que mantém o ritmo mesmo quando o servidor atrasa. Confira também se a massa de dados e a mistura de rotas lembram a produção.",
      },
      {
        question: "Aumentei o pool de conexões de 10 para 100 e a vazão caiu. Faz sentido?",
        answer:
          "Faz. O PostgreSQL usa um processo por conexão, e com mais consultas ativas do que núcleos e disco conseguem atender, elas disputam CPU, travas e cache, e cada uma demora mais. O pool menor mantinha a fila do lado da aplicação, onde esperar custa pouco. Dimensione pela lei de Little com folga e procure reduzir o tempo da consulta antes de aumentar a quantidade.",
      },
    ],
  }),

  defineTopic("be-seguranca-de-aplicacoes", {
    summary:
      "As falhas que mais aparecem em aplicações web, vistas no código Java: controle de acesso, injeção, SSRF, configuração, dependências, segredos e tratamento de erro, cada uma com correção e teste.",
    why: "Autenticar não é proteger. A falha mais comum em APIs é um usuário legítimo trocar o id na URL e ver o dado de outro, e nenhuma biblioteca descobre isso sozinha. Segurança de aplicação é trabalho de quem escreve o código: validar no servidor, negar por padrão e provar com teste que o caminho proibido está fechado.",
    subtopics: [
      {
        id: "be-seguranca-de-aplicacoes--owasp-top-10",
        text: "OWASP Top 10 (edição de 2025) como mapa: controle de acesso quebrado em primeiro, falhas na cadeia de suprimentos de software e tratamento incorreto de condições excepcionais como categorias próprias; usar como ponto de partida, não como lista completa",
      },
      {
        id: "be-seguranca-de-aplicacoes--controle-de-acesso",
        text: "Controle de acesso por objeto (IDOR/BOLA): checar o dono no servidor em toda leitura e escrita, filtrar por usuário na própria consulta, `@PreAuthorize` com regra de negócio e negar por padrão",
      },
      {
        id: "be-seguranca-de-aplicacoes--injecao",
        text: "Injeção em Java: SQL e JPQL concatenados, `ORDER BY` montado com parâmetro, comando do sistema, expressão SpEL e entrada escrita no log; parâmetro ligado, lista permitida e nunca filtro de caracteres",
      },
      {
        id: "be-seguranca-de-aplicacoes--ssrf-e-desserializacao",
        text: "SSRF (o servidor busca uma URL escolhida pelo atacante): lista de destinos permitidos, bloqueio de endereços internos depois da resolução de DNS e saída de rede restrita; desserialização nativa e tipagem polimórfica aberta do Jackson como portas de execução de código",
      },
      {
        id: "be-seguranca-de-aplicacoes--dados-e-segredos",
        text: "Senhas com `PasswordEncoder` (bcrypt ou Argon2), dados sensíveis fora de log e de mensagem de erro, atribuição em massa evitada com DTO de entrada próprio, segredo em cofre com rotação",
      },
      {
        id: "be-seguranca-de-aplicacoes--configuracao",
        text: "Configuração segura: Actuator restrito, CORS com origens exatas, CSRF ligado quando a sessão usa cookie, cabeçalhos do Spring Security, mensagem de erro genérica com `ProblemDetail` e falha que nega acesso em vez de liberar",
      },
      {
        id: "be-seguranca-de-aplicacoes--cadeia-de-suprimentos",
        text: "Dependências: varredura no pipeline, SBOM em CycloneDX, atualização automática com teste, repositório confiável e a pergunta certa sobre cada CVE: o código vulnerável é alcançável aqui?",
      },
      {
        id: "be-seguranca-de-aplicacoes--testes-e-modelagem",
        text: "Provar a defesa: teste que o usuário A recebe 404 ou 403 no recurso de B, modelagem de ameaças de 30 minutos por funcionalidade e análise estática no pull request",
      },
    ],
    tools: [
      "Spring Security e `spring-security-test`",
      "OWASP Dependency-Check, Trivy ou Dependabot",
      "CodeQL ou Semgrep para análise estática",
      "ZAP para varredura dinâmica do próprio ambiente",
      "OWASP ASVS como lista de verificação",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "OWASP Top 10:2025",
        url: "https://top10.owasp.org/2025/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OWASP API Security Project",
        url: "https://api-security.owasp.org/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OWASP Cheat Sheet: Java Security",
        url: "https://cheatsheetseries.owasp.org/cheatsheets/Java_Security_Cheat_Sheet.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OWASP Cheat Sheet: prevenção de injeção em Java",
        url: "https://cheatsheetseries.owasp.org/cheatsheets/Injection_Prevention_in_Java_Cheat_Sheet.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "OWASP Cheat Sheet: prevenção de SSRF",
        url: "https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para revisar o seu código em busca de caminhos sem verificação de dono e para escrever os testes negativos, que quase ninguém escreve. Ela gera falsos positivos e deixa passar falha de regra de negócio: cada achado precisa de um teste que falhe antes da correção. Trabalhe só em sistemas seus ou com autorização.",
      prompt:
        "Atue como revisor de segurança de aplicações Java, em modo defensivo, sobre código meu. Contexto: API Spring Boot, autenticação por [sessão ou JWT], papéis [liste], regra de propriedade: [ex.: cliente só vê os próprios pedidos]. Código:\n\n```java\n[cole controller, serviço, repositório e a configuração do Spring Security]\n```\n\nTarefa: (1) monte uma tabela rota por rota: quem pode acessar segundo o código, quem deveria poder, e a diferença; (2) aponte injeção, atribuição em massa, SSRF, vazamento em erro ou log, com a linha exata e a categoria do OWASP Top 10:2025; (3) para cada achado, escreva um teste com MockMvc que falha hoje e passa depois da correção; (4) proponha a menor correção. Regras: separe achado confirmado de suspeita; diga o que não dá para concluir só por este trecho; não apresente filtro de caracteres como solução para injeção.",
    },
    challenge:
      "Crie um ramo da sua API com cinco falhas plantadas: IDOR em `GET /pedidos/{id}`, JPQL concatenado, DTO que aceita `papel`, busca de URL sem restrição e endpoint do Actuator aberto. Para cada uma, escreva primeiro o teste que demonstra o problema, corrija e deixe o teste no projeto. Entregue os cinco pares de commits (teste vermelho e correção), a varredura de dependências com a decisão tomada para cada alerta e o SBOM gerado.",
    mastery: [
      "Encontra uma falta de verificação de dono lendo o controller e a consulta.",
      "Corrige injeção com parâmetro ligado ou lista permitida e explica por que filtro não basta.",
      "Mantém testes negativos de autorização para toda rota com dado de usuário.",
      "Avalia um CVE pela alcançabilidade e pelo risco, e registra a decisão.",
    ],
    selfCheck: [
      {
        question: "O id é um UUID aleatório, impossível de adivinhar. Ainda preciso checar o dono?",
        answer:
          "Precisa. UUID dificulta a enumeração, mas ids aparecem em links compartilhados, logs, respostas de listagem, histórico do navegador e em sistemas de terceiros. Quem obtém um id válido por qualquer desses caminhos não pode ganhar acesso por isso. A autorização é uma decisão do servidor sobre quem pede e o que pede; o formato do id é só uma camada extra.",
      },
      {
        question: "JPA já evita injeção de SQL?",
        answer:
          'Só quando os valores entram como parâmetro. `"select p from Pedido p where p.nome = \'" + nome + "\'"` é injeção de JPQL, e o mesmo vale para consulta nativa concatenada. Nome de coluna em ordenação também não aceita parâmetro ligado: converta a entrada para um valor de uma lista permitida, como um `enum`, e nunca a coloque direto na consulta.',
      },
      {
        question: "Devo responder 403 ou 404 quando o recurso existe mas é de outra pessoa?",
        answer:
          "Os dois negam o acesso; a diferença é o que revelam. O 403 confirma que o recurso existe, o que pode ajudar quem está tentando descobrir ids. O 404 não distingue 'não existe' de 'não é seu'. Muitas APIs escolhem 404 para dados pessoais e 403 para ações que o papel do usuário não permite. O importante é ser consistente e ter o teste que comprova a negação.",
      },
    ],
  }),
];
