import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const BE_FASE_01: Topic[] = [
  defineTopic("be-ambiente-java-e-jvm", {
    summary:
      "Instalar o JDK certo, entender o que acontece entre o arquivo `.java` e o programa rodando, configurar a IDE e aprender a depurar desde o primeiro dia.",
    why: "Muita gente perde os primeiros dias brigando com versão errada, `JAVA_HOME` apontando para outro lugar e botão da IDE que ninguém explicou. Entender a sequência compilar, gerar bytecode e executar na JVM elimina essa névoa e explica mensagens que voltam por toda a carreira. Quem aprende o depurador cedo investiga; quem não aprende espalha impressão no código e torce.",
    subtopics: [
      {
        id: "be-ambiente-java-e-jvm--jdk-jre-e-jvm",
        text: "JDK, JRE e JVM: kit de desenvolvimento, ambiente de execução e máquina virtual; o que cada um contém e por que você instala o JDK",
      },
      {
        id: "be-ambiente-java-e-jvm--distribuicoes-e-lts",
        text: "Distribuições do OpenJDK (Temurin, Oracle, Corretto e outras), ciclo de uma versão a cada seis meses, versões LTS e como ler a política de suporte do fornecedor",
      },
      {
        id: "be-ambiente-java-e-jvm--instalacao-e-variaveis",
        text: "Instalação e troca de versão: `JAVA_HOME`, `PATH`, `java -version`, `javac -version` e gerenciador de versões como o SDKMAN!",
      },
      {
        id: "be-ambiente-java-e-jvm--do-fonte-ao-bytecode",
        text: "Do fonte ao bytecode: `javac` gera `.class`, `java` executa, `javap -c` mostra as instruções; por que o mesmo `.class` roda em sistemas diferentes",
      },
      {
        id: "be-ambiente-java-e-jvm--primeiro-programa",
        text: "Primeiro programa: `public static void main(String[] args)`, execução direta de um arquivo com `java Main.java` (desde o Java 11) e a forma compacta com `void main()` (definitiva no Java 25)",
      },
      {
        id: "be-ambiente-java-e-jvm--pacotes-e-classpath",
        text: "Pacotes, estrutura de pastas e classpath: onde a JVM procura classes e como ler `ClassNotFoundException` e `NoClassDefFoundError`",
      },
      {
        id: "be-ambiente-java-e-jvm--ide-e-depurador",
        text: "IDE e depurador: ponto de parada, execução passo a passo, inspeção de variáveis, ponto de parada condicional e avaliação de expressão",
      },
      {
        id: "be-ambiente-java-e-jvm--jshell",
        text: "JShell: testar expressões, métodos e APIs sem criar projeto, e quando ele é mais rápido que a IDE",
      },
    ],
    tools: [
      "JDK de uma versão LTS vigente (por exemplo Eclipse Temurin)",
      "IntelliJ IDEA ou VS Code com as extensões de Java",
      "SDKMAN! ou o gerenciador de pacotes do sistema para alternar versões",
      "`javac`, `java`, `javap` e `jshell`, que já vêm no JDK",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "dev.java: começando com Java",
        url: "https://dev.java/learn/getting-started/",
        free: true,
        lang: "en",
      },
      {
        kind: "ferramenta",
        title: "Eclipse Temurin: downloads do OpenJDK",
        url: "https://adoptium.net/temurin/releases/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "IntelliJ IDEA: depurar código",
        url: "https://www.jetbrains.com/help/idea/debugging-code.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Manual do JShell",
        url: "https://docs.oracle.com/en/java/javase/25/docs/specs/man/jshell.html",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "JEP 512: arquivos-fonte compactos e método main de instância",
        url: "https://openjdk.org/jeps/512",
        free: true,
        lang: "en",
        note: "Mostra a forma curta de escrever um programa e em que versão ela virou definitiva.",
      },
    ],
    ai: {
      strategy:
        "Use a IA para traduzir mensagens de erro de instalação e compilação, sempre informando sistema, versão do JDK e saída exata. Confirme a versão com os comandos do próprio JDK: a IA costuma sugerir passos de versões antigas ou caminhos que não existem no seu sistema.",
      prompt:
        "Atue como instrutor de Java para quem acabou de instalar o ambiente. Sistema: [Linux, macOS ou Windows com ou sem WSL]. Saídas de `java -version`, `javac -version` e `echo $JAVA_HOME`:\n\n```text\n[cole aqui]\n```\n\nProblema: [mensagem exata ou comportamento]. Tarefa: explique o que essas saídas dizem sobre o meu ambiente e encontre a causa. Regras: (1) diga se `java` e `javac` vêm da mesma instalação; (2) explique em uma frase o papel de JDK, JVM e classpath neste erro; (3) dê a correção para o meu sistema e um comando que comprove que funcionou; (4) se mais de uma versão estiver instalada, mostre como escolher uma sem remover as outras; (5) se faltar informação, pergunte em vez de supor.",
    },
    challenge:
      "Escreva um programa que receba nomes pela linha de comando e imprima uma saudação para cada um. Rode de três jeitos: compilando com `javac` e executando o `.class`, executando o `.java` direto e pela IDE. Use `javap -c` no arquivo compilado e identifique a chamada que imprime o texto. Depois provoque um `ClassNotFoundException` ao executar com o classpath errado, corrija e anote a causa. Entregue o código, os comandos e uma captura do depurador parado dentro do laço com as variáveis visíveis.",
    mastery: [
      "Explica o papel de `javac`, bytecode e JVM sem consultar material.",
      "Troca a versão do JDK e prova qual está em uso.",
      "Compila e executa uma classe dentro de um pacote só pelo terminal.",
      "Encontra um valor errado usando ponto de parada condicional, sem imprimir variáveis.",
    ],
    selfCheck: [
      {
        question: "Por que um `.class` compilado no Linux roda no Windows?",
        answer:
          "Porque ele contém bytecode, instruções para a JVM, não para o processador. Cada sistema tem a sua própria JVM, que interpreta e compila esse bytecode para código nativo durante a execução. O que muda entre sistemas é a JVM instalada, não o seu arquivo.",
      },
      {
        question: "O que indica o erro `UnsupportedClassVersionError`?",
        answer:
          "Que a classe foi compilada para uma versão mais nova do que a JVM que está tentando executá-la. A correção é rodar com um JDK igual ou mais novo, ou compilar para a versão alvo com `--release`. A mensagem traz os números de versão do arquivo e da JVM.",
      },
      {
        question: "Para que serve um ponto de parada condicional?",
        answer:
          "Para interromper só quando uma expressão é verdadeira, como `pedido.total() < 0`. Num laço com milhares de voltas, isso leva direto ao caso que interessa, em vez de parar em todos.",
      },
    ],
  }),

  defineTopic("be-java-sintaxe-e-tipos", {
    summary:
      "Os blocos da linguagem: tipos primitivos e referências, operadores, texto, controle de fluxo, métodos e arrays, com as armadilhas numéricas que causam defeito silencioso.",
    why: "Os primeiros defeitos sérios em Java não vêm de recurso avançado: vêm de comparar texto com `==`, guardar dinheiro em `double`, dividir inteiros sem perceber ou estourar um `int`. São erros que compilam, passam no teste feliz e aparecem com dado real. Entender tipos, valor e referência agora evita meses de comportamento inexplicável depois.",
    subtopics: [
      {
        id: "be-java-sintaxe-e-tipos--primitivos-e-limites",
        text: "Tipos primitivos e limites: `int`, `long`, `double`, `boolean`, `char`; estouro silencioso e `Math.addExact` para falhar em vez de dar a volta",
      },
      {
        id: "be-java-sintaxe-e-tipos--referencias-e-passagem-por-valor",
        text: "Referências e `null`: a variável guarda um endereço, não o objeto; Java sempre passa por valor, inclusive o valor da referência",
      },
      {
        id: "be-java-sintaxe-e-tipos--wrappers-e-igualdade",
        text: "Wrappers e igualdade: `Integer` e `int`, conversão automática, `==` compara referência e `equals` compara conteúdo; por que `==` entre `Integer` às vezes parece funcionar",
      },
      {
        id: "be-java-sintaxe-e-tipos--dinheiro-e-ponto-flutuante",
        text: "Ponto flutuante e dinheiro: `0.1 + 0.2` não é `0.3`; usar `BigDecimal` criado a partir de texto, arredondamento explícito e `compareTo` em vez de `equals`",
      },
      {
        id: "be-java-sintaxe-e-tipos--texto",
        text: "Texto: `String` é imutável, `StringBuilder` para montar em laço, blocos de texto com três aspas, `isBlank`, `strip`, `formatted` e codificação UTF-8",
      },
      {
        id: "be-java-sintaxe-e-tipos--controle-de-fluxo",
        text: "Controle de fluxo: `if`, `for`, for-each, `while`, `break`, `continue` e `switch` como expressão com seta, que devolve valor e não cai no próximo caso",
      },
      {
        id: "be-java-sintaxe-e-tipos--metodos-e-escopo",
        text: "Métodos: assinatura, sobrecarga, argumentos variáveis, escopo, `final` e retorno antecipado para reduzir aninhamento",
      },
      {
        id: "be-java-sintaxe-e-tipos--arrays-e-conversoes",
        text: "Arrays e conversões: tamanho fixo, índice fora do limite, divisão inteira, promoção automática e perda de informação ao converter com cast",
      },
      {
        id: "be-java-sintaxe-e-tipos--var-e-legibilidade",
        text: "`var` (inferência de tipo local, desde o Java 10): continua sendo tipagem estática; usar quando o lado direito deixa o tipo evidente",
      },
    ],
    tools: [
      "JShell para testar tipos e operadores em segundos",
      "IDE com inspeções ligadas (ela avisa sobre `==` em texto)",
      "Java Tutor para visualizar referências e pilha",
      "Exercism ou outra plataforma de exercícios com testes prontos",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "dev.java: fundamentos da linguagem",
        url: "https://dev.java/learn/language-basics/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Números e textos em Java",
        url: "https://dev.java/learn/language/constructs/numbers-strings/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "API do Java: BigDecimal",
        url: "https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/math/BigDecimal.html",
        free: true,
        lang: "en",
        note: "Leia a parte sobre escala, `equals` e `compareTo`.",
      },
      {
        kind: "ferramenta",
        title: "Java Tutor: execução visual",
        url: "https://pythontutor.com/java.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça previsões antes de respostas: que trechos a IA mostre código curto e você diga o que imprime. Depois rode no JShell, que é o juiz. Se a explicação dela não bater com a execução, investigue; aprender onde a IA erra em detalhe de linguagem é parte do treino.",
      prompt:
        "Atue como professor de Java criando um treino de previsão. Meu nível: [descreva]. Tarefa: gere 8 trechos de até 8 linhas, um por vez, sobre: estouro de `int`, divisão inteira, `==` entre `Integer` e entre `String`, passagem por valor de referência, `BigDecimal`, `switch` como expressão, `null` em conversão automática e escopo. Regras: (1) mostre só o código e espere a minha previsão; (2) depois da minha resposta, diga se acertei e explique a regra da linguagem em até 4 frases; (3) mande eu confirmar no JShell e, se o resultado divergir da sua explicação, reconheça e corrija; (4) no fim, resuma em quais regras errei e proponha mais 3 trechos só sobre elas.",
    },
    challenge:
      "Escreva uma calculadora de boleto: recebe valor original, taxa de juros diária e dias de atraso e devolve o total. Faça uma versão com `double` e outra com `BigDecimal` e arredondamento definido, compare em pelo menos 10 casos e registre onde divergem. Inclua validação de entrada negativa e de texto não numérico. Entregue uma tabela com os casos e um parágrafo explicando por que a versão com `double` não serve para dinheiro.",
    mastery: [
      "Prevê a saída de um trecho que altera um objeto recebido por parâmetro e explica o motivo.",
      "Escolhe entre `int`, `long`, `double` e `BigDecimal` para um dado real e justifica.",
      "Corrige uma comparação de textos feita com `==` e explica por que ela parecia funcionar.",
      "Reescreve uma cadeia de `if` como `switch` de expressão sem mudar o comportamento.",
    ],
    selfCheck: [
      {
        question: "Java passa objetos por referência?",
        answer:
          "Não. Java passa sempre por valor; no caso de objetos, o valor copiado é a referência. Por isso o método pode alterar o conteúdo do objeto que você passou, mas se ele fizer a própria variável apontar para outro objeto, a sua variável continua igual.",
      },
      {
        question: 'Por que `new BigDecimal("2.0").equals(new BigDecimal("2.00"))` devolve falso?',
        answer:
          "Porque `equals` em `BigDecimal` compara valor e escala (casas decimais), e aqui as escalas são 1 e 2. Para comparar valor numérico use `compareTo`, que devolve zero nesse caso.",
      },
      {
        question: "Por que comparar dois `Integer` com `==` às vezes dá certo e às vezes não?",
        answer:
          "Porque `==` compara referências, e a conversão automática reutiliza objetos guardados em cache para valores entre -128 e 127. Nessa faixa os dois apontam para o mesmo objeto; fora dela, normalmente são objetos diferentes. Use `equals` ou converta para `int`.",
      },
    ],
  }),

  defineTopic("be-orientacao-a-objetos", {
    summary:
      "Modelar com objetos que protegem as próprias regras: encapsulamento, interfaces, polimorfismo, composição, igualdade e imutabilidade, sem decorar definição.",
    why: "Orientação a objetos mal aprendida vira classe com vinte `getters` e `setters` e a regra de negócio espalhada em todo lugar. Aí qualquer pessoa coloca o objeto num estado inválido e ninguém sabe onde foi. Bem usada, ela concentra a regra perto do dado, permite trocar uma implementação sem tocar no resto e deixa o código testável. É também a base para entender Spring, JPA e padrões de projeto.",
    subtopics: [
      {
        id: "be-orientacao-a-objetos--classe-objeto-e-construtor",
        text: "Classe, objeto, campo, método e construtor: garantir no construtor que o objeto já nasce válido",
      },
      {
        id: "be-orientacao-a-objetos--encapsulamento-e-invariantes",
        text: "Encapsulamento e invariantes: esconder o estado e expor operações do domínio (`conta.sacar(valor)`), em vez de `setSaldo`",
      },
      {
        id: "be-orientacao-a-objetos--interfaces-e-polimorfismo",
        text: "Interfaces e polimorfismo: programar contra um contrato, trocar a implementação e eliminar cadeias de `if` por tipo",
      },
      {
        id: "be-orientacao-a-objetos--heranca-com-cuidado",
        text: "Herança: quando a relação é mesmo de subtipo, `super`, `@Override`, classe abstrata e por que herdar só para reaproveitar código amarra as classes",
      },
      {
        id: "be-orientacao-a-objetos--composicao",
        text: "Composição e delegação: montar comportamento com partes pequenas; preferir composição e usar herança quando o subtipo pode substituir o tipo base sem surpresa",
      },
      {
        id: "be-orientacao-a-objetos--equals-hashcode-tostring",
        text: "`equals`, `hashCode` e `toString`: contrato entre eles, defeito em `HashSet` quando um campo usado no cálculo muda e geração automática com records",
      },
      {
        id: "be-orientacao-a-objetos--imutabilidade",
        text: "Imutabilidade: `final`, cópia defensiva de coleções recebidas e devolvidas, operações que retornam um novo objeto",
      },
      {
        id: "be-orientacao-a-objetos--static-pacotes-e-visibilidade",
        text: "`static`, constantes, enums com comportamento e visibilidade (`private`, pacote, `protected`, `public`): expor o mínimo necessário",
      },
      {
        id: "be-orientacao-a-objetos--objetos-de-valor-e-entidades",
        text: "Entidade tem identidade que persiste; objeto de valor é definido pelo conteúdo (CPF, dinheiro, período) e valida a si mesmo",
      },
      {
        id: "be-orientacao-a-objetos--primeiro-teste-na-ide",
        text: "Primeiro teste pela IDE: no IntelliJ IDEA, crie o projeto Java com Gradle, que costuma vir com o JUnit. Em `src/test/java`, escreva `class ContaTest { @Test void sacaValorDisponivel() { var conta = new Conta(100); conta.sacar(30); assertEquals(70, conta.saldo()); } }` e rode pelo ícone ao lado do método. Para provar uma recusa, use `assertThrows(IllegalArgumentException.class, () -> conta.sacar(-1))`: depois de `() ->` vai o código que deve falhar. O porquê do build vem na Fase 2",
      },
    ],
    tools: [
      "IDE com refatorações automáticas (extrair método, extrair interface)",
      "Papel ou Mermaid para diagrama simples de classes",
      "JUnit, no projeto criado pela IDE, para testar as invariantes",
      "Checklist próprio de revisão: quem pode deixar este objeto inválido?",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "dev.java: objetos, classes, interfaces e herança",
        url: "https://dev.java/learn/oop/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "dev.java: interfaces",
        url: "https://dev.java/learn/language/oop/interfaces/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "API do Java: contrato de equals e hashCode em Object",
        url: "https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/lang/Object.html",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "MIT 6.005: construção de software",
        url: "https://ocw.mit.edu/courses/6-005-software-construction-spring-2016/",
        free: true,
        lang: "en",
        note: "Tipos abstratos, invariantes e testes, com Java.",
      },
      {
        kind: "documentacao",
        title: "IntelliJ IDEA: primeiros passos com JUnit",
        url: "https://www.jetbrains.com/help/idea/junit.html",
        free: true,
        lang: "en",
        note: "Siga a parte do Gradle; se a dependência faltar, a página mostra como incluir.",
      },
    ],
    ai: {
      strategy:
        "Modele você primeiro e peça que a IA tente quebrar o modelo: sequências de chamadas que deixam o objeto inválido, herança que não se sustenta, regra que vazou para fora. Recuse sugestões que criem interface para tudo; peça o motivo concreto de cada abstração.",
      prompt:
        "Atue como revisor de modelagem orientada a objetos. Domínio: [descreva em 5 linhas as regras, por exemplo uma conta com limite, bloqueio e estorno]. Meu código:\n\n```java\n[cole aqui]\n```\n\nTarefa: revise sem reescrever tudo. Regras: (1) liste as invariantes que o domínio exige e diga quais o código garante e quais não; (2) mostre uma sequência de chamadas públicas que leve a um estado inválido, se existir; (3) aponte cada `setter` que deveria ser uma operação do domínio e sugira o nome dela; (4) avalie se cada herança passa no teste de substituição e, se não, proponha composição; (5) não sugira interface ou padrão sem dizer que mudança provável ele facilita; (6) termine com 3 testes que eu deveria escrever primeiro.",
    },
    challenge:
      "Modele uma locadora de equipamentos: itens com preço por dia, aluguel com período, multa por atraso e bloqueio de cliente inadimplente. Não use `setters` públicos. Crie pelo menos um objeto de valor (período ou dinheiro), uma interface com duas implementações de cálculo de multa e um enum com comportamento. Escreva testes que tentem deixar os objetos inválidos e provem que não é possível. Entregue o código, um diagrama e um parágrafo sobre uma herança que você descartou e por quê.",
    mastery: [
      "Mostra que não existe sequência de chamadas públicas que deixe o objeto inválido.",
      "Troca uma implementação por outra sem alterar quem a usa.",
      "Explica por que um objeto some de um `HashSet` depois de ter um campo alterado.",
      "Decide entre herança e composição num caso concreto e defende a escolha.",
      "Separa entidade de objeto de valor num domínio novo.",
    ],
    selfCheck: [
      {
        question: "O que é encapsulamento, além de colocar campos como `private`?",
        answer:
          "É garantir que o objeto controla as próprias regras. Campos privados com `getter` e `setter` para tudo continuam expondo o estado: qualquer um pode deixá-lo inconsistente. Encapsular é oferecer operações com significado, que validam e mantêm as invariantes.",
      },
      {
        question: "Por que sobrescrever `equals` obriga a sobrescrever `hashCode`?",
        answer:
          "Porque o contrato exige que objetos iguais tenham o mesmo código de espalhamento. Coleções como `HashMap` e `HashSet` primeiro localizam o grupo pelo `hashCode` e só depois comparam com `equals`. Se dois objetos iguais tiverem códigos diferentes, a busca olha no lugar errado e não encontra.",
      },
      {
        question:
          "Um `Quadrado` que herda de `Retangulo` com `setLargura` e `setAltura` é um bom modelo?",
        answer:
          "Não com essas operações. Quem usa um `Retangulo` espera mudar a largura sem afetar a altura, e o quadrado quebra essa expectativa. O subtipo não pode substituir o tipo base sem surpresa. Tornar as formas imutáveis ou usar uma interface `Forma` com `area()` resolve.",
      },
    ],
  }),

  defineTopic("be-excecoes-e-erros", {
    summary:
      "Falhar de um jeito que ajuda: exceções verificadas e não verificadas, onde capturar, como preservar a causa, fechar recursos e ler um stack trace até a linha certa.",
    why: "Erro engolido é o defeito mais caro de investigar: o sistema continua rodando com dado errado e ninguém tem pista. No outro extremo, capturar tudo em todo lugar enche o log de ruído. Tratar bem significa falhar perto da causa, com mensagem que diz o que aconteceu e com qual dado, e decidir num ponto só o que o usuário vê.",
    subtopics: [
      {
        id: "be-excecoes-e-erros--hierarquia",
        text: "Hierarquia: `Throwable`, `Error`, `Exception` e `RuntimeException`; o que o compilador obriga a tratar e o que não obriga",
      },
      {
        id: "be-excecoes-e-erros--verificadas-ou-nao",
        text: "Verificada ou não verificada: usar a verificada quando quem chama tem o que fazer com a falha; a tendência em APIs modernas de preferir não verificadas",
      },
      {
        id: "be-excecoes-e-erros--ler-stack-trace",
        text: "Ler um stack trace: tipo, mensagem, `Caused by`, primeira linha que pertence ao seu código e as mensagens detalhadas de `NullPointerException` (criadas no Java 14 e ligadas por padrão depois), que dizem qual variável era nula",
      },
      {
        id: "be-excecoes-e-erros--preservar-a-causa",
        text: "Traduzir sem perder a causa: `throw new PedidoException(mensagem, e)`; exceção do domínio com dados úteis em vez de texto solto",
      },
      {
        id: "be-excecoes-e-erros--try-with-resources",
        text: "`try-with-resources`: fechar arquivo, conexão e stream mesmo com falha, ordem de fechamento e exceções suprimidas",
      },
      {
        id: "be-excecoes-e-erros--onde-capturar",
        text: "Onde capturar: só onde existe uma ação (tentar outra vez, compensar, responder ao usuário); nunca `catch` vazio nem captura de `Throwable` em regra de negócio",
      },
      {
        id: "be-excecoes-e-erros--falhar-cedo",
        text: "Falhar cedo: validar argumentos na entrada com `Objects.requireNonNull` e `IllegalArgumentException`; diferença para `IllegalStateException`",
      },
      {
        id: "be-excecoes-e-erros--log-uma-vez",
        text: "Registrar uma vez só, no limite do sistema, com contexto e sem dado pessoal ou senha; mensagem interna para o log, mensagem segura para o usuário",
      },
      {
        id: "be-excecoes-e-erros--resultado-ou-excecao",
        text: "Exceção ou resultado: ausência esperada vira `Optional`, regra recusada pode virar um tipo de retorno, e exceção fica para o que impede continuar",
      },
    ],
    tools: [
      "Navegação da IDE pelo stack trace e ponto de parada em exceção",
      "SLF4J como API de log e uma implementação como Logback",
      "JUnit com `assertThrows` para testar o caminho de erro",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "dev.java: exceções",
        url: "https://dev.java/learn/exceptions/",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "JEP 358: mensagens úteis em NullPointerException",
        url: "https://openjdk.org/jeps/358",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "IntelliJ IDEA: depurar código",
        url: "https://www.jetbrains.com/help/idea/debugging-code.html",
        free: true,
        lang: "en",
        note: "Inclui ponto de parada disparado por exceção.",
      },
    ],
    ai: {
      strategy:
        "Cole o stack trace inteiro, inclusive os `Caused by`, com dados sensíveis removidos, e peça hipóteses ordenadas, não uma correção imediata. Se a IA sugerir envolver o trecho em `try/catch` para o erro sumir, recuse: isso esconde o problema em vez de resolvê-lo.",
      prompt:
        "Atue como engenheiro Java experiente em diagnóstico. Stack trace completo, sem dados pessoais nem segredos:\n\n```text\n[cole aqui]\n```\n\nCódigo do método apontado:\n\n```java\n[cole aqui]\n```\n\nO que eu fazia quando ocorreu: [descreva]. Tarefa: encontre a causa raiz. Regras: (1) identifique a causa mais profunda e a primeira linha do meu código, explicando como chegou a elas; (2) separe o que o stack trace prova do que é suposição sua; (3) proponha um teste que reproduza a falha antes de qualquer correção; (4) corrija a origem, não o sintoma: não use `catch` vazio, não devolva `null` e não capture `Exception` genérica; (5) diga que informação deveria estar na mensagem da exceção para o próximo diagnóstico ser mais rápido.",
    },
    challenge:
      "Escreva um importador que lê um arquivo CSV de transações e devolve as válidas e um relatório das inválidas com número da linha e motivo. Um registro ruim não pode derrubar a importação, mas arquivo inexistente ou sem permissão precisa falhar com exceção clara e causa preservada. Use `try-with-resources` e teste com `assertThrows` os dois tipos de falha. Entregue um exemplo de arquivo com erros variados e o relatório gerado.",
    mastery: [
      "Aponta num stack trace com três `Caused by` a linha do próprio código a investigar.",
      "Justifica por que uma falha virou exceção, `Optional` ou tipo de resultado.",
      "Garante com teste que um recurso é fechado mesmo quando há erro no meio.",
      "Reconhece e corrige um `catch` que engole o erro ou perde a causa.",
    ],
    selfCheck: [
      {
        question: "O que há de errado em `catch (Exception e) { log.error(e.getMessage()); }`?",
        answer:
          "Perde o stack trace e a causa, captura até erros de programação que você não esperava e deixa o código seguir como se tivesse dado certo. O correto é capturar o tipo que você sabe tratar, passar a exceção inteira ao log quando for o ponto final e, se não houver ação, deixar subir.",
      },
      {
        question: "Quando usar `IllegalArgumentException` e quando `IllegalStateException`?",
        answer:
          "A primeira diz que o valor recebido é inválido, como um valor de saque negativo. A segunda diz que o valor pode até ser bom, mas o objeto não está em condição de executar a operação, como sacar de uma conta bloqueada. A distinção ajuda quem lê o erro a saber o que corrigir.",
      },
      {
        question: "Se o corpo do `try` e o `close` falharem, qual exceção chega a quem chamou?",
        answer:
          "Com `try-with-resources`, a do corpo, e a do `close` fica anexada a ela, acessível por `getSuppressed()`. No `finally` escrito à mão, a exceção do fechamento costuma substituir a original e esconder a causa real.",
      },
    ],
  }),

  defineTopic("be-colecoes-e-generics", {
    summary:
      "Escolher entre lista, conjunto, mapa e fila pelo que você precisa fazer com os dados, entender o custo das operações e usar generics para que o compilador proteja os tipos.",
    why: "Quase todo código de back-end é buscar, agrupar, filtrar e percorrer coleções. A escolha errada funciona com dez itens e trava com cem mil, porque uma busca linear dentro de um laço multiplica o trabalho. Generics evitam que um tipo errado apareça só em produção. Entender um `HashMap` por dentro, além de ser pergunta frequente em entrevista, explica defeitos reais com chaves que mudam.",
    subtopics: [
      {
        id: "be-colecoes-e-generics--mapa-do-framework",
        text: "Mapa do framework: `Collection`, `List`, `Set`, `Queue`, `Deque` e `Map`; declarar pela interface e instanciar a implementação",
      },
      {
        id: "be-colecoes-e-generics--listas",
        text: "Listas: `ArrayList` como padrão (acesso por índice rápido, memória contígua), por que `LinkedList` raramente compensa e o custo de inserir no começo",
      },
      {
        id: "be-colecoes-e-generics--hashmap-por-dentro",
        text: "`HashMap` por dentro: `hashCode` escolhe o balde, `equals` resolve colisão, fator de carga e redimensionamento; baldes muito cheios viram árvore",
      },
      {
        id: "be-colecoes-e-generics--ordem-e-ordenacao",
        text: "Ordem: `HashMap` não garante nenhuma, `LinkedHashMap` mantém a de inserção, `TreeMap` ordena pela chave; `Comparable` e `Comparator.comparing((Pessoa p) -> p.nome())`, com `thenComparing` para desempatar. O trecho com `->` é uma lambda: recebe `p` e devolve o nome; o tópico seguinte aprofunda",
      },
      {
        id: "be-colecoes-e-generics--conjuntos-e-filas",
        text: "Conjuntos para eliminar repetidos e testar pertinência; `ArrayDeque` como pilha e fila; `PriorityQueue` quando importa sempre o menor ou o maior",
      },
      {
        id: "be-colecoes-e-generics--operacoes-uteis-de-mapa",
        text: "Operações de mapa que evitam código repetido: `getOrDefault`, `putIfAbsent`, `computeIfAbsent` e `merge` para contar e agrupar; os dois últimos recebem uma lambda, como em `mapa.computeIfAbsent(chave, k -> new ArrayList<>())`",
      },
      {
        id: "be-colecoes-e-generics--imutaveis-e-visoes",
        text: "Imutáveis e visões: `List.of` e `List.copyOf` não aceitam alteração nem `null`; `Collections.unmodifiableList` é só uma visão da lista original",
      },
      {
        id: "be-colecoes-e-generics--iteracao-e-modificacao",
        text: "Percorrer e modificar: por que remover dentro do for-each costuma lançar `ConcurrentModificationException` (o Java não garante o aviso) e como usar `removeIf`, que recebe a condição como lambda",
      },
      {
        id: "be-colecoes-e-generics--generics",
        text: "Generics: tipos parametrizados, métodos genéricos, limite com `extends`, curingas (`? extends` para ler, `? super` para escrever) e o que se perde com o apagamento de tipos",
      },
    ],
    tools: [
      "Documentação da API de coleções aberta ao lado do editor",
      "JShell para testar ordem de iteração e igualdade",
      "Depurador da IDE com visão de coleções",
      "JMH (ferramenta oficial de microbenchmark do OpenJDK) quando for comparar custo de verdade",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "dev.java: framework de coleções",
        url: "https://dev.java/learn/api/collections-framework/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "API do Java: HashMap",
        url: "https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/HashMap.html",
        free: true,
        lang: "en",
        note: "Explica capacidade inicial, fator de carga e ausência de garantia de ordem.",
      },
      {
        kind: "documentacao",
        title: "dev.java: generics",
        url: "https://dev.java/learn/generics/",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "JEP 431: coleções sequenciadas",
        url: "https://openjdk.org/jeps/431",
        free: true,
        lang: "en",
        note: "Origem de `getFirst`, `getLast` e `reversed` (desde o Java 21).",
      },
    ],
    ai: {
      strategy:
        "Descreva as operações e o volume, não a estrutura que você já tem em mente, e peça que a IA compare opções pelo custo de cada operação. Exija que ela diga o comportamento com `null`, com repetidos e com ordem, e confirme na documentação da classe.",
      prompt:
        "Atue como especialista na API de coleções do Java. Situação: preciso guardar [descreva os dados], com cerca de [volume] itens. Operações em ordem de frequência: [por exemplo buscar por código, percorrer em ordem de chegada, remover vencidos]. Acesso por mais de uma thread: [sim ou não]. Tarefa: recomende a coleção. Regras: (1) compare pelo menos duas opções numa tabela com o custo de cada operação que listei; (2) diga o que acontece com repetidos, `null` e ordem de iteração em cada uma; (3) declare o que `equals`, `hashCode` ou `Comparable` do meu tipo precisa garantir; (4) aponte um erro comum com a opção escolhida; (5) mostre um teste JUnit que falharia se eu trocasse pela opção errada; (6) cite a página da documentação oficial que confirma cada garantia.",
    },
    challenge:
      "Implemente um índice de palavras: lê um texto grande e responde quantas vezes cada palavra aparece, quais são as 20 mais frequentes e em quais linhas cada uma ocorre. Faça duas versões da contagem, uma com `List` e busca linear e outra com `Map`, e meça o tempo com um texto pequeno e um muito maior. Escreva também uma classe usada como chave com `hashCode` baseado em campo mutável, prove com teste que ela some do mapa depois da alteração e corrija. Entregue código, medições e a explicação da diferença.",
    mastery: [
      "Escolhe a coleção de um caso novo e justifica pelo custo das operações mais frequentes.",
      "Explica o caminho de um `get` num `HashMap`, do `hashCode` ao `equals`.",
      "Corrige um `ConcurrentModificationException` sem copiar a lista sem necessidade.",
      "Escreve um método genérico com limite de tipo e explica por que ele aceita ou recusa um argumento.",
    ],
    selfCheck: [
      {
        question:
          "Qual é a diferença entre `List.of(...)` e `Collections.unmodifiableList(lista)`?",
        answer:
          "`List.of` cria uma lista própria que não muda e não aceita `null`. `unmodifiableList` devolve uma visão: você não altera por ela, mas se alguém mudar a lista original, a visão muda junto. Para proteger de verdade um dado recebido, use `List.copyOf`.",
      },
      {
        question: "Por que `List<Cachorro>` não pode ser passada onde se espera `List<Animal>`?",
        answer:
          "Porque o método poderia adicionar um `Gato` na lista, e ela deixaria de conter só cachorros. Generics são invariantes para impedir isso. Se o método só lê, declare `List<? extends Animal>`: ele passa a aceitar a lista de cachorros e o compilador impede inserções.",
      },
      {
        question:
          "Buscar por código dentro de um laço numa lista com muitos itens fica lento. Por quê?",
        answer:
          "Porque cada busca percorre a lista, e fazer isso para cada item multiplica o trabalho: o custo cresce com o quadrado do tamanho. Montar antes um `Map` por código custa uma passada e torna cada busca praticamente constante.",
      },
    ],
  }),

  defineTopic("be-lambdas-e-streams", {
    summary:
      "Passar comportamento como valor e transformar dados com Streams: filtrar, mapear, agrupar e coletar, sabendo quando um laço comum é mais claro.",
    why: "Spring, testes e bibliotecas modernas usam lambda em toda parte, então ler esse estilo é obrigatório. Streams deixam explícito o que está sendo feito com os dados, em vez de esconder a intenção em variáveis auxiliares. Usadas sem critério, viram encadeamentos ilegíveis com efeito colateral escondido. O domínio está em saber as duas coisas: escrever bem e saber parar.",
    subtopics: [
      {
        id: "be-lambdas-e-streams--interfaces-funcionais",
        text: "Interfaces funcionais: um único método abstrato; `Function`, `Predicate`, `Supplier`, `Consumer`, `BiFunction` e quando criar a sua com nome de domínio",
      },
      {
        id: "be-lambdas-e-streams--lambda-e-referencia-de-metodo",
        text: "Lambda e referência de método (`Pedido::total`): sintaxe, captura de variáveis efetivamente finais e o que `this` significa ali dentro",
      },
      {
        id: "be-lambdas-e-streams--pipeline",
        text: "Pipeline: fonte, operações intermediárias preguiçosas e uma operação terminal que dispara tudo; uma stream só pode ser usada uma vez",
      },
      {
        id: "be-lambdas-e-streams--map-filter-flatmap",
        text: "`filter`, `map`, `flatMap`, `distinct`, `sorted`, `limit` e a diferença entre transformar um item em outro e em vários",
      },
      {
        id: "be-lambdas-e-streams--reducao-e-coletores",
        text: "Redução e coletores: `toList`, `groupingBy`, `partitioningBy`, `joining`, `toMap` e a exceção quando há chave repetida sem função de junção",
      },
      {
        id: "be-lambdas-e-streams--streams-primitivas",
        text: "Streams primitivas: `IntStream`, `LongStream` e `mapToInt` para somar sem conversão; `summaryStatistics` para mínimo, máximo e média",
      },
      {
        id: "be-lambdas-e-streams--efeito-colateral-e-legibilidade",
        text: "Efeito colateral e legibilidade: não alterar lista externa dentro de `forEach`, extrair lambdas longas para métodos com nome e voltar ao laço quando ele for mais claro",
      },
      {
        id: "be-lambdas-e-streams--paralelas",
        text: "Streams paralelas: quando ajudam (muito processamento, dados na memória), quando atrapalham (entrada e saída, pouco volume) e por que medir antes",
      },
      {
        id: "be-lambdas-e-streams--gatherers",
        text: "Gatherers (definitivos desde o Java 24): operações intermediárias próprias, como janelas de itens com `Gatherers.windowFixed`",
      },
    ],
    tools: [
      "IDE com visualizador de streams no depurador",
      "JShell para montar o pipeline aos poucos",
      "JUnit para os testes; o AssertJ, que facilita verificar coleções, entra na Fase 2",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "dev.java: expressões lambda",
        url: "https://dev.java/learn/lambdas/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "dev.java: Stream API",
        url: "https://dev.java/learn/api/streams/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "API do Java: pacote java.util.stream",
        url: "https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/stream/package-summary.html",
        free: true,
        lang: "en",
        note: "A descrição do pacote explica preguiça, interferência e efeitos colaterais.",
      },
      {
        kind: "especificacao",
        title: "JEP 485: Stream Gatherers",
        url: "https://openjdk.org/jeps/485",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Peça conversões nos dois sentidos: do laço para stream e de volta, comparando clareza. A IA tende a transformar tudo em stream; exija que ela diga quando o laço é melhor. O resultado só vale depois de testes com lista vazia, repetidos e nulos.",
      prompt:
        "Atue como revisor de código Java que valoriza clareza acima de estilo. Código atual:\n\n```java\n[cole o método com laço ou com stream]\n```\n\nTarefa: avalie se deve ser stream, laço ou uma mistura. Regras: (1) descreva em uma frase o que o método faz; (2) mostre a versão alternativa e compare pela facilidade de leitura, tratamento de lista vazia e efeito colateral; (3) se houver `toMap`, diga o que acontece com chave repetida; (4) se usar `flatMap` ou `groupingBy`, explique o tipo intermediário de cada passo; (5) nenhuma lambda com mais de 3 linhas: extraia para um método com nome; (6) escreva 4 testes que valham para as duas versões; (7) termine recomendando uma e dizendo por quê.",
    },
    challenge:
      "Com uma lista de vendas (vendedor, região, produto, valor, data), produza só com Streams: total por região, produto mais vendido de cada mês, vendedores sem nenhuma venda acima de um limite e um relatório em texto ordenado. Depois reescreva o mais complicado dos quatro com laço e peça a alguém (ou releia no dia seguinte) para dizer qual versão é mais clara. Entregue as duas versões, os testes e a sua conclusão por escrito.",
    mastery: [
      "Descreve o tipo que sai de cada etapa de um pipeline com `groupingBy` e `mapping`.",
      "Prevê quantas vezes cada operação executa num pipeline com `filter`, `map` e `findFirst`.",
      "Remove um efeito colateral de dentro de uma stream sem perder legibilidade.",
      "Defende por escrito um caso em que preferiu o laço.",
    ],
    selfCheck: [
      {
        question: "Uma stream com `filter` e `map`, mas sem operação terminal, faz o quê?",
        answer:
          "Nada. As operações intermediárias são preguiçosas: apenas descrevem o pipeline. O processamento começa quando uma operação terminal, como `toList` ou `count`, pede resultado. Por isso um `peek` ou `map` com impressão parece ignorado.",
      },
      {
        question: "Por que `Collectors.toMap` pode lançar exceção com dados reais?",
        answer:
          "Porque a versão de dois argumentos lança `IllegalStateException` se duas entradas gerarem a mesma chave, e também não aceita valor nulo. Se repetição é possível, passe uma função de junção que diga o que fazer, ou use `groupingBy` quando quiser guardar todas.",
      },
      {
        question: "Por que o compilador reclama de uma variável local alterada dentro da lambda?",
        answer:
          "Porque a lambda captura o valor da variável, que precisa ser efetivamente final. A lambda pode rodar depois ou em outra thread, então permitir alteração criaria ambiguidade. Em vez de contornar com um array ou objeto mutável, transforme a operação numa redução que devolve o resultado.",
      },
    ],
  }),

  defineTopic("be-java-moderno", {
    summary:
      "Records, interfaces seladas, pattern matching, blocos de texto e `Optional`: recursos que reduzem código e deixam o compilador provar que você tratou todos os casos.",
    why: "Boa parte do material em circulação ensina um Java antigo, com classes enormes só para transportar dados e cadeias de `instanceof` com conversão. O Java de hoje resolve isso na própria linguagem. Records dão tipos de dados corretos em uma linha, tipos selados modelam um conjunto fechado de alternativas e o `switch` acusa o caso esquecido na compilação. Menos código repetido significa menos lugar para defeito.",
    subtopics: [
      {
        id: "be-java-moderno--records",
        text: "Records (definitivos desde o Java 16): componentes, `equals`, `hashCode` e `toString` gerados; ótimos para DTO e objeto de valor",
      },
      {
        id: "be-java-moderno--construtor-compacto",
        text: "Construtor compacto: validar e normalizar na criação, copiar coleções recebidas e lembrar que o record é raso, ou seja, uma lista mutável dentro dele continua mutável",
      },
      {
        id: "be-java-moderno--tipos-selados",
        text: "Classes e interfaces seladas (desde o Java 17): `sealed` e `permits` para um conjunto fechado, como os resultados possíveis de um pagamento",
      },
      {
        id: "be-java-moderno--pattern-matching",
        text: "Pattern matching: `instanceof` com variável (desde o Java 16), `switch` com padrões e desestruturação de records (desde o Java 21), guarda com `when`",
      },
      {
        id: "be-java-moderno--switch-exaustivo",
        text: "`switch` exaustivo sobre tipo selado: por que não escrever `default`, para que um caso novo vire erro de compilação em cada ponto que precisa mudar",
      },
      {
        id: "be-java-moderno--optional",
        text: "`Optional` como retorno que pode faltar: `map`, `orElseGet`, `orElseThrow`; não usar em campo, em parâmetro nem com `get` sem verificação",
      },
      {
        id: "be-java-moderno--nulos-sob-controle",
        text: "Nulos sob controle: validar na borda, devolver coleção vazia em vez de `null` e anotações de nulidade como as do JSpecify, adotadas pelo Spring",
      },
      {
        id: "be-java-moderno--blocos-de-texto-e-var",
        text: "Blocos de texto (desde o Java 15) para SQL e JSON legíveis, variáveis sem nome com `_` (desde o Java 22) e `var` com moderação",
      },
      {
        id: "be-java-moderno--anotacoes-e-reflexao",
        text: "Anotações e reflexão: `@interface` cria a sua, `@Retention(RetentionPolicy.RUNTIME)` a mantém visível em execução e `@Target` diz onde ela cabe. Com `getDeclaredConstructors()`, `newInstance(...)` e `getAnnotation(...)`, um programa lê anotações e cria objetos de um tipo que não conhecia; é assim que Spring, JPA e JUnit funcionam",
      },
      {
        id: "be-java-moderno--recursos-em-previa",
        text: "Recursos em prévia: o que `--enable-preview` significa, por que não vão para produção e como ler um JEP (proposta oficial de melhoria do JDK) para saber em que estado algo está",
      },
    ],
    tools: [
      "JDK em versão LTS vigente, com o nível de linguagem conferido na IDE",
      "Inspeções da IDE que sugerem record e pattern matching",
      "Página dos JEPs em openjdk.org para confirmar versões",
      "Java Playground em dev.java para testar sem instalar nada",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "dev.java: records",
        url: "https://dev.java/learn/language/oop/records/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "dev.java: pattern matching",
        url: "https://dev.java/learn/language/fp/pattern-matching/",
        free: true,
        lang: "en",
      },
      {
        kind: "especificacao",
        title: "JEP 409: classes seladas",
        url: "https://openjdk.org/jeps/409",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "dev.java: API de reflexão",
        url: "https://dev.java/learn/api/reflection-method-handles/reflection/",
        free: true,
        lang: "en",
        note: "Anotações têm página própria no mesmo site.",
      },
      {
        kind: "documentacao",
        title: "API do Java: Optional",
        url: "https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/Optional.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Informe a versão do JDK do projeto e peça modernização em passos pequenos, um recurso por vez, com testes passando entre eles. A IA mistura recurso definitivo com recurso em prévia e às vezes erra a versão: para cada sugestão, confira o JEP correspondente antes de aceitar.",
      prompt:
        "Atue como engenheiro Java que moderniza código com cautela. Versão do JDK do projeto: [número]. Código:\n\n```java\n[cole aqui]\n```\n\nTarefa: proponha a modernização em etapas. Regras: (1) uma técnica por etapa (record, tipo selado, pattern matching, bloco de texto ou `Optional`), com o motivo e o defeito que ela evita; (2) para cada recurso, informe o número do JEP e a versão em que ficou definitivo, e avise se ainda estiver em prévia; (3) não use nada acima da minha versão; (4) não transforme em record uma classe com identidade ou estado que muda, nem entidade JPA; (5) aponte onde o comportamento pode mudar, por exemplo em `equals` ou na ordem dos campos do JSON; (6) escreva os testes que devo ter antes de começar.",
    },
    challenge:
      "Modele o resultado de um processamento de pagamento como interface selada com três records: aprovado, recusado com motivo e pendente com prazo. Escreva uma função que gera a mensagem ao cliente com `switch` exaustivo, sem `default`. Depois acrescente um quarto resultado e registre todos os erros de compilação que surgiram. Por fim, converta uma classe antiga cheia de `getters` em record com validação no construtor compacto, mantendo os testes verdes. Entregue o antes e o depois em commits separados.",
    mastery: [
      "Explica quando um record não serve e dá dois exemplos.",
      "Modela um conjunto fechado de resultados com tipo selado e deixa o compilador apontar o caso esquecido.",
      "Remove um uso inadequado de `Optional` e justifica a alternativa.",
      "Confere num JEP se um recurso está em prévia ou definitivo, e desde qual versão.",
    ],
    selfCheck: [
      {
        question: "Um record é totalmente imutável?",
        answer:
          "Ele é imutável de forma rasa: os campos são finais e não há como trocar a referência. Se um componente for uma lista mutável, porém, o conteúdo dela pode mudar. Copiar no construtor compacto com `List.copyOf` resolve.",
      },
      {
        question: "Por que evitar `default` num `switch` sobre um tipo selado?",
        answer:
          "Porque sem ele o compilador exige que todos os casos estejam cobertos. Quando alguém acrescentar um subtipo, cada `switch` incompleto vira erro de compilação. Com `default`, o caso novo cai silenciosamente num tratamento genérico.",
      },
      {
        question: "Qual é a diferença entre `orElse` e `orElseGet`?",
        answer:
          "O argumento de `orElse` é avaliado sempre, mesmo quando há valor. `orElseGet` recebe uma função executada só na ausência. Se o valor alternativo custa caro ou tem efeito colateral, como uma consulta ao banco, use `orElseGet`.",
      },
    ],
  }),
];
