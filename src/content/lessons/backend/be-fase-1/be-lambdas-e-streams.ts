import type { Lesson } from "@/domain/lesson";

const VENDA =
  "record Venda(String vendedor, String regiao, String produto, int centavos, String mes) {}";

export const lesson: Lesson = {
  topicId: "be-lambdas-e-streams",
  opening:
    "Quinta-feira, e é a quarta vez na semana que pedem o mesmo relatório. Na segunda era o total da região Norte. Na terça, o das vendas acima de 100 reais. Ontem, o da Ana. Hoje, o de março. No seu código há três métodos quase iguais: o mesmo laço, a mesma soma, e um `if` diferente no meio. Você vai copiar e colar de novo?",
  goal: "No fim você passa um trecho de comportamento como argumento, monta um pipeline dizendo o tipo que sai de cada etapa, agrupa e soma dados sem variável auxiliar, prevê quantas vezes cada operação executa e sabe quando um laço comum ganha.",
  chapters: [
    {
      id: "o-if-como-argumento",
      title: "O `if` como argumento",
      covers: [
        "be-lambdas-e-streams--interfaces-funcionais",
        "be-lambdas-e-streams--lambda-e-referencia-de-metodo",
      ],
      blocks: [
        {
          k: "texto",
          text: "Os três métodos só diferem na pergunta feita a cada venda. Se a pergunta puder entrar como parâmetro, sobra um método. Em Java, isso é uma interface com um único método abstrato, chamada interface funcional. A `Predicate<Venda>` tem o método `test`, que recebe uma venda e devolve `true` ou `false`. E a lambda é o jeito curto de criar um objeto dela, sem escrever uma classe.",
        },
        {
          k: "codigo",
          lang: "java",
          title: "Um laço, quatro relatórios",
          code: `import java.util.*;
import java.util.function.Predicate;

public class Main {
    record Venda(String vendedor, String regiao, int centavos) {}

    static int total(List<Venda> vendas, Predicate<Venda> filtro) {
        int total = 0;
        for (Venda venda : vendas) {
            if (filtro.test(venda)) total += venda.centavos();
        }
        return total;
    }

    public static void main(String[] args) {
        List<Venda> vendas = List.of(
            new Venda("Ana", "Norte", 30_000),
            new Venda("Beto", "Sul", 8_000),
            new Venda("Ana", "Sul", 12_000));

        System.out.println(total(vendas, v -> v.regiao().equals("Norte")));
        System.out.println(total(vendas, v -> v.centavos() > 10_000));
        System.out.println(total(vendas, v -> v.vendedor().equals("Ana")));
    }
}`,
          notes: [
            { from: 10, text: "O método não sabe qual é a pergunta. Só faz e olha a resposta." },
            {
              from: 21,
              to: 23,
              text: "`v` é o parâmetro. Depois da seta vem a resposta, sem `return`. O compilador já sabe que `v` é uma `Venda`.",
            },
          ],
          output: "30000\n42000\n42000",
        },
        {
          k: "tabela",
          caption: "As interfaces prontas que você mais vai encontrar",
          head: ["Interface", "Recebe e devolve", "Exemplo"],
          rows: [
            ["`Predicate<T>`", "um `T`, devolve sim ou não", "`v -> v.centavos() > 0`"],
            ["`Function<T, R>`", "um `T`, devolve um `R`", "`v -> v.regiao()`"],
            ["`Consumer<T>`", "um `T`, não devolve nada", "`v -> imprime(v)`"],
            ["`Supplier<T>`", "nada, devolve um `T`", "`() -> new ArrayList<>()`"],
            ["`BiFunction<A, B, R>`", "dois valores, devolve um `R`", "`(a, b) -> a + b`"],
          ],
        },
        {
          k: "texto",
          text: "Quando a lambda só repassa o parâmetro para um método, o nome do método basta: `v -> v.regiao()` vira `Venda::regiao`, e `texto -> new Produto(texto)` vira `Produto::new`. É a referência de método. E, se o seu domínio tem um nome bom para a operação, crie a sua interface. `interface Desconto { int aplica(int total); }` diz mais que `Function<Integer, Integer>`, e aceita lambda do mesmo jeito.",
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "A lambda não altera variável de fora",
          text: "Ela pode ler uma variável local que nunca muda depois de receber valor. Com `lista.forEach(n -> soma += n)` o compilador recusa: `local variables referenced from a lambda expression must be final or effectively final`. Não contorne com um array de uma posição. O que você quer é uma soma, e o quarto capítulo mostra como pedir. Já o `this` dentro da lambda é o do objeto em que ela foi escrita.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "java",
            id: "a-pergunta-vira-parametro",
            title: "Perguntas que se combinam",
            prompt: `Já existe \`${VENDA}\`. Escreva três métodos:\n- \`conta(List<Venda> vendas, Predicate<Venda> filtro)\` devolve quantas vendas passam no filtro;\n- \`daRegiao(String regiao)\` devolve um \`Predicate<Venda>\` que aceita só a região com exatamente esse nome;\n- \`entre(int minimo, int maximo)\` devolve um \`Predicate<Venda>\` que aceita valores do mínimo ao máximo, incluindo os dois.`,
            level: "aquecimento",
            setup: `import java.util.*;
import java.util.function.*;

${VENDA}

class Dados {
    static final List<Venda> VENDAS = List.of(
        new Venda("Ana", "Norte", "caneta", 300, "2026-01"),
        new Venda("Beto", "Sul", "caderno", 1200, "2026-01"),
        new Venda("Ana", "Sul", "caneta", 500, "2026-02"),
        new Venda("Caio", "Norte", "agenda", 2500, "2026-02"));
}
`,
            starter: `import java.util.*;
import java.util.function.*;

static int conta(List<Venda> vendas, Predicate<Venda> filtro) {
    return vendas.size();
}

static Predicate<Venda> daRegiao(String regiao) {
    return venda -> true;
}

static Predicate<Venda> entre(int minimo, int maximo) {
    return venda -> true;
}
`,
            solution: `import java.util.*;
import java.util.function.*;

static int conta(List<Venda> vendas, Predicate<Venda> filtro) {
    int quantas = 0;
    for (Venda venda : vendas) {
        if (filtro.test(venda)) {
            quantas++;
        }
    }
    return quantas;
}

static Predicate<Venda> daRegiao(String regiao) {
    return venda -> venda.regiao().equals(regiao);
}

static Predicate<Venda> entre(int minimo, int maximo) {
    return venda -> venda.centavos() >= minimo && venda.centavos() <= maximo;
}
`,
            tests: [
              {
                name: "conta com uma pergunta escrita na hora",
                expr: 'conta(Dados.VENDAS, v -> v.vendedor().equals("Ana"))',
                expect: "2",
                hint: "Pergunte a cada venda com `filtro.test(venda)`.",
              },
              {
                name: "conta quando ninguém passa",
                expr: "conta(Dados.VENDAS, v -> false)",
                expect: "0",
              },
              {
                name: "só a região pedida",
                expr: 'conta(Dados.VENDAS, daRegiao("Norte"))',
                expect: "2",
              },
              {
                name: "nome parecido não é a mesma região",
                expr: 'conta(Dados.VENDAS, daRegiao("S")) + " " + conta(Dados.VENDAS, daRegiao("sul"))',
                expect: "0 0",
                hint: "`S` é só o começo de `Sul`, e `sul` tem outra letra. Compare o texto inteiro.",
              },
              {
                name: "a região pode vir de um texto montado",
                expr: '{ String s = "Su"; return daRegiao(s + "l").test(Dados.VENDAS.get(1)); }',
                expect: "true",
                hint: "Texto se compara com `equals`. O `==` funciona só às vezes.",
              },
              {
                name: "entre inclui as duas pontas",
                expr: "conta(Dados.VENDAS, entre(300, 1200))",
                expect: "3",
              },
              {
                name: "as duas perguntas se combinam",
                expr: 'conta(Dados.VENDAS, daRegiao("Sul").and(entre(1000, 9000)))',
                expect: "1",
                hint: "`and` já vem na `Predicate`. Basta que cada um dos seus métodos devolva a pergunta certa.",
              },
            ],
            hints: [
              "`conta` é o laço do exemplo, somando 1 em vez do valor.",
              "`daRegiao` devolve uma lambda que usa o parâmetro `regiao`: `return venda -> …;`.",
              "`venda -> venda.regiao().equals(regiao)` e `venda -> venda.centavos() >= minimo && venda.centavos() <= maximo`.",
            ],
            explain:
              "`daRegiao` devolveu uma lambda que se lembra do `regiao` recebido, mesmo depois de o método terminar. Isso se chama captura. Com `and`, `or` e `negate` você monta perguntas maiores a partir das pequenas, e o quinto relatório da semana não pede método novo.",
          },
        },
      ],
    },
    {
      id: "nada-acontece-ate-pedirem",
      title: "Nada acontece até alguém pedir",
      covers: ["be-lambdas-e-streams--pipeline"],
      blocks: [
        {
          k: "texto",
          text: "Uma stream é uma esteira por onde os itens passam, um a um. Ela não guarda nada: tem uma fonte, como `vendas.stream()`, etapas no meio e uma operação no fim. As do meio, chamadas intermediárias, devolvem outra stream e só descrevem o que fazer. A do fim, a terminal, pede o resultado e põe a esteira para andar.",
        },
        {
          k: "diagrama",
          caption: "Só a última etapa liga a esteira",
          diagram: {
            type: "fluxo",
            direction: "horizontal",
            nodes: [
              { id: "fonte", label: "vendas.stream()", hint: "fonte" },
              { id: "filtra", label: "filter", hint: "descreve" },
              { id: "mapeia", label: "map", hint: "descreve" },
              { id: "fim", label: "toList()", hint: "executa", accent: true },
            ],
            edges: [
              { from: "fonte", to: "filtra" },
              { from: "filtra", to: "mapeia" },
              { from: "mapeia", to: "fim" },
            ],
          },
        },
        {
          k: "texto",
          text: "Ser preguiçosa tem uma vantagem prática: a esteira para assim que a resposta está pronta. E tem uma pegadinha: sem operação terminal, o código compila, roda e não faz absolutamente nada. A esteira também só anda uma vez. Usar a mesma stream de novo lança `IllegalStateException`; para outro resultado, chame `vendas.stream()` outra vez.",
        },
        {
          k: "tabela",
          caption: "O que pedir no fim da esteira",
          head: ["Você quer", "Operação", "Para antes do fim?"],
          rows: [
            ["uma lista", "`toList()`", "não"],
            [
              "um exemplo qualquer que sirva",
              "`findFirst()`, devolve `Optional`",
              "sim, no primeiro",
            ],
            [
              "saber se existe algum",
              "`anyMatch(…)`, `noneMatch(…)`",
              "sim, quando a resposta sai",
            ],
            ["o maior, segundo um critério", "`max(…)`, devolve `Optional`", "não"],
            ["fazer algo com cada um", "`forEach(…)`", "não"],
          ],
        },
        {
          k: "texto",
          text: 'A fonte não precisa ser uma lista. `Stream.of("a", "b")` parte de valores soltos, `Arrays.stream(vetor)` parte de um array, e `texto.lines()` entrega as linhas de um texto. Um mapa não tem `stream()`: escolha entre `mapa.keySet()`, `mapa.values()` e `mapa.entrySet()`, que traz os pares, e chame `stream()` nele.',
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            id: "quantas-vezes-cada-um",
            title: "Quantas vezes cada etapa roda?",
            prompt:
              "`findFirst` quer só o primeiro que chegar ao fim. O segundo pipeline não tem operação terminal. Escreva tudo o que o programa imprime.",
            level: "pratica",
            lang: "java",
            code: `import java.util.stream.*;

public class Main {
    static boolean grande(int n) {
        System.out.println("filtra " + n);
        return n > 10;
    }

    static int dobra(int n) {
        System.out.println("dobra " + n);
        return n * 2;
    }

    public static void main(String[] args) {
        int achado = Stream.of(5, 12, 8, 20)
            .filter(n -> grande(n))
            .map(n -> dobra(n))
            .findFirst()
            .orElse(0);
        System.out.println(achado);

        Stream.of(1, 2, 3).map(n -> dobra(n));
        System.out.println("fim");
    }
}`,
            accept: ["filtra 5\nfiltra 12\ndobra 12\n24\nfim"],
            hints: [
              "Cada número percorre a esteira inteira antes de o próximo entrar. Comece pelo 5: ele passa no filtro?",
              "Quando o 12 chega ao fim, `findFirst` tem o que queria. O 8 e o 20 entram?",
              "A segunda esteira nunca foi ligada.",
            ],
            explain:
              "O filtro rodou duas vezes e o `dobra`, uma. Quem imagina que o `filter` percorre tudo antes do `map` esperaria quatro e duas. Com dez mil itens, essa diferença é o que separa achar o primeiro de processar todos.",
          },
        },
        {
          k: "aviso",
          tone: "na-pratica",
          title: "Veja a esteira por dentro",
          text: "No IntelliJ IDEA, pare o depurador na linha da stream e escolha `Trace Current Stream Chain`, no menu de três pontos do painel de depuração. Ele mostra os valores antes e depois de cada etapa. É o jeito mais rápido de achar em qual delas o seu dado sumiu.",
        },
      ],
    },
    {
      id: "escolher-transformar-achatar",
      title: "Escolher, transformar, achatar",
      covers: ["be-lambdas-e-streams--map-filter-flatmap"],
      blocks: [
        {
          k: "texto",
          text: "`filter` deixa passar alguns, e o tipo continua o mesmo. `map` troca cada item por outro, um para um, e o tipo muda. `flatMap` serve quando cada item vira vários: a sua função devolve uma stream, e o `flatMap` junta todas numa só. Se cada pedido tem uma lista de itens, `map(Pedido::itens)` dá uma stream de listas; `flatMap(p -> p.itens().stream())` dá uma stream de itens.",
        },
        {
          k: "codigo",
          lang: "java",
          title: "O tipo muda a cada etapa",
          code: `import java.util.*;

public class Main {
    record Pedido(String cliente, int centavos, List<String> itens) {}

    public static void main(String[] args) {
        List<Pedido> pedidos = List.of(
            new Pedido("Ana", 1200, List.of("caneta", "caderno")),
            new Pedido("Beto", 9000, List.of("mochila")),
            new Pedido("Caio", 1200, List.of("caneta")));

        List<String> itens = pedidos.stream()
            .filter(p -> p.centavos() < 5000)
            .flatMap(p -> p.itens().stream())
            .distinct()
            .sorted()
            .toList();
        System.out.println(itens);

        System.out.println(pedidos.stream()
            .sorted(Comparator.comparing(Pedido::centavos).reversed()
                .thenComparing(Pedido::cliente))
            .map(Pedido::cliente)
            .limit(2)
            .toList());
    }
}`,
          notes: [
            { from: 13, text: "Entram pedidos, saem pedidos: dois." },
            { from: 14, text: "Entram pedidos, saem textos: três." },
            {
              from: 15,
              to: 16,
              text: "`distinct` tira o repetido, usando `equals`. `sorted` põe em ordem.",
            },
            {
              from: 21,
              to: 22,
              text: "Do maior para o menor valor e, no empate, pelo nome.",
            },
          ],
          output: "[caderno, caneta]\n[Beto, Ana]",
        },
        {
          k: "texto",
          text: "A ordem das etapas muda o resultado. `limit(2)` antes do `sorted` pega os dois primeiros da lista, em qualquer ordem que eles estejam, e só então ordena. Filtre cedo, para que as etapas seguintes trabalhem menos, e corte por último. O `toList()` do fim devolve uma lista que não aceita alteração: um `add` nela lança `UnsupportedOperationException`.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "java",
            id: "o-que-separar-no-estoque",
            title: "O que separar no estoque",
            prompt:
              "Já existem `record Item(String nome, int quantidade)` e `record Pedido(String cliente, boolean pago, List<Item> itens)`. Escreva `separar(List<Pedido> pedidos, int limite)`, que devolve os nomes dos itens a separar:\n- só de pedidos pagos, e só itens com quantidade maior que zero;\n- nomes em minúsculas e sem espaços nas pontas, porque `Caneta ` e `caneta` são o mesmo item;\n- sem repetir, em ordem alfabética, no máximo `limite` nomes.",
            level: "pratica",
            setup: `import java.util.*;

record Item(String nome, int quantidade) {}
record Pedido(String cliente, boolean pago, List<Item> itens) {}

class Dados {
    static final List<Pedido> PEDIDOS = List.of(
        new Pedido("Ana", true, List.of(new Item("Mochila", 1), new Item("caneta", 3))),
        new Pedido("Beto", false, List.of(new Item("agenda", 1))),
        new Pedido("Caio", true, List.of(new Item(" Caneta ", 2), new Item("borracha", 0), new Item("Caderno", 5))),
        new Pedido("Duda", true, List.of()));
}
`,
            starter: `import java.util.*;

static List<String> separar(List<Pedido> pedidos, int limite) {
    return pedidos.stream()
        .limit(limite)
        .map(Pedido::cliente)
        .toList();
}
`,
            solution: `import java.util.*;

static List<String> separar(List<Pedido> pedidos, int limite) {
    return pedidos.stream()
        .filter(Pedido::pago)
        .flatMap(pedido -> pedido.itens().stream())
        .filter(item -> item.quantidade() > 0)
        .map(item -> item.nome().strip().toLowerCase())
        .distinct()
        .sorted()
        .limit(limite)
        .toList();
}
`,
            tests: [
              {
                name: "todos os itens a separar",
                expr: "separar(Dados.PEDIDOS, 10)",
                expect: "[caderno, caneta, mochila]",
                hint: "Confira nesta ordem: só pagos, os itens de cada um, quantidade, nome limpo, repetidos, ordem.",
              },
              {
                name: "o limite corta depois de ordenar",
                expr: "separar(Dados.PEDIDOS, 2)",
                expect: "[caderno, caneta]",
                hint: "Cortar antes do `sorted` guarda os primeiros que apareceram, e não os primeiros da ordem.",
              },
              {
                name: "o mesmo nome escrito de dois jeitos conta uma vez",
                expr: 'separar(List.of(new Pedido("Ana", true, List.of(new Item("Lápis", 1), new Item("lápis ", 1)))), 5)',
                expect: "[lápis]",
                hint: "Se `distinct` vem antes da limpeza, os dois ainda são diferentes.",
              },
              { name: "sem pedidos", expr: "separar(List.of(), 5)", expect: "[]" },
              {
                name: "ninguém pagou",
                expr: 'separar(List.of(new Pedido("Beto", false, List.of(new Item("agenda", 1)))), 5)',
                expect: "[]",
              },
            ],
            hints: [
              "Escreva ao lado de cada etapa o tipo que sai dela: pedidos, itens, textos. O `flatMap` faz a passagem de pedidos para itens.",
              "Há dois `filter`: um olha o pedido, o outro olha o item. Cada um fica onde o tipo permite.",
              "Depois do `map` com `strip()` e `toLowerCase()`, a ordem é `distinct`, `sorted`, `limit`, `toList`.",
            ],
            explain:
              "Três etapas aqui dependem da posição: limpar antes de tirar repetidos, ordenar antes de cortar, abrir os pedidos antes de olhar a quantidade. Quando um pipeline der resultado estranho, confira primeiro a ordem, e só depois as lambdas.",
          },
        },
      ],
    },
    {
      id: "juntar-no-fim",
      title: "Juntar no fim",
      covers: ["be-lambdas-e-streams--reducao-e-coletores"],
      blocks: [
        {
          k: "texto",
          text: "Reduzir é transformar muitos em um. `reduce(0, Integer::sum)` começa do zero e junta de dois em dois. Serve para um número ou um texto curto, com uma operação que não se importa em que ordem junta. Para montar listas, mapas e textos existe o `collect`, que recebe uma receita pronta da classe `Collectors`. A mais útil é a `groupingBy`: você diz como achar o grupo de cada item e, se quiser, o que fazer com os itens de cada grupo.",
        },
        {
          k: "codigo",
          lang: "java",
          title: "Quatro receitas",
          code: `import java.util.*;
import java.util.stream.*;

public class Main {
    record Venda(String vendedor, String regiao, int centavos) {}

    public static void main(String[] args) {
        List<Venda> vendas = List.of(
            new Venda("Ana", "Norte", 300),
            new Venda("Beto", "Sul", 1200),
            new Venda("Ana", "Sul", 500));

        Map<String, Integer> total = vendas.stream().collect(
            Collectors.groupingBy(Venda::regiao, TreeMap::new,
                Collectors.summingInt(Venda::centavos)));
        System.out.println(total);

        Map<String, List<String>> quem = vendas.stream().collect(
            Collectors.groupingBy(Venda::regiao, TreeMap::new,
                Collectors.mapping(Venda::vendedor, Collectors.toList())));
        System.out.println(quem);

        Map<Boolean, Long> grandes = vendas.stream().collect(
            Collectors.partitioningBy(v -> v.centavos() >= 500, Collectors.counting()));
        System.out.println(grandes);

        System.out.println(vendas.stream().map(Venda::vendedor)
            .distinct().collect(Collectors.joining(", ", "(", ")")));
    }
}`,
          notes: [
            {
              from: 14,
              to: 15,
              text: "Leia em português: agrupe pela região, num mapa em ordem, somando os centavos. Sem o segundo argumento, vem um mapa sem ordem definida.",
            },
            {
              from: 20,
              text: "`mapping` transforma cada venda do grupo antes de guardar. Por isso o valor é uma lista de textos.",
            },
            { from: 24, text: "Dois grupos, sempre os dois, com as chaves `false` e `true`." },
          ],
          output:
            "{Norte=300, Sul=1700}\n{Norte=[Ana], Sul=[Beto, Ana]}\n{false=1, true=2}\n(Ana, Beto)",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "diga-o-tipo",
            title: "Diga o tipo de cada etapa",
            prompt:
              "O pipeline foi partido em pedaços, com uma variável para cada etapa. Complete os tipos. Lembre que `counting` devolve um `Long`.",
            level: "pratica",
            lang: "java",
            template: `// record Venda(String vendedor, String regiao, int centavos) {}

Stream<{{1}}> a = vendas.stream();
Stream<{{2}}> b = a.filter(v -> v.centavos() > 100);
Stream<{{3}}> c = b.map(Venda::regiao);
List<String> d = c.toList();

Map<{{4}}, {{5}}> porRegiao = vendas.stream()
    .collect(Collectors.groupingBy(Venda::regiao, Collectors.counting()));

Map<String, {{6}}> nomes = vendas.stream()
    .collect(Collectors.groupingBy(Venda::regiao,
        Collectors.mapping(Venda::vendedor, Collectors.toList())));`,
            blanks: [
              { accept: ["Venda"] },
              { accept: ["Venda"] },
              { accept: ["String"] },
              { accept: ["String"] },
              { accept: ["Long"] },
              { accept: ["List<String>"] },
            ],
            hints: [
              "`filter` nunca muda o tipo. `map` muda para o que a função devolve.",
              "No `groupingBy`, a chave tem o tipo que a primeira função devolve. O valor tem o tipo que sai da receita de dentro.",
              "A última receita transforma cada venda no nome do vendedor e guarda os nomes numa lista.",
            ],
            explain:
              "Quem consegue dizer o tipo de cada etapa consegue ler qualquer pipeline. Quando o compilador reclamar de um `collect` enorme, faça isto de verdade: parta em variáveis, veja onde o tipo deixa de bater e junte de novo.",
          },
        },
        {
          k: "texto",
          text: "`Collectors.toMap` monta um mapa com uma chave e um valor por item. Se dois itens dão a mesma chave, a versão de dois argumentos lança `IllegalStateException`, com `Duplicate key` na mensagem. Nos seus dados de teste isso não acontece; nos reais, sim. O terceiro argumento diz o que fazer com os dois valores: ficar com um, somar, escolher o maior.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "java",
            id: "dois-mapas",
            title: "Dois mapas para o painel",
            prompt: `O painel precisa de dois mapas. Já existe \`${VENDA}\`. Escreva:\n- \`porRegiao(List<Venda> vendas)\`, com a soma dos centavos de cada região, que pode passar de 3 bilhões;\n- \`maiorVenda(List<Venda> vendas)\`, com o valor da maior venda de cada vendedor.\nNos dois, as chaves saem em ordem alfabética, e lista vazia dá um mapa vazio.`,
            level: "pratica",
            setup: `import java.util.*;
import java.util.stream.*;

${VENDA}

class Dados {
    static final List<Venda> VENDAS = List.of(
        new Venda("Caio", "Sul", "agenda", 2500, "2026-02"),
        new Venda("Ana", "Norte", "caneta", 900, "2026-01"),
        new Venda("Beto", "Sul", "caderno", 1200, "2026-01"),
        new Venda("Ana", "Sul", "caneta", 500, "2026-02"));
}
`,
            starter: `import java.util.*;
import java.util.stream.*;

static Map<String, Long> porRegiao(List<Venda> vendas) {
    return new TreeMap<>();
}

static Map<String, Integer> maiorVenda(List<Venda> vendas) {
    return vendas.stream()
        .collect(Collectors.toMap(Venda::vendedor, Venda::centavos));
}
`,
            solution: `import java.util.*;
import java.util.stream.*;

static Map<String, Long> porRegiao(List<Venda> vendas) {
    return vendas.stream()
        .collect(Collectors.groupingBy(Venda::regiao, TreeMap::new,
            Collectors.summingLong(Venda::centavos)));
}

static Map<String, Integer> maiorVenda(List<Venda> vendas) {
    return vendas.stream()
        .collect(Collectors.toMap(Venda::vendedor, Venda::centavos, Math::max, TreeMap::new));
}
`,
            tests: [
              {
                name: "soma por região",
                expr: '"" + porRegiao(Dados.VENDAS)',
                expect: "{Norte=900, Sul=4200}",
              },
              {
                name: "a soma cabe mesmo quando passa de 3 bilhões",
                expr: '"" + porRegiao(List.of(new Venda("a", "Sul", "x", 2000000000, "m"), new Venda("b", "Sul", "x", 2000000000, "m")))',
                expect: "{Sul=4000000000}",
                hint: "`summingInt` soma em `int`. Existe a versão para `long`.",
              },
              {
                name: "maior venda de cada um, mesmo com vendedor repetido",
                expr: '"" + maiorVenda(Dados.VENDAS)',
                expect: "{Ana=900, Beto=1200, Caio=2500}",
                hint: "A Ana aparece duas vezes. Diga ao `toMap`, no terceiro argumento, com qual valor ficar.",
              },
              {
                name: "a ordem em que as vendas chegam não importa",
                expr: '"" + maiorVenda(List.of(new Venda("Ana", "Sul", "x", 5, "m"), new Venda("Ana", "Sul", "x", 70, "m"), new Venda("Ana", "Sul", "x", 9, "m")))',
                expect: "{Ana=70}",
              },
              {
                name: "chaves em ordem alfabética",
                expr: '{ List<Venda> l = new ArrayList<>(); for (String s : "zeca vera ugo tina rui paulo nina mara lia ivo".split(" ")) l.add(new Venda(s, "R" + s, "x", 1, "m")); return String.join(" ", maiorVenda(l).keySet()) + " " + porRegiao(l).keySet().iterator().next(); }',
                expect: "ivo lia mara nina paulo rui tina ugo vera zeca Rivo",
                hint: "`groupingBy` e `toMap` aceitam `TreeMap::new` para guardar em ordem.",
              },
              {
                name: "lista vazia",
                expr: '"" + porRegiao(List.of()) + maiorVenda(List.of())',
                expect: "{}{}",
              },
            ],
            hints: [
              "`porRegiao` é o primeiro exemplo do capítulo, com `summingLong`.",
              "Em `maiorVenda`, o terceiro argumento do `toMap` recebe os dois valores que brigam e devolve um. Que método de `Math` escolhe o maior?",
              "O quarto argumento do `toMap` é o mapa a usar: `TreeMap::new`.",
            ],
            explain:
              "O código inicial passaria num teste com vendedores diferentes e cairia no primeiro dia de uso. Sempre que escrever `toMap`, pergunte se a chave pode repetir. Se quiser guardar todos os valores, a receita é `groupingBy`.",
          },
        },
      ],
    },
    {
      id: "numeros-sem-embrulho",
      title: "Números sem embrulho",
      covers: ["be-lambdas-e-streams--streams-primitivas"],
      blocks: [
        {
          k: "texto",
          text: "`Stream<Integer>` carrega objetos, e cada conta desembrulha e embrulha de novo. `mapToInt`, `mapToLong` e `mapToDouble` levam a uma stream de números de verdade, que ainda ganha `sum`, `average`, `min` e `max`. Para voltar a objetos, `mapToObj`. E `IntStream.range(0, 5)` produz 0, 1, 2, 3 e 4, o que resolve quando você precisa da posição de cada item.",
        },
        {
          k: "texto",
          text: "Se precisa de várias medidas, `summaryStatistics()` calcula todas numa passada: quantidade, soma, mínimo, máximo e média. Cuidado com dois limites. O `sum` de um `IntStream` é um `int`, e dá a volta como você viu no segundo tópico; para dinheiro, use `mapToLong`. E uma lista vazia tem soma zero, mas não tem média nem máximo.",
        },
        {
          k: "codigo",
          lang: "java",
          title: "Ida, volta e posição",
          code: `import java.util.*;
import java.util.stream.*;

public class Main {
    record Venda(String produto, int centavos) {}

    public static void main(String[] args) {
        List<Venda> vendas = List.of(
            new Venda("caderno", 2_000_000_000),
            new Venda("caneta", 2_000_000_000));

        System.out.println(vendas.stream().mapToInt(Venda::centavos).sum());
        System.out.println(vendas.stream().mapToLong(Venda::centavos).sum());
        System.out.println(vendas.stream().mapToInt(Venda::centavos).average());

        List<String> numeradas = IntStream.range(0, vendas.size())
            .mapToObj(i -> (i + 1) + ". " + vendas.get(i).produto())
            .toList();
        System.out.println(numeradas);
    }
}`,
          notes: [
            {
              from: 12,
              to: 13,
              text: "A mesma soma, em `int` e em `long`. Só a segunda está certa.",
            },
            {
              from: 14,
              text: "A média vem num opcional de `double`, porque uma lista vazia não teria média.",
            },
            {
              from: 17,
              text: "Cada posição vira um texto. É o caminho quando o número da linha importa.",
            },
          ],
          output: "-294967296\n4000000000\nOptionalDouble[2.0E9]\n[1. caderno, 2. caneta]",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            id: "o-resumo-do-nada",
            title: "O resumo de um dia sem vendas",
            prompt:
              "No domingo ninguém comprou. Escreva as quatro linhas que o programa imprime. O menor `int` que existe é -2147483648.",
            level: "pratica",
            lang: "java",
            code: `import java.util.*;
import java.util.stream.*;

public class Main {
    public static void main(String[] args) {
        List<Integer> sabado = List.of(300, 500, 100);
        List<Integer> domingo = List.of();

        System.out.println(sabado.stream().mapToInt(n -> n).sum());

        IntSummaryStatistics resumo = domingo.stream()
            .mapToInt(n -> n)
            .summaryStatistics();
        System.out.println(resumo.getSum() + " " + resumo.getAverage());
        System.out.println(resumo.getMax());

        System.out.println(domingo.stream().mapToInt(n -> n).max().isPresent());
    }
}`,
            accept: ["900\n0 0.0\n-2147483648\nfalse"],
            hints: [
              "A média é um `double`, então aparece com casa decimal mesmo quando é zero.",
              "O resumo começa o máximo no menor valor possível, para que qualquer número o supere. Aqui nenhum veio.",
              "O `max()` da própria stream devolve um opcional, que pode estar vazio.",
            ],
            explain:
              "Um painel mostraria que a maior venda do domingo foi de vinte e um milhões de reais negativos. O `max()` da stream é mais honesto, porque obriga você a tratar a ausência. Com `summaryStatistics`, confira `getCount()` antes de mostrar os outros números.",
          },
        },
      ],
    },
    {
      id: "quando-o-laco-ganha",
      title: "Quando o laço ganha",
      covers: ["be-lambdas-e-streams--efeito-colateral-e-legibilidade"],
      blocks: [
        {
          k: "texto",
          text: "Uma etapa de stream deveria receber um item e devolver um resultado, sem tocar em mais nada. Quando a lambda altera uma lista de fora, grava no banco ou muda o próprio item, isso é um efeito colateral. O leitor vê um `map` e não imagina que ali se perdeu dinheiro. E a esteira é preguiçosa: ela decide quantas vezes rodar, e até se roda. Mexer na própria lista que está sendo percorrida é pior ainda, e costuma terminar em `ConcurrentModificationException`.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "java",
            id: "a-lista-que-so-cresce",
            title: "O relatório que dobra de tamanho",
            prompt: `Na primeira vez que a tela abre, a lista está certa. Na segunda, os nomes aparecem duas vezes. Já existe \`${VENDA}\`. Reescreva \`vendedoresAcimaDe(List<Venda> vendas, int minimo)\`:\n- devolve os vendedores com ao menos uma venda maior que \`minimo\`, sem repetir, em ordem alfabética;\n- chamar outra vez, com outros dados, não traz nada da chamada anterior;\n- a lista recebida não é alterada. Ela pode ser uma \`ArrayList\` que a tela ainda usa.`,
            level: "pratica",
            setup: `import java.util.*;
import java.util.stream.*;

${VENDA}

class Dados {
    static List<Venda> novas() {
        return new ArrayList<>(List.of(
            new Venda("Caio", "Sul", "agenda", 2500, "2026-02"),
            new Venda("Ana", "Norte", "caneta", 900, "2026-01"),
            new Venda("Beto", "Sul", "caderno", 1200, "2026-01"),
            new Venda("Ana", "Sul", "caneta", 1500, "2026-02")));
    }
}
`,
            starter: `import java.util.*;
import java.util.stream.*;

static final List<String> nomes = new ArrayList<>();

static List<String> vendedoresAcimaDe(List<Venda> vendas, int minimo) {
    vendas.removeIf(venda -> venda.centavos() <= minimo);
    vendas.stream()
        .sorted(Comparator.comparing(Venda::vendedor))
        .forEach(venda -> nomes.add(venda.vendedor()));
    return nomes;
}
`,
            solution: `import java.util.*;
import java.util.stream.*;

static List<String> vendedoresAcimaDe(List<Venda> vendas, int minimo) {
    return vendas.stream()
        .filter(venda -> venda.centavos() > minimo)
        .map(Venda::vendedor)
        .distinct()
        .sorted()
        .toList();
}
`,
            tests: [
              {
                name: "nomes em ordem, sem repetir",
                expr: "vendedoresAcimaDe(Dados.novas(), 800)",
                expect: "[Ana, Beto, Caio]",
                hint: "A Ana tem duas vendas acima do mínimo e deve aparecer uma vez.",
              },
              {
                name: "igual ao mínimo não conta",
                expr: "vendedoresAcimaDe(Dados.novas(), 1200)",
                expect: "[Ana, Caio]",
              },
              {
                name: "a segunda chamada não herda nada da primeira",
                expr: "{ vendedoresAcimaDe(Dados.novas(), 0); return vendedoresAcimaDe(Dados.novas(), 2000); }",
                expect: "[Caio]",
                hint: "Uma lista `static` vive enquanto o programa vive. O resultado precisa nascer dentro do método.",
              },
              {
                name: "a lista recebida continua inteira",
                expr: "{ List<Venda> v = Dados.novas(); vendedoresAcimaDe(v, 2000); return v.size() + v.get(0).vendedor(); }",
                expect: "4Caio",
                hint: "`removeIf` apaga da lista de quem chamou. `filter` escolhe sem apagar.",
              },
              {
                name: "ninguém passou",
                expr: "vendedoresAcimaDe(Dados.novas(), 99999)",
                expect: "[]",
              },
            ],
            hints: [
              "São dois efeitos escondidos: um na lista que entra e outro na lista `static`.",
              "Troque `removeIf` por `filter`, com a condição invertida, e o `forEach` por uma etapa que devolva o resultado.",
              "`filter`, `map(Venda::vendedor)`, `distinct`, `sorted`, `toList`.",
            ],
            explain:
              "Sem efeito colateral, o método virou uma frase, e chamar cem vezes dá sempre o mesmo resultado. O `forEach` continua útil no fim da linha, para imprimir ou enviar. Usado para montar uma lista, ele refaz à mão o que o `toList` já faz.",
          },
        },
        {
          k: "comparacao",
          left: {
            title: "Stream forçada",
            verdict: "evite",
            text: "Achar a posição da primeira queda nas leituras. A lambda fala de índices, e a pergunta some.",
            code: {
              lang: "java",
              code: `return IntStream.range(1, leituras.size())
    .filter(i -> leituras.get(i)
        < leituras.get(i - 1))
    .boxed()
    .findFirst()
    .orElse(-1);`,
            },
          },
          right: {
            title: "Laço direto",
            verdict: "prefira",
            text: "Compara vizinhos e sai quando acha. Quem lê entende na primeira passada.",
            code: {
              lang: "java",
              code: `for (int i = 1; i < leituras.size(); i++) {
    if (leituras.get(i) < leituras.get(i - 1)) {
        return i;
    }
}
return -1;`,
            },
          },
        },
        {
          k: "texto",
          text: "Fique com o laço quando cada passo depende do anterior, quando há mais de um resultado sendo montado junto ou quando algo no meio pode lançar uma exceção verificada, que as interfaces prontas não aceitam. E, se uma lambda passou de três linhas, tire-a dali: um método com nome, `this::eInadimplente`, conta a intenção melhor que o corpo.",
        },
      ],
    },
    {
      id: "varios-nucleos-e-janelas",
      title: "Vários núcleos e janelas de itens",
      covers: ["be-lambdas-e-streams--paralelas", "be-lambdas-e-streams--gatherers"],
      blocks: [
        {
          k: "texto",
          text: "Trocar `stream()` por `parallelStream()` divide o trabalho entre os núcleos do processador. Dividir e juntar também custa, então só compensa com muitos itens já na memória e uma conta pesada em cada um. Com poucos dados, costuma ficar mais lento. Com espera de rede ou de disco, pior: as threads vêm de um grupo compartilhado pelo programa inteiro, e a sua consulta lenta segura as dos outros.",
        },
        {
          k: "texto",
          text: "Em paralelo a ordem de execução não é garantida, e um efeito colateral que parecia inofensivo passa a perder dados: duas threads escrevem na mesma `ArrayList` ao mesmo tempo. Comece sempre pela versão comum. Se ela for lenta, meça onde está o tempo antes de mudar. Em sistema web, desconfie primeiro do banco de dados e da rede.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "onde-o-paralelo-ajuda",
            title: "Onde o paralelo tem chance?",
            prompt:
              "Quatro pessoas querem trocar `stream()` por `parallelStream()`. Em qual caso vale a pena medir a versão paralela?",
            level: "aquecimento",
            options: [
              {
                text: "Montar a lista de nomes dos 40 vendedores da loja, em ordem alfabética",
                correct: false,
                feedback:
                  "São 40 itens e quase nenhuma conta. Só dividir o trabalho já custa mais que fazê-lo.",
              },
              {
                text: "Consultar o frete de 300 pedidos num serviço externo, um pedido por vez",
                correct: false,
                feedback:
                  "O tempo aqui é espera, e ela ocuparia as threads que o programa inteiro divide.",
              },
              {
                text: "Calcular a rota de 2 milhões de entregas que já estão carregadas na memória",
                correct: true,
                feedback:
                  "Muitos itens, conta pesada, nada de rede e nenhum depende do outro. Meça as duas versões.",
              },
              {
                text: "Somar 5 milhões de pedidos numa variável que o `forEach` vai atualizando",
                correct: false,
                feedback:
                  "Várias threads na mesma variável perdem somas. Antes de pensar em paralelo, troque por `sum`.",
              },
            ],
            hints: [
              "Procure as três condições juntas: volume, conta pesada em cada item e dados na memória.",
            ],
            explain:
              "Mesmo no caso certo, a resposta é medir. O ganho depende dos núcleos da máquina, do tipo da coleção e do que mais está rodando. Um `ArrayList` é fácil de dividir ao meio; uma `LinkedList`, não.",
          },
        },
        {
          k: "texto",
          text: "Falta um caso que `map` e `filter` não cobrem: olhar vários itens juntos no meio da esteira. Desde o Java 24 existe o `gather`, que aceita etapas intermediárias sob medida, chamadas gatherers. A biblioteca já traz algumas. `Gatherers.windowFixed(3)` entrega os itens de três em três, e o último grupo pode vir menor. `windowSliding` faz a janela andar de um em um, bom para média móvel.",
        },
        {
          k: "codigo",
          lang: "java",
          title: "Enviar notificações de três em três (Java 24 ou mais novo)",
          code: `List<List<Integer>> lotes = Stream.of(1, 2, 3, 4, 5, 6, 7, 8)
    .gather(Gatherers.windowFixed(3))
    .toList();
// [[1, 2, 3], [4, 5, 6], [7, 8]]`,
          notes: [
            {
              from: 2,
              text: "O editor desta página segue o Java 21, que ainda não tem `gather`. Rode este no seu projeto com Java 25.",
            },
          ],
        },
      ],
    },
  ],
  challenge: {
    kind: "codigo",
    runtime: "java",
    id: "o-relatorio-da-semana",
    title: "O relatório que ninguém pede cinco vezes",
    prompt: `Já existe \`${VENDA}\`. Escreva quatro métodos que recebem \`List<Venda> vendas\`:\n1. \`porRegiao\`: um \`Map<String, Long>\` com o total de cada região, chaves em ordem alfabética.\n2. \`campeaoDoMes\`: um \`Map<String, String>\` com o produto que mais faturou em cada mês, somando todas as vendas dele. No empate, o primeiro em ordem alfabética. Meses em ordem.\n3. \`semVendaAcimaDe(vendas, limite)\`: a lista dos vendedores que não têm nenhuma venda maior que \`limite\`, em ordem alfabética e sem repetir.\n4. \`relatorio\`: um texto com uma linha por região, como \`Sul: 4200\`, do maior total para o menor. No empate, ordem alfabética. Sem quebra de linha no fim, e lista vazia dá \`sem vendas\`.`,
    level: "desafio",
    setup: `import java.util.*;
import java.util.function.*;
import java.util.stream.*;

${VENDA}

class Dados {
    static final List<Venda> VENDAS = List.of(
        new Venda("Caio", "Sul", "agenda", 2500, "2026-02"),
        new Venda("Ana", "Norte", "caneta", 900, "2026-01"),
        new Venda("Beto", "Sul", "caderno", 1200, "2026-01"),
        new Venda("Ana", "Sul", "caneta", 500, "2026-01"),
        new Venda("Duda", "Centro", "agenda", 700, "2026-02"),
        new Venda("Beto", "Norte", "caderno", 3300, "2026-02"));
}
`,
    starter: `import java.util.*;
import java.util.function.*;
import java.util.stream.*;

static Map<String, Long> porRegiao(List<Venda> vendas) {
    return new TreeMap<>();
}

static Map<String, String> campeaoDoMes(List<Venda> vendas) {
    return new TreeMap<>();
}

static List<String> semVendaAcimaDe(List<Venda> vendas, int limite) {
    return List.of();
}

static String relatorio(List<Venda> vendas) {
    return "";
}
`,
    solution: `import java.util.*;
import java.util.function.*;
import java.util.stream.*;

static Map<String, Long> porRegiao(List<Venda> vendas) {
    return somaPor(vendas, Venda::regiao);
}

static Map<String, String> campeaoDoMes(List<Venda> vendas) {
    Map<String, List<Venda>> meses = vendas.stream()
        .collect(Collectors.groupingBy(Venda::mes));
    Map<String, String> campeoes = new TreeMap<>();
    for (String mes : meses.keySet()) {
        campeoes.put(mes, doMaiorParaOMenor(somaPor(meses.get(mes), Venda::produto)).get(0).getKey());
    }
    return campeoes;
}

static List<String> semVendaAcimaDe(List<Venda> vendas, int limite) {
    Set<String> passaram = vendas.stream()
        .filter(venda -> venda.centavos() > limite)
        .map(Venda::vendedor)
        .collect(Collectors.toSet());
    return vendas.stream()
        .map(Venda::vendedor)
        .filter(nome -> !passaram.contains(nome))
        .distinct()
        .sorted()
        .toList();
}

static String relatorio(List<Venda> vendas) {
    if (vendas.isEmpty()) {
        return "sem vendas";
    }
    return doMaiorParaOMenor(porRegiao(vendas)).stream()
        .map(par -> par.getKey() + ": " + par.getValue())
        .collect(Collectors.joining("\\n"));
}

static Map<String, Long> somaPor(List<Venda> vendas, Function<Venda, String> grupo) {
    return vendas.stream()
        .collect(Collectors.groupingBy(grupo, TreeMap::new, Collectors.summingLong(Venda::centavos)));
}

static List<Map.Entry<String, Long>> doMaiorParaOMenor(Map<String, Long> totais) {
    Comparator<Map.Entry<String, Long>> porTotal = Map.Entry.comparingByValue();
    return totais.entrySet().stream()
        .sorted(porTotal.reversed().thenComparing(Map.Entry.comparingByKey()))
        .toList();
}
`,
    tests: [
      {
        name: "1. total por região, em ordem",
        expr: '"" + porRegiao(Dados.VENDAS)',
        expect: "{Centro=700, Norte=4200, Sul=4200}",
      },
      {
        name: "1. o total passa de 3 bilhões",
        expr: '"" + porRegiao(List.of(new Venda("a", "Sul", "x", 2000000000, "m"), new Venda("b", "Sul", "x", 2000000000, "m")))',
        expect: "{Sul=4000000000}",
        hint: "`summingInt` dá a volta. Use a versão para `long`.",
      },
      {
        name: "2. o campeão é quem mais faturou somando tudo",
        expr: '"" + campeaoDoMes(Dados.VENDAS)',
        expect: "{2026-01=caneta, 2026-02=caderno}",
        hint: "Em janeiro a maior venda é de caderno, 1200. As duas de caneta somam 1400.",
      },
      {
        name: "2. no empate, a ordem alfabética",
        expr: '"" + campeaoDoMes(List.of(new Venda("a", "S", "régua", 50, "2026-03"), new Venda("a", "S", "cola", 30, "2026-03"), new Venda("a", "S", "cola", 20, "2026-03"), new Venda("a", "S", "tesoura", 50, "2026-03")))',
        expect: "{2026-03=cola}",
        hint: "Ordene por total decrescente e depois por nome, e fique com o primeiro.",
      },
      {
        name: "2. o ranking de um mês não mistura outro",
        expr: '"" + campeaoDoMes(List.of(new Venda("a", "S", "cola", 90, "2026-05"), new Venda("a", "S", "régua", 40, "2026-04"), new Venda("a", "S", "cola", 30, "2026-04")))',
        expect: "{2026-04=régua, 2026-05=cola}",
      },
      {
        name: "3. quem não tem nenhuma venda acima do limite",
        expr: "semVendaAcimaDe(Dados.VENDAS, 1000)",
        expect: "[Ana, Duda]",
        hint: "Beto tem uma venda pequena e uma grande. Descubra primeiro quem passou, depois tire esses da lista.",
      },
      {
        name: "3. venda igual ao limite não passa dele",
        expr: "semVendaAcimaDe(Dados.VENDAS, 2500)",
        expect: "[Ana, Caio, Duda]",
        hint: "Acima quer dizer maior que.",
      },
      {
        name: "4. do maior para o menor, com o empate em ordem",
        expr: "relatorio(Dados.VENDAS)",
        expect: "Norte: 4200\nSul: 4200\nCentro: 700",
      },
      { name: "4. lista vazia", expr: "relatorio(List.of())", expect: "sem vendas" },
      {
        name: "lista vazia nos outros três",
        expr: '"" + porRegiao(List.of()) + campeaoDoMes(List.of()) + semVendaAcimaDe(List.of(), 10)',
        expect: "{}{}[]",
      },
    ],
    hints: [
      "Comece por `porRegiao`, e use o resultado dele no `relatorio`. `mapa.entrySet().stream()` percorre os pares de chave e valor, e `sorted(Map.Entry.comparingByValue(Comparator.reverseOrder()))` põe o maior na frente. Quem empata continua na ordem em que veio.",
      "Para `campeaoDoMes`, vá em dois passos: agrupe as vendas por mês, e em cada mês some por produto e fique com o maior. Pode ser um laço sobre os meses.",
      "Em `semVendaAcimaDe`, faça antes um conjunto com os nomes de quem passou do limite, e depois `filter(nome -> !passaram.contains(nome))`.",
    ],
    explain:
      "Os quatro métodos cabem em poucas linhas porque duas perguntas se repetem: somar por alguma coisa e ordenar por total. Ali a função entrou como parâmetro, como no primeiro capítulo. Agora reescreva `campeaoDoMes` do outro jeito, só com stream ou só com laço, espere um dia e releia as duas versões. Anote qual você entendeu primeiro: essa é a que fica.",
  },
  recap: [
    "Uma interface com um só método abstrato aceita lambda. É assim que um comportamento vira argumento.",
    "Etapas intermediárias só descrevem. A terminal executa, e a stream só serve uma vez.",
    "`map` é um para um, `flatMap` é um para vários. Saiba dizer o tipo que sai de cada etapa.",
    "`groupingBy` para juntar por grupo; no `toMap`, diga o que fazer com chave repetida.",
    "Lambda que altera algo de fora é defeito esperando a hora. Quando a stream esconde a ideia, use o laço.",
    "Paralelo só com muitos itens, conta pesada, dados na memória e medição.",
  ],
};
