import type { Lesson } from "@/domain/lesson";

export const lesson: Lesson = {
  topicId: "be-java-sintaxe-e-tipos",
  opening:
    "Dia do recorde de vendas. O painel da diretoria mostra o faturamento do ano, em centavos: `-1294967296`. Ninguém devolveu nada. Os pedidos estão certos no banco, nenhum erro apareceu no registro e os testes continuam verdes. O programa somou todos os valores, um por um, sem pular nenhum. Para onde foram trinta milhões de reais?",
  goal: "No fim você soma sem estourar o tipo, calcula juros sem perder centavo, compara textos e números do jeito certo, completa um `switch` que devolve valor e encontra, num código que compila, os defeitos que só aparecem com dado real.",
  chapters: [
    {
      id: "o-numero-que-deu-a-volta",
      title: "O número que deu a volta",
      covers: ["be-java-sintaxe-e-tipos--primitivos-e-limites"],
      blocks: [
        {
          k: "texto",
          text: "Em Java toda variável tem um tipo, escolhido na declaração, e o tipo fixa quanto cabe nela. Um `int` vai até 2.147.483.647. O faturamento chegou a 3 bilhões de centavos. Como um hodômetro que chega ao último número, a conta voltou para o começo da faixa, que é negativo, e seguiu em frente.",
        },
        {
          k: "codigo",
          lang: "java",
          title: "A soma do painel",
          code: `public class Main {
    public static void main(String[] args) {
        int[] trimestres = {2_000_000_000, 1_000_000_000};

        int total = 0;
        for (int valor : trimestres) {
            total += valor;
        }
        System.out.println(total);

        long certo = 0;
        for (int valor : trimestres) {
            certo += valor;
        }
        System.out.println(certo);

        System.out.println(Math.addExact(2_000_000_000, 1_000_000_000));
    }
}`,
          notes: [
            { from: 3, text: "O `_` só ajuda a ler. Para o Java, `2_000_000_000` é 2000000000." },
            {
              from: 17,
              text: "`Math.addExact` soma e confere. Se o resultado não cabe, o programa para ali em vez de seguir com um número falso.",
            },
          ],
          output: `-1294967296
3000000000
Exception in thread "main" java.lang.ArithmeticException: integer overflow
	at Main.main(Main.java:17)`,
        },
        {
          k: "tabela",
          caption: "Os tipos que você vai usar quase sempre",
          head: ["Tipo", "Guarda", "Bom para"],
          rows: [
            ["`int`", "inteiro até cerca de 2,1 bilhões", "quantidade, posição, idade"],
            [
              "`long`",
              "inteiro até cerca de 9 quintilhões",
              "soma de centavos, id de banco, milissegundos",
            ],
            ["`double`", "número com casas, aproximado", "medida, média, porcentagem de gráfico"],
            ["`boolean`", "`true` ou `false`", "pergunta de sim ou não"],
            ["`char`", "um caractere, entre aspas simples", "raro no dia a dia"],
          ],
        },
        {
          k: "pense",
          question:
            "Em que tipo você guardaria um CPF? E o número de um boleto, com 47 algarismos?",
          answer:
            "Em `String`, os dois. Ninguém soma CPF nem tira média de boleto, e um número perderia os zeros da frente. O boleto nem caberia em um `long`. Se a conta não faz sentido, o dado é texto feito de algarismos.",
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "`long` na variável, `int` na conta",
          text: "`long mes = 30 * 24 * 60 * 60 * 1000;` guarda `-1702967296`. Os cinco números são `int`, a conta estoura como `int` e só o resultado, já errado, vira `long`. Um `L` no primeiro resolve: `30L * 24 * 60 * 60 * 1000`.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "java",
            id: "o-recorde-do-ano",
            title: "O recorde do ano, com o sinal certo",
            prompt:
              "Corrija os dois métodos:\n- `faturamento(int[] centavos)` devolve a soma de todos os valores, mesmo quando ela passa de 3 bilhões. Lista vazia dá 0.\n- `estoque(int atual, int chegada)` devolve a soma das duas quantidades, que são zero ou mais. Se ela não couber em um `int`, lança `ArithmeticException` em vez de devolver um número falso.",
            level: "aquecimento",
            starter: `static long faturamento(int[] centavos) {
    int total = 0;
    for (int valor : centavos) {
        total += valor;
    }
    return total;
}

static int estoque(int atual, int chegada) {
    return atual + chegada;
}
`,
            solution: `static long faturamento(int[] centavos) {
    long total = 0;
    for (int valor : centavos) {
        total += valor;
    }
    return total;
}

static int estoque(int atual, int chegada) {
    return Math.addExact(atual, chegada);
}
`,
            tests: [
              {
                name: "o ano do recorde",
                expr: "faturamento(new int[] {2000000000, 1000000000})",
                expect: "3000000000",
                hint: "O método devolve `long`, mas a conta é feita em outra variável. Qual é o tipo dela?",
              },
              {
                name: "um ano comum",
                expr: "faturamento(new int[] {500, 250, 50})",
                expect: "800",
              },
              { name: "sem vendas", expr: "faturamento(new int[] {})", expect: "0" },
              { name: "estoque que cabe", expr: "estoque(120, 80)", expect: "200" },
              {
                name: "estoque que não cabe lança a exceção",
                expr: '{ try { return "devolveu " + estoque(2000000000, 2000000000); } catch (ArithmeticException e) { return "recusou"; } }',
                expect: "recusou",
                hint: "O `+` comum dá a volta calado. Existe um método de `Math` que confere.",
              },
              {
                name: "o maior `int` ainda cabe",
                expr: "estoque(2147483646, 1)",
                expect: "2147483647",
                hint: "O limite é 2147483647, e ele próprio é um valor válido.",
              },
            ],
            hints: [
              "Um método precisa de mais espaço. O outro precisa avisar quando o espaço acaba.",
              "Troque o tipo de `total` por `long`, e use `Math.addExact(atual, chegada)` no estoque.",
            ],
            explain:
              "Aumentar o tipo resolve quando você sabe que o valor cresce. `addExact` serve quando o limite faz sentido e passar dele é sinal de defeito. O `+` comum é o único que erra calado, e por isso o painel ficou negativo sem ninguém ser avisado.",
          },
        },
      ],
    },
    {
      id: "a-conta-que-joga-fora",
      title: "A conta que joga fora",
      covers: ["be-java-sintaxe-e-tipos--arrays-e-conversoes"],
      blocks: [
        {
          k: "texto",
          text: "O tipo dos operandos decide a conta. Dois inteiros divididos dão um inteiro, e o que sobra some. Se um dos lados é `double`, o outro sobe para `double` antes da divisão. Essa subida automática se chama promoção. Ela olha só para os dois lados do operador, nunca para a variável que vai receber o resultado.",
        },
        {
          k: "texto",
          text: "Descer de tipo pode perder informação, então o Java exige que você assine embaixo com um cast: `(int) 9.99`. Ele corta as casas, sem arredondar. Com `(int) valorLong`, um número que não cabe vira outro número, sem aviso. Para `long` que precisa virar `int`, `Math.toIntExact` faz a mesma conversão e reclama quando não cabe.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            id: "cinco-contas",
            title: "Cinco contas de uma linha",
            prompt:
              "Escreva as cinco linhas que este programa imprime, uma embaixo da outra. Um `char` é guardado como número: o `'A'` vale 65.",
            level: "pratica",
            lang: "java",
            code: `public class Main {
    public static void main(String[] args) {
        int itens = 7;
        int caixas = 2;
        System.out.println(itens / caixas);
        System.out.println(itens / 2.0);

        double media = itens / caixas;
        System.out.println(media);

        System.out.println((int) 9.99);
        System.out.println('A' + 1);
    }
}`,
            accept: ["3\n3.5\n3.0\n9\n66"],
            hints: [
              "Para cada linha, pergunte de que tipo são os dois lados do operador.",
              "Na terceira, a divisão acontece antes de o valor entrar em `media`. Um `double` sempre é impresso com casa decimal.",
              "Na última, o `char` é promovido a `int` antes da soma: 65 mais 1.",
            ],
            explain:
              "A terceira linha é a que mais escapa em revisão: `media` é `double`, o nome promete casas, e o valor já chegou cortado. O conserto é promover antes de dividir, com `(double) itens / caixas`.",
          },
        },
        {
          k: "texto",
          text: "Texto não entra nessa escada. O que a pessoa digitou é uma `String`, mesmo que só tenha algarismos, e o `+` com texto junta em vez de somar. Quem converte é um método, e ele recusa o que não consegue ler.",
        },
        {
          k: "codigo",
          lang: "java",
          title: "O que veio do formulário",
          code: `public class Main {
    static int ler(String digitado) {
        return Integer.parseInt(digitado.strip());
    }

    public static void main(String[] args) {
        System.out.println("12" + 1);
        System.out.println(ler(" 12 ") + 1);
        System.out.println(ler("12x"));
    }
}`,
          notes: [
            {
              from: 3,
              text: "`strip` tira os espaços das pontas. Sem ele, até `12` com um espaço seria recusado.",
            },
          ],
          output: `121
13
Exception in thread "main" java.lang.NumberFormatException: For input string: "12x"
	at Main.ler(Main.java:3)
	at Main.main(Main.java:9)`,
        },
        {
          k: "texto",
          text: "Um array guarda vários valores do mesmo tipo e tem tamanho fixo: `new int[12]` nasce com doze zeros e nunca terá treze. As posições vão de 0 a `length - 1`. Pedir a posição `length` compila e derruba o programa.",
        },
        {
          k: "codigo",
          lang: "java",
          title: "Um mês a mais",
          code: `public class Main {
    public static void main(String[] args) {
        int[] vendasPorMes = new int[12];
        vendasPorMes[0] = 90;
        for (int mes = 0; mes <= vendasPorMes.length; mes++) {
            vendasPorMes[mes] += 1;
        }
    }
}`,
          notes: [
            {
              from: 5,
              text: "O `<=` pede a posição 12, que não existe. Com `<`, o laço para na 11, que é dezembro.",
            },
          ],
          output: `Exception in thread "main" java.lang.ArrayIndexOutOfBoundsException: Index 12 out of bounds for length 12
	at Main.main(Main.java:6)`,
        },
      ],
    },
    {
      id: "a-variavel-guarda-um-endereco",
      title: "A variável guarda um endereço",
      covers: [
        "be-java-sintaxe-e-tipos--referencias-e-passagem-por-valor",
        "be-java-sintaxe-e-tipos--wrappers-e-igualdade",
      ],
      blocks: [
        {
          k: "texto",
          text: "Os tipos da tabela, com letra minúscula, são primitivos: a variável contém o próprio valor. Todo o resto é referência. Uma variável de array, de `String` ou de qualquer objeto guarda o endereço de onde ele está. Copiar a variável copia o endereço, e os dois nomes passam a apontar para o mesmo lugar.",
        },
        {
          k: "diagrama",
          caption: "Depois de `int[] copia = precos;` há duas variáveis e um array só",
          diagram: {
            type: "memoria",
            cells: [
              { label: "precos", value: "endereço" },
              { label: "copia", value: "endereço" },
              { label: "o array", value: "[1000, 2000]", accent: true },
            ],
            pointers: [
              { from: 0, to: 2 },
              { from: 1, to: 2 },
            ],
          },
        },
        {
          k: "texto",
          text: "Chamar um método faz essa mesma cópia. O parâmetro recebe o valor da variável, e, se ela é uma referência, o valor é o endereço. Então o método consegue mexer no conteúdo que você passou. Se ele puser outro endereço no parâmetro dele, a sua variável nem fica sabendo.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            id: "quem-mudou",
            title: "O que mudou do lado de fora?",
            prompt:
              "Dois métodos mexem no que receberam. Escreva as duas linhas que o programa imprime.",
            level: "pratica",
            lang: "java",
            code: `public class Main {
    static void promocao(int[] precos) {
        precos[0] = 500;
        precos = new int[] {1, 1};
        precos[1] = 7;
    }

    static void aumenta(int frete) {
        frete = frete + 100;
    }

    public static void main(String[] args) {
        int[] tabela = {1000, 2000};
        int frete = 30;
        promocao(tabela);
        aumenta(frete);
        System.out.println(tabela[0] + " " + tabela[1]);
        System.out.println(frete);
    }
}`,
            accept: ["500 2000\n30"],
            hints: [
              "Siga o endereço. Na linha 3, `precos` e `tabela` apontam para o mesmo array. E depois da linha 4?",
              "`aumenta` recebe uma cópia do 30. Mudar a cópia não chega em `main`.",
            ],
            explain:
              "Só a linha 3 mexeu no array de `main`. A partir da 4, `precos` aponta para outro array, que some quando o método termina. É por isso que se diz que Java passa sempre por valor: o que viaja é uma cópia, seja do número, seja do endereço.",
          },
        },
        {
          k: "texto",
          text: "Uma referência também pode não apontar para nada: é o `null`. Usar um método ou um campo dela lança `NullPointerException`. Um `int` nunca é `null`, porque ali existe sempre um número.",
        },
        {
          k: "texto",
          text: "Cada primitivo tem uma versão em objeto, a wrapper: `Integer` para `int`, `Long`, `Double`, `Boolean`. Você precisa dela quando o número pode faltar e nas coleções, que têm um tópico só para elas. O Java embrulha e desembrulha sozinho, e aí moram duas armadilhas. Desembrulhar um `Integer` que é `null` derruba o programa. E o `==` entre dois `Integer` compara endereços, enquanto o `equals` compara os números.",
        },
        {
          k: "codigo",
          lang: "java",
          title: "Funciona com 127 e falha com 128",
          code: `public class Main {
    public static void main(String[] args) {
        Integer a = 127, b = 127;
        Integer c = 128, d = 128;
        System.out.println(a == b);
        System.out.println(c == d);
        System.out.println(c.equals(d));
    }
}`,
          notes: [
            {
              from: 3,
              text: "O Java guarda prontos os objetos de -128 a 127 e reaproveita. Os dois nomes apontam para o mesmo.",
            },
            { from: 4, text: "Fora dessa faixa, cada um costuma ganhar o próprio objeto." },
          ],
          output: "true\nfalse\ntrue",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "java",
            id: "mesmo-pedido",
            title: "O teste passou com o pedido 7",
            prompt:
              "`mesmoPedido` passou nos testes com pedidos de número baixo e falha em produção. Corrija:\n- devolve `true` quando os dois têm o mesmo número, qualquer que seja o tamanho dele;\n- um pedido ainda sem número chega como `null` e não é igual a nenhum outro, nem a outro `null`;\n- nunca lança exceção.",
            level: "pratica",
            starter: `static boolean mesmoPedido(Integer a, Integer b) {
    return a == b;
}
`,
            solution: `static boolean mesmoPedido(Integer a, Integer b) {
    if (a == null) {
        return false;
    }
    return a.equals(b);
}
`,
            tests: [
              { name: "números baixos iguais", expr: "mesmoPedido(7, 7)", expect: "true" },
              {
                name: "números altos iguais",
                expr: "mesmoPedido(48210, 48210)",
                expect: "true",
                hint: "Acima de 127 os dois `Integer` costumam ser objetos diferentes. O `==` compara o quê?",
              },
              { name: "números diferentes", expr: "mesmoPedido(48210, 48211)", expect: "false" },
              {
                name: "o primeiro sem número",
                expr: "mesmoPedido(null, 5)",
                expect: "false",
                hint: "Chamar `equals` em algo que é `null` lança `NullPointerException`. Pergunte antes.",
              },
              { name: "o segundo sem número", expr: "mesmoPedido(5, null)", expect: "false" },
              {
                name: "nenhum dos dois tem número",
                expr: "mesmoPedido(null, null)",
                expect: "false",
                hint: "Dois pedidos sem número são dois pedidos diferentes. Trate esse caso antes de comparar.",
              },
            ],
            hints: [
              "São dois problemas: a comparação e o `null`.",
              "`a.equals(b)` compara os números e devolve `false` se `b` é `null`. Falta proteger o `a`.",
              "Comece com `if (a == null) { return false; }`.",
            ],
            explain:
              "Repare que `a == null` está certo: perguntar se a referência aponta para nada é justamente comparar endereço. Para conteúdo, `equals`. A faixa de -128 a 127 faz o defeito passar no teste e aparecer quando a loja chega ao pedido 128.",
          },
        },
      ],
    },
    {
      id: "o-centavo-que-some",
      title: "O centavo que some",
      covers: ["be-java-sintaxe-e-tipos--dinheiro-e-ponto-flutuante"],
      blocks: [
        {
          k: "texto",
          text: "`0.1 + 0.2` dá `0.30000000000000004`. O `double` guarda números em base 2, e um décimo em base 2 é uma dízima, como um terço é na nossa. Fica guardado o vizinho mais próximo. Para a temperatura de uma sala, ninguém percebe. Para dinheiro, a diferença se acumula e um dia vira um centavo cobrado a menos.",
        },
        {
          k: "texto",
          text: "Há dois caminhos honestos: contar centavos inteiros em `long`, como você fez, ou usar `BigDecimal`, que guarda os algarismos exatos. Com taxas e porcentagens, vá de `BigDecimal`. Ele tem três regras.",
        },
        {
          k: "codigo",
          lang: "java",
          title: "As três regras do BigDecimal",
          code: `import java.math.*;

public class Main {
    public static void main(String[] args) {
        System.out.println(new BigDecimal(0.1));
        System.out.println(new BigDecimal("0.1").add(new BigDecimal("0.2")));

        BigDecimal valor = new BigDecimal("15.50");
        BigDecimal juros = valor.multiply(new BigDecimal("0.05"));
        System.out.println(juros);
        System.out.println(valor.add(juros).setScale(2, RoundingMode.HALF_UP));

        BigDecimal a = new BigDecimal("2.0"), b = new BigDecimal("2.00");
        System.out.println(a.equals(b) + " " + (a.compareTo(b) == 0));
    }
}`,
          notes: [
            {
              from: 5,
              to: 6,
              text: "Crie a partir de texto. A partir de `0.1` você herda o erro do `double`, agora com todas as casas.",
            },
            {
              from: 9,
              to: 11,
              text: "Diga como arredondar, e só no fim. `add` e `multiply` devolvem outro número; o original não muda.",
            },
            {
              from: 14,
              text: "Compare com `compareTo`. O `equals` também olha a quantidade de casas, e para ele 2.0 e 2.00 são diferentes.",
            },
          ],
          output:
            "0.1000000000000000055511151231257827021181583404541015625\n0.3\n0.7750\n16.28\nfalse true",
        },
        {
          k: "texto",
          text: "A mesma conta em `double`, arredondada com `Math.round`, dá 16.27. O valor exato é 16.275, e o `double` guardou um pouco menos. `HALF_UP` manda o meio para cima, como se aprende na escola: 10.605 vira 10.61. `HALF_EVEN` manda para o vizinho par, e o mesmo número vira 10.60. Quem decide é a regra do negócio; o seu papel é perguntar e escrever no código.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "java",
            id: "boleto-em-atraso",
            title: "O boleto que atrasou",
            prompt:
              "Escreva `total(String valor, String taxaDiaria, int dias)`. Com valor `15.50`, taxa `0.01` e 5 dias, o juro é 15.50 × 0.01 × 5, e o total é `16.28`.\n- Devolve o valor mais o juro, com 2 casas e arredondamento `HALF_UP`.\n- Arredonda uma vez só, no fim.\n- Valor, taxa ou dias negativos lançam `IllegalArgumentException`. Zero é permitido nos três.",
            level: "pratica",
            starter: `import java.math.*;

static BigDecimal total(String valor, String taxaDiaria, int dias) {
    // para recusar: throw new IllegalArgumentException("dias não pode ser negativo");
    double v = Double.parseDouble(valor);
    double juro = v * Double.parseDouble(taxaDiaria) * dias;
    return BigDecimal.valueOf(Math.round((v + juro) * 100), 2);
}
`,
            solution: `import java.math.*;

static BigDecimal total(String valor, String taxaDiaria, int dias) {
    BigDecimal v = new BigDecimal(valor);
    BigDecimal taxa = new BigDecimal(taxaDiaria);
    if (v.signum() < 0 || taxa.signum() < 0 || dias < 0) {
        throw new IllegalArgumentException("valor, taxa e dias não podem ser negativos");
    }
    BigDecimal juro = v.multiply(taxa).multiply(new BigDecimal(dias));
    return v.add(juro).setScale(2, RoundingMode.HALF_UP);
}
`,
            tests: [
              {
                name: "o exemplo do enunciado, com meio centavo",
                expr: 'total("15.50", "0.01", 5)',
                expect: "16.28",
                hint: "O valor exato é 16.275. Em `double` ele fica um pouco abaixo e o arredondamento desce.",
              },
              { name: "conta sem sobra", expr: 'total("150.00", "0.01", 10)', expect: "165.00" },
              {
                name: "sem atraso, o valor não muda",
                expr: 'total("80.00", "0.01", 0)',
                expect: "80.00",
              },
              {
                name: "valor zero é permitido",
                expr: 'total("0", "0.01", 5)',
                expect: "0.00",
                hint: "Só o negativo é recusado. Compare com menor que zero.",
              },
              {
                name: "meio centavo sobe",
                expr: 'total("10.50", "0.001", 10)',
                expect: "10.61",
                hint: "O valor exato é 10.605. `HALF_UP` leva o meio para cima; outros modos, não.",
              },
              {
                name: "arredonda só no fim",
                expr: 'total("1.00", "0.004", 3)',
                expect: "1.01",
                hint: "O juro de cada dia é 0.004. Arredondado dia a dia ele vira zero três vezes.",
              },
              {
                name: "o resultado sempre tem duas casas",
                expr: 'total("10", "0", 3)',
                expect: "10.00",
                hint: "`setScale(2, …)` também completa com zeros.",
              },
              {
                name: "valor muito alto não perde centavo",
                expr: 'total("99999999999999.99", "0", 1)',
                expect: "99999999999999.99",
                hint: "Um `double` guarda cerca de 15 algarismos. Este valor tem 16.",
              },
              {
                name: "dias negativos são recusados",
                expr: '{ try { total("10.00", "0.01", -1); return "aceitou"; } catch (IllegalArgumentException e) { return "recusou"; } }',
                expect: "recusou",
              },
              {
                name: "valor negativo é recusado",
                expr: '{ try { total("-10.00", "0.01", 1); return "aceitou"; } catch (IllegalArgumentException e) { return "recusou"; } }',
                expect: "recusou",
                hint: "`signum()` devolve -1, 0 ou 1 conforme o sinal do `BigDecimal`.",
              },
              {
                name: "taxa negativa é recusada",
                expr: '{ try { total("10.00", "-0.01", 1); return "aceitou"; } catch (IllegalArgumentException e) { return "recusou"; } }',
                expect: "recusou",
              },
            ],
            hints: [
              "Crie os dois números com `new BigDecimal(texto)` e não passe por `double` em nenhum momento.",
              "`multiply` e `add` fazem as contas. Os dias viram `new BigDecimal(dias)`. `v.signum() < 0` diz se é negativo.",
              "A última linha é `return v.add(juro).setScale(2, RoundingMode.HALF_UP);`.",
            ],
            explain:
              'Texto que não é número também cai fora: `new BigDecimal("abc")` lança `NumberFormatException`, que é um tipo de `IllegalArgumentException`. No seu computador, faça a tabela com dez casos nas duas versões e procure os que terminam em meio centavo. É neles que o `double` erra.',
          },
        },
      ],
    },
    {
      id: "o-texto-que-nao-muda",
      title: "O texto que não muda",
      covers: ["be-java-sintaxe-e-tipos--texto"],
      blocks: [
        {
          k: "texto",
          text: '`String` é objeto, então vale a regra do `Integer`: compare com `equals`. O `==` às vezes dá certo porque textos iguais escritos no código-fonte viram um objeto só. O texto que chega de um arquivo ou da rede é outro objeto, e a comparação falha com as mesmas letras. Escreva `"pago".equals(status)`: com o texto fixo na frente, `status` pode até ser `null`.',
        },
        {
          k: "texto",
          text: "Uma `String` também não muda depois de criada. Todo método que parece alterar devolve um texto novo. Quem ignora o que voltou não fez nada, e o compilador não reclama.",
        },
        {
          k: "codigo",
          lang: "java",
          title: "Três ferramentas de texto",
          code: `public class Main {
    public static void main(String[] args) {
        String nome = "  Ana ";
        nome.strip();
        System.out.println("[" + nome + "]");
        nome = nome.strip();
        System.out.println("[" + nome + "]");

        StringBuilder linha = new StringBuilder();
        for (String item : new String[] {"caneta", "caderno"}) {
            if (!linha.isEmpty()) {
                linha.append(", ");
            }
            linha.append(item);
        }

        String aviso = """
                Olá, %s!
                Seu pedido: %s.
                """.formatted(nome, linha);
        System.out.print(aviso);
    }
}`,
          notes: [
            { from: 4, text: "O texto sem espaços foi criado e jogado fora." },
            {
              from: 9,
              to: 15,
              text: "`StringBuilder` é um rascunho que cresce no lugar. Com `+=` num laço, cada volta copiaria o texto inteiro.",
            },
            {
              from: 17,
              to: 20,
              text: "Bloco de texto: três aspas, linhas de verdade, e a margem comum some. `formatted` preenche os `%s` na ordem.",
            },
          ],
          output: "[  Ana ]\n[Ana]\nOlá, Ana!\nSeu pedido: caneta, caderno.",
        },
        {
          k: "texto",
          text: "Para saber se a pessoa preencheu o campo, use `isBlank()`, que trata só espaços como vazio. `isEmpty()` considera três espaços um texto preenchido. E, fora do programa, letra vira byte: em UTF-8, `ação` tem 4 letras e ocupa 6 bytes. Se um acento aparecer como `Ã§`, alguém gravou em UTF-8 e leu em outra codificação.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "java",
            id: "linha-da-planilha",
            title: "Uma linha para a planilha",
            prompt:
              'Escreva `linha(String[] campos)`, que monta uma linha para importar numa planilha:\n- tira os espaços das pontas de cada campo, sem mexer nos do meio;\n- campo vazio ou só com espaços vira `-`;\n- separa os campos com `;`, sem `;` no fim;\n- sem campo nenhum, devolve um texto vazio.\nExemplo: `" Ana "`, `""` e `"Boa Vista"` viram `Ana;-;Boa Vista`.',
            level: "pratica",
            starter: `static String linha(String[] campos) {
    String linha = "";
    for (String campo : campos) {
        campo.strip();
        linha += campo + ";";
    }
    return linha;
}
`,
            solution: `static String linha(String[] campos) {
    StringBuilder linha = new StringBuilder();
    for (int i = 0; i < campos.length; i++) {
        if (i > 0) {
            linha.append(";");
        }
        if (campos[i].isBlank()) {
            linha.append("-");
        } else {
            linha.append(campos[i].strip());
        }
    }
    return linha.toString();
}
`,
            tests: [
              {
                name: "o exemplo do enunciado",
                expr: 'linha(new String[] {" Ana ", "", "Boa Vista"})',
                expect: "Ana;-;Boa Vista",
                hint: "Confira nesta ordem: espaços nas pontas, campo vazio, `;` sobrando no fim.",
              },
              {
                name: "campo só com espaços vira -",
                expr: 'linha(new String[] {"   ", "azul"})',
                expect: "-;azul",
                hint: "`isEmpty` acha que três espaços são um texto preenchido.",
              },
              {
                name: "um campo só, sem ponto e vírgula",
                expr: 'linha(new String[] {"caneta"})',
                expect: "caneta",
              },
              {
                name: "o último campo vazio continua na linha",
                expr: 'linha(new String[] {"caneta", ""})',
                expect: "caneta;-",
              },
              {
                name: "sem campos, texto vazio",
                expr: '"[" + linha(new String[] {}) + "]"',
                expect: "[]",
                hint: "Se você corta o último caractere no fim, o que acontece quando não há nenhum?",
              },
            ],
            hints: [
              "`campo.strip()` sozinho não muda `campo`. Use o texto que ele devolve.",
              "Ponha o `;` antes de cada campo, menos do primeiro. Um laço com `i` deixa isso fácil.",
              "`if (campos[i].isBlank())` escolhe entre `-` e `campos[i].strip()`.",
            ],
            explain:
              'Pôr o separador antes, a partir do segundo item, evita apagar o último depois. O texto vazio também sai certo sem tratamento à parte. A biblioteca tem `String.join(";", campos)` para o caso simples; aqui cada campo precisava de limpeza antes.',
          },
        },
      ],
    },
    {
      id: "que-caminho-seguir",
      title: "Que caminho seguir",
      covers: ["be-java-sintaxe-e-tipos--controle-de-fluxo"],
      blocks: [
        {
          k: "texto",
          text: "O `for` com contador serve quando a posição importa; o for-each, quando só o item importa; o `while`, quando você não sabe quantas voltas serão: `while (tentativas < 3) { … }`. Dentro de qualquer um, `continue` pula para a próxima volta e `break` sai do laço.",
        },
        {
          k: "codigo",
          lang: "java",
          title: "Leituras de um sensor",
          code: `public class Main {
    public static void main(String[] args) {
        int[] leituras = {21, -1, 23, 999, 22};
        int soma = 0;
        for (int leitura : leituras) {
            if (leitura == 999) break;
            if (leitura < 0) continue;
            soma += leitura;
        }
        System.out.println(soma);
    }
}`,
          notes: [
            { from: 6, text: "999 é o aviso de fim. O 22 que vem depois nunca é lido." },
            { from: 7, text: "Leitura inválida: ignora e segue para a próxima." },
          ],
          output: "44",
        },
        {
          k: "texto",
          text: "As condições se combinam com `&&` (e), `||` (ou) e `!` (não). As duas primeiras param assim que a resposta está decidida, e isso é uma ferramenta: em `cupom != null && cupom.isBlank()`, se `cupom` é `null` o lado direito nem executa. Troque a ordem e o programa cai com `NullPointerException`. A pergunta que protege vem sempre primeiro.",
        },
        {
          k: "texto",
          text: "Uma cadeia de `if` que compara sempre a mesma variável pede um `switch`. A forma atual é uma expressão: ela devolve um valor, que você guarda ou retorna. Cada `case` com `->` executa só o seu lado. Vários valores cabem no mesmo `case`, separados por vírgula. Se um caso precisa de mais de uma linha, abra chaves e entregue o valor com `yield`. E o `default` cobre o que sobrou; sem ele, um `switch` sobre texto que devolve valor não compila.",
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "O `switch` com dois-pontos",
          text: 'Em código antigo você vai achar `case "Sul":` com `break` no fim. Sem o `break`, a execução cai no caso seguinte e continua. Quase sempre foi esquecimento, e compila. Ao encontrar um, troque pela forma com `->`.',
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "prazo-de-entrega",
            title: "De `if` em `if` até um `switch`",
            prompt:
              "Este código decidia o prazo:\n- Sul ou Sudeste: 3 dias\n- Norte: 9 dias, ou 12 quando o pacote é grande\n- qualquer outra região: 6 dias\nComplete a versão com `switch`, que devolve o mesmo valor em todos os casos.",
            level: "pratica",
            lang: "java",
            template: `static int prazo(String regiao, boolean grande) {
    return {{1}} (regiao) {
        case "Sul", {{2}} -> 3;
        case "Norte" {{3}} {
            int dias = 9;
            if (grande) dias = 12;
            {{4}} dias;
        }
        {{5}} -> 6;
    };
}`,
            blanks: [
              { accept: ["switch"] },
              { accept: ['"Sudeste"'] },
              { accept: ["->"] },
              { accept: ["yield"] },
              { accept: ["default"] },
            ],
            hints: [
              "O `return` está fora do `switch`: a expressão inteira produz o número.",
              "Dentro das chaves, `return` não vale. A palavra que entrega o valor do caso é outra.",
              "Texto vai entre aspas duplas. O último caso é o que recebe todas as regiões que sobraram.",
            ],
            explain:
              "Com a expressão, o compilador cobra que todo caminho entregue um valor. Na cadeia de `if`, esquecer a região Norte devolveria 6 dias e ninguém saberia. No último tópico desta fase você vai tirar até o `default` e deixar o compilador achar o caso que faltou.",
          },
        },
      ],
    },
    {
      id: "metodos-que-se-explicam",
      title: "Métodos que se explicam",
      covers: [
        "be-java-sintaxe-e-tipos--metodos-e-escopo",
        "be-java-sintaxe-e-tipos--var-e-legibilidade",
      ],
      blocks: [
        {
          k: "texto",
          text: "A assinatura de um método é o nome mais os tipos dos parâmetros. Dois métodos podem ter o mesmo nome se os parâmetros mudam: é a sobrecarga, que explica por que `println` aceita número, texto e tudo o mais. O compilador escolhe pelos tipos que você passou, e mudar só o tipo de retorno não basta para criar outro método. Um parâmetro escrito `int... outros` aceita zero, um ou vários valores, e dentro do método ele é um array.",
        },
        {
          k: "comparacao",
          left: {
            title: "Condições aninhadas",
            verdict: "evite",
            text: "Para achar o caso normal você atravessa três níveis.",
            code: {
              lang: "java",
              code: `static int frete(int total, boolean retira) {
    int valor;
    if (!retira) {
        if (total < 20000) {
            valor = 1500;
        } else {
            valor = 0;
        }
    } else {
        valor = 0;
    }
    return valor;
}`,
            },
          },
          right: {
            title: "Retorno antecipado",
            verdict: "prefira",
            text: "Os casos especiais saem primeiro. O que sobra é a regra.",
            code: {
              lang: "java",
              code: `static int frete(int total, boolean retira) {
    if (retira) return 0;
    if (total >= 20000) return 0;
    return 1500;
}`,
            },
          },
        },
        {
          k: "texto",
          text: "Uma variável só existe dentro das chaves em que nasceu: esse é o escopo dela. Declare perto do uso e no menor bloco possível. Se o valor não deve mudar, escreva `final` na frente, e o compilador recusa a segunda atribuição. Só cuide de um detalhe: `final int[] precos` impede trocar de array, mas `precos[0] = 5` continua permitido.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "java",
            id: "o-mais-barato",
            title: "O mais barato, com quantos vierem",
            prompt:
              "Escreva `maisBarato(int primeiro, int... outros)`, que devolve o menor preço entre todos os argumentos, em centavos. Preço 0 quer dizer indisponível e não conta. Se nenhum estiver disponível, devolve 0.\nExemplos: `maisBarato(900)` dá 900, e `maisBarato(900, 0, 450)` dá 450.",
            level: "pratica",
            starter: `static int maisBarato(int primeiro, int... outros) {
    int menor = primeiro;
    // outros é um array: percorra
    return menor;
}
`,
            solution: `static int maisBarato(int primeiro, int... outros) {
    int menor = primeiro;
    for (int preco : outros) {
        if (preco == 0) continue;
        if (menor == 0 || preco < menor) menor = preco;
    }
    return menor;
}
`,
            tests: [
              { name: "um preço só", expr: "maisBarato(900)", expect: "900" },
              {
                name: "o indisponível não vence",
                expr: "maisBarato(900, 0, 450)",
                expect: "450",
                hint: "0 é menor que tudo. Pule esse valor antes de comparar.",
              },
              { name: "o primeiro já é o menor", expr: "maisBarato(300, 700, 500)", expect: "300" },
              {
                name: "o primeiro está indisponível",
                expr: "maisBarato(0, 700, 500)",
                expect: "500",
                hint: "Se `menor` começa em 0, nenhum preço consegue ser menor que ele.",
              },
              { name: "nenhum disponível", expr: "maisBarato(0, 0)", expect: "0" },
              {
                name: "o indisponível no fim",
                expr: "maisBarato(900, 450, 0)",
                expect: "450",
                hint: "O 0 que vem por último não pode tomar o lugar de um preço de verdade.",
              },
              { name: "o menor no meio", expr: "maisBarato(900, 800, 100, 850)", expect: "100" },
            ],
            hints: [
              "Percorra `outros` com for-each e guarde o menor até agora.",
              "`if (preco == 0) continue;` pula o indisponível.",
              "Falta o caso em que o primeiro é 0: troque `menor` quando `menor == 0 || preco < menor`. O `||` quer dizer ou.",
            ],
            explain:
              "Pedir o primeiro à parte obriga quem chama a passar pelo menos um valor, e quem cobra isso é o compilador. O 0 que significa indisponível foi o que complicou o método. Um valor especial misturado aos comuns sempre cobra esse preço, e você vai aprender formas melhores de dizer que algo falta.",
          },
        },
        {
          k: "texto",
          text: 'Desde o Java 10 você pode escrever `var` no lugar do tipo de uma variável local. O tipo continua existindo e continua fixo: `var total = 0;` cria um `int`, e `total = "dez"` não compila. O compilador lê o tipo do lado direito. A pessoa que revisa precisa conseguir fazer o mesmo.',
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "onde-o-var-atrapalha",
            title: "Onde o `var` atrapalha",
            prompt:
              "Quatro linhas chegaram para revisão, e em todas o código funciona. Em qual você pediria para escrever o tipo por extenso?",
            level: "aquecimento",
            options: [
              {
                text: "`var linha = new StringBuilder();`",
                correct: false,
                feedback:
                  "O tipo está escrito na própria linha. Repetir dos dois lados só ocuparia espaço.",
              },
              {
                text: "`var saldo = conta.consulta();`",
                correct: true,
                feedback:
                  "Pode ser `long` em centavos, `double` ou `BigDecimal`, e a diferença decide se a conta seguinte está certa. Quem lê precisa abrir outro arquivo para saber.",
              },
              {
                text: '`var cidade = "Boa Vista";`',
                correct: false,
                feedback: "As aspas dizem tudo: é uma `String`.",
              },
              {
                text: '`var juro = new BigDecimal("0.01");`',
                correct: false,
                feedback: "O nome do tipo está à direita do `new`.",
              },
            ],
            hints: ["Cubra o lado esquerdo e tente dizer o tipo olhando só para o direito."],
            explain:
              "A regra prática é essa: `var` quando o lado direito mostra o tipo. Em dinheiro e em limites de tamanho, seja explícito mesmo quando parecer repetido, porque o tipo ali é parte da regra.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "achar-linha",
    id: "revisao-do-fechamento",
    title: "Compila, passa no teste e está errado",
    prompt:
      "Um colega pede revisão do fechamento do mês. Nos testes dele, com três pedidos pequenos, a saída parece boa. O que o método deveria fazer:\n- somar os pedidos com status `pago`, e um mês bom passa de 3 bilhões de centavos;\n- calcular a média com as casas decimais;\n- calcular a tarifa de 1,5% exata, arredondada para o centavo;\n- escrever o nome do mês sem os espaços que vieram do formulário.\nMarque as cinco linhas que você mudaria.",
    level: "desafio",
    lang: "java",
    code: `static String fechamento(int[] pedidos, String[] status, String mes) {
    int total = 0;
    int pagos = 0;
    for (int i = 0; i < pedidos.length; i++) {
        if (status[i] == "pago") {
            total += pedidos[i];
            pagos++;
        }
    }
    if (pagos == 0) {
        return "Nenhum pedido pago.";
    }
    double media = total / pagos;
    BigDecimal taxa = new BigDecimal(0.015);
    BigDecimal tarifa = taxa.multiply(BigDecimal.valueOf(total));
    tarifa = tarifa.setScale(0, RoundingMode.HALF_UP);
    mes.strip();
    return mes + ": " + total + ", média " + media + ", tarifa " + tarifa;
}`,
    lines: [2, 5, 13, 14, 17],
    hints: [
      "Um defeito por capítulo: o tipo que não cabe, a divisão, a comparação, o dinheiro e o texto que não muda.",
      "Na soma, mude a declaração da variável: a linha que soma continua igual depois. O laço, o `if (pagos == 0)` e o `setScale` estão certos.",
      "Procure um `==` entre textos, uma divisão entre dois inteiros, um `BigDecimal` criado sem aspas e um método de texto cujo resultado ninguém guardou.",
    ],
    explain:
      'O conserto cabe em cinco trocas: `long total`, `"pago".equals(status[i])`, `(double) total / pagos`, `new BigDecimal("0.015")` e `mes = mes.strip()`. Nenhuma ferramenta parou esse código: ele compila e passa nos três pedidos de teste. Em revisão, passe os olhos nesses cinco pontos antes de discutir nomes.',
  },
  recap: [
    "O tipo fixa quanto cabe. `long` para soma que cresce, `Math.addExact` quando estourar é defeito.",
    "Inteiro dividido por inteiro corta as casas antes de chegar na variável.",
    "Java passa sempre uma cópia. De um objeto, a cópia é do endereço.",
    "`==` compara endereço; `equals` compara conteúdo. Vale para `String`, `Integer` e qualquer objeto.",
    "Dinheiro em `BigDecimal` criado de texto, arredondado uma vez, comparado com `compareTo`.",
    "`String` não muda: use o texto que o método devolveu.",
  ],
};
