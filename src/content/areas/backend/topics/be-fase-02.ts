import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const BE_FASE_02: Topic[] = [
  defineTopic("be-estruturas-de-dados-e-algoritmos", {
    summary:
      "Estimar o custo de uma solução antes de escrevê-la e conhecer as estruturas e técnicas que resolvem a maioria dos problemas: tabela de espalhamento, árvores, grafos, busca, ordenação e programação dinâmica.",
    why: "O código que funciona com o banco de testes e trava com o de produção quase sempre tem um problema de complexidade: laço dentro de laço, busca linear repetida, consulta por item. Saber estimar custo permite prever isso na revisão. Também é o assunto da etapa de código em muitos processos seletivos, onde contam tanto o raciocínio explicado quanto a solução.",
    subtopics: [
      {
        id: "be-estruturas-de-dados-e-algoritmos--notacao-big-o",
        text: "Notação Big O: como o custo cresce com a entrada; constante, logarítmico, linear, `n log n`, quadrático e exponencial; tempo, memória, pior caso e custo amortizado",
      },
      {
        id: "be-estruturas-de-dados-e-algoritmos--arrays-e-janelas",
        text: "Arrays e texto: dois ponteiros, janela deslizante e soma de prefixos para trocar um laço duplo por uma passada só",
      },
      {
        id: "be-estruturas-de-dados-e-algoritmos--tabelas-de-espalhamento",
        text: "Tabela de espalhamento: trocar memória por tempo, contar frequências, detectar repetidos e encontrar pares",
      },
      {
        id: "be-estruturas-de-dados-e-algoritmos--pilha-fila-e-heap",
        text: "Pilha, fila e heap: validar aninhamento, processar em ordem de chegada e manter os maiores itens com `PriorityQueue`",
      },
      {
        id: "be-estruturas-de-dados-e-algoritmos--busca-binaria-e-ordenacao",
        text: "Busca binária e ordenação: exigência de dados ordenados, busca no espaço de respostas, ordenação estável e o que a biblioteca padrão já faz por você",
      },
      {
        id: "be-estruturas-de-dados-e-algoritmos--arvores",
        text: "Árvores: percursos em profundidade e por nível, árvore de busca balanceada e por que índices de banco usam B-tree",
      },
      {
        id: "be-estruturas-de-dados-e-algoritmos--grafos",
        text: "Grafos: lista de adjacência, busca em largura para menor número de passos, busca em profundidade, detecção de ciclo, ordenação topológica e Dijkstra",
      },
      {
        id: "be-estruturas-de-dados-e-algoritmos--recursao-e-programacao-dinamica",
        text: "Recursão, retrocesso (backtracking) e programação dinâmica: reconhecer subproblemas repetidos, memorizar resultados e converter em tabela",
      },
      {
        id: "be-estruturas-de-dados-e-algoritmos--metodo-de-resolucao",
        text: "Método de resolução em voz alta: esclarecer o enunciado, propor força bruta, estimar custo, melhorar, codificar, testar casos-limite",
      },
    ],
    tools: [
      "Plataforma de exercícios com correção automática, em ritmo regular e curto",
      "JUnit para montar os casos antes da solução",
      "Papel ou quadro para simular ponteiros, árvores e tabelas",
      "Cronômetro: treinar com tempo depois de dominar sem tempo",
    ],
    resources: [
      {
        kind: "curso",
        title: "MIT 6.006: introdução a algoritmos",
        url: "https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/",
        free: true,
        lang: "en",
        note: "Aulas, notas e listas de exercícios com solução.",
      },
      {
        kind: "curso",
        title: "Khan Academy: algoritmos",
        url: "https://pt.khanacademy.org/computing/computer-science/algorithms",
        free: true,
        lang: "pt-BR",
        note: "Base visual de busca, ordenação, recursão e grafos.",
      },
      {
        kind: "documentacao",
        title: "API do Java: pacote java.util",
        url: "https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/package-summary.html",
        free: true,
        lang: "en",
        note: "Conheça o que já existe antes de implementar do zero em produção.",
      },
    ],
    ai: {
      strategy:
        "Trate a IA como entrevistador e revisor, nunca como quem resolve primeiro. Peça dicas em degraus e só abra a próxima depois de tentar. Verifique a complexidade que ela afirma contando operações com entradas crescentes; erro de análise acontece com frequência em casos amortizados e recursivos.",
      prompt:
        "Atue como entrevistador de algoritmos que ensina. Problema: [enunciado]. Limites da entrada: [tamanho máximo]. Linguagem: Java. Tarefa: conduza a resolução sem entregar o código. Regras: (1) comece perguntando o que eu entendi e quais casos-limite vejo; (2) peça a solução de força bruta e o custo dela; (3) se eu travar, dê uma dica por vez, da mais vaga à mais específica, no máximo 3; (4) quando eu colar meu código, procure erro lógico com um caso de teste que falhe, em vez de reescrever; (5) confira a minha análise de tempo e memória e mostre a conta; (6) no fim, dê o nome da técnica usada, os sinais no enunciado que apontavam para ela e um problema parecido para treinar.",
    },
    challenge:
      "Resolva quinze problemas distribuídos assim: três com tabela de espalhamento, três com dois ponteiros ou janela, dois com pilha ou heap, dois com busca binária, três com árvore ou grafo e dois com programação dinâmica. Para cada um, registre a força bruta, a solução final, o custo de tempo e memória e o sinal do enunciado que indicou a técnica. Em três deles, meça o tempo real com entradas de tamanho 1 mil, 10 mil e 100 mil e compare com o crescimento previsto. Refaça cinco sem consulta duas semanas depois.",
    mastery: [
      "Estima tempo e memória de um método e confirma medindo com entradas crescentes.",
      "Identifica a técnica pelo enunciado antes de escrever código e explica o sinal.",
      "Resolve um problema médio em voz alta, partindo da força bruta até a versão melhorada.",
      "Aponta um laço quadrático escondido numa revisão de código e propõe a troca.",
    ],
    selfCheck: [
      {
        question:
          "Inserir no fim de um `ArrayList` é constante, mas às vezes ele copia tudo. Como?",
        answer:
          "O custo é constante amortizado. Quando o array interno enche, um maior é criado e os itens são copiados, o que custa proporcional ao tamanho. Como a capacidade cresce por um fator, essas cópias ficam raras e, divididas por todas as inserções, dão custo constante por operação.",
      },
      {
        question: "Por que a busca em largura encontra o menor caminho e a em profundidade não?",
        answer:
          "Em largura, os nós são visitados por distância crescente da origem, então a primeira vez que se alcança o destino é com o menor número de arestas. Em profundidade, segue-se um ramo até o fim e o caminho achado pode ser longo. Isso vale para arestas sem peso; com pesos não negativos, usa-se Dijkstra.",
      },
      {
        question: "Como reconhecer que um problema pede programação dinâmica?",
        answer:
          "Quando a resposta se monta a partir de respostas de versões menores e essas versões se repetem. A recursão pura recalcula as mesmas coisas várias vezes. Guardar cada resultado por estado transforma um custo exponencial no número de estados vezes o custo de cada transição.",
      },
    ],
  }),

  defineTopic("be-build-com-maven-e-gradle", {
    summary:
      "Transformar código em artefato de forma repetível: ciclo de build, dependências diretas e transitivas, conflitos de versão, módulos, plugins e verificação de vulnerabilidades.",
    why: "Um projeto que só compila na máquina de quem o criou não é um projeto profissional. O build é o contrato que faz qualquer pessoa, e o servidor de integração contínua, obter o mesmo resultado com um comando. Também é por ele que entra código de terceiros, e a maior parte do que roda na sua aplicação não foi escrita por você. Saber o que está ali dentro é qualidade e é segurança.",
    subtopics: [
      {
        id: "be-build-com-maven-e-gradle--estrutura-e-coordenadas",
        text: "Estrutura padrão (`src/main/java`, `src/test/java`) e coordenadas: grupo, artefato e versão; repositório central e repositório interno",
      },
      {
        id: "be-build-com-maven-e-gradle--ciclo-do-maven",
        text: "Ciclo do Maven: `validate`, `compile`, `test`, `package`, `verify` e `install`; plugins e objetivos ligados a cada fase",
      },
      {
        id: "be-build-com-maven-e-gradle--gradle-e-tarefas",
        text: "Gradle: tarefas com dependências entre si, execução incremental, cache de build e script em Kotlin DSL; comparação justa com o Maven",
      },
      {
        id: "be-build-com-maven-e-gradle--wrapper",
        text: "Wrapper (`mvnw` e `gradlew`): fixa a versão da ferramenta no repositório para todos usarem a mesma",
      },
      {
        id: "be-build-com-maven-e-gradle--escopos-e-transitivas",
        text: "Escopos e transitivas: `compile`, `runtime`, `test`, `provided`; `implementation` e `api` no Gradle; ver a árvore com `mvn dependency:tree` ou `gradle dependencies`",
      },
      {
        id: "be-build-com-maven-e-gradle--conflitos-e-bom",
        text: "Conflito de versões: o Maven usa a declaração mais próxima da raiz, o Gradle escolhe a mais nova por padrão; alinhar com BOM (lista de versões compatíveis), como a do Spring Boot",
      },
      {
        id: "be-build-com-maven-e-gradle--qualidade-no-build",
        text: "Qualidade no build: testes unitários e de integração em etapas separadas (Surefire e Failsafe), formatação, análise estática e cobertura com JaCoCo",
      },
      {
        id: "be-build-com-maven-e-gradle--cadeia-de-suprimentos",
        text: "Cadeia de suprimentos: atualização automática com Dependabot ou Renovate, verificação de vulnerabilidades conhecidas, SBOM (inventário de componentes) e remoção do que não é usado",
      },
    ],
    tools: [
      "Maven com `mvnw` e Gradle com `gradlew`",
      "`mvn dependency:tree` e `mvn dependency:analyze`",
      "Spotless ou Checkstyle, SpotBugs e JaCoCo",
      "Dependabot, Renovate ou OWASP Dependency-Check",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Maven: guia de início",
        url: "https://maven.apache.org/guides/getting-started/index.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Maven: mecanismo de dependências",
        url: "https://maven.apache.org/guides/introduction/introduction-to-dependency-mechanism.html",
        free: true,
        lang: "en",
        note: "Escopos, transitivas, mediação de versões e BOM.",
      },
      {
        kind: "documentacao",
        title: "Gradle: guia do usuário",
        url: "https://docs.gradle.org/current/userguide/userguide.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Versionamento semântico",
        url: "https://semver.org/lang/pt-BR/",
        free: true,
        lang: "pt-BR",
      },
    ],
    ai: {
      strategy:
        "Dê à IA a árvore de dependências real e a mensagem completa, não só o nome da biblioteca. Ela inventa coordenadas e versões com facilidade: confira cada uma no repositório central antes de adicionar. Pergunte sempre se a dependência é mesmo necessária.",
      prompt:
        "Atue como engenheiro de build Java. Ferramenta: [Maven ou Gradle, versão]. JDK: [versão]. Erro:\n\n```text\n[cole a mensagem completa]\n```\n\nÁrvore de dependências do módulo:\n\n```text\n[cole aqui]\n```\n\nTarefa: encontre a causa e proponha a menor mudança. Regras: (1) diga quais versões do mesmo artefato competem, por qual caminho cada uma entra e qual a ferramenta escolheu e por quê; (2) prefira alinhar por BOM ou por gerenciamento de versões a excluir às cegas; (3) não invente coordenadas: se não tiver certeza de que uma versão existe, diga para eu conferir no repositório central; (4) mostre o comando que comprova a versão final resolvida; (5) avise se a mudança pode quebrar código que usa a API antiga e como eu detectaria isso.",
    },
    challenge:
      "Crie um projeto com dois módulos, um de domínio sem dependência externa e um de aplicação que usa o primeiro, com wrapper no repositório. Provoque um conflito de versões adicionando duas bibliotecas que trazem versões diferentes da mesma dependência, mostre a árvore antes e depois da correção e explique a escolha. Configure formatação, testes e cobertura para que o build falhe quando forem violados. Entregue o repositório e prove com um clone limpo que um único comando compila, testa e empacota.",
    mastery: [
      "Compila, testa e empacota o projeto num clone limpo com um comando.",
      "Descobre de onde veio uma dependência transitiva e a substitui com segurança.",
      "Explica em que fase cada verificação roda e por que ela está ali.",
      "Justifica a escolha entre Maven e Gradle para um projeto específico, sem torcida.",
    ],
    selfCheck: [
      {
        question: "O que acontece se `mvn package` for executado: os testes rodam?",
        answer:
          "Sim. As fases são sequenciais e `package` vem depois de `test`, então todas as anteriores executam. Pular testes exige uma opção explícita, e isso deveria ser exceção consciente, não costume.",
      },
      {
        question:
          "A aplicação compila, mas em execução lança `NoSuchMethodError`. O que investigar?",
        answer:
          "Conflito de versões: o código foi compilado contra uma versão da biblioteca que tem o método e está rodando com outra que não tem. Veja a árvore de dependências, descubra quais caminhos trazem versões diferentes e alinhe numa versão compatível.",
      },
      {
        question: "Por que versionar o wrapper no repositório?",
        answer:
          "Porque ele fixa a versão da ferramenta e a baixa quando necessário. Quem clona e o servidor de integração usam a mesma versão, sem instalação manual, e uma diferença de versão deixa de ser causa de falha misteriosa.",
      },
    ],
  }),

  defineTopic("be-testes-unitarios", {
    summary:
      "Escrever testes que explicam o comportamento e falham pelo motivo certo, com JUnit, AssertJ e Mockito, usando dublês só nas fronteiras.",
    why: "Sem testes, toda mudança é uma aposta e o código velho vira território proibido. Testes ruins, porém, pioram a vida: quebram a cada refatoração, passam quando deviam falhar e repetem a implementação linha a linha. Um bom teste descreve uma regra, roda em milissegundos e aponta o defeito. Com IA gerando código, ele ganhou outro papel: é o juiz que decide o que entra.",
    subtopics: [
      {
        id: "be-testes-unitarios--anatomia",
        text: "Anatomia: preparar, executar, verificar; um comportamento por teste e nome que descreve a regra, não o método",
      },
      {
        id: "be-testes-unitarios--junit",
        text: "JUnit: ciclo de vida com `@BeforeEach`, uma instância por teste, `@Nested` para agrupar por contexto, `@DisplayName` e `assertThrows`",
      },
      {
        id: "be-testes-unitarios--parametrizados",
        text: "Testes parametrizados: `@ParameterizedTest` com `@CsvSource` e `@MethodSource` para cobrir limites sem copiar código",
      },
      {
        id: "be-testes-unitarios--assertj",
        text: "AssertJ: verificações fluentes, `extracting`, comparação recursiva, `assertThatThrownBy` e mensagens de falha que dispensam depurador",
      },
      {
        id: "be-testes-unitarios--dubles",
        text: "Dublês: diferença entre stub, mock e fake; substituir rede, relógio e banco, não objetos de valor nem a classe testada",
      },
      {
        id: "be-testes-unitarios--mockito",
        text: "Mockito: `when`, `verify`, captura de argumentos, modo estrito da extensão e o sinal de alerta quando o teste tem mais configuração que verificação",
      },
      {
        id: "be-testes-unitarios--codigo-testavel",
        text: "Código testável: dependência pelo construtor, `Clock` injetado em vez de `LocalDate.now()`, regra pura separada de entrada e saída",
      },
      {
        id: "be-testes-unitarios--tdd-e-cobertura",
        text: "TDD (teste antes) em ciclos curtos de falhar, passar e refatorar; cobertura como mapa do que não foi exercitado, não como meta, e teste de mutação para medir se as verificações pegam defeito",
      },
    ],
    tools: [
      "JUnit Jupiter, AssertJ e Mockito",
      "JaCoCo para cobertura e PIT para teste de mutação",
      "Execução contínua de testes na IDE",
      "Construtores de dados de teste escritos por você (builders com valores padrão)",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "JUnit: guia do usuário",
        url: "https://docs.junit.org/current/user-guide/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "AssertJ: documentação",
        url: "https://assertj.github.io/doc/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Mockito: site oficial",
        url: "https://site.mockito.org/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Martin Fowler: Mocks Aren't Stubs",
        url: "https://martinfowler.com/articles/mocksArentStubs.html",
        free: true,
        lang: "en",
        note: "Explica verificação de estado e de interação, e o custo de cada estilo.",
      },
    ],
    ai: {
      strategy:
        "Escreva você a lista de comportamentos e deixe a IA sugerir os que faltam. Teste gerado a partir do código tende a confirmar o que o código já faz, inclusive os defeitos. Para cada teste aceito, quebre o código de propósito e veja se ele falha; se não falhar, descarte.",
      prompt:
        "Atue como especialista em testes de Java com JUnit Jupiter, AssertJ e Mockito. Regra de negócio, em português: [descreva, com exemplos e exceções]. Assinatura da classe, sem o corpo:\n\n```java\n[cole aqui]\n```\n\nTarefa: proponha os testes antes de ver a implementação. Regras: (1) primeiro liste os comportamentos numa tabela com entrada, resultado esperado e motivo, incluindo limites e erros, e espere a minha aprovação; (2) depois escreva um teste por comportamento, com nome que descreva a regra; (3) use parametrização quando só mudarem os dados; (4) use dublê apenas para rede, banco e relógio, e diga qual e por quê; (5) para cada teste, descreva uma alteração no código de produção que deveria fazê-lo falhar; (6) se a regra que descrevi for ambígua, pergunte em vez de escolher por mim.",
    },
    challenge:
      "Pegue uma regra com exceções (por exemplo cálculo de frete com faixas de peso, região e cupom) e desenvolva com teste antes, em pelo menos dez ciclos, com um commit por ciclo. Injete `Clock` para testar a validade do cupom. Depois rode teste de mutação com o PIT, escolha três mutantes que sobreviveram e escreva o teste que os elimina. Entregue o histórico de commits, o relatório antes e depois e um parágrafo sobre um teste que você apagou por não ter valor.",
    mastery: [
      "Escreve testes cujo nome basta para entender a regra violada quando falham.",
      "Testa código que depende do tempo sem esperar nem alterar o relógio da máquina.",
      "Explica por que um caso pede stub, mock ou implementação real.",
      "Refatora a implementação sem precisar alterar os testes de comportamento.",
      "Encontra com teste de mutação uma verificação fraca e a corrige.",
    ],
    selfCheck: [
      {
        question: "Cobertura alta garante que o código está bem testado?",
        answer:
          "Não. Ela mostra que as linhas foram executadas, não que o resultado foi verificado. Um teste sem nenhuma verificação também gera cobertura. Teste de mutação responde melhor: altera o código e confere se algum teste percebe.",
      },
      {
        question: "O que há de errado em um teste que verifica cada chamada interna com `verify`?",
        answer:
          "Ele testa como o código foi escrito, não o que ele entrega. Qualquer reorganização interna quebra o teste, mesmo com comportamento igual, e um defeito no resultado pode passar. Verifique interação só quando ela é o efeito que importa, como enviar um e-mail ou publicar um evento.",
      },
      {
        question: "Por que um teste que falha às vezes é pior que não ter teste?",
        answer:
          "Porque ensina o time a ignorar falha: todos passam a executar de novo até passar, e um defeito real se esconde no ruído. Causas comuns são relógio, ordem de execução, estado compartilhado e concorrência. Isole, encontre a causa e corrija ou remova.",
      },
    ],
  }),

  defineTopic("be-codigo-limpo-solid-e-padroes", {
    summary:
      "Escrever código que outra pessoa altera sem medo: nomes, funções curtas, princípios SOLID aplicados com critério, padrões de projeto que aparecem no dia a dia e refatoração protegida por testes.",
    why: "Código é lido muito mais vezes do que escrito, e o custo real aparece na segunda mudança, não na primeira entrega. Princípios e padrões dão vocabulário para discutir desenho com o time e reconhecer o que o Spring faz por dentro. O risco oposto é tão comum quanto a bagunça: aplicar padrão em tudo e criar camadas que ninguém precisava. O ponto é saber quando.",
    subtopics: [
      {
        id: "be-codigo-limpo-solid-e-padroes--nomes-e-funcoes",
        text: "Nomes e funções: revelar intenção, um nível de abstração por método, poucos parâmetros e comentário que explica o porquê, não o que a linha já diz",
      },
      {
        id: "be-codigo-limpo-solid-e-padroes--responsabilidade-e-coesao",
        text: "Responsabilidade única como coesão: agrupar o que muda pelo mesmo motivo; sinais de classe que faz demais",
      },
      {
        id: "be-codigo-limpo-solid-e-padroes--solid-na-pratica",
        text: "SOLID na prática: aberto para extensão com nova implementação, substituição sem surpresa, interfaces pequenas e inversão de dependência (o domínio define o contrato, a infraestrutura implementa)",
      },
      {
        id: "be-codigo-limpo-solid-e-padroes--padroes-de-criacao",
        text: "Padrões de criação: método de fábrica com nome, Builder para muitos campos opcionais e por que o Singleton escrito à mão atrapalha testes",
      },
      {
        id: "be-codigo-limpo-solid-e-padroes--padroes-de-comportamento",
        text: "Strategy para variar regra, Template Method, Observer com eventos e Chain of Responsibility, que é a ideia por trás da cadeia de filtros web",
      },
      {
        id: "be-codigo-limpo-solid-e-padroes--padroes-estruturais",
        text: "Adapter para isolar biblioteca externa, Decorator para acrescentar comportamento e Proxy, base das transações e do cache declarativos no Spring",
      },
      {
        id: "be-codigo-limpo-solid-e-padroes--refatoracao",
        text: "Refatoração: mudar a estrutura sem mudar o comportamento, em passos pequenos e com testes verdes; catálogo de maus cheiros e a refatoração indicada para cada um",
      },
      {
        id: "be-codigo-limpo-solid-e-padroes--simplicidade",
        text: "Simplicidade: não construir para um futuro imaginado, tolerar repetição até o padrão ficar claro e desconfiar de abstração com uma única implementação",
      },
    ],
    tools: [
      "Refatorações automáticas da IDE (renomear, extrair, mover)",
      "SonarQube Community Build ou SpotBugs para apontar problemas",
      "ArchUnit para transformar regra de arquitetura em teste",
      "Spotless para acabar com discussão de formatação",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Catálogo de refatorações",
        url: "https://refactoring.com/catalog/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Martin Fowler: Code Smell",
        url: "https://martinfowler.com/bliki/CodeSmell.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Martin Fowler: as regras de design simples de Kent Beck",
        url: "https://martinfowler.com/bliki/BeckDesignRules.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Google Java Style Guide",
        url: "https://google.github.io/styleguide/javaguide.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça crítica antes de reescrita e um passo por vez, com testes rodando entre eles. A IA tende a exagerar em camadas, interfaces e padrões; exija que cada abstração venha com a mudança concreta que ela facilita e rejeite a que não tiver uma.",
      prompt:
        "Atue como revisor de código sênior, avesso a excesso de abstração. Código:\n\n```java\n[cole a classe]\n```\n\nContexto: o que ela faz [descreva], o que costuma mudar nela [descreva], testes existentes [sim, não, quais]. Tarefa: revise e planeje a refatoração. Regras: (1) liste no máximo 5 problemas em ordem de impacto, cada um com a linha e o prejuízo concreto numa mudança futura; (2) para cada um, dê o nome da refatoração do catálogo de Martin Fowler e o passo a passo; (3) só sugira padrão de projeto se disser qual variação real ele absorve; (4) diga também o que está bom e não deve ser mexido; (5) se faltarem testes, comece por eles; (6) não altere comportamento: se encontrar um defeito, relate separado.",
    },
    challenge:
      "Escolha um código seu de pelo menos 200 linhas ou um repositório de exercício de refatoração. Escreva testes que descrevam o comportamento atual e refatore em pelo menos dez commits, cada um com o nome da refatoração aplicada e os testes verdes. Substitua uma cadeia de condicionais por Strategy e isole uma biblioteca externa com Adapter. No fim, escreva uma página: o que ficou mais fácil de mudar, medindo quantos arquivos uma nova regra toca antes e depois, e uma abstração que você decidiu não criar.",
    mastery: [
      "Nomeia o problema de um trecho e a refatoração indicada, sem dizer apenas que está feio.",
      "Refatora em passos pequenos, com testes verdes em cada commit.",
      "Reconhece Proxy, Strategy e Chain of Responsibility em recursos do Spring.",
      "Argumenta contra uma abstração desnecessária usando o custo de mantê-la.",
    ],
    selfCheck: [
      {
        question: "O que o princípio da inversão de dependência inverte?",
        answer:
          "A direção da dependência no código. Em vez de a regra de negócio depender do banco ou do cliente HTTP, ela define a interface de que precisa, e a infraestrutura implementa. Em execução, a regra ainda chama o banco, mas o código dela não o conhece, o que permite testar e trocar.",
      },
      {
        question: "Duas partes do sistema têm um trecho igual. Devo sempre extrair?",
        answer:
          "Só se representam a mesma regra e mudam pelo mesmo motivo. Código parecido por coincidência, quando unido, cria um acoplamento: a mudança de um lado quebra o outro ou enche o método comum de parâmetros. Repetição é mais barata que a abstração errada.",
      },
      {
        question: "Refatorar e corrigir um defeito podem ir no mesmo commit?",
        answer:
          "É melhor separar. Refatorar preserva o comportamento e corrigir o altera. Misturados, quem revisa não sabe qual diferença é intencional, e reverter a correção desfaz também a limpeza.",
      },
    ],
  }),

  defineTopic("be-arquivos-datas-e-serializacao", {
    summary:
      "Entrada e saída sem susto: arquivos com `java.nio.file`, datas e fusos com `java.time` e JSON com Jackson, incluindo os riscos de segurança de desserializar dado não confiável.",
    why: "Sistemas trocam dados o tempo todo, e é na fronteira que os defeitos moram: arquivo lido com codificação errada, data gravada sem fuso que muda de dia, campo novo no JSON que derruba o cliente. São problemas que aparecem no fechamento do mês ou quando um servidor muda de região. Saber representar tempo e formato corretamente evita correção de dados em massa depois.",
    subtopics: [
      {
        id: "be-arquivos-datas-e-serializacao--caminhos-e-arquivos",
        text: "Arquivos com `Path` e `Files`: ler tudo ou linha a linha com `Files.lines` (que precisa ser fechada), criar pastas, escrever em arquivo temporário e mover de forma atômica",
      },
      {
        id: "be-arquivos-datas-e-serializacao--codificacao",
        text: "Codificação de texto: UTF-8 é o padrão da plataforma desde o Java 18; declarar explicitamente ao ler arquivo de terceiros e reconhecer acento corrompido",
      },
      {
        id: "be-arquivos-datas-e-serializacao--tipos-de-data",
        text: "Tipos de `java.time`: `Instant` para o momento exato, `LocalDate` para data de calendário (vencimento, nascimento), `ZonedDateTime` para compromisso em um lugar, `Duration` e `Period`",
      },
      {
        id: "be-arquivos-datas-e-serializacao--fusos-e-persistencia",
        text: "Fusos: guardar instante em UTC e converter na exibição; usar região como `America/Sao_Paulo`, não deslocamento fixo; `Date` e `Calendar` só em código legado",
      },
      {
        id: "be-arquivos-datas-e-serializacao--json-com-jackson",
        text: "JSON com Jackson: `ObjectMapper` ou `JsonMapper` reutilizado, records como DTO, nomes de campo, campos desconhecidos, valores ausentes e datas em ISO 8601; diferença de pacotes entre as versões 2 e 3",
      },
      {
        id: "be-arquivos-datas-e-serializacao--contratos-e-evolucao",
        text: "Contrato que evolui: acrescentar campo opcional é compatível, renomear ou mudar o tipo quebra; DTO separado da entidade para não expor o banco",
      },
      {
        id: "be-arquivos-datas-e-serializacao--volumes-grandes",
        text: "Volumes grandes: processar em fluxo em vez de carregar tudo na memória, tanto em arquivo quanto em JSON",
      },
      {
        id: "be-arquivos-datas-e-serializacao--desserializacao-segura",
        text: "Segurança: não usar serialização nativa do Java com dado externo, não ativar tipagem polimórfica aberta no Jackson, limitar tamanho e validar caminho recebido contra `../`",
      },
    ],
    tools: [
      "`java.nio.file` e `java.time`, já na biblioteca padrão",
      "Jackson para JSON e CSV",
      "`jq` para inspecionar JSON no terminal",
      "JUnit com `@TempDir` para testar arquivos",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "dev.java: API de data e hora",
        url: "https://dev.java/learn/date-time/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "API do Java: java.nio.file.Files",
        url: "https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/nio/file/Files.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Spring Boot: JSON e Jackson",
        url: "https://docs.spring.io/spring-boot/reference/features/json.html",
        free: true,
        lang: "en",
        note: "Mostra qual versão do Jackson é a preferida e como configurá-la.",
      },
      {
        kind: "documentacao",
        title: "OWASP: desserialização segura",
        url: "https://cheatsheetseries.owasp.org/cheatsheets/Deserialization_Cheat_Sheet.html",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "RFC 3339: data e hora na internet",
        url: "https://www.rfc-editor.org/rfc/rfc3339",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para levantar casos esquisitos de data, fuso e codificação, que são fáceis de esquecer. Diga a versão do Jackson, porque pacotes e padrões mudaram entre a 2 e a 3 e ela mistura as duas. Todo exemplo de data deve virar teste com `Clock` fixo e fuso explícito.",
      prompt:
        "Atue como engenheiro Java que já corrigiu muitos defeitos de data. Cenário: [descreva, por exemplo cobrança mensal no dia do vencimento para clientes em fusos diferentes]. JDK [versão], Jackson [versão]. Tarefa: revise o meu desenho. Campos que pretendo guardar e trocar em JSON:\n\n```text\n[nome, tipo e exemplo de valor]\n```\n\nRegras: (1) para cada campo, diga se é um instante, uma data de calendário ou um horário em um lugar, e escolha o tipo de `java.time`, o tipo no PostgreSQL e o formato no JSON; (2) liste os casos que quebram: fim de mês, ano bissexto, mudança de fuso, servidor em UTC; (3) escreva um teste JUnit para cada um, com `Clock` fixo e fuso explícito; (4) não use `java.util.Date`; (5) se a decisão depender de regra de negócio, pergunte em vez de escolher.",
    },
    challenge:
      "Escreva um conversor que lê um CSV de lançamentos com datas em formato brasileiro e codificação ISO-8859-1 e gera um JSON com datas em ISO 8601, processando linha a linha para suportar arquivo de centenas de megabytes. Escreva o resultado num arquivo temporário e só troque o definitivo no fim. Teste com acentos, linha malformada, 29 de fevereiro e um instante perto da meia-noite visto em dois fusos. Meça a memória com um arquivo grande e registre o resultado.",
    mastery: [
      "Escolhe entre `Instant`, `LocalDate` e `ZonedDateTime` para um caso real e explica o risco da escolha errada.",
      "Processa um arquivo maior que a memória disponível sem erro.",
      "Evolui um JSON sem quebrar quem já consome a versão anterior.",
      "Identifica um ponto de desserialização insegura e propõe a correção.",
    ],
    selfCheck: [
      {
        question: "Por que não guardar data de nascimento como `Instant`?",
        answer:
          "Porque nascimento é uma data de calendário, não um momento no tempo. Convertida para instante com um fuso e lida em outro, ela pode voltar um dia. `LocalDate` representa exatamente o que se quer: ano, mês e dia, sem fuso.",
      },
      {
        question: "Um parceiro adicionou um campo no JSON e seu sistema quebrou. Como evitar?",
        answer:
          "Configurando o leitor para ignorar campos desconhecidos nas integrações, já que acrescentar campo é uma evolução compatível. Mantenha um DTO só com o que você usa e um teste com um campo extra. Rejeitar o desconhecido faz sentido apenas onde o contrato é seu e estrito.",
      },
      {
        question: "Qual é o perigo da serialização nativa do Java com dado externo?",
        answer:
          "Ao ler o fluxo com `ObjectInputStream`, a JVM reconstrói objetos dos tipos indicados pelos próprios dados. Classes presentes no classpath podem ser encadeadas para executar ações durante essa reconstrução. A defesa é não usar esse formato com dado não confiável e preferir JSON com tipos fixos.",
      },
    ],
  }),

  defineTopic("be-concorrencia-e-virtual-threads", {
    summary:
      "Fazer várias coisas ao mesmo tempo sem corromper dados: condição de corrida, sincronização, executores, `CompletableFuture`, virtual threads e como provar que o código está correto.",
    why: "Um servidor atende muitas requisições ao mesmo tempo, então todo back-end é concorrente, queira ou não. Defeito de concorrência não aparece no teste local, some quando você liga o depurador e surge em produção como saldo errado. Virtual threads tornaram barato esperar por rede e banco, mas não resolvem estado compartilhado nem aumentam o número de conexões disponíveis. Saber essa diferença evita trocar um problema por outro.",
    subtopics: [
      {
        id: "be-concorrencia-e-virtual-threads--condicao-de-corrida",
        text: "Condição de corrida: `contador++` são três passos; ler, decidir e gravar sem proteção perde atualizações; confinar ou tornar imutável é melhor que sincronizar",
      },
      {
        id: "be-concorrencia-e-virtual-threads--visibilidade-e-memoria",
        text: "Visibilidade: sem uma relação de ordem (happens-before), uma thread pode não ver o que a outra escreveu; o que `volatile` garante e o que não garante",
      },
      {
        id: "be-concorrencia-e-virtual-threads--locks-e-atomicos",
        text: "`synchronized`, `ReentrantLock`, `AtomicInteger`, `LongAdder` e coleções concorrentes: `ConcurrentHashMap.compute` é atômico por chave, duas chamadas separadas não são",
      },
      {
        id: "be-concorrencia-e-virtual-threads--deadlock",
        text: "Deadlock, espera infinita e contenção: ordem fixa ao adquirir travas, tempo limite com `tryLock` e leitura de um despejo de threads com `jcmd`",
      },
      {
        id: "be-concorrencia-e-virtual-threads--executores",
        text: "Executores: fila, tamanho do pool para processamento e para espera, fila sem limite que esgota a memória, encerramento com `close` ou `shutdown`",
      },
      {
        id: "be-concorrencia-e-virtual-threads--completablefuture",
        text: "`CompletableFuture`: compor chamadas independentes, tratar erro e tempo limite, informar o executor e evitar bloquear o pool comum",
      },
      {
        id: "be-concorrencia-e-virtual-threads--virtual-threads",
        text: "Virtual threads (definitivas desde o Java 21): uma por tarefa com `Executors.newVirtualThreadPerTaskExecutor()`, sem pool; ideais para espera, sem ganho em cálculo puro",
      },
      {
        id: "be-concorrencia-e-virtual-threads--limites-das-virtual-threads",
        text: "Limites: a vazão passa a ser a do banco e das APIs, então use `Semaphore` ou o pool de conexões; `synchronized` deixou de prender a thread portadora no Java 24, código nativo ainda prende",
      },
      {
        id: "be-concorrencia-e-virtual-threads--concorrencia-estruturada",
        text: "Concorrência estruturada: tratar subtarefas como uma unidade que termina junta; a API está em prévia até o Java 27, e o JEP 543 propõe a versão definitiva para o Java 28, então confira o estado no JEP antes de usar em produção; `ScopedValue` ficou definitivo no Java 25",
      },
    ],
    tools: [
      "`jcmd <pid> Thread.print` e `Thread.dump_to_file`, que inclui virtual threads",
      "JFR (gravador de eventos do JDK) para ver bloqueios",
      "jcstress, a ferramenta do OpenJDK para testar concorrência",
      "Awaitility para testes assíncronos sem `Thread.sleep`",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Oracle: virtual threads (guia da biblioteca padrão)",
        url: "https://docs.oracle.com/en/java/javase/25/core/virtual-threads.html",
        free: true,
        lang: "en",
        note: "Inclui o guia de adoção: não usar pool, limitar com semáforo.",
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
        title: "JEP 491: sincronizar virtual threads sem prender a portadora",
        url: "https://openjdk.org/jeps/491",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "API do Java: java.util.concurrent",
        url: "https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/package-summary.html",
        free: true,
        lang: "en",
        note: "A descrição do pacote resume as garantias de consistência de memória.",
      },
      {
        kind: "especificacao",
        title: "JEP 533: concorrência estruturada (prévia)",
        url: "https://openjdk.org/jeps/533",
        free: true,
        lang: "en",
        note: "Prévia do Java 27. A sucessora é o JEP 543: veja no topo dela o estado e a versão.",
      },
    ],
    ai: {
      strategy:
        "Peça que a IA descreva a intercalação exata que quebra o código, passo a passo por thread, em vez de aceitar um seguro ou inseguro. Ela erra ao garantir segurança por usar coleção concorrente. Confirme com teste de estresse e com a documentação da classe.",
      prompt:
        "Atue como especialista em concorrência na JVM. JDK [versão]. Código usado por várias threads:\n\n```java\n[cole aqui]\n```\n\nTarefa: analise a correção. Regras: (1) liste o estado compartilhado e quem o lê e o altera; (2) para cada risco, mostre uma tabela com os passos de duas threads na ordem que produz o erro; se não conseguir montar uma, diga que não encontrou; (3) separe problema de atomicidade, de visibilidade e de deadlock; (4) proponha a correção mais simples, preferindo eliminar o compartilhamento ou usar imutabilidade antes de trava; (5) diga se virtual threads ajudariam aqui e qual seria o próximo gargalo; (6) escreva um teste de estresse que falhe com frequência antes da correção; (7) não use API em prévia sem avisar.",
    },
    challenge:
      "Escreva uma conta com saque e depósito sem proteção e um teste com muitas tarefas simultâneas que mostre saldo errado. Corrija de três jeitos: `synchronized`, atômico e confinamento. Depois crie um agregador que consulta três serviços simulados com atraso e combina as respostas com tempo limite, em duas versões: pool fixo e virtual threads com `Semaphore`. Meça com 100 e com 5 mil tarefas. Por fim, provoque um deadlock, capture o despejo de threads com `jcmd` e marque as linhas que o identificam. Entregue código, medições e a análise.",
    mastery: [
      "Escreve um teste que reproduz uma condição de corrida e mostra a correção funcionando.",
      "Localiza um deadlock num despejo de threads e aponta as duas travas envolvidas.",
      "Decide entre pool fixo e virtual threads pelo tipo de trabalho e diz qual recurso vira gargalo.",
      "Explica por que `volatile` não corrige `contador++`.",
      "Define tempo limite e cancelamento para um conjunto de chamadas simultâneas.",
    ],
    selfCheck: [
      {
        question: "Virtual threads deixam o código mais rápido?",
        answer:
          "Elas aumentam a quantidade de tarefas simultâneas que passam o tempo esperando, não a velocidade de cada uma. Uma consulta de 50 ms continua com 50 ms. Em cálculo puro, o limite segue sendo o número de núcleos e não há ganho.",
      },
      {
        question:
          "Usar `ConcurrentHashMap` torna seguro `if (!mapa.containsKey(k)) mapa.put(k, v)`?",
        answer:
          "Não. Cada chamada é segura sozinha, mas entre uma e outra outra thread pode inserir. É a mesma corrida de ler, decidir e gravar. Use `putIfAbsent` ou `computeIfAbsent`, que fazem a verificação e a gravação de forma atômica para a chave.",
      },
      {
        question: "Por que não criar um pool de virtual threads para limitar conexões ao banco?",
        answer:
          "Porque virtual threads são baratas e feitas para uma por tarefa; guardá-las em pool não economiza nada. Se o objetivo é limitar acesso a um recurso, limite o recurso: o pool de conexões já faz isso, e para outros casos use um `Semaphore`.",
      },
    ],
  }),

  defineTopic("be-jvm-memoria-e-gc", {
    summary:
      "O que a JVM faz enquanto seu código roda: áreas de memória, coleta de lixo, compilação durante a execução e as ferramentas para descobrir vazamento, pausa e gargalo com evidência.",
    why: "Aplicação Java em contêiner que morre sem mensagem, pausa que dobra o tempo de resposta, memória que só cresce: sem entender a JVM, a reação é aumentar memória e reiniciar. Com um log de coleta e um perfil de execução, a causa costuma aparecer em minutos. Esse conhecimento separa quem opera por superstição de quem mede, conclui e altera uma coisa por vez.",
    subtopics: [
      {
        id: "be-jvm-memoria-e-gc--areas-de-memoria",
        text: "Áreas de memória: heap, pilha de cada thread, metaspace e memória nativa; por que o processo ocupa mais que o tamanho do heap",
      },
      {
        id: "be-jvm-memoria-e-gc--alocacao-e-geracoes",
        text: "Alocação e gerações: a maioria dos objetos morre cedo, coleta da região jovem, promoção e custo de reter objetos por tempo médio",
      },
      {
        id: "be-jvm-memoria-e-gc--coletores",
        text: "Coletores: G1 como padrão equilibrado, ZGC para pausas muito curtas, Parallel para vazão e Serial para ambientes mínimos. Até o Java 26, com menos de 2 processadores ou menos de 1792 MB a JVM escolhe o Serial sozinha; o G1 vale em todo ambiente a partir do Java 27. Escolher por objetivo, não por moda",
      },
      {
        id: "be-jvm-memoria-e-gc--log-de-gc",
        text: "Log de coleta com `-Xlog:gc*`: frequência, duração das pausas, ocupação depois da coleta e o sinal de vazamento quando essa linha só sobe",
      },
      {
        id: "be-jvm-memoria-e-gc--vazamentos",
        text: "Vazamentos em Java: cache sem limite, coleção estática, `ThreadLocal` esquecido, listener não removido; despejo do heap e análise de quem segura o objeto",
      },
      {
        id: "be-jvm-memoria-e-gc--jit-e-aquecimento",
        text: "JIT (compilação durante a execução): interpretação, níveis de otimização, aquecimento e por que medir a primeira execução engana",
      },
      {
        id: "be-jvm-memoria-e-gc--profiling",
        text: "Perfil de CPU e de alocação: JFR com baixo impacto, JDK Mission Control, gráfico de chamas e como ler o que ocupa o tempo",
      },
      {
        id: "be-jvm-memoria-e-gc--jvm-em-conteiner",
        text: "JVM em contêiner: ela enxerga os limites, `-XX:MaxRAMPercentage`, folga para memória nativa e diferença entre `OutOfMemoryError` e processo morto pelo sistema operacional; em contêiner pequeno, veja com `-Xlog:gc` qual coletor foi escolhido e fixe-o de propósito",
      },
    ],
    tools: [
      "`jcmd` (`GC.heap_info`, `GC.class_histogram`, `GC.heap_dump`, `JFR.start`)",
      "JDK Flight Recorder e JDK Mission Control",
      "Eclipse Memory Analyzer para despejo do heap",
      "async-profiler para gráfico de chamas",
      "JMH para microbenchmark confiável",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Oracle: guia de ajuste do coletor de lixo do HotSpot",
        url: "https://docs.oracle.com/en/java/javase/25/gctuning/introduction-garbage-collection-tuning.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "dev.java: JDK Flight Recorder",
        url: "https://dev.java/learn/jvm/monitoring-troubleshooting/jfr/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Manual do jcmd",
        url: "https://docs.oracle.com/en/java/javase/25/docs/specs/man/jcmd.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Oracle: guia de diagnóstico do Java",
        url: "https://docs.oracle.com/en/java/javase/25/troubleshoot/",
        free: true,
        lang: "en",
        note: "Vazamentos, travamentos e quais ferramentas usar em cada caso.",
      },
    ],
    ai: {
      strategy:
        "Leve evidência: trecho do log de coleta, histograma de classes, resumo do JFR. Sem isso a IA receita uma lista de opções da JVM que ninguém mediu. Rejeite ajuste que não venha com a métrica que deve mudar e com o experimento que o comprova. Remova dados pessoais: um despejo do heap contém tudo o que estava na memória.",
      prompt:
        "Atue como engenheiro de performance da JVM. JDK [versão], coletor [nome], limite de memória do contêiner [valor], tamanho do heap [valor]. Sintoma: [descreva com números e horário]. Evidências:\n\n```text\n[trecho do log de GC, histograma de classes ou resumo do JFR]\n```\n\nTarefa: diagnostique. Regras: (1) diga o que cada evidência mostra e cite a linha; (2) liste hipóteses separando vazamento, heap pequeno, alocação excessiva e gargalo fora da JVM; (3) para cada uma, diga qual medição a confirma ou descarta e o comando exato do `jcmd`; (4) só sugira opção da JVM depois da causa provável, uma por vez, com a métrica que deve melhorar e como voltar atrás; (5) prefira corrigir o código a ajustar o coletor; (6) se as evidências não bastarem, diga o que coletar.",
    },
    challenge:
      "Escreva uma aplicação com três problemas de propósito: um cache que cresce sem limite, um método que aloca muito texto por requisição e um laço que consome CPU. Rode com heap pequeno e `-Xlog:gc*`, grave um JFR e tire um despejo do heap. Sem olhar o código, como se fosse de outra pessoa, escreva o diagnóstico de cada um apontando a evidência. Corrija um por vez e mostre a mesma medição depois. Entregue os comandos, os trechos dos registros e a comparação.",
    mastery: [
      "Distingue vazamento de heap pequeno olhando a ocupação depois das coletas.",
      "Encontra num despejo do heap o objeto que impede outros de serem coletados.",
      "Lê um gráfico de chamas e aponta o método que consome CPU.",
      "Define a memória de um contêiner Java deixando folga e explica para quê.",
    ],
    selfCheck: [
      {
        question: "Java tem coletor de lixo. Como pode haver vazamento de memória?",
        answer:
          "O coletor libera apenas o que ninguém mais alcança. Se uma coleção estática, um cache sem limite ou um `ThreadLocal` continua apontando para objetos que não serão mais usados, eles permanecem vivos. O vazamento é uma referência esquecida, não memória perdida.",
      },
      {
        question: "O contêiner foi encerrado e não há `OutOfMemoryError` no log. O que pode ser?",
        answer:
          "O sistema operacional pode ter matado o processo por ultrapassar o limite do contêiner. A JVM usa memória além do heap: metaspace, pilhas, código compilado e buffers nativos. Se o heap ocupa quase todo o limite, não sobra espaço. Reduza a fração do heap ou aumente o limite, e confirme o motivo do encerramento na plataforma.",
      },
      {
        question: "Por que medir com `System.nanoTime()` em volta de um método costuma enganar?",
        answer:
          "Porque as primeiras execuções são interpretadas, o JIT otimiza durante a medição e pode até eliminar um cálculo cujo resultado não é usado. O JMH cuida de aquecimento, repetição e desse tipo de eliminação. Para a aplicação inteira, prefira um perfil sob carga realista.",
      },
    ],
  }),
];
