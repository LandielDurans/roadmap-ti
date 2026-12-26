import type { Lesson } from "@/domain/lesson";

/** Java de mentira do laboratório: diz a versão e abre um `.jar` que exige uma versão mínima. */
const JAVA = (versao: number, data: string) => `#!/bin/bash
# Java de mentira deste laboratório: só entende -version e -jar.
case "$1" in
  -version) echo 'openjdk version "${versao}" ${data}' >&2 ;;
  --version) echo 'openjdk ${versao} ${data}' ;;
  -jar)
    exige=$(head -n 1 "$2" | cut -d= -f2)
    if [ "$exige" -gt ${versao + 44} ]; then
      echo "java.lang.UnsupportedClassVersionError: class file version $exige.0, this version of the Java Runtime only recognizes class file versions up to ${versao + 44}.0" >&2
      exit 1
    fi
    echo "$(basename "$2" .jar) no ar" ;;
  *) echo 'Aqui este java só aceita -version e -jar.' >&2; exit 1 ;;
esac
`;

const NOMES = `import java.util.*;

class Main {
    public static void main(String[] args) {
        Scanner terminal = new Scanner(System.in);
        String nomes = terminal.hasNextLine() ? terminal.nextLine() : "Ana Beto";
        Saudacao.main(nomes.isBlank() ? new String[0] : nomes.split(" "));
    }
}
`;

export const lesson: Lesson = {
  topicId: "be-ambiente-java-e-jvm",
  opening:
    "Na sua máquina o sistema de pedidos abre. No servidor ele morre na primeira linha: `UnsupportedClassVersionError`, `class file version 69.0`, `up to 65.0`. Você copia o arquivo outra vez, com calma, e o erro volta idêntico. O código está certo e o arquivo chegou inteiro. O que o 69 e o 65 estão contando?",
  goal: "No fim você corrige o que o `javac` aponta, escreve os comandos que compilam e executam uma classe com pacote, faz o terminal usar o Java certo e acha um valor errado pelas paradas do depurador.",
  chapters: [
    {
      id: "o-numero-69",
      title: "O número 69",
      covers: [
        "be-ambiente-java-e-jvm--jdk-jre-e-jvm",
        "be-ambiente-java-e-jvm--distribuicoes-e-lts",
      ],
      blocks: [
        {
          k: "texto",
          text: "Um arquivo Java compilado carrega na testa o número da versão que o criou. O 69 é do Java 25; o 65, do Java 21. A conta é sempre a mesma: versão do Java mais 44. Então a mensagem diz que alguém compilou com o 25 e tentou executar num servidor que só tem o 21. Uma versão nova executa arquivo antigo. O contrário falha, e falha logo, antes de qualquer linha sua.",
        },
        {
          k: "texto",
          text: "Quem executa o arquivo é a JVM, a máquina virtual do Java. Ela lê instruções próprias, que nenhum processador entende, e as traduz para o processador da vez. Em volta dela há duas embalagens, e a diferença entre as duas explica boa parte dos primeiros sustos.",
        },
        {
          k: "diagrama",
          caption: "Cada embalagem contém a de baixo",
          diagram: {
            type: "camadas",
            layers: [
              {
                label: "JDK",
                text: "Tudo para desenvolver: `javac` compila, `javap` mostra por dentro, `jshell` testa. É o que você instala.",
                accent: true,
              },
              {
                label: "JRE",
                text: "O mínimo para executar: a JVM e a biblioteca padrão. Não compila nada.",
              },
              {
                label: "JVM",
                text: "Lê o arquivo compilado e executa. Existe uma para cada sistema operacional.",
              },
            ],
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "menor-java-que-executa",
            title: "Quem consegue abrir este arquivo?",
            prompt:
              "Outro servidor responde: `class file version 66.0`, `this version of the Java Runtime only recognizes class file versions up to 61.0`. Qual é a menor versão do Java que executa esse arquivo?",
            level: "aquecimento",
            answer: 22,
            tolerance: 0,
            unit: "(versão do Java)",
            hints: [
              "A mensagem traz dois números. Um é do arquivo, o outro é do Java que tentou abrir.",
              "O número do arquivo é o 66. Tire 44 dele.",
            ],
            explain:
              "66 menos 44 dá 22, e o servidor tem o Java 17 (61 menos 44). Há duas saídas: instalar no servidor uma versão igual ou mais nova, ou compilar mirando a dele, com `javac --release 17`. A segunda só serve se o seu código não usa nada criado depois do 17.",
          },
        },
        {
          k: "texto",
          text: "O código do Java é aberto e se chama OpenJDK. Várias empresas pegam esse mesmo código, testam, empacotam e prometem correções por um tempo: Eclipse Temurin, Oracle, Amazon Corretto e outras. Para aprender, qualquer uma serve. Para um servidor, a pergunta que separa uma da outra é até quando ela publica correção de segurança.",
        },
        {
          k: "texto",
          text: "Sai uma versão a cada seis meses, em março e em setembro. A maioria deixa de receber correção quando a seguinte chega. De dois em dois anos uma delas vira LTS, sigla em inglês para suporte de longo prazo, e recebe correção por anos: 17, 21 e 25 são LTS. O prazo muda de fornecedor para fornecedor e fica numa página com nome parecido com `support roadmap`. O Temurin, por exemplo, promete o Java 25 até setembro de 2033, pelo menos.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "que-versao-instalar",
            title: "Que versão vai para o servidor?",
            prompt:
              "Dezembro de 2026. A equipe começa um sistema novo e só consegue trocar a versão do Java uma vez por ano. Os downloads oferecem a 27, a 25 e a 8. Qual instalar?",
            level: "aquecimento",
            options: [
              {
                text: "A 27. É a mais recente, então tem todas as correções das outras e mais algumas.",
                correct: false,
                feedback:
                  "Hoje tem. Em março sai a 28, a 27 deixa de receber correção na maioria dos fornecedores, e a equipe só vai mexer nisso em dezembro.",
              },
              {
                text: "A 25. É a LTS mais nova e continua recebendo correção entre uma troca e outra.",
                correct: true,
                feedback:
                  "O calendário da equipe cabe dentro do suporte. A próxima troca pode esperar sem deixar o servidor exposto.",
              },
              {
                text: "A 8. Arquivo compilado nela abre em qualquer Java, então nunca dá erro de versão.",
                correct: false,
                feedback:
                  "O erro de versão some, e junto vai tudo o que a linguagem ganhou desde 2014. Bibliotecas atuais já exigem versões mais novas que ela.",
              },
              {
                text: "Tanto faz qual delas, desde que a sua máquina e o servidor usem a mesma.",
                correct: false,
                feedback:
                  "Usar a mesma nos dois evita o erro da abertura. Mas uma versão sem suporte igual nos dois lugares continua sem correção de segurança.",
              },
            ],
            hints: ["Compare o tempo de vida de cada versão com o intervalo entre as trocas."],
            explain:
              "A versão se escolhe pelo prazo de correção, e só depois pelas novidades. Anote a escolha no projeto, porque a máquina de cada pessoa da equipe e o servidor precisam concordar.",
          },
        },
      ],
    },
    {
      id: "o-que-o-javac-entrega",
      title: "O que o `javac` entrega",
      covers: ["be-ambiente-java-e-jvm--do-fonte-ao-bytecode"],
      blocks: [
        {
          k: "texto",
          text: "Você escreve um texto, o arquivo `.java`. O `javac` lê esse texto, confere se tudo faz sentido e, se fizer, grava um `.class` com as instruções da JVM, o bytecode. Um único erro e nenhum `.class` sai. Isso é uma ajuda: o defeito aparece na sua mesa, em segundos, em vez de aparecer com o cliente.",
        },
        {
          k: "codigo",
          lang: "java",
          title: "Aviso.java",
          code: `public class Aviso {
    public static void main(String[] args) {
        System.out.println("Loja aberta");
    }
}`,
          output: "Loja aberta",
        },
        {
          k: "terminal",
          title: "Compilar, executar, espiar",
          lines: [
            { cmd: "javac Aviso.java" },
            { cmd: "ls" },
            { out: "Aviso.class  Aviso.java" },
            { cmd: "java Aviso" },
            { out: "Loja aberta" },
            { cmd: "javap -c Aviso" },
            {
              out: `  public static void main(java.lang.String[]);
    Code:
       0: getstatic     #7   // Field java/lang/System.out:Ljava/io/PrintStream;
       3: ldc           #13  // String Loja aberta
       5: invokevirtual #15  // Method java/io/PrintStream.println:(Ljava/lang/String;)V
       8: return`,
            },
          ],
        },
        {
          k: "texto",
          text: "Repare que `javac` recebe um arquivo e `java` recebe o nome da classe, sem `.class`. No fim, o `javap -c` mostra o bytecode, e aqui está só o trecho do `main`: pega a saída `System.out`, carrega o texto e chama `println`. Você quase nunca vai ler isso, mas uma olhada explica a portabilidade. Nada ali fala de Windows, Linux ou processador. Quem conhece o sistema é a JVM instalada em cada lugar, e por isso o mesmo `.class` serve em todos.",
        },
        {
          k: "texto",
          text: "Quando o `javac` recusa, ele diz a linha, o motivo e aponta com `^` o ponto em que se perdeu.",
        },
        {
          k: "codigo",
          lang: "java",
          title: "Uma letra errada",
          code: `public class Main {
    public static void main(String[] args) {
        System.out.printn("Loja aberta");
    }
}`,
          notes: [
            {
              from: 3,
              text: "`cannot find symbol` quer dizer: não conheço esse nome. Quase sempre é letra trocada, maiúscula no lugar errado ou algo que você esqueceu de criar.",
            },
          ],
          output: `Main.java:3: error: cannot find symbol
        System.out.printn("Loja aberta");
                  ^
  symbol:   method printn(String)
  location: variable out of type PrintStream`,
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "Vinte erros de uma vez",
          text: "Corrija o primeiro e compile de novo. Um ponto e vírgula esquecido confunde a leitura das linhas seguintes, e os outros erros costumam ser eco dele.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "java",
            id: "o-que-o-javac-aponta",
            title: "Um erro de cada vez",
            prompt:
              "Este programa tem três erros, e o `javac` não mostra todos juntos. Execute, leia a mensagem, corrija uma linha e execute outra vez. No fim ele imprime estas três linhas:\n- `Caixa aberto`\n- `Pedidos: 3`\n- `Caixa fechado`",
            level: "aquecimento",
            starter: `public class Main {
    public static void main(String[] args) {
        System.out.println("Caixa aberto")
        system.out.println("Pedidos: 3");
        System.out.printline("Caixa fechado");
    }
}
`,
            solution: `public class Main {
    public static void main(String[] args) {
        System.out.println("Caixa aberto");
        System.out.println("Pedidos: 3");
        System.out.println("Caixa fechado");
    }
}
`,
            tests: [
              {
                name: "imprime as três linhas, nesta ordem",
                stdout: "Caixa aberto\nPedidos: 3\nCaixa fechado",
                hint: "Se ainda não compila, a mensagem traz o número da linha. Se compila, compare a saída letra por letra com o enunciado.",
              },
            ],
            hints: [
              "O primeiro erro é de pontuação, e o `^` mostra onde a linha ficou sem fim.",
              "Java separa maiúscula de minúscula. `System` é o nome de uma classe da biblioteca, com S maiúsculo.",
              "As três linhas usam o mesmo método: `System.out.println(…);`.",
            ],
            explain:
              "Os erros vieram em etapas porque o `javac` trabalha em etapas: primeiro a pontuação do arquivo inteiro, depois os nomes. Só quando a primeira passa ele chega à segunda. Por isso corrigir um erro às vezes faz aparecer outro que já estava lá.",
          },
        },
      ],
    },
    {
      id: "o-programa-que-recebe-nomes",
      title: "Um programa que recebe nomes",
      covers: ["be-ambiente-java-e-jvm--primeiro-programa"],
      blocks: [
        {
          k: "texto",
          text: "A JVM precisa saber por onde começar, e o combinado é um método chamado `main`. `public` deixa a JVM chamá-lo de fora, `static` dispensa criar um objeto antes, `void` diz que ele não devolve nada. `String[] args` é a lista de textos que a pessoa digitou depois do nome da classe: em `java Saudacao Ana Beto`, `args` tem dois itens.",
        },
        {
          k: "tabela",
          caption: "O Java que basta para esta aula (o próximo tópico explica com calma)",
          head: ["Você quer", "Em Java"],
          rows: [
            ["guardar um número inteiro", "`int total = 0;`"],
            ["passar por cada item de uma lista", "`for (String nome : args) { … }`"],
            ["saber quantos itens há", "`args.length`"],
            ["fazer algo só em um caso", "`if (total == 0) { … } else { … }`"],
            ["juntar textos", '`"Olá, " + nome + "!"`'],
            ["devolver um resultado e sair do método", "`return total;`"],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "java",
            id: "saudacao-por-nome",
            title: "Olá para cada um",
            prompt:
              "Complete `Saudacao`.\n- Para cada nome recebido em `args`, imprima `Olá, NOME!` numa linha, na ordem em que vieram.\n- Se nenhum nome vier, imprima só `Informe pelo menos um nome.`\nO botão de executar daqui equivale a `java Saudacao Ana Beto`. Os testes trocam os nomes.",
            level: "pratica",
            setup: NOMES,
            starter: `public class Saudacao {
    public static void main(String[] args) {
        // args traz os nomes digitados no terminal
        System.out.println("Olá, Ana!");
    }
}
`,
            solution: `public class Saudacao {
    public static void main(String[] args) {
        if (args.length == 0) {
            System.out.println("Informe pelo menos um nome.");
        }
        for (String nome : args) {
            System.out.println("Olá, " + nome + "!");
        }
    }
}
`,
            tests: [
              {
                name: "dois nomes, duas linhas",
                stdin: "Ana Beto\n",
                stdout: "Olá, Ana!\nOlá, Beto!",
              },
              {
                name: "outros nomes, na ordem em que vieram",
                stdin: "Rui Cida Davi\n",
                stdout: "Olá, Rui!\nOlá, Cida!\nOlá, Davi!",
                hint: "Os nomes vêm de `args`. Nada de escrever um nome fixo no programa.",
              },
              {
                name: "sem nomes, só o aviso",
                stdin: "\n",
                stdout: "Informe pelo menos um nome.",
                hint: "Com zero itens, o `for` não roda nenhuma vez. Teste `args.length` à parte.",
              },
            ],
            hints: [
              "São dois casos: `args` vazio e `args` com nomes. O `for` da tabela resolve o segundo.",
              'Dentro do laço, `System.out.println("Olá, " + nome + "!");`.',
              "Antes do laço, `if (args.length == 0) { … }` imprime o aviso.",
            ],
            explain:
              "Com a lista vazia o `for` nem começa, então o aviso pode ficar antes dele sem `else`. Tratar o vazio é o que separa um programa que orienta de um que termina calado, deixando a pessoa sem saber se rodou.",
          },
        },
        {
          k: "texto",
          text: "Para um arquivo só, dá para pular uma etapa. `java Saudacao.java Ana Beto` compila na memória e executa em seguida, sem gravar `.class`. Existe desde o Java 11 e serve para experimentos. Num projeto, compile: é o `.class` que vai para o servidor.",
        },
        {
          k: "comparacao",
          left: {
            title: "Forma completa",
            verdict: "neutro",
            text: "Funciona em qualquer versão, e é a que você vai ver em projetos.",
            code: {
              lang: "java",
              code: `public class Aviso {
    public static void main(String[] args) {
        System.out.println("Loja aberta");
    }
}`,
            },
          },
          right: {
            title: "Forma compacta",
            verdict: "neutro",
            text: "O arquivo inteiro é isto. Vale a partir do Java 25; no 21, só com `--enable-preview` e com outro comando para imprimir.",
            code: {
              lang: "java",
              code: `void main() {
    IO.println("Loja aberta");
}`,
            },
          },
        },
      ],
    },
    {
      id: "uma-pergunta-por-vez",
      title: "Uma pergunta por vez no JShell",
      covers: ["be-ambiente-java-e-jvm--jshell"],
      blocks: [
        {
          k: "texto",
          text: "Quanto dá `41 / 20` em Java? Criar arquivo, classe e `main` para descobrir isso é caro demais, e a maioria acaba chutando. O `jshell`, que vem no JDK, responde na hora: você digita uma expressão e ele mostra o valor.",
        },
        {
          k: "terminal",
          title: "jshell",
          lines: [
            { cmd: "41 / 20" },
            { out: "$1 ==> 2" },
            { cmd: "41 % 20" },
            { out: "$2 ==> 1" },
            { cmd: "int dobro(int n) { return n * 2; }" },
            { out: "|  created method dobro(int)" },
            { cmd: "dobro(21)" },
            { out: "$4 ==> 42" },
            { cmd: "/exit" },
            { out: "|  Goodbye" },
          ],
        },
        {
          k: "texto",
          text: "Divisão entre inteiros joga o resto fora, e o `%` devolve justamente esse resto. Cada resultado ganha um nome, como `$1`, que você pode usar adiante. Métodos entram soltos, sem classe. `/vars` lista o que você criou, a tecla Tab completa nomes, `/exit` sai. Ele ganha da IDE para uma dúvida de uma linha. Quando você quer guardar o código ou ele passa de uma dezena de linhas, volte ao arquivo.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "java",
            id: "paginas-da-lista",
            title: "Quantas páginas a lista ocupa?",
            prompt:
              "O site mostra 20 produtos por página. Escreva dois métodos, soltos como no `jshell`:\n- `paginas(int itens)` devolve quantas páginas são necessárias. A última pode ficar incompleta, e lista vazia dá 0.\n- `naUltima(int itens)` devolve quantos produtos aparecem na última página. Lista vazia dá 0.\nCom 41 produtos são 3 páginas, e a última tem 1.",
            level: "pratica",
            starter: `static int paginas(int itens) {
    return itens / 20; // e os que sobram?
}

static int naUltima(int itens) {
    return itens % 20; // e quando a página fecha certinho?
}
`,
            solution: `static int paginas(int itens) {
    int cheias = itens / 20;
    if (itens % 20 > 0) {
        return cheias + 1;
    }
    return cheias;
}

static int naUltima(int itens) {
    int resto = itens % 20;
    if (resto == 0 && itens > 0) {
        return 20;
    }
    return resto;
}
`,
            tests: [
              {
                name: "41 produtos ocupam 3 páginas",
                expr: "paginas(41)",
                expect: "3",
                hint: "`41 / 20` dá 2. O produto que sobrou precisa de uma página.",
              },
              {
                name: "40 produtos fecham 2 páginas",
                expr: "paginas(40)",
                expect: "2",
                hint: "Somar 1 sempre cria uma página vazia quando a divisão é exata.",
              },
              { name: "um produto já ocupa uma página", expr: "paginas(1)", expect: "1" },
              { name: "lista vazia não tem página", expr: "paginas(0)", expect: "0" },
              { name: "com 41, a última tem 1", expr: "naUltima(41)", expect: "1" },
              {
                name: "com 40, a última está cheia",
                expr: "naUltima(40)",
                expect: "20",
                hint: "`40 % 20` dá 0, e a última página tem 20 produtos.",
              },
              {
                name: "com 0, não há produto na última",
                expr: "naUltima(0)",
                expect: "0",
                hint: "Resto 0 acontece em dois casos: página cheia e lista vazia.",
              },
            ],
            hints: [
              "Teste no papel com 0, 1, 20, 21 e 40. Os dois métodos erram nos valores em que a divisão fecha ou sobra.",
              "Em `paginas`, some 1 só quando `itens % 20` for maior que zero.",
              "Em `naUltima`, resto 0 com `itens > 0` quer dizer página cheia: devolva 20. O sinal `&&` junta duas condições.",
            ],
            explain:
              "Quem confere só com 41 e 7 publica o defeito. Os valores que mordem estão na divisa: 0, 20, 21 e 40. No `jshell` você testa os cinco em dez segundos. Num arquivo comum esses métodos ficam dentro de uma classe; aqui o editor cuida dessa parte.",
          },
        },
      ],
    },
    {
      id: "onde-a-jvm-procura",
      title: "Pastas, pacotes e o classpath",
      covers: ["be-ambiente-java-e-jvm--pacotes-e-classpath"],
      blocks: [
        {
          k: "texto",
          text: "Dois sistemas podem ter uma classe `Recibo`. O pacote separa as duas, como o sobrenome separa dois homônimos. A primeira linha do arquivo diz `package loja;`, e o nome completo da classe passa a ser `loja.Recibo`. A pasta acompanha o pacote: o arquivo fica em `src/loja/Recibo.java`, e o compilado, em `out/loja/Recibo.class`.",
        },
        {
          k: "texto",
          text: "Quando você executa, a JVM recebe um nome e precisa achar um arquivo. Ela procura a partir do classpath, a lista de pastas e arquivos `.jar` que você passa em `-cp`. Sem `-cp`, ela usa a pasta atual, a menos que exista uma variável de ambiente `CLASSPATH`. O caminho montado é classpath, mais pacote, mais classe. Erre qualquer pedaço e o arquivo está lá, mas ela não vê.",
        },
        {
          k: "terminal",
          title: "O mesmo arquivo, três comandos",
          lines: [
            { cmd: "javac -d out src/loja/Recibo.java" },
            { cmd: "java -cp out loja.Recibo" },
            { out: "recibo pronto" },
            { cmd: "java -cp out Recibo" },
            {
              out: "Error: Could not find or load main class Recibo\nCaused by: java.lang.ClassNotFoundException: Recibo",
            },
            { cmd: "java -cp out/loja Recibo" },
            {
              out: "Error: Could not find or load main class Recibo\nCaused by: java.lang.NoClassDefFoundError: Recibo (wrong name: loja/Recibo)",
            },
          ],
        },
        {
          k: "texto",
          text: "No segundo comando faltou o pacote, e a JVM procurou `out/Recibo.class`. No terceiro o `-cp` desceu uma pasta a mais: ela achou o arquivo, abriu e viu que ele se chama `loja.Recibo`. Daí o `wrong name`.",
        },
        {
          k: "tabela",
          caption: "Dois erros parecidos, dois momentos",
          head: ["Erro", "O que aconteceu", "Onde olhar"],
          rows: [
            [
              "`ClassNotFoundException`",
              "alguém pediu a classe pelo nome, e ela não está no classpath",
              "o nome completo e o `-cp`",
            ],
            [
              "`NoClassDefFoundError`",
              "a classe existia na compilação e sumiu na execução",
              "o que ficou de fora do pacote publicado",
            ],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "comandos-do-pacote",
            title: "Do pacote ao comando",
            prompt:
              "A classe `Etiqueta` está em `src/envio/Etiqueta.java`, no pacote `envio`. Complete os comandos, rodados na pasta que contém `src`. O compilado vai para a pasta `build`.",
            level: "pratica",
            lang: "bash",
            template: `# primeira linha de Etiqueta.java:  package {{1}};

javac -d {{2}} src/envio/Etiqueta.java

# o javac criou o arquivo:  build/{{3}}

java -cp {{4}} {{5}}`,
            blanks: [
              { accept: ["envio"] },
              { accept: ["build", "build/", "./build"] },
              { accept: ["envio/Etiqueta.class"] },
              { accept: ["build", "build/", "./build"] },
              { accept: ["envio.Etiqueta", "envio/Etiqueta"] },
            ],
            hints: [
              "O `-d` diz onde a árvore de pastas começa. O `-cp` diz onde a busca começa. É o mesmo lugar.",
              "A pasta do pacote aparece dentro de `build`, e o comando `java` recebe o nome completo da classe, com ponto.",
            ],
            explain:
              "O classpath para na pasta que contém o pacote, e o pacote faz parte do nome da classe. Quem guarda essa divisão resolve quase todo `ClassNotFoundException` olhando o comando. Maven e Gradle montam essa linha para você, e é ela que aparece no registro quando algo dá errado.",
          },
        },
      ],
    },
    {
      id: "que-java-respondeu",
      title: "Que Java respondeu?",
      covers: ["be-ambiente-java-e-jvm--instalacao-e-variaveis"],
      blocks: [
        {
          k: "texto",
          text: "Uma máquina pode ter cinco versões instaladas. Quando você digita `java`, o terminal percorre as pastas do `PATH`, em ordem, e usa o primeiro `java` que encontrar. Já o Maven, o Gradle e muitos scripts de servidor preferem a variável `JAVA_HOME`, que aponta para a pasta do JDK. São dois caminhos independentes, e nada obriga os dois a concordar.",
        },
        {
          k: "terminal",
          title: "Quatro perguntas antes de mexer em qualquer coisa",
          lines: [
            { cmd: "java -version" },
            { cmd: "javac -version" },
            { cmd: "echo $JAVA_HOME" },
            { cmd: 'readlink -f "$(command -v java)"' },
          ],
        },
        {
          k: "texto",
          text: "As duas primeiras deveriam mostrar a mesma versão. A terceira precisa ser a pasta que contém `bin`, e nunca a própria `bin`. A quarta segue os atalhos e revela o arquivo de verdade. Se elas discordam, você achou o motivo de um programa compilar e não executar. O conserto são duas linhas no `~/.profile`, e a ordem da segunda decide tudo:",
        },
        {
          k: "codigo",
          lang: "bash",
          title: "~/.profile",
          code: "export JAVA_HOME=/opt/jdk-25\nexport PATH=$JAVA_HOME/bin:$PATH",
          notes: [
            {
              from: 2,
              text: "O JDK escolhido entra na frente. Se ficasse depois de `$PATH`, um `java` antigo encontrado antes ganharia a vez.",
            },
          ],
        },
        {
          k: "texto",
          text: "O `~/.profile` é lido quando você entra na conta. No Linux com janelas, abrir outro terminal costuma não bastar: saia da conta e entre de novo, ou rode `source ~/.profile` para valer já neste terminal. Se o seu shell é o zsh, padrão no macOS, ponha as duas linhas no `~/.zshrc`, que ele lê a cada terminal aberto.",
        },
        {
          k: "texto",
          text: "Para não editar isso a cada projeto, existe o SDKMAN!, um gerenciador de versões. `sdk list java` mostra o que há, `sdk install java` seguido do identificador instala, `sdk use java` troca só no terminal aberto e `sdk default java` troca para os próximos. Num projeto, `sdk env init` grava a versão no arquivo `.sdkmanrc`. Quem clonar o repositório baixa essa versão com `sdk env install` e, nas outras vezes, entra nela com `sdk env`.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "da-mensagem-a-causa",
            title: "Da mensagem à causa",
            prompt:
              "Cinco colegas pedem ajuda no mesmo dia. Ligue cada mensagem à causa mais provável.",
            level: "pratica",
            pairs: [
              {
                left: "`javac: command not found`, e o `java` funciona",
                right:
                  "A instalação do `PATH` só executa, não traz as ferramentas de desenvolvimento",
              },
              {
                left: "`UnsupportedClassVersionError` logo na partida",
                right: "Quem está abrindo o arquivo é mais antigo que quem o criou",
              },
              {
                left: "`ClassNotFoundException: Caixa`, e o arquivo está em `out/loja`",
                right: "Faltou o pacote antes do nome, no comando",
              },
              {
                left: "`NoClassDefFoundError: loja/Imposto` no meio do fechamento do dia",
                right: "Uma peça usada na compilação ficou de fora da publicação",
              },
              {
                left: "`/opt/jdk-25/bin/bin/java: No such file or directory`",
                right: "`JAVA_HOME` aponta uma pasta abaixo do certo",
              },
            ],
            hints: [
              "Separe pelo momento: não achou o programa, recusou o arquivo, não achou a classe.",
              "Em duas mensagens falta uma classe. Numa o programa nem começou; na outra, já trabalhava.",
            ],
            explain:
              "Nenhuma dessas causas está no seu código, e reescrever o programa não resolveria nenhuma. Antes de mexer em qualquer linha, rode as quatro perguntas do começo do capítulo e leia o comando inteiro que falhou.",
          },
        },
      ],
    },
    {
      id: "pare-o-programa-no-meio",
      title: "Pare o programa no meio",
      covers: ["be-ambiente-java-e-jvm--ide-e-depurador"],
      blocks: [
        {
          k: "texto",
          text: "O total saiu errado e o código parece certo. O impulso é espalhar `println` e apagar depois. O depurador da IDE faz melhor: você marca uma linha com um ponto de parada, executa no modo Debug, e o programa congela antes de executar aquela linha, com todas as variáveis à mostra.",
        },
        {
          k: "tabela",
          caption: "Os controles, com os nomes do IntelliJ IDEA",
          head: ["Controle", "O que faz", "Quando usar"],
          rows: [
            ["Step Over", "executa a linha e para na seguinte", "acompanhar um laço"],
            ["Step Into", "entra no método chamado na linha", "a suspeita está lá dentro"],
            ["Resume", "segue até a próxima parada", "já viu o que queria aqui"],
            [
              "Evaluate Expression",
              "calcula uma expressão com os valores daquele instante",
              "testar uma hipótese sem editar o código",
            ],
          ],
        },
        {
          k: "texto",
          text: "Num laço de 20 mil pedidos, parar em todos é inútil. Clique com o botão direito na linha e escolha a parada com condição: `valor < 0`, por exemplo. O programa corre solto e só para no pedido que interessa. Escreva a condição como a frase que você diria a um colega: me chame quando o valor ficar negativo.",
        },
        {
          k: "pense",
          question:
            "O defeito só aparece no pedido 13.482. Qual condição leva você até ele, e o que olhar quando parar?",
          answer:
            "`numero == 13482` para no pedido certo. Olhe os valores antes de a linha executar e avance com Step Over, comparando cada variável com o que você esperava. A primeira que discordar está perto do defeito. O sintoma, que é o total errado, só aparece bem depois.",
        },
        {
          k: "texto",
          text: "O depurador vive na IDE, então aqui você recebe as paradas prontas. O método abaixo deveria somar os pedidos e o frete. Com os pedidos 5000, 2500 e 1000, em centavos, e frete de 800, o esperado é 9300. Ele devolve 5100. A parada foi na linha 5, `total += frete;`:",
        },
        {
          k: "tabela",
          caption: "O que o painel de variáveis mostrou em cada parada",
          head: ["Parada", "`i`", "`pedidos[i]`", "`total` antes da linha 5"],
          rows: [
            ["1ª", "1", "2500", "2500"],
            ["2ª", "2", "1000", "4300"],
            ["o laço acabou", "3", "não existe", "5100, e foi o que ele devolveu"],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "java",
            id: "o-total-que-nao-fecha",
            title: "O total que não fecha",
            prompt:
              "Use as paradas da tabela para achar os defeitos e corrija `total`:\n- soma todos os pedidos da lista;\n- cobra o frete uma vez só, não importa quantos pedidos sejam;\n- sem pedido nenhum, devolve 0, sem frete.\nEm Java a primeira posição de uma lista como `pedidos` é a 0.",
            level: "pratica",
            starter: `static int total(int[] pedidos, int frete) {
    int total = 0;
    for (int i = 1; i < pedidos.length; i++) {
        total += pedidos[i];
        total += frete;
    }
    return total;
}
`,
            solution: `static int total(int[] pedidos, int frete) {
    if (pedidos.length == 0) {
        return 0;
    }
    int total = frete;
    for (int i = 0; i < pedidos.length; i++) {
        total += pedidos[i];
    }
    return total;
}
`,
            tests: [
              {
                name: "o caso das paradas dá 9300",
                expr: "total(new int[] {5000, 2500, 1000}, 800)",
                expect: "9300",
                hint: "Na primeira parada `i` já vale 1. Que pedido ficou para trás?",
              },
              {
                name: "um pedido só entra na conta",
                expr: "total(new int[] {700}, 50)",
                expect: "750",
                hint: "Com um item, um laço que começa em 1 não roda nenhuma vez.",
              },
              {
                name: "quatro pedidos, um frete",
                expr: "total(new int[] {100, 100, 100, 100}, 30)",
                expect: "430",
                hint: "Entre as duas paradas o total subiu 1800: um pedido e um frete. O frete está dentro do laço.",
              },
              {
                name: "pedido de valor 0 ainda paga frete",
                expr: "total(new int[] {0}, 800)",
                expect: "800",
                hint: "Um brinde também é entregue. Olhe quantos pedidos há, e não quanto eles somam.",
              },
              {
                name: "sem pedido, sem frete",
                expr: "total(new int[] {}, 800)",
                expect: "0",
                hint: "Lista vazia é um caso à parte: resolva antes do laço.",
              },
            ],
            hints: [
              "São dois defeitos. Um aparece no valor de `i` da primeira parada; o outro, em quanto o total cresce entre as duas.",
              "O laço precisa começar em 0, e a linha do frete precisa sair de dentro dele.",
              "Comece com `if (pedidos.length == 0) { return 0; }` e some o frete uma vez, fora do `for`.",
            ],
            explain:
              "Dois números entregaram tudo: `i` começando em 1 e o total crescendo 1800 onde só cabia 1000. É assim que se usa um depurador: antes de cada parada, diga em voz alta o valor que espera. A surpresa mostra onde procurar.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "terminal",
    id: "o-java-do-servidor",
    title: "O servidor que abre a versão errada",
    prompt:
      "É a cena do começo da aula. Você compilou com o Java 25, e `/srv/pedidos/iniciar.sh` não abre o sistema neste servidor. Há dois ambientes em `/opt`: `jdk-25`, completo, e `jre-21`, que só executa. Ajuste a conta `ana` para que, em toda sessão nova:\n- `java` e `javac` venham os dois do `/opt/jdk-25`;\n- `JAVA_HOME` seja a pasta desse JDK;\n- `/srv/pedidos/iniciar.sh` responda `pedidos no ar`.\nO sistema de notas, em `/srv/notas/iniciar.sh`, usa o `jre-21` e tem que continuar abrindo. Neste laboratório `java` e `javac` são imitações: só dizem a versão e abrem esses dois sistemas. Para editar, use `nano`.",
    level: "desafio",
    setup: {
      files: {
        "/opt/jre-21/bin/java": { mode: "0755", content: JAVA(21, "2023-09-19") },
        "/opt/jdk-25/bin/java": { mode: "0755", content: JAVA(25, "2025-09-16") },
        "/opt/jdk-25/bin/javac": {
          mode: "0755",
          content:
            "#!/bin/bash\n# Compilador de mentira deste laboratório: só diz a versão.\necho 'javac 25'\n",
        },
        "/usr/local/bin/javac": {
          mode: "0755",
          content: '#!/bin/bash\nexec /opt/jdk-25/bin/javac "$@"\n',
        },
        "/home/ana/.profile": `# Java
export JAVA_HOME=/opt/jdk-25/bin
export PATH=/opt/jre-21/bin:$PATH

if [ -f "$HOME/.bashrc" ]; then
    . "$HOME/.bashrc"
fi
`,
        "/srv/pedidos/iniciar.sh": {
          mode: "0755",
          content: '#!/bin/bash\nexec "$JAVA_HOME/bin/java" -jar /srv/pedidos/pedidos.jar\n',
        },
        "/srv/pedidos/pedidos.jar": "versao=69\n",
        "/srv/notas/iniciar.sh": {
          mode: "0755",
          content: "#!/bin/bash\nexec /opt/jre-21/bin/java -jar /srv/notas/notas.jar\n",
        },
        "/srv/notas/notas.jar": "versao=65\n",
      },
    },
    goals: [
      {
        name: "Numa sessão nova, `java` vem do `jdk-25`",
        hint: 'Rode `readlink -f "$(command -v java)"`. O `PATH` usa o primeiro que encontra: qual pasta está na frente?',
        check:
          '[ "$(HOME=/home/ana runuser -u ana -- bash -lic \'readlink -f "$(command -v java)"\' 2>/dev/null)" = /opt/jdk-25/bin/java ]',
      },
      {
        name: "E `javac` continua sendo o 25",
        hint: "Com a pasta `bin` do `jdk-25` na frente do `PATH`, os dois programas saem dela.",
        check:
          "[ \"$(HOME=/home/ana runuser -u ana -- bash -lic 'javac -version' 2>/dev/null)\" = 'javac 25' ]",
      },
      {
        name: "`JAVA_HOME` é a pasta do JDK",
        hint: "Compare `echo $JAVA_HOME` com o caminho que o `iniciar.sh` monta a partir dele.",
        check:
          '[ "$(HOME=/home/ana runuser -u ana -- bash -lic \'readlink -f "$JAVA_HOME"\' 2>/dev/null)" = /opt/jdk-25 ]',
      },
      {
        name: "O sistema de pedidos abre numa sessão nova",
        hint: "Um `export` digitado no terminal some quando a sessão acaba. A mudança precisa ficar no `~/.profile`.",
        check:
          "HOME=/home/ana runuser -u ana -- bash -lic /srv/pedidos/iniciar.sh 2>/dev/null | grep -qx 'pedidos no ar'",
      },
      {
        name: "O sistema de notas continua abrindo, com o Java 21",
        hint: "Ele depende do `/opt/jre-21`. Escolher uma versão dispensa apagar ou trocar a outra.",
        check:
          "/srv/notas/iniciar.sh 2>/dev/null | grep -qx 'notas no ar' && /opt/jre-21/bin/java --version 2>/dev/null | grep -q '^openjdk 21 '",
      },
    ],
    solution: [
      "sed -i 's|^export JAVA_HOME=.*|export JAVA_HOME=/opt/jdk-25|' ~/.profile",
      "sed -i 's|^export PATH=.*|export PATH=$JAVA_HOME/bin:$PATH|' ~/.profile",
      "source ~/.profile",
      "java -version",
      "/srv/pedidos/iniciar.sh",
    ],
    hints: [
      "Comece perguntando: `java -version`, `javac -version`, `echo $JAVA_HOME`, `cat ~/.profile`. Duas linhas desse arquivo estão erradas.",
      "`JAVA_HOME` leva um `/bin` a mais, e o `PATH` põe o `jre-21` na frente. Abra com `nano ~/.profile`.",
      "As duas linhas ficam `export JAVA_HOME=/opt/jdk-25` e `export PATH=$JAVA_HOME/bin:$PATH`. Depois, `source ~/.profile` recarrega o arquivo.",
    ],
    explain:
      "O `javac` era o 25 e o `java` era o 21: compilava e não abria. Esse desencontro volta em servidor, em contêiner e em máquina nova da equipe, e as mesmas quatro perguntas resolvem. Falta a parte que só o seu computador faz: instale um JDK, compile a `Saudacao`, execute dos dois jeitos e pare o laço dela no depurador.",
  },
  recap: [
    "O `javac` transforma `.java` em `.class`, e a JVM de cada sistema executa o mesmo `.class`.",
    "Número do arquivo menos 44 dá a versão do Java que compilou. Quem executa precisa ser igual ou mais novo.",
    "Corrija o primeiro erro do `javac` e compile de novo: os outros costumam ser eco.",
    "Classpath é onde a busca começa, e o pacote faz parte do nome da classe.",
    "`java` sai do `PATH`, e muitas ferramentas olham o `JAVA_HOME`. Confira os dois antes de mexer no código.",
    "No depurador, diga o valor esperado antes de cada parada. A primeira surpresa mostra onde procurar.",
  ],
};
