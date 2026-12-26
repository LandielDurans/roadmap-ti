import type { LessonProofs } from "../../proofs";

const IMPORTA = "import java.util.*;\nimport java.util.function.*;\nimport java.util.stream.*;\n\n";

export const proofs: LessonProofs = {
  "a-pergunta-vira-parametro": {
    accept: [
      {
        answer: `${IMPORTA}static int conta(List<Venda> vendas, Predicate<Venda> filtro) {
    return (int) vendas.stream().filter(filtro).count();
}

static Predicate<Venda> daRegiao(String regiao) {
    return new Predicate<Venda>() {
        @Override
        public boolean test(Venda venda) {
            return regiao.equals(venda.regiao());
        }
    };
}

static Predicate<Venda> entre(int minimo, int maximo) {
    Predicate<Venda> pequena = venda -> venda.centavos() < minimo;
    Predicate<Venda> grande = venda -> venda.centavos() > maximo;
    return pequena.or(grande).negate();
}
`,
      },
    ],
    reject: [
      { why: "não usa o filtro", swap: [["filtro.test(venda)", "venda != null"]] },
      {
        why: "soma o valor em vez de contar",
        swap: [["quantas++;", "quantas += venda.centavos();"]],
      },
      {
        why: "compara a região com ==",
        swap: [["venda.regiao().equals(regiao)", "venda.regiao() == regiao"]],
      },
      {
        why: "aceita região que só começa igual",
        swap: [["venda.regiao().equals(regiao)", "venda.regiao().startsWith(regiao)"]],
      },
      {
        why: "ignora maiúsculas na região",
        swap: [["venda.regiao().equals(regiao)", "venda.regiao().equalsIgnoreCase(regiao)"]],
      },
      {
        why: "exclui a ponta de baixo",
        swap: [["venda.centavos() >= minimo", "venda.centavos() > minimo"]],
      },
      {
        why: "exclui a ponta de cima",
        swap: [["venda.centavos() <= maximo", "venda.centavos() < maximo"]],
      },
      { why: "olha só o mínimo", swap: [[" && venda.centavos() <= maximo", ""]] },
    ],
  },
  "o-que-separar-no-estoque": {
    accept: [
      {
        answer: `import java.util.*;

static List<String> separar(List<Pedido> pedidos, int limite) {
    Set<String> nomes = new TreeSet<>();
    for (Pedido pedido : pedidos) {
        if (!pedido.pago()) continue;
        for (Item item : pedido.itens()) {
            if (item.quantidade() > 0) nomes.add(item.nome().trim().toLowerCase());
        }
    }
    List<String> lista = new ArrayList<>(nomes);
    return lista.size() > limite ? lista.subList(0, limite) : lista;
}
`,
      },
      {
        answer: `import java.util.*;
import java.util.stream.*;

static List<String> separar(List<Pedido> pedidos, int limite) {
    return pedidos.stream()
        .flatMap(p -> p.pago() ? p.itens().stream() : Stream.empty())
        .filter(i -> i.quantidade() >= 1)
        .map(Item::nome)
        .map(String::strip)
        .map(String::toLowerCase)
        .sorted()
        .distinct()
        .limit(limite)
        .collect(Collectors.toList());
}
`,
      },
    ],
    reject: [
      { why: "inclui pedido não pago", swap: [["        .filter(Pedido::pago)\n", ""]] },
      {
        why: "inclui quantidade zero",
        swap: [["item.quantidade() > 0", "item.quantidade() >= 0"]],
      },
      {
        why: "tira repetidos antes de limpar o nome",
        swap: [
          [
            "        .map(item -> item.nome().strip().toLowerCase())\n        .distinct()\n",
            "        .map(Item::nome)\n        .distinct()\n        .map(nome -> nome.strip().toLowerCase())\n",
          ],
        ],
      },
      {
        why: "corta antes de ordenar",
        swap: [
          [
            "        .sorted()\n        .limit(limite)\n",
            "        .limit(limite)\n        .sorted()\n",
          ],
        ],
      },
      { why: "não ordena", swap: [["        .sorted()\n", ""]] },
      { why: "repete nomes", swap: [["        .distinct()\n", ""]] },
      { why: "esquece as minúsculas", swap: [[".strip().toLowerCase()", ".strip()"]] },
    ],
  },
  "dois-mapas": {
    accept: [
      {
        answer: `${IMPORTA}static Map<String, Long> porRegiao(List<Venda> vendas) {
    Map<String, Long> total = new TreeMap<>();
    for (Venda venda : vendas) total.merge(venda.regiao(), (long) venda.centavos(), Long::sum);
    return total;
}

static Map<String, Integer> maiorVenda(List<Venda> vendas) {
    return new TreeMap<>(vendas.stream()
        .collect(Collectors.toMap(v -> v.vendedor(), v -> v.centavos(), (a, b) -> a > b ? a : b)));
}
`,
      },
    ],
    reject: [
      {
        why: "a soma dá a volta",
        swap: [
          [
            "Collectors.summingLong(Venda::centavos)",
            "Collectors.collectingAndThen(Collectors.summingInt(Venda::centavos), n -> (long) n)",
          ],
        ],
      },
      {
        why: "chave repetida derruba",
        swap: [["Venda::centavos, Math::max, TreeMap::new", "Venda::centavos"]],
      },
      { why: "fica com a última venda", swap: [["Math::max", "(a, b) -> b"]] },
      { why: "fica com a primeira venda", swap: [["Math::max", "(a, b) -> a"]] },
      { why: "soma em vez de escolher a maior", swap: [["Math::max", "Integer::sum"]] },
      { why: "mapa sem ordem", swap: [["Math::max, TreeMap::new", "Math::max"]] },
    ],
  },
  "a-lista-que-so-cresce": {
    accept: [
      {
        answer: `${IMPORTA}static List<String> vendedoresAcimaDe(List<Venda> vendas, int minimo) {
    TreeSet<String> nomes = new TreeSet<>();
    for (Venda venda : vendas) {
        if (venda.centavos() > minimo) nomes.add(venda.vendedor());
    }
    return new ArrayList<>(nomes);
}
`,
      },
    ],
    reject: [
      {
        why: "a lista de fora continua crescendo",
        answer: `${IMPORTA}static final List<String> nomes = new ArrayList<>();

static List<String> vendedoresAcimaDe(List<Venda> vendas, int minimo) {
    vendas.stream()
        .filter(venda -> venda.centavos() > minimo)
        .map(Venda::vendedor)
        .distinct()
        .sorted()
        .forEach(nomes::add);
    return nomes;
}
`,
      },
      {
        why: "apaga da lista de quem chamou",
        swap: [
          [
            "    return vendas.stream()\n        .filter(venda -> venda.centavos() > minimo)\n",
            "    vendas.removeIf(venda -> venda.centavos() <= minimo);\n    return vendas.stream()\n",
          ],
        ],
      },
      {
        why: "ordena a lista de quem chamou",
        swap: [
          [
            "    return vendas.stream()\n",
            "    vendas.sort(Comparator.comparing(Venda::vendedor));\n    return vendas.stream()\n",
          ],
        ],
      },
      { why: "repete a Ana", swap: [["        .distinct()\n", ""]] },
      { why: "aceita valor igual ao mínimo", swap: [["> minimo", ">= minimo"]] },
      { why: "não ordena", swap: [["        .sorted()\n", ""]] },
    ],
  },
  "o-relatorio-da-semana": {
    accept: [
      // Só com laços.
      {
        answer: `${IMPORTA}static Map<String, Long> porRegiao(List<Venda> vendas) {
    Map<String, Long> total = new TreeMap<>();
    for (Venda v : vendas) total.merge(v.regiao(), (long) v.centavos(), Long::sum);
    return total;
}

static Map<String, String> campeaoDoMes(List<Venda> vendas) {
    Map<String, Map<String, Long>> totais = new TreeMap<>();
    for (Venda v : vendas) {
        totais.computeIfAbsent(v.mes(), m -> new TreeMap<>()).merge(v.produto(), (long) v.centavos(), Long::sum);
    }
    Map<String, String> campeoes = new TreeMap<>();
    for (Map.Entry<String, Map<String, Long>> mes : totais.entrySet()) {
        long maior = -1;
        for (Map.Entry<String, Long> p : mes.getValue().entrySet()) {
            if (p.getValue() > maior) {
                maior = p.getValue();
                campeoes.put(mes.getKey(), p.getKey());
            }
        }
    }
    return campeoes;
}

static List<String> semVendaAcimaDe(List<Venda> vendas, int limite) {
    Map<String, Integer> maior = new TreeMap<>();
    for (Venda v : vendas) maior.merge(v.vendedor(), v.centavos(), Math::max);
    List<String> nomes = new ArrayList<>();
    for (String nome : maior.keySet()) if (maior.get(nome) <= limite) nomes.add(nome);
    return nomes;
}

static String relatorio(List<Venda> vendas) {
    Map<String, Long> total = porRegiao(vendas);
    if (total.isEmpty()) return "sem vendas";
    List<String> regioes = new ArrayList<>(total.keySet());
    regioes.sort((a, b) -> Long.compare(total.get(b), total.get(a)));
    StringBuilder texto = new StringBuilder();
    for (String r : regioes) {
        if (!texto.isEmpty()) texto.append("\\n");
        texto.append(r).append(": ").append(total.get(r));
    }
    return texto.toString();
}
`,
      },
      // Só com streams.
      {
        swap: [
          [
            `    Map<String, List<Venda>> meses = vendas.stream()
        .collect(Collectors.groupingBy(Venda::mes));
    Map<String, String> campeoes = new TreeMap<>();
    for (String mes : meses.keySet()) {
        campeoes.put(mes, doMaiorParaOMenor(somaPor(meses.get(mes), Venda::produto)).get(0).getKey());
    }
    return campeoes;
`,
            `    return vendas.stream()
        .collect(Collectors.groupingBy(Venda::mes, TreeMap::new, Collectors.collectingAndThen(
            Collectors.toList(),
            doMes -> doMaiorParaOMenor(somaPor(doMes, Venda::produto)).get(0).getKey())));
`,
          ],
          [
            `    return vendas.stream()
        .map(Venda::vendedor)
        .filter(nome -> !passaram.contains(nome))
        .distinct()
`,
            `    return vendas.stream()
        .map(Venda::vendedor)
        .distinct()
        .filter(nome -> vendas.stream()
            .filter(venda -> venda.vendedor().equals(nome))
            .allMatch(venda -> venda.centavos() <= limite))
`,
          ],
        ],
      },
      // O desempate com referência a método, nas quatro formas mais comuns.
      {
        swap: [["thenComparing(Map.Entry.comparingByKey())", "thenComparing(Map.Entry::getKey)"]],
      },
      {
        swap: [
          [
            "    Comparator<Map.Entry<String, Long>> porTotal = Map.Entry.comparingByValue();\n",
            "",
          ],
          [
            "porTotal.reversed().thenComparing(Map.Entry.comparingByKey())",
            "Map.Entry.<String, Long>comparingByValue().reversed().thenComparing(Map.Entry::getKey)",
          ],
        ],
      },
      {
        swap: [
          [
            "    Comparator<Map.Entry<String, Long>> porTotal = Map.Entry.comparingByValue();\n",
            "",
          ],
          [
            "porTotal.reversed().thenComparing(Map.Entry.comparingByKey())",
            "Comparator.comparing((Map.Entry<String, Long> par) -> par.getValue()).reversed().thenComparing(Map.Entry::getKey)",
          ],
        ],
      },
      {
        swap: [
          [
            `    Comparator<Map.Entry<String, Long>> porTotal = Map.Entry.comparingByValue();
    return totais.entrySet().stream()
        .sorted(porTotal.reversed().thenComparing(Map.Entry.comparingByKey()))
        .toList();
}
`,
            `    record Total(String nome, long centavos) {}
    return totais.entrySet().stream()
        .map(par -> new Total(par.getKey(), par.getValue()))
        .sorted(Comparator.comparing(Total::centavos, Comparator.reverseOrder()).thenComparing(Total::nome))
        .map(total -> Map.entry(total.nome(), total.centavos()))
        .toList();
}
`,
          ],
        ],
      },
    ],
    reject: [
      {
        why: "o campeão é o da maior venda avulsa",
        swap: [
          [
            "doMaiorParaOMenor(somaPor(meses.get(mes), Venda::produto)).get(0).getKey()",
            "meses.get(mes).stream().max(Comparator.comparing(Venda::centavos)).get().produto()",
          ],
        ],
      },
      {
        why: "o campeão é o do ano inteiro",
        swap: [["somaPor(meses.get(mes), Venda::produto)", "somaPor(vendas, Venda::produto)"]],
      },
      {
        why: "no empate, a ordem alfabética sai ao contrário",
        swap: [
          [
            "porTotal.reversed().thenComparing(Map.Entry.comparingByKey())",
            "porTotal.thenComparing(Map.Entry.comparingByKey()).reversed()",
          ],
        ],
      },
      {
        why: "lista quem tem ao menos uma venda pequena",
        swap: [
          [
            `    return vendas.stream()
        .map(Venda::vendedor)
        .filter(nome -> !passaram.contains(nome))
`,
            `    return vendas.stream()
        .filter(venda -> venda.centavos() <= limite)
        .map(Venda::vendedor)
`,
          ],
        ],
      },
      {
        why: "conta a venda igual ao limite como acima",
        swap: [["venda.centavos() > limite", "venda.centavos() >= limite"]],
      },
      { why: "repete vendedores", swap: [["        .distinct()\n", ""]] },
      { why: "do menor para o maior", swap: [["porTotal.reversed()", "porTotal"]] },
      {
        why: "sobra uma quebra de linha",
        swap: [
          [
            'par.getValue())\n        .collect(Collectors.joining("\\n"))',
            'par.getValue() + "\\n")\n        .collect(Collectors.joining())',
          ],
        ],
      },
      { why: "lista vazia dá texto vazio", swap: [['return "sem vendas";', 'return "";']] },
      {
        why: "o total dá a volta",
        swap: [
          [
            "Collectors.summingLong(Venda::centavos)",
            "Collectors.collectingAndThen(Collectors.summingInt(Venda::centavos), n -> (long) n)",
          ],
        ],
      },
    ],
  },
};
