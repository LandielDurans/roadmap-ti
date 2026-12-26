import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "totais-por-cliente": {
    accept: [
      {
        answer: `import java.util.*;

static Map<String, Integer> totalPorCliente(List<Pedido> pedidos) {
    Map<String, Integer> total = new TreeMap<>();
    for (Pedido p : pedidos) {
        total.put(p.cliente(), total.getOrDefault(p.cliente(), 0) + p.centavos());
    }
    return total;
}

static Map<String, List<Integer>> pedidosPorCliente(List<Pedido> pedidos) {
    Map<String, List<Integer>> grupos = new LinkedHashMap<>();
    for (Pedido p : pedidos) {
        if (!grupos.containsKey(p.cliente())) {
            grupos.put(p.cliente(), new ArrayList<>());
        }
        grupos.get(p.cliente()).add(p.numero());
    }
    return grupos;
}
`,
      },
    ],
    reject: [
      {
        why: "fica com o último valor, sem somar",
        swap: [
          [
            "total.merge(p.cliente(), p.centavos(), (antes, novo) -> antes + novo)",
            "total.put(p.cliente(), p.centavos())",
          ],
        ],
      },
      {
        why: "fica com o primeiro valor, sem somar",
        swap: [
          [
            "total.merge(p.cliente(), p.centavos(), (antes, novo) -> antes + novo)",
            "total.putIfAbsent(p.cliente(), p.centavos())",
          ],
        ],
      },
      {
        why: "conta os pedidos em vez de somar os centavos",
        swap: [["total.merge(p.cliente(), p.centavos(),", "total.merge(p.cliente(), 1,"]],
      },
      {
        why: "não agrupa os pedidos",
        swap: [
          [
            `    for (Pedido p : pedidos) {
        grupos.computeIfAbsent(p.cliente(), k -> new ArrayList<>())
                .add(p.numero());
    }
`,
            "",
          ],
        ],
      },
      {
        why: "cria uma lista nova a cada pedido e perde os anteriores",
        swap: [
          [
            `grupos.computeIfAbsent(p.cliente(), k -> new ArrayList<>())
                .add(p.numero());`,
            `List<Integer> numeros = new ArrayList<>();
        numeros.add(p.numero());
        grupos.put(p.cliente(), numeros);`,
          ],
        ],
      },
      {
        why: "os números saem do último para o primeiro",
        swap: [[".add(p.numero());", ".add(0, p.numero());"]],
      },
      {
        why: "os números saem em ordem crescente, e não de chegada",
        swap: [
          [
            `                .add(p.numero());
    }`,
            `                .add(p.numero());
    }
    for (List<Integer> numeros : grupos.values()) numeros.sort(null);`,
          ],
        ],
      },
      {
        why: "lista vazia devolve nulo",
        swap: [
          [
            "    Map<String, Integer> total",
            "    if (pedidos.isEmpty()) return null;\n    Map<String, Integer> total",
          ],
        ],
      },
    ],
  },
  "ranking-de-vendas": {
    accept: [
      {
        answer: `import java.util.*;

static List<Venda> ranking(List<Venda> vendas) {
    List<Venda> copia = new ArrayList<>(vendas);
    copia.sort((a, b) -> a.total() != b.total()
            ? Integer.compare(b.total(), a.total())
            : a.nome().compareTo(b.nome()));
    return copia;
}
`,
      },
    ],
    reject: [
      { why: "da menor para a maior", swap: [["\n            .reversed()", ""]] },
      {
        why: "empate fica na ordem de chegada",
        swap: [["\n            .thenComparing(v -> v.nome())", ""]],
      },
      {
        why: "`reversed` no fim inverte também o nome",
        swap: [
          [
            `
            .reversed()
            .thenComparing(v -> v.nome())`,
            `
            .thenComparing(v -> v.nome())
            .reversed()`,
          ],
        ],
      },
      {
        why: "altera a lista recebida",
        swap: [["List<Venda> copia = new ArrayList<>(vendas);", "List<Venda> copia = vendas;"]],
      },
      {
        why: "altera a lista recebida, embora devolva uma cópia",
        swap: [
          ["List<Venda> copia = new ArrayList<>(vendas);\n    copia.sort", "vendas.sort"],
          ["return copia;", "return new ArrayList<>(vendas);"],
        ],
      },
      {
        why: "subtrai para comparar, e o `int` estoura",
        swap: [
          [
            `Comparator.comparing((Venda v) -> v.total())
            .reversed()
            .thenComparing(v -> v.nome())`,
            `(a, b) -> a.total() != b.total()
            ? b.total() - a.total()
            : a.nome().compareTo(b.nome())`,
          ],
        ],
      },
      {
        why: "ordena só pelo nome",
        swap: [
          [
            `Comparator.comparing((Venda v) -> v.total())
            .reversed()
            .thenComparing(v -> v.nome())`,
            "Comparator.comparing((Venda v) -> v.nome())",
          ],
        ],
      },
    ],
  },
  "sem-repetidos": {
    accept: [
      {
        answer: `import java.util.*;

static <E> List<E> semRepetidos(List<E> itens) {
    return new ArrayList<>(new LinkedHashSet<>(itens));
}
`,
      },
      {
        swap: [
          ["    Set<T> vistos = new HashSet<>();\n", ""],
          ["vistos.add(item)", "!resultado.contains(item)"],
        ],
      },
    ],
    reject: [
      {
        why: "só aceita texto",
        swap: [
          [
            "static <T> List<T> semRepetidos(List<T> itens)",
            "static List<String> semRepetidos(List<String> itens)",
          ],
          ["Set<T> vistos", "Set<String> vistos"],
          ["List<T> resultado", "List<String> resultado"],
          ["for (T item", "for (String item"],
        ],
      },
      {
        why: "usa `Object` no lugar do parâmetro de tipo",
        swap: [
          [
            "static <T> List<T> semRepetidos(List<T> itens)",
            "static List<Object> semRepetidos(List<Object> itens)",
          ],
          ["Set<T> vistos", "Set<Object> vistos"],
          ["List<T> resultado", "List<Object> resultado"],
          ["for (T item", "for (Object item"],
        ],
      },
      {
        why: "aceita qualquer lista, mas devolve lista de `Object`",
        swap: [
          [
            "static <T> List<T> semRepetidos(List<T> itens)",
            "static List<Object> semRepetidos(List<?> itens)",
          ],
          ["Set<T> vistos", "Set<Object> vistos"],
          ["List<T> resultado", "List<Object> resultado"],
          ["for (T item", "for (Object item"],
        ],
      },
      {
        why: "lista sem tipo nenhum: quem chama recebe `Object`",
        answer: `import java.util.*;

static List semRepetidos(List itens) {
    return new ArrayList(new LinkedHashSet(itens));
}
`,
      },
      {
        why: "exige ordem natural e recusa o tipo da pessoa",
        swap: [["static <T> List<T>", "static <T extends Comparable<T>> List<T>"]],
      },
      {
        why: "não tira os repetidos",
        swap: [["if (vistos.add(item)) resultado.add(item);", "resultado.add(item);"]],
      },
      {
        why: "só compara com o item anterior",
        swap: [
          ["    Set<T> vistos = new HashSet<>();\n", "    T anterior = null;\n"],
          [
            "if (vistos.add(item)) resultado.add(item);",
            "if (!item.equals(anterior)) resultado.add(item);\n        anterior = item;",
          ],
        ],
      },
      {
        why: "tira todas as cópias, inclusive a primeira",
        swap: [["vistos.add(item)", "Collections.frequency(itens, item) == 1"]],
      },
      {
        why: "perde a ordem da primeira vez",
        swap: [["return resultado;", "return new ArrayList<>(vistos);"]],
      },
      {
        why: "esvazia a lista recebida",
        swap: [
          [
            "return resultado;",
            "if (itens instanceof ArrayList) itens.clear();\n    return resultado;",
          ],
        ],
      },
    ],
  },
  curingas: {
    accept: [
      {
        swap: [
          [
            "static double soma(List<? extends Number> valores)",
            "static <N extends Number> double soma(List<N> valores)",
          ],
        ],
      },
      { swap: [["List<? super Integer> destino", "Collection<? super Integer> destino"]] },
    ],
    reject: [
      { why: "`soma` continua exigente", swap: [["List<? extends Number>", "List<Number>"]] },
      {
        why: "`soma` só aceita `Integer`",
        swap: [["List<? extends Number>", "List<? extends Integer>"]],
      },
      { why: "`inclui` continua exigente", swap: [["List<? super Integer>", "List<Integer>"]] },
      { why: "`inclui` só aceita `Number`", swap: [["List<? super Integer>", "List<Number>"]] },
      { why: "`inclui` só aceita `Object`", swap: [["List<? super Integer>", "List<Object>"]] },
      {
        why: "`inclui` recusa a própria lista de `Integer`",
        swap: [["List<? super Integer>", "List<? super Number>"]],
      },
    ],
  },
  "indice-de-palavras": {
    accept: [
      {
        answer: `import java.util.*;

class Indice {
    private final Map<String, List<Integer>> onde = new TreeMap<>();

    void adiciona(int linha, String texto) {
        for (String p : texto.trim().toLowerCase().split("\\\\s+")) {
            if (!p.isBlank()) onde.computeIfAbsent(p, k -> new ArrayList<>()).add(linha);
        }
    }

    int vezes(String palavra) {
        List<Integer> l = onde.get(palavra.toLowerCase());
        return l == null ? 0 : l.size();
    }

    List<Integer> linhas(String palavra) {
        return new ArrayList<>(new TreeSet<>(onde.getOrDefault(palavra.toLowerCase(), List.of())));
    }

    List<String> maisFrequentes(int n) {
        List<String> palavras = new ArrayList<>(onde.keySet());
        palavras.sort((a, b) -> Integer.compare(vezes(b), vezes(a)));
        while (palavras.size() > n) palavras.remove(palavras.size() - 1);
        return palavras;
    }
}
`,
      },
    ],
    reject: [
      {
        why: "guarda a palavra como veio, com maiúscula",
        swap: [["texto.toLowerCase().split", "texto.split"]],
      },
      {
        why: "`vezes` só acha se a consulta vier em minúscula",
        swap: [["vezes.getOrDefault(palavra.toLowerCase(), 0)", "vezes.getOrDefault(palavra, 0)"]],
      },
      {
        why: "`linhas` só acha se a consulta vier em minúscula",
        swap: [
          [
            "linhas.getOrDefault(palavra.toLowerCase(), Set.of())",
            "linhas.getOrDefault(palavra, Set.of())",
          ],
        ],
      },
      {
        why: "junta maiúscula e minúscula, mas devolve a palavra como veio",
        swap: [
          [
            "Map<String, Integer> vezes = new HashMap<>()",
            "Map<String, Integer> vezes = new TreeMap<>(String.CASE_INSENSITIVE_ORDER)",
          ],
          [
            "Map<String, Set<Integer>> linhas = new HashMap<>()",
            "Map<String, Set<Integer>> linhas = new TreeMap<>(String.CASE_INSENSITIVE_ORDER)",
          ],
          ["texto.toLowerCase().split", "texto.split"],
        ],
      },
      {
        why: "espaço no começo vira palavra vazia",
        swap: [["            if (palavra.isEmpty()) continue;\n", ""]],
      },
      {
        why: "conta cada palavra uma vez por linha",
        swap: [
          [
            `texto.toLowerCase().split(" +")`,
            `new HashSet<>(List.of(texto.toLowerCase().split(" +")))`,
          ],
        ],
      },
      {
        why: "quebra com palavra que nunca apareceu",
        swap: [
          ["vezes.getOrDefault(palavra.toLowerCase(), 0)", "vezes.get(palavra.toLowerCase())"],
        ],
      },
      {
        why: "`linhas` devolve nulo para palavra que nunca apareceu",
        swap: [
          [
            "return List.copyOf(linhas.getOrDefault(palavra.toLowerCase(), Set.of()));",
            `Set<Integer> achadas = linhas.get(palavra.toLowerCase());
        return achadas == null ? null : List.copyOf(achadas);`,
          ],
        ],
      },
      { why: "linhas na ordem de chegada", swap: [["new TreeSet<>()", "new LinkedHashSet<>()"]] },
      {
        why: "linha repetida aparece duas vezes",
        swap: [
          ["Map<String, Set<Integer>> linhas", "Map<String, List<Integer>> linhas"],
          ["new TreeSet<>()", "new ArrayList<>()"],
          [
            "return List.copyOf(linhas.getOrDefault(palavra.toLowerCase(), Set.of()));",
            `List<Integer> achadas = new ArrayList<>(linhas.getOrDefault(palavra.toLowerCase(), List.of()));
        achadas.sort(null);
        return achadas;`,
          ],
        ],
      },
      {
        why: "entrega a lista guardada, e quem recebe apaga o índice",
        swap: [
          ["Map<String, Set<Integer>> linhas", "Map<String, List<Integer>> linhas"],
          [
            "linhas.computeIfAbsent(palavra, k -> new TreeSet<>()).add(linha);",
            `List<Integer> guardadas = linhas.computeIfAbsent(palavra, k -> new ArrayList<>());
            if (!guardadas.contains(linha)) guardadas.add(linha);
            guardadas.sort(null);`,
          ],
          [
            "List.copyOf(linhas.getOrDefault(palavra.toLowerCase(), Set.of()))",
            "linhas.getOrDefault(palavra.toLowerCase(), List.of())",
          ],
        ],
      },
      { why: "da menos frequente para a mais", swap: [["\n                .reversed()", ""]] },
      {
        why: "empate sem ordem alfabética",
        swap: [
          [
            "\n                .thenComparing(p -> p)",
            "\n                .thenComparing(Comparator.reverseOrder())",
          ],
        ],
      },
      {
        why: "ignora `n`",
        swap: [["palavras.subList(0, Math.min(n, palavras.size()))", "palavras"]],
      },
      {
        why: "quebra quando `n` passa do que existe",
        swap: [["Math.min(n, palavras.size())", "n"]],
      },
      {
        why: "só ordena por nome",
        swap: [
          [
            `Comparator.comparing((String p) -> vezes.get(p))
                .reversed()
                .thenComparing(p -> p)`,
            "Comparator.comparing((String p) -> p)",
          ],
        ],
      },
    ],
  },
};
