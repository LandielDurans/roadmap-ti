import type { Lesson } from "@/domain/lesson";

export const lesson: Lesson = {
  topicId: "be-colecoes-e-generics",
  opening:
    "O fechamento do dia junta cada pedido com o nome do cliente. Nos testes, com 50 pedidos, sai na hora. Na primeira segunda-feira com 20 mil pedidos, alguém mata o processo depois de minutos sem resposta. Nenhuma linha mudou, e o resultado está certo quando sai. O que cresceu foi a lista que o código percorre de novo a cada pedido.",
  goal: "No fim você escolhe a coleção pelo que faz com os dados, conta e agrupa com `Map`, prevê quando uma chave some do `HashMap` e escreve um método genérico que aceita listas de tipos diferentes.",
  chapters: [
    {
      id: "busca-dentro-do-laco",
      title: "A lista percorrida vinte mil vezes",
      covers: ["be-colecoes-e-generics--mapa-do-framework", "be-colecoes-e-generics--listas"],
      blocks: [
        {
          k: "texto",
          text: "Achar um cliente numa lista é comparar um por um até encontrar. Feito uma vez, ninguém percebe. Feito para cada pedido, o trabalho se multiplica. O programa abaixo conta as comparações com mil clientes e depois guarda os mesmos clientes num mapa, que vai direto ao código procurado.",
        },
        {
          k: "codigo",
          lang: "java",
          title: "A mesma busca, contada",
          code: `import java.util.*;

public class Main {
    record Cliente(int codigo, String nome) { }

    public static void main(String[] args) {
        List<Cliente> clientes = new ArrayList<>();
        for (int i = 1; i <= 1000; i++) {
            clientes.add(new Cliente(i, "cliente " + i));
        }

        long comparacoes = 0;
        for (int codigo = 1; codigo <= 1000; codigo++) {
            for (Cliente c : clientes) {
                comparacoes++;
                if (c.codigo() == codigo) break;
            }
        }
        System.out.println("lista: " + comparacoes + " comparações");

        Map<Integer, Cliente> porCodigo = new HashMap<>();
        for (Cliente c : clientes) {
            porCodigo.put(c.codigo(), c);
        }
        System.out.println("mapa: " + porCodigo.size() + " inclusões");
        System.out.println(porCodigo.get(750).nome());
    }
}`,
          notes: [
            {
              from: 13,
              to: 18,
              text: "Um laço dentro do outro. Dobrar os dados multiplica as comparações por quatro.",
            },
            {
              from: 21,
              to: 24,
              text: "Uma passada pela lista monta o mapa. Depois disso, cada `get` vai direto ao cliente.",
            },
          ],
          output: "lista: 500500 comparações\nmapa: 1000 inclusões\ncliente 750",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "quantas-comparacoes",
            title: "O tamanho do problema na segunda-feira",
            prompt:
              "São 20 mil pedidos e 20 mil clientes numa lista. No pior caso, cada pedido percorre a lista inteira. Quantos milhões de comparações o fechamento faz?",
            level: "aquecimento",
            answer: 400,
            tolerance: 0,
            unit: "milhões",
            hints: [
              "Cada pedido faz até 20 mil comparações, e há 20 mil pedidos.",
              "20.000 × 20.000 = 400.000.000. A resposta é em milhões.",
            ],
            explain:
              "Com 50 pedidos e 50 clientes são 2.500 comparações, e ninguém nota. Com 400 vezes mais dados, o trabalho cresce 160 mil vezes. Por isso esse defeito passa nos testes e aparece em produção. Montar o mapa antes troca os 400 milhões por 20 mil inclusões e 20 mil buscas diretas.",
          },
        },
        {
          k: "texto",
          text: "As coleções do Java se dividem em duas famílias. `Collection` guarda elementos soltos: listas, conjuntos e filas. `Map` guarda pares de chave e valor, e por isso fica à parte. Os nomes `List`, `Set` e `Map` são interfaces: dizem o que você pode fazer. `ArrayList`, `HashSet` e `HashMap` são implementações: dizem como é feito.",
        },
        {
          k: "diagrama",
          caption: "Interfaces e as implementações que você mais vai usar",
          diagram: {
            type: "arvore",
            root: {
              label: "Coleções",
              children: [
                {
                  label: "Collection",
                  hint: "elementos soltos",
                  children: [
                    {
                      label: "List",
                      hint: "tem posição, aceita repetido",
                      children: [{ label: "ArrayList", accent: true }, { label: "LinkedList" }],
                    },
                    {
                      label: "Set",
                      hint: "sem repetido",
                      children: [{ label: "HashSet", accent: true }, { label: "TreeSet" }],
                    },
                    {
                      label: "Queue e Deque",
                      hint: "sai um por vez",
                      children: [{ label: "ArrayDeque", accent: true }, { label: "PriorityQueue" }],
                    },
                  ],
                },
                {
                  label: "Map",
                  hint: "chave e valor",
                  children: [
                    { label: "HashMap", accent: true },
                    { label: "LinkedHashMap" },
                    { label: "TreeMap" },
                  ],
                },
              ],
            },
          },
        },
        {
          k: "texto",
          text: "Declare pela interface e crie pela implementação: `List<Cliente> clientes = new ArrayList<>();`. Quem usa a variável enxerga só o que uma lista faz, e trocar a implementação amanhã mexe em uma linha. Para lista, comece por `ArrayList`. Ela guarda os itens lado a lado num array, então `get(750)` pula direto para a posição.",
        },
        {
          k: "tabela",
          caption: "O que cada operação custa",
          head: ["Operação", "`ArrayList`", "`LinkedList`"],
          rows: [
            ["`get(i)`", "direto", "caminha de nó em nó até a posição"],
            ["incluir no fim", "rápido; de vez em quando copia tudo para um array maior", "rápido"],
            ["incluir no começo", "empurra todos os outros uma casa", "rápido"],
            [
              "percorrer tudo",
              "rápido, os itens são vizinhos na memória",
              "mais lento, nós espalhados",
            ],
          ],
        },
        {
          k: "texto",
          text: "A `LinkedList` só ganha no começo da lista, e para isso existe coisa melhor: a `ArrayDeque`, que você vê adiante. Na prática, `LinkedList` quase nunca compensa.",
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "`remove(1)` tira qual?",
          text: "Numa `List<Integer>`, `lista.remove(1)` tira o item da posição 1, e não o número 1. Para tirar o valor, escreva `lista.remove(Integer.valueOf(1))`.",
        },
      ],
    },
    {
      id: "contar-e-agrupar",
      title: "Contar e agrupar sem repetir código",
      covers: ["be-colecoes-e-generics--operacoes-uteis-de-mapa"],
      blocks: [
        {
          k: "texto",
          text: "Contar pedidos por situação é o uso mais comum de mapa: a chave é a situação, o valor é a contagem. O cuidado está na primeira vez que a chave aparece, porque `get` de chave ausente devolve `null`. Veja o que acontece quando você esquece disso.",
        },
        {
          k: "codigo",
          lang: "java",
          title: "A primeira vez que a chave aparece",
          code: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Map<String, Integer> contagem = new HashMap<>();
        for (String situacao : List.of("pago", "pago", "cancelado")) {
            int antes = contagem.get(situacao);
            contagem.put(situacao, antes + 1);
        }
    }
}`,
          notes: [
            {
              from: 7,
              text: "`get` devolve um `Integer`, que pode ser `null`. Guardar em `int` obriga o Java a tirar o número da caixa, e a caixa não existe.",
            },
          ],
          output: `Exception in thread "main" java.lang.NullPointerException: Cannot invoke "java.lang.Integer.intValue()" because the return value of "java.util.Map.get(Object)" is null
	at Main.main(Main.java:7)`,
        },
        {
          k: "texto",
          text: "Leia a mensagem de trás para a frente: o retorno de `Map.get` é `null`, e o Java tentou chamar `intValue()` nele. A saída mais antiga é testar com `containsKey` antes. O mapa já traz esse teste embutido.",
        },
        {
          k: "comparacao",
          left: {
            title: "Três passos para somar um",
            verdict: "evite",
            text: "Consulta o mapa até três vezes, e é fácil esquecer um dos lados do `if`.",
            code: {
              lang: "java",
              code: `if (contagem.containsKey(s)) {
    contagem.put(s, contagem.get(s) + 1);
} else {
    contagem.put(s, 1);
}`,
            },
          },
          right: {
            title: "`merge` faz os dois casos",
            verdict: "prefira",
            text: "Chave nova recebe 1. Chave que já existe recebe o resultado da conta.",
            code: {
              lang: "java",
              code: "contagem.merge(s, 1, (antes, novo) -> antes + novo);",
            },
          },
        },
        {
          k: "texto",
          text: 'O trecho com `->` é uma lambda: uma função curta, escrita no lugar em que é usada. Aqui ela recebe o valor que estava no mapa e o novo, e devolve a soma. O tópico seguinte aprofunda. Por enquanto, leia `x -> y` como "dado `x`, devolva `y`".',
        },
        {
          k: "tabela",
          caption: "Quatro atalhos do mapa",
          head: ["Você quer", "Escreva"],
          rows: [
            ["ler com valor padrão", "`mapa.getOrDefault(chave, 0)`"],
            ["guardar só se ainda não existe", "`mapa.putIfAbsent(chave, valor)`"],
            [
              "agrupar: pegar a lista da chave, criando se faltar",
              "`mapa.computeIfAbsent(chave, k -> new ArrayList<>()).add(item)`",
            ],
            ["contar ou somar", "`mapa.merge(chave, valor, (antes, novo) -> antes + novo)`"],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "java",
            id: "totais-por-cliente",
            title: "O fechamento por cliente",
            prompt:
              "Complete os dois métodos. O registro já existe: `record Pedido(int numero, String cliente, int centavos)`.\n- `totalPorCliente` devolve a soma de `centavos` de cada cliente.\n- `pedidosPorCliente` devolve os números dos pedidos de cada cliente, na ordem em que chegaram.\n- Lista vazia devolve mapa vazio.\nNum projeto seu, estes métodos ficariam dentro de uma classe; aqui o editor cuida dessa parte.",
            level: "pratica",
            setup: "record Pedido(int numero, String cliente, int centavos) { }",
            starter: `import java.util.*;

static Map<String, Integer> totalPorCliente(List<Pedido> pedidos) {
    Map<String, Integer> total = new HashMap<>();
    for (Pedido p : pedidos) {
        total.put(p.cliente(), p.centavos()); // e se o cliente já estiver no mapa?
    }
    return total;
}

static Map<String, List<Integer>> pedidosPorCliente(List<Pedido> pedidos) {
    Map<String, List<Integer>> grupos = new HashMap<>();
    // para cada pedido, ponha o número na lista do cliente
    return grupos;
}
`,
            solution: `import java.util.*;

static Map<String, Integer> totalPorCliente(List<Pedido> pedidos) {
    Map<String, Integer> total = new HashMap<>();
    for (Pedido p : pedidos) {
        total.merge(p.cliente(), p.centavos(), (antes, novo) -> antes + novo);
    }
    return total;
}

static Map<String, List<Integer>> pedidosPorCliente(List<Pedido> pedidos) {
    Map<String, List<Integer>> grupos = new HashMap<>();
    for (Pedido p : pedidos) {
        grupos.computeIfAbsent(p.cliente(), k -> new ArrayList<>())
                .add(p.numero());
    }
    return grupos;
}
`,
            tests: [
              {
                name: "um pedido por cliente",
                expr: 'totalPorCliente(List.of(new Pedido(1, "Ana", 500), new Pedido(2, "Beto", 300))).equals(Map.of("Ana", 500, "Beto", 300))',
                expect: "true",
              },
              {
                name: "soma os pedidos do mesmo cliente",
                expr: 'totalPorCliente(List.of(new Pedido(1, "Ana", 500), new Pedido(2, "Beto", 300), new Pedido(3, "Ana", 250))).get("Ana")',
                expect: "750",
                hint: "`put` troca o valor antigo pelo novo. Qual operação junta os dois?",
              },
              {
                name: "agrupa os números na ordem de chegada",
                expr: 'pedidosPorCliente(List.of(new Pedido(7, "Ana", 1), new Pedido(2, "Beto", 1), new Pedido(5, "Ana", 1))).get("Ana")',
                expect: "[7, 5]",
                hint: "Pegue a lista do cliente, criando se ela faltar, e inclua o número no fim.",
              },
              {
                name: "sem pedidos, os dois mapas ficam vazios",
                expr: "totalPorCliente(List.of()).size() + pedidosPorCliente(List.of()).size()",
                expect: "0",
              },
            ],
            hints: [
              "Os dois métodos percorrem a lista uma vez só. O que muda é o que fazer quando a chave já existe.",
              "Para somar, `total.merge(p.cliente(), p.centavos(), (antes, novo) -> antes + novo)`.",
              "Para agrupar, `grupos.computeIfAbsent(p.cliente(), k -> new ArrayList<>())` devolve a lista. Falta chamar `add(p.numero())` nela.",
            ],
            explain:
              "`merge` e `computeIfAbsent` resolvem quase todo agrupamento de back-end: total por conta, itens por pedido, erros por rota. O valor está em centavos porque `double` não guarda 0,1 exato, e a soma de muitos preços acaba errando na última casa.",
          },
        },
      ],
    },
    {
      id: "por-dentro-do-hashmap",
      title: "Por que o mapa acha tão rápido, e quando perde a chave",
      covers: ["be-colecoes-e-generics--hashmap-por-dentro"],
      blocks: [
        {
          k: "texto",
          text: "Um `HashMap` guarda os pares num array de baldes. Ao receber uma chave, ele chama `hashCode()`, transforma o número numa posição do array e olha só aquele balde. Duas chaves diferentes podem cair no mesmo balde: é a colisão. Aí o mapa usa `equals` para achar a certa entre as poucas que estão ali.",
        },
        {
          k: "diagrama",
          caption: "O caminho de um `get`",
          diagram: {
            type: "fluxo",
            direction: "horizontal",
            nodes: [
              { id: "chave", label: "chave", hint: "CN-1" },
              { id: "hash", label: "hashCode()", hint: "um int" },
              { id: "balde", label: "balde", hint: "posição do array", accent: true },
              { id: "equals", label: "equals()", hint: "só dentro do balde" },
              { id: "valor", label: "valor ou null" },
            ],
            edges: [
              { from: "chave", to: "hash" },
              { from: "hash", to: "balde" },
              { from: "balde", to: "equals" },
              { from: "equals", to: "valor" },
            ],
          },
        },
        {
          k: "texto",
          text: "O array começa com 16 baldes. Quando o mapa passa de 75% disso (o fator de carga, 0,75), ele dobra o array e redistribui tudo, para os baldes continuarem quase vazios. Se mesmo assim muitas chaves caem no mesmo balde, porque o `hashCode` é ruim, o balde vira uma árvore, e a busca nele deixa de ser item por item.",
        },
        {
          k: "texto",
          text: "Daí sai a regra que você não pode quebrar: se `a.equals(b)` é verdadeiro, `a.hashCode()` e `b.hashCode()` precisam ser iguais. Quem escreve só o `equals` manda o mapa procurar no balde errado.",
        },
        {
          k: "codigo",
          lang: "java",
          title: "Iguais, mas em baldes diferentes",
          code: `import java.util.*;

public class Main {
    static class Cpf {
        final String numero;
        Cpf(String numero) { this.numero = numero; }

        @Override
        public boolean equals(Object o) {
            return o instanceof Cpf c && c.numero.equals(numero);
        }
    }

    record CpfCerto(String numero) { }

    public static void main(String[] args) {
        System.out.println(new Cpf("111").equals(new Cpf("111")));

        Set<Cpf> bloqueados = new HashSet<>();
        bloqueados.add(new Cpf("111"));
        System.out.println(bloqueados.contains(new Cpf("111")));

        Set<CpfCerto> certos = new HashSet<>();
        certos.add(new CpfCerto("111"));
        System.out.println(certos.contains(new CpfCerto("111")));
    }
}`,
          notes: [
            {
              from: 8,
              to: 11,
              text: "Falta o `hashCode`. O que vem de `Object` identifica cada objeto criado, e não olha os dados dele.",
            },
            {
              from: 14,
              text: "`record` gera `equals` e `hashCode` a partir dos componentes, sempre combinando.",
            },
          ],
          output: "true\nfalse\ntrue",
        },
        {
          k: "texto",
          text: "O CPF estava bloqueado e passou. Nenhuma exceção, nenhum aviso. Quando a chave for só um conjunto de dados, use `record` e o problema some. Existe uma segunda forma de perder a chave, mais traiçoeira, e você vai descobrir qual é.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            id: "chave-que-muda",
            title: "O produto que sumiu do estoque",
            prompt:
              "Desta vez `equals` e `hashCode` estão certos e combinam. Escreva as três linhas que o programa imprime.",
            level: "pratica",
            lang: "java",
            code: `import java.util.*;

public class Main {
    static class Produto {
        String codigo;
        Produto(String codigo) { this.codigo = codigo; }

        @Override
        public boolean equals(Object o) {
            return o instanceof Produto p && p.codigo.equals(codigo);
        }

        @Override
        public int hashCode() { return codigo.hashCode(); }
    }

    public static void main(String[] args) {
        Map<Produto, Integer> estoque = new HashMap<>();
        Produto caneta = new Produto("CN-1");
        estoque.put(caneta, 40);

        caneta.codigo = "CN-2";

        System.out.println(estoque.size());
        System.out.println(estoque.get(caneta));
        System.out.println(estoque.get(new Produto("CN-1")));
    }
}`,
            accept: ["1\nnull\nnull"],
            hints: [
              "O par continua guardado no balde escolhido pelo código antigo. Trocar o campo não muda o par de lugar.",
              "Com `CN-2`, o mapa olha outro balde. Com `CN-1`, olha o balde certo, mas o `equals` compara com um produto que agora se chama `CN-2`.",
            ],
            explain:
              "O par existe, ocupa memória e ninguém mais o alcança pelo `get`. Em um cache isso vira vazamento de memória. A defesa é usar chave que não muda: `String`, `Integer`, `record` com campos imutáveis ou classe com os campos `final`.",
          },
        },
      ],
    },
    {
      id: "ordem",
      title: "Quem decide a ordem",
      covers: ["be-colecoes-e-generics--ordem-e-ordenacao"],
      blocks: [
        {
          k: "texto",
          text: "Se a posição depende do `hashCode`, a ordem de um `HashMap` não significa nada para você, e pode mudar quando o mapa cresce. Quando a ordem importa, escolha outra implementação.",
        },
        {
          k: "codigo",
          lang: "java",
          title: "As mesmas três inclusões",
          code: `import java.util.*;

public class Main {
    static void mostra(Map<String, Integer> mapa) {
        mapa.put("Recife", 3);
        mapa.put("Belém", 8);
        mapa.put("Natal", 5);
        System.out.println(mapa);
    }

    public static void main(String[] args) {
        mostra(new HashMap<>());
        mostra(new LinkedHashMap<>());
        mostra(new TreeMap<>());
    }
}`,
          notes: [
            {
              from: 4,
              text: "O método recebe `Map`, a interface. Por isso serve para as três implementações.",
            },
            { from: 13, text: "`LinkedHashMap` lembra a ordem de inclusão." },
            { from: 14, text: "`TreeMap` mantém as chaves ordenadas o tempo todo." },
          ],
          output:
            "{Recife=3, Natal=5, Belém=8}\n{Recife=3, Belém=8, Natal=5}\n{Belém=8, Natal=5, Recife=3}",
        },
        {
          k: "texto",
          text: "Para ordenar, o Java precisa saber comparar. `String` e `Integer` já implementam `Comparable`, a ordem natural do tipo. Para as suas classes, ou quando a ordem muda de tela para tela, você passa um `Comparator`. O jeito mais legível é dizer qual campo comparar: `Comparator.comparing((Venda v) -> v.total())`. Acrescente `.reversed()` para inverter e `.thenComparing(v -> v.nome())` para o desempate.",
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "Subtrair para comparar",
          text: "Você vai encontrar `(a, b) -> a.total() - b.total()`. Com um número muito negativo e outro muito positivo, a conta estoura o `int`, troca de sinal e a lista sai embaralhada. `Comparator.comparing` e `Integer.compare` não têm esse defeito.",
        },
        {
          k: "pense",
          question:
            "Você põe vendas num `TreeSet` ordenado só pelo total. Duas pessoas venderam 900. Quantas aparecem no conjunto?",
          answer:
            "Uma. `TreeSet` e `TreeMap` não usam `equals`: se a comparação dá zero, para eles é o mesmo elemento, e a segunda venda é ignorada em silêncio. O desempate com `thenComparing` resolve, porque a comparação só dá zero quando o nome também é igual.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "java",
            id: "ranking-de-vendas",
            title: "O ranking do mês",
            prompt:
              "Complete `ranking`: devolva uma lista nova com as vendas da maior para a menor. O registro já existe: `record Venda(String nome, int total)`.\n- Empate no total sai em ordem alfabética de nome.\n- O total pode ser negativo, quando as devoluções passam das vendas.\n- A lista recebida não pode ser alterada.",
            level: "pratica",
            setup: "record Venda(String nome, int total) { }",
            starter: `import java.util.*;

static List<Venda> ranking(List<Venda> vendas) {
    vendas.sort(Comparator.comparing((Venda v) -> v.total()));
    return vendas;
}
`,
            solution: `import java.util.*;

static List<Venda> ranking(List<Venda> vendas) {
    List<Venda> copia = new ArrayList<>(vendas);
    copia.sort(Comparator.comparing((Venda v) -> v.total())
            .reversed()
            .thenComparing(v -> v.nome()));
    return copia;
}
`,
            tests: [
              {
                name: "da maior para a menor",
                expr: '{ List<Venda> l = new ArrayList<>(List.of(new Venda("Ana", 300), new Venda("Beto", 900), new Venda("Cida", 500))); return ranking(l).stream().map(v -> v.nome()).toList(); }',
                expect: "[Beto, Cida, Ana]",
                hint: "A ordem padrão do `Comparator.comparing` é crescente.",
              },
              {
                name: "empate sai em ordem alfabética",
                expr: '{ List<Venda> l = new ArrayList<>(List.of(new Venda("Rita", 700), new Venda("Davi", 700), new Venda("Ana", 100))); return ranking(l).stream().map(v -> v.nome()).toList(); }',
                expect: "[Davi, Rita, Ana]",
                hint: "Se os nomes saíram de Z para A, confira a ordem entre `reversed` e `thenComparing`.",
              },
              {
                name: "a lista recebida continua como estava",
                expr: '{ List<Venda> l = new ArrayList<>(List.of(new Venda("Ana", 300), new Venda("Beto", 900), new Venda("Cida", 500))); ranking(l); return l.stream().map(v -> v.nome()).toList(); }',
                expect: "[Ana, Beto, Cida]",
                hint: "`sort` muda a própria lista. Ordene uma cópia.",
              },
              {
                name: "aceita lista imutável",
                expr: 'ranking(List.of(new Venda("Ana", 1), new Venda("Beto", 2))).get(0).nome()',
                expect: "Beto",
                hint: "`List.of` não aceita `sort`. A cópia resolve isto também.",
              },
              {
                name: "totais muito distantes continuam na ordem certa",
                expr: 'ranking(List.of(new Venda("Ana", -2000000000), new Venda("Beto", 2000000000), new Venda("Cida", 5))).stream().map(v -> v.nome()).toList()',
                expect: "[Beto, Cida, Ana]",
                hint: "Subtrair um total do outro estoura o `int`. Use `Comparator.comparing` ou `Integer.compare`.",
              },
            ],
            hints: [
              "São três problemas: a ordem está invertida, falta o desempate e a lista de quem chamou está sendo alterada.",
              "`new ArrayList<>(vendas)` cria a cópia. Ordene e devolva a cópia.",
              "O comparador completo é `Comparator.comparing((Venda v) -> v.total()).reversed().thenComparing(v -> v.nome())`.",
            ],
            explain:
              "`reversed()` inverte tudo o que veio antes dele. Se ele ficar no fim, inverte o nome também, e o empate sai de Z para A. Ordenar a lista de quem chamou é um defeito difícil de rastrear: outra tela, que contava com a ordem de chegada, quebra sem ninguém ter mexido nela.",
          },
        },
      ],
    },
    {
      id: "conjuntos-e-filas",
      title: "Sem repetido, e um de cada vez",
      covers: ["be-colecoes-e-generics--conjuntos-e-filas"],
      blocks: [
        {
          k: "texto",
          text: "`Set` responde rápido a uma pergunta: já vi isto? Um `HashSet` usa a mesma ideia de baldes do mapa, então `contains` não percorre nada. E `add` devolve `false` quando o elemento já estava lá, o que dispensa perguntar antes.",
        },
        {
          k: "texto",
          text: "Fila e pilha servem para o que sai um por vez. Na fila, sai quem chegou primeiro: inclua com `offer` e retire com `poll`. Na pilha, sai quem chegou por último: `push` e `pop`. `ArrayDeque` faz os dois papéis. Já a `PriorityQueue` ignora a ordem de chegada e entrega sempre o menor, segundo a comparação que você escolher.",
        },
        {
          k: "codigo",
          lang: "java",
          title: "Quatro formas de tirar um elemento",
          code: `import java.util.*;

public class Main {
    record Chamado(String titulo, int prioridade) { }

    public static void main(String[] args) {
        Set<String> vistos = new HashSet<>();
        System.out.println(vistos.add("ana@loja.com"));
        System.out.println(vistos.add("ana@loja.com"));

        Deque<String> fila = new ArrayDeque<>();
        fila.offer("pedido 1");
        fila.offer("pedido 2");
        System.out.println(fila.poll());

        Deque<String> desfazer = new ArrayDeque<>();
        desfazer.push("digitou");
        desfazer.push("apagou");
        System.out.println(desfazer.pop());

        Queue<Chamado> urgentes = new PriorityQueue<>(
                Comparator.comparing((Chamado c) -> c.prioridade()));
        urgentes.offer(new Chamado("trocar logotipo", 9));
        urgentes.offer(new Chamado("site fora do ar", 1));
        urgentes.offer(new Chamado("e-mail atrasado", 4));
        System.out.println(urgentes.poll().titulo());
        System.out.println(fila.poll() + " " + fila.poll());
    }
}`,
          notes: [
            {
              from: 24,
              text: "Chegou em segundo e saiu primeiro: prioridade 1 é a menor.",
            },
            {
              from: 27,
              text: "`poll` em fila vazia devolve `null`. Já `pop` e `remove` lançam `NoSuchElementException`.",
            },
          ],
          output: "true\nfalse\npedido 1\napagou\nsite fora do ar\npedido 2 null",
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "Imprimir uma `PriorityQueue` não mostra a ordem",
          text: "Por dentro ela só garante que o primeiro é o menor. O `for` e o `println` mostram o resto fora de ordem. Para ver em ordem, retire com `poll` até esvaziar.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "qual-colecao",
            title: "Escolha pela operação",
            prompt:
              "Ligue cada necessidade à coleção que resolve com menos código e menos trabalho. Pense na operação que mais se repete.",
            level: "pratica",
            pairs: [
              { left: "Achar o produto pelo código, milhares de vezes", right: "`HashMap`" },
              { left: "Impedir que o mesmo e-mail receba duas mensagens", right: "`HashSet`" },
              {
                left: "Mostrar os itens do carrinho na ordem em que entraram",
                right: "`ArrayList`",
              },
              { left: "Processar primeiro o chamado mais grave", right: "`PriorityQueue`" },
              { left: "Voltar a última ação do editor", right: "`ArrayDeque`" },
              { left: "Relatório com as datas sempre em ordem", right: "`TreeMap`" },
            ],
            hints: [
              "Procure o verbo de cada frase: achar pela chave, impedir repetido, mostrar em ordem, processar primeiro.",
              'O último a entrar é o primeiro a sair em "voltar a última ação". Isso é uma pilha.',
            ],
            explain:
              "A escolha sai da operação mais frequente, e só depois do volume. No carrinho, poucos itens e ordem de chegada pedem uma lista comum. No relatório, o `TreeMap` paga um pouco a cada inclusão para nunca precisar ordenar.",
          },
        },
      ],
    },
    {
      id: "percorrer-e-proteger",
      title: "Alterar enquanto percorre, e impedir que alterem",
      covers: [
        "be-colecoes-e-generics--iteracao-e-modificacao",
        "be-colecoes-e-generics--imutaveis-e-visoes",
      ],
      blocks: [
        {
          k: "texto",
          text: "Remover um item dentro do for-each parece natural. O laço, porém, guarda por dentro a posição em que está, e a lista mudou de tamanho pelas costas dele.",
        },
        {
          k: "codigo",
          lang: "java",
          title: "Tirando os cupons vencidos",
          code: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        List<String> cupons = new ArrayList<>(
                List.of("VENCIDO-1", "NATAL", "FRETE"));
        for (String c : cupons) {
            if (c.startsWith("VENCIDO")) {
                cupons.remove(c);
            }
        }
    }
}`,
          notes: [
            {
              from: 7,
              text: "A linha do erro é a do `for`, e não a do `remove`. A falha aparece quando o laço pede o próximo item. No seu computador vêm também linhas `at java.base/...`, de dentro do Java: procure a que tem o nome do seu arquivo.",
            },
          ],
          output: `Exception in thread "main" java.util.ConcurrentModificationException
	at Main.main(Main.java:7)`,
        },
        {
          k: "pense",
          question:
            "E se o vencido for o penúltimo: `NATAL`, `VENCIDO-1`, `FRETE`? O programa também falha?",
          answer:
            "Não falha, e isso é pior. Depois da remoção a lista tem 2 itens e o laço já entregou 2, então ele acha que acabou e nunca olha `FRETE`. O Java não promete avisar: a exceção ajuda a achar o defeito, mas o programa não pode contar com ela.",
        },
        {
          k: "texto",
          text: 'A forma certa cabe em uma linha: `cupons.removeIf(c -> c.startsWith("VENCIDO"))`. Você passa a condição e a própria lista cuida da posição. Vale também para `Set` e para as chaves de um mapa, com `mapa.keySet().removeIf(...)`.',
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "limpeza-de-sessoes",
            title: "A limpeza que às vezes derruba o servidor",
            prompt:
              "Este método roda de hora em hora e, em alguns dias, termina com `ConcurrentModificationException`. Marque a linha que causa o defeito, e não a que aparece na mensagem.",
            level: "pratica",
            lang: "java",
            code: `static int limpaVencidas(Map<String, Long> sessoes, long agora) {
    int antes = sessoes.size();
    for (String id : sessoes.keySet()) {
        long expira = sessoes.get(id);
        if (expira < agora) {
            sessoes.remove(id);
        }
    }
    return antes - sessoes.size();
}`,
            lines: [6],
            hints: [
              "`keySet()` é uma visão do mapa: percorrer as chaves é percorrer o próprio mapa.",
              "Ler o mapa durante o laço é permitido. Qual linha altera?",
            ],
            explain:
              "`sessoes.remove(id)` altera o mapa que o `for` está percorrendo. Só falha quando há sessão vencida e ainda restam chaves, por isso só em alguns dias. O laço inteiro vira `sessoes.values().removeIf(expira -> expira < agora)`: remover da visão de valores remove o par do mapa.",
          },
        },
        {
          k: "texto",
          text: "O problema oposto é alguém alterar uma lista que devia ser só sua. `List.of` cria uma lista que não muda, e `List.copyOf` faz uma cópia imutável de outra. As duas recusam `null`. `Collections.unmodifiableList` parece igual e não é: ela é uma janela para a lista original. Por ela você não altera, mas vê toda alteração que fizerem do outro lado.",
        },
        {
          k: "codigo",
          lang: "java",
          title: "Janela ou cópia",
          code: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        List<String> itens = new ArrayList<>(List.of("caneta"));
        List<String> janela = Collections.unmodifiableList(itens);
        List<String> copia = List.copyOf(itens);

        itens.add("caderno");
        System.out.println(janela);
        System.out.println(copia);
        copia.add("lápis");
    }
}`,
          notes: [
            {
              from: 12,
              text: "O compilador aceita, porque `List` tem `add`. A recusa vem só na execução.",
            },
          ],
          output: `[caneta, caderno]
[caneta]
Exception in thread "main" java.lang.UnsupportedOperationException`,
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "pedido-protegido",
            title: "Um pedido que ninguém altera por fora",
            prompt:
              "Complete a classe. A lista recebida pode mudar depois, e o pedido não pode mudar junto: guarde uma cópia imutável. O método `semBrindes` devolve uma lista nova, sem os itens que começam com `BRINDE`, tirados em uma chamada só.",
            level: "pratica",
            lang: "java",
            template: `class Pedido {
    private final List<String> itens;

    Pedido(List<String> itens) {
        this.itens = List.{{1}}(itens);
    }

    List<String> semBrindes() {
        List<String> resultado = new {{2}}<>(itens);
        resultado.{{3}}(item -> item.startsWith("BRINDE"));
        return resultado;
    }
}`,
            blanks: [
              { accept: ["copyOf"] },
              { accept: ["ArrayList", "LinkedList"] },
              { accept: ["removeIf"] },
            ],
            hints: [
              "`this.itens = itens` guardaria a mesma lista de quem chamou. Falta o método que copia.",
              "Uma lista imutável não aceita remoção. Copie para a implementação que é o seu padrão e use o método que recebe uma condição.",
            ],
            explain:
              "Com `List.copyOf` no construtor, o pedido fica igual ao que era quando foi criado, mesmo que a tela continue mexendo na lista dela. Isso se chama cópia defensiva, e evita o defeito em que o total cobrado não bate com os itens entregues.",
          },
        },
      ],
    },
    {
      id: "generics",
      title: "O que o `<T>` compra para você",
      covers: ["be-colecoes-e-generics--generics"],
      blocks: [
        {
          k: "texto",
          text: "Em `List<Pedido>`, o que está entre `<` e `>` é um tipo passado como parâmetro. Com ele, o compilador recusa a inclusão de outra coisa e já entrega um `Pedido` no `get`, sem conversão. Sem ele, o erro só aparece quando alguém usa o dado, longe de quem o colocou lá.",
        },
        {
          k: "texto",
          text: "Você também cria os seus. Em um método, declare o parâmetro antes do retorno: `static <T> T ultimo(List<T> itens)`. O `T` é preenchido em cada chamada: com uma lista de `String`, o método devolve `String`. Se o corpo precisa comparar, exija isso com um limite: `<T extends Comparable<T>>` aceita só tipos que têm ordem natural.",
        },
        {
          k: "codigo",
          lang: "java",
          title: "Um método, vários tipos",
          code: `import java.util.*;

public class Main {
    static <T extends Comparable<T>> T maior(List<T> itens) {
        T melhor = itens.get(0);
        for (T item : itens) {
            if (item.compareTo(melhor) > 0) melhor = item;
        }
        return melhor;
    }

    public static void main(String[] args) {
        int n = maior(List.of(3, 9, 4));
        String s = maior(List.of("uva", "pera", "kiwi"));
        System.out.println(n + " " + s);
    }
}`,
          notes: [
            {
              from: 7,
              text: "`compareTo` só existe porque o limite garante que `T` é comparável.",
            },
          ],
          output: "9 uva",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "java",
            id: "sem-repetidos",
            title: "Um método para qualquer lista",
            prompt:
              "Escreva `semRepetidos` com um parâmetro de tipo, no lugar da versão que só serve para texto.\n- Aceita lista de qualquer tipo e devolve uma lista desse mesmo tipo.\n- Cada item aparece uma vez só, na ordem da primeira vez em que apareceu.\n- A lista recebida não muda.\nPara os testes, já existe `record Produto(String codigo)`.",
            level: "pratica",
            setup: "record Produto(String codigo) { }",
            starter: `import java.util.*;

static List<String> semRepetidos(List<String> itens) {
    // só aceita texto, e os repetidos continuam aqui
    return new ArrayList<>(itens);
}
`,
            solution: `import java.util.*;

static <T> List<T> semRepetidos(List<T> itens) {
    Set<T> vistos = new HashSet<>();
    List<T> resultado = new ArrayList<>();
    for (T item : itens) {
        if (vistos.add(item)) resultado.add(item);
    }
    return resultado;
}
`,
            tests: [
              {
                name: "lista de Integer, na ordem da primeira vez",
                expr: "{ List<Integer> l = semRepetidos(List.of(30, 1, 30, 2, 1)); return l; }",
                expect: "[30, 1, 2]",
                hint: "`add` de um `Set` devolve `false` quando o item já estava lá.",
              },
              {
                name: "lista de String devolve String",
                expr: 'semRepetidos(List.of("uva", "kiwi", "uva")).get(1).length()',
                expect: "4",
                hint: "O tipo do retorno precisa ser o mesmo da lista recebida: `List<T>`.",
              },
              {
                name: "lista de um tipo seu",
                expr: 'semRepetidos(List.of(new Produto("CN-1"), new Produto("CN-2"), new Produto("CN-1"))).size()',
                expect: "2",
                hint: "`<T extends Comparable<T>>` só aceita tipo que tem ordem natural. Aqui basta `<T>`.",
              },
              {
                name: "a lista recebida continua como estava",
                expr: "{ List<Integer> l = new ArrayList<>(List.of(5, 5)); semRepetidos(l); return l; }",
                expect: "[5, 5]",
                hint: "Monte outra lista em vez de remover da que chegou.",
              },
            ],
            hints: [
              "O parâmetro de tipo vem antes do retorno: `static <T> List<T> semRepetidos(List<T> itens)`.",
              "Use um `Set<T>` para saber o que já passou e uma `List<T>` para o resultado.",
              "Dentro do laço, `if (vistos.add(item)) resultado.add(item);`.",
            ],
            explain:
              "O corpo é o mesmo que você escreveria para texto. O que muda é a assinatura: com `<T>`, quem chama com `List<Integer>` recebe `List<Integer>`, sem conversão. O método não pede limite porque só usa `equals` e `hashCode`, que todo objeto tem.",
          },
        },
        {
          k: "texto",
          text: "Agora a surpresa. `Integer` é um `Number`, mas `List<Integer>` não é uma `List<Number>`. Se fosse, um método poderia receber a sua lista de inteiros e incluir um `2.5` nela.",
        },
        {
          k: "codigo",
          lang: "java",
          title: "O compilador recusa",
          code: `import java.util.*;

public class Main {
    static double soma(List<Number> valores) {
        double total = 0;
        for (Number v : valores) total += v.doubleValue();
        return total;
    }

    public static void main(String[] args) {
        List<Integer> quantidades = List.of(2, 3);
        System.out.println(soma(quantidades));
    }
}`,
          output:
            "Main.java:12: error: incompatible types: List<Integer> cannot be converted to List<Number>\n        System.out.println(soma(quantidades));\n                                ^",
        },
        {
          k: "texto",
          text: "Curingas afrouxam a regra sem abrir a porta. `List<? extends Number>` aceita lista de qualquer número, e em troca você só lê: o compilador não sabe qual é o tipo exato e proíbe incluir. `List<? super Integer>` é o contrário: aceita qualquer lista em que caiba um `Integer` (`Integer`, `Number` ou `Object`), e você pode incluir. Para lembrar: `extends` quando a lista fornece os dados, `super` quando ela recebe.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "java",
            id: "curingas",
            title: "Aceite mais listas",
            prompt:
              "Os dois métodos funcionam, mas são exigentes demais com o parâmetro. Mude só as assinaturas: `soma` deve aceitar lista de qualquer número, e `inclui` deve aceitar qualquer lista em que caiba um `Integer`.",
            level: "pratica",
            starter: `import java.util.*;

static double soma(List<Number> valores) {
    double total = 0;
    for (Number v : valores) {
        total += v.doubleValue();
    }
    return total;
}

static void inclui(List<Integer> destino, int ate) {
    for (int i = 1; i <= ate; i++) {
        destino.add(i);
    }
}
`,
            solution: `import java.util.*;

static double soma(List<? extends Number> valores) {
    double total = 0;
    for (Number v : valores) {
        total += v.doubleValue();
    }
    return total;
}

static void inclui(List<? super Integer> destino, int ate) {
    for (int i = 1; i <= ate; i++) {
        destino.add(i);
    }
}
`,
            tests: [
              {
                name: "soma uma lista de Integer",
                expr: "{ List<Integer> l = List.of(2, 3); return soma(l); }",
                expect: "5.0",
                hint: "`List<Integer>` não é `List<Number>`. O método só lê a lista.",
              },
              {
                name: "soma uma lista de Double",
                expr: "{ List<Double> l = List.of(0.5, 1.25); return soma(l); }",
                expect: "1.75",
              },
              {
                name: "inclui numa lista de Number",
                expr: "{ List<Number> l = new ArrayList<>(List.of(0.5)); inclui(l, 2); return l; }",
                expect: "[0.5, 1, 2]",
                hint: "Aqui a lista recebe os dados. Qual curinga deixa incluir?",
              },
              {
                name: "inclui continua aceitando lista de Integer",
                expr: "{ List<Integer> l = new ArrayList<>(List.of(9)); inclui(l, 1); return l; }",
                expect: "[9, 1]",
                hint: "O limite de baixo é `Integer`, e não `Number`.",
              },
              {
                name: "inclui numa lista de Object",
                expr: "{ List<Object> l = new ArrayList<>(); inclui(l, 3); return l; }",
                expect: "[1, 2, 3]",
              },
            ],
            hints: [
              "`soma` lê da lista. `inclui` escreve nela. Cada caso pede um curinga.",
              "Para ler, `? extends`. Para escrever, `? super`.",
              "`List<? extends Number> valores` e `List<? super Integer> destino`.",
            ],
            explain:
              "As assinaturas da própria biblioteca usam essa ideia: `Collections.copy` recebe o destino com `? super T` e a origem com `? extends T`. Em código seu, vale para métodos que outras pessoas chamam. Em variável local, use o tipo exato.",
          },
        },
        {
          k: "aviso",
          tone: "na-pratica",
          title: "O tipo some depois da compilação",
          text: "Em execução, `List<String>` e `List<Integer>` são a mesma classe. É o apagamento de tipos, que manteve o código antigo funcionando quando os generics chegaram. Por isso `new T()` não compila, e um método não descobre de que é a lista que recebeu. Bibliotecas que leem JSON pedem a classe como argumento por esse motivo.",
        },
      ],
    },
  ],
  challenge: {
    kind: "codigo",
    runtime: "java",
    id: "indice-de-palavras",
    title: "Índice de palavras",
    prompt:
      "Escreva a classe `Indice`, o começo de uma busca em texto.\n- `adiciona(int linha, String texto)` registra as palavras de uma linha, separadas por um ou mais espaços.\n- `vezes(String palavra)` devolve quantas vezes ela apareceu, ou 0.\n- `linhas(String palavra)` devolve uma `List<Integer>` com as linhas em ordem crescente e sem repetir, ou uma lista vazia. Quem recebe essa lista não consegue estragar o índice por ela.\n- `maisFrequentes(int n)` devolve até `n` palavras, da mais frequente para a menos, com empate em ordem alfabética.\nMaiúscula e minúscula contam como a mesma palavra em todos os métodos, e as palavras saem em minúsculas.",
    level: "desafio",
    starter: `import java.util.*;

class Indice {
    // Que perguntas cada método responde? Escolha as coleções por elas.

    void adiciona(int linha, String texto) {
    }

    int vezes(String palavra) {
        return 0;
    }

    List<Integer> linhas(String palavra) {
        return List.of();
    }

    List<String> maisFrequentes(int n) {
        return List.of();
    }
}
`,
    solution: `import java.util.*;

class Indice {
    private final Map<String, Integer> vezes = new HashMap<>();
    private final Map<String, Set<Integer>> linhas = new HashMap<>();

    void adiciona(int linha, String texto) {
        for (String palavra : texto.toLowerCase().split(" +")) {
            if (palavra.isEmpty()) continue;
            vezes.merge(palavra, 1, (antes, novo) -> antes + novo);
            linhas.computeIfAbsent(palavra, k -> new TreeSet<>()).add(linha);
        }
    }

    int vezes(String palavra) {
        return vezes.getOrDefault(palavra.toLowerCase(), 0);
    }

    List<Integer> linhas(String palavra) {
        return List.copyOf(linhas.getOrDefault(palavra.toLowerCase(), Set.of()));
    }

    List<String> maisFrequentes(int n) {
        List<String> palavras = new ArrayList<>(vezes.keySet());
        palavras.sort(Comparator.comparing((String p) -> vezes.get(p))
                .reversed()
                .thenComparing(p -> p));
        return new ArrayList<>(palavras.subList(0, Math.min(n, palavras.size())));
    }
}
`,
    tests: [
      {
        name: "conta sem separar maiúscula de minúscula",
        expr: '{ Indice i = new Indice(); i.adiciona(1, "Erro no pedido"); i.adiciona(2, "ERRO de rede"); return i.vezes("erro") + " " + i.vezes("Pedido"); }',
        expect: "2 1",
        hint: "Padronize a palavra ao guardar e também ao consultar.",
      },
      {
        name: "palavra que nunca apareceu",
        expr: '{ Indice i = new Indice(); i.adiciona(1, "tudo certo"); return i.vezes("falha") + " " + i.linhas("falha"); }',
        expect: "0 []",
        hint: "`get` de chave ausente devolve `null`.",
      },
      {
        name: "linhas em ordem e sem repetir",
        expr: '{ Indice i = new Indice(); i.adiciona(30, "erro erro"); i.adiciona(4, "erro"); i.adiciona(17, "erro"); return i.linhas("erro"); }',
        expect: "[4, 17, 30]",
        hint: "Existe um conjunto que se mantém ordenado.",
      },
      {
        name: "linhas também não separa maiúscula de minúscula",
        expr: '{ Indice i = new Indice(); i.adiciona(1, "Erro no disco"); i.adiciona(2, "erro"); return i.linhas("ERRO"); }',
        expect: "[1, 2]",
        hint: "A palavra guardada e a consultada precisam passar pela mesma padronização.",
      },
      {
        name: "espaços a mais não viram palavra",
        expr: '{ Indice i = new Indice(); i.adiciona(1, "  pedido   novo "); return i.maisFrequentes(9) + " " + i.vezes(""); }',
        expect: "[novo, pedido] 0",
        hint: "`split` pode devolver um texto vazio no começo.",
      },
      {
        name: "mais frequentes, com empate em ordem alfabética",
        expr: '{ Indice i = new Indice(); i.adiciona(1, "rede disco rede memoria disco cpu"); return i.maisFrequentes(3); }',
        expect: "[disco, rede, cpu]",
        hint: "Ordene as chaves pela contagem, da maior para a menor, e desempate pela própria palavra.",
      },
      {
        name: "as palavras saem em minúsculas",
        expr: '{ Indice i = new Indice(); i.adiciona(1, "Rede caiu REDE"); return i.maisFrequentes(1); }',
        expect: "[rede]",
      },
      {
        name: "pedir mais do que existe",
        expr: '{ Indice i = new Indice(); i.adiciona(1, "um dois"); return i.maisFrequentes(10).size(); }',
        expect: "2",
        hint: "`subList` não aceita um fim maior que a lista.",
      },
      {
        name: "quem recebe a lista de linhas não estraga o índice",
        expr: '{ Indice i = new Indice(); i.adiciona(1, "erro"); try { i.linhas("erro").clear(); } catch (UnsupportedOperationException e) { } return i.linhas("erro"); }',
        expect: "[1]",
        hint: "Devolva uma cópia, e não a coleção guardada.",
      },
    ],
    hints: [
      "Use dois mapas com a palavra como chave: um guarda a contagem, o outro um conjunto de linhas.",
      "Em `adiciona`, para cada palavra: `merge` na contagem e `computeIfAbsent(palavra, k -> new TreeSet<>()).add(linha)` nas linhas.",
      "Em `maisFrequentes`, copie `vezes.keySet()` para uma `ArrayList`, ordene com `Comparator.comparing((String p) -> vezes.get(p)).reversed().thenComparing(p -> p)` e corte com `subList(0, Math.min(n, palavras.size()))`.",
    ],
    explain:
      "Cada coleção saiu de uma pergunta: contar pede mapa, linha sem repetir e em ordem pede `TreeSet`, e o ranking só é ordenado quando alguém pede. Buscadores de texto guardam uma estrutura parecida, chamada índice invertido: da palavra para os lugares onde ela aparece. Para sentir a diferença, faça no seu computador a versão com `List` e busca linear e meça as duas com um texto grande.",
  },
  recap: [
    "Busca em lista dentro de laço multiplica o trabalho. Monte um `Map` antes, uma vez.",
    "`merge` conta e soma, `computeIfAbsent` agrupa, `getOrDefault` evita o `null`.",
    "Chave de mapa tem `equals` e `hashCode` combinando e não muda depois de guardada. `record` com campos imutáveis resolve.",
    "`HashMap` não promete ordem. `LinkedHashMap` lembra a inclusão, `TreeMap` ordena pela chave.",
    "Para remover enquanto percorre, `removeIf`. Para proteger o que você guarda, `List.copyOf`.",
    "Parâmetro que só fornece dados pede `? extends`. Parâmetro que recebe pede `? super`.",
  ],
};
