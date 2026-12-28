import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "da-tempo-ate-as-nove": {
    accept: [{ answer: "5,6" }, { answer: "5.5" }, { answer: "5,55 h" }],
    reject: [
      { why: "cresce 10 vezes, como se fosse linear", answer: "0,56" },
      { why: "responde em segundos", answer: "20000" },
    ],
  },
  "o-laco-escondido": {
    accept: [{ answer: ["7", "5"] }],
    reject: [
      { why: "acusa o `add`, que é barato", answer: ["5", "6"] },
      { why: "só viu a busca na lista", answer: ["5"] },
      { why: "acusa o próprio laço", answer: ["4"] },
    ],
  },
  "o-melhor-periodo": {
    accept: [
      {
        // soma de prefixos
        answer: `static int melhorPeriodo(int[] saldo, int dias) {
    int[] ate = new int[saldo.length + 1];
    for (int i = 0; i < saldo.length; i++) ate[i + 1] = ate[i] + saldo[i];
    if (saldo.length < dias) return 0;
    int melhor = Integer.MIN_VALUE;
    for (int fim = dias; fim <= saldo.length; fim++) {
        melhor = Math.max(melhor, ate[fim] - ate[fim - dias]);
    }
    return melhor;
}
`,
      },
    ],
    reject: [
      {
        why: "recalcula a janela inteira a cada posição",
        answer: `static int melhorPeriodo(int[] saldo, int dias) {
    if (saldo.length < dias) return 0;
    int melhor = Integer.MIN_VALUE;
    for (int inicio = 0; inicio + dias <= saldo.length; inicio++) {
        int soma = 0;
        for (int i = inicio; i < inicio + dias; i++) soma += saldo[i];
        melhor = Math.max(melhor, soma);
    }
    return melhor;
}
`,
      },
      {
        why: "com todos negativos devolve 0",
        swap: [["int melhor = soma;", "int melhor = Math.max(0, soma);"]],
      },
      {
        why: "esquece a primeira janela",
        swap: [["int melhor = soma;", "int melhor = Integer.MIN_VALUE;"]],
      },
      {
        why: "para antes do último dia",
        swap: [["i < saldo.length; i++", "i < saldo.length - 1; i++"]],
      },
      {
        why: "tira o dia errado da janela",
        swap: [["saldo[i - dias]", "saldo[i - dias + 1]"]],
      },
      {
        why: "quebra com menos dias que a janela",
        swap: [["    if (saldo.length < dias) return 0;\n", ""]],
      },
    ],
  },
  "as-mais-lentas": {
    accept: [{ answer: [">", "remove", "reverseOrder"] }],
    reject: [
      { why: "guarda um a menos", answer: [">=", "poll", "reverseOrder"] },
      { why: "só olha o menor, sem retirar", answer: [">", "peek", "reverseOrder"] },
      { why: "sai da menor para a maior", answer: [">", "poll", "naturalOrder"] },
    ],
  },
  "a-menor-velocidade": {
    accept: [
      {
        // teto pela fórmula em long, busca guardando a melhor resposta
        answer: `static int menorVelocidade(int[] filas, int horas) {
    long baixo = 1, alto = 2_000_000_000L, resposta = alto;
    while (baixo <= alto) {
        long meio = (baixo + alto) / 2;
        long total = 0;
        for (int f : filas) total += (f + meio - 1) / meio;
        if (total <= horas) {
            resposta = meio;
            alto = meio - 1;
        } else {
            baixo = meio + 1;
        }
    }
    return (int) resposta;
}
`,
      },
    ],
    reject: [
      {
        why: "testa as velocidades uma a uma",
        answer: `static int menorVelocidade(int[] filas, int horas) {
    int v = 1;
    while (horasNecessarias(filas, v) > horas) v++;
    return v;
}

static long horasNecessarias(int[] filas, int v) {
    long total = 0;
    for (int fila : filas) total += fila / v + (fila % v == 0 ? 0 : 1);
    return total;
}
`,
      },
      {
        why: "esquece a hora quebrada",
        swap: [[" + (fila % v == 0 ? 0 : 1)", ""]],
      },
      {
        why: "cobra uma hora a mais na divisão exata",
        swap: [["(fila % v == 0 ? 0 : 1)", "1"]],
      },
      {
        why: "estoura o int ao achar o meio",
        swap: [["menor + (maior - menor) / 2", "(menor + maior) / 2"]],
      },
      {
        why: "soma as horas em int",
        swap: [
          ["static long horasNecessarias", "static int horasNecessarias"],
          ["long total = 0;", "int total = 0;"],
        ],
      },
      {
        why: "divide o trabalho entre as filas, como se o robô não esperasse a hora virar",
        answer: `static int menorVelocidade(int[] filas, int horas) {
    long soma = 0;
    for (int f : filas) soma += f;
    return (int) ((soma + horas - 1) / horas);
}
`,
      },
    ],
  },
  "dois-passeios": {
    accept: [{ answer: "[1, 3, 6, 8, 10]\n[8, 3, 10, 1, 6]\n3\n6\n" }],
    reject: [
      { why: "conta ligações em vez de nós", answer: "[1, 3, 6, 8, 10]\n[8, 3, 10, 1, 6]\n2\n5" },
      {
        why: "supõe que a árvore se equilibra sozinha",
        answer: "[1, 3, 6, 8, 10]\n[8, 3, 10, 1, 6]\n3\n3",
      },
      {
        why: "segue o ramo em vez de ir por nível",
        answer: "[1, 3, 6, 8, 10]\n[8, 3, 1, 6, 10]\n3\n6",
      },
    ],
  },
  "menos-voos": {
    accept: [
      {
        // por camadas, com conjunto de vistos
        answer: `import java.util.*;

static int menosVoos(Map<String, List<String>> voos, String origem, String destino) {
    Set<String> vistos = new HashSet<>(List.of(origem));
    List<String> camada = List.of(origem);
    int passos = 0;
    while (!camada.isEmpty()) {
        if (camada.contains(destino)) return passos;
        List<String> seguinte = new ArrayList<>();
        for (String c : camada) {
            if (!voos.containsKey(c)) continue;
            for (String p : voos.get(c)) if (vistos.add(p)) seguinte.add(p);
        }
        camada = seguinte;
        passos++;
    }
    return -1;
}
`,
      },
    ],
    reject: [
      {
        why: "busca em profundidade: acha um caminho, não o menor",
        answer: `import java.util.*;

static int menosVoos(Map<String, List<String>> voos, String origem, String destino) {
    return desce(voos, origem, destino, new HashSet<>());
}

static int desce(Map<String, List<String>> voos, String cidade, String destino, Set<String> vistos) {
    if (cidade.equals(destino)) return 0;
    vistos.add(cidade);
    for (String p : voos.getOrDefault(cidade, List.of())) {
        if (vistos.contains(p)) continue;
        int resto = desce(voos, p, destino, vistos);
        if (resto >= 0) return resto + 1;
    }
    return -1;
}
`,
      },
      {
        why: "não lembra quem já visitou",
        swap: [["if (!distancia.containsKey(proxima)) {", "if (!proxima.equals(origem)) {"]],
      },
      {
        why: "quebra na cidade que não é chave",
        swap: [["voos.getOrDefault(cidade, List.of())", "voos.get(cidade)"]],
      },
      {
        why: "conta cidades em vez de voos",
        swap: [["distancia.put(origem, 0);", "distancia.put(origem, 1);"]],
      },
      {
        why: "usa pilha no lugar da fila",
        swap: [
          ["Queue<String> fila = new ArrayDeque<>();", "Deque<String> fila = new ArrayDeque<>();"],
          ["fila.offer(proxima);", "fila.push(proxima);"],
        ],
      },
    ],
  },
  "menos-cedulas": {
    accept: [
      {
        // recursão com memória
        answer: `import java.util.*;

static int menosCedulas(int valor, int[] cedulas) {
    Map<Integer, Integer> feito = new HashMap<>();
    feito.put(0, 0);
    for (int v = 1; v <= valor; v++) calcula(v, cedulas, feito);
    return feito.get(valor);
}

static int calcula(int valor, int[] cedulas, Map<Integer, Integer> feito) {
    if (feito.containsKey(valor)) return feito.get(valor);
    int melhor = Integer.MAX_VALUE;
    for (int c : cedulas) {
        if (c > valor) continue;
        int resto = calcula(valor - c, cedulas, feito);
        if (resto >= 0) melhor = Math.min(melhor, resto + 1);
    }
    int r = melhor == Integer.MAX_VALUE ? -1 : melhor;
    feito.put(valor, r);
    return r;
}
`,
      },
      {
        // memória com recursão direta: a pilha aguenta 5 mil níveis
        answer: `import java.util.*;

static int menosCedulas(int valor, int[] cedulas) {
    return desce(valor, cedulas, new Integer[valor + 1]);
}

static int desce(int v, int[] cedulas, Integer[] feito) {
    if (v == 0) return 0;
    if (feito[v] != null) return feito[v];
    int melhor = -1;
    for (int c : cedulas) {
        if (c > v) continue;
        int resto = desce(v - c, cedulas, feito);
        if (resto >= 0 && (melhor < 0 || resto + 1 < melhor)) melhor = resto + 1;
    }
    feito[v] = melhor;
    return melhor;
}
`,
      },
    ],
    reject: [
      {
        why: "pega sempre a maior cédula",
        answer: `import java.util.*;

static int menosCedulas(int valor, int[] cedulas) {
    int[] c = cedulas.clone();
    Arrays.sort(c);
    int total = 0;
    for (int i = c.length - 1; i >= 0; i--) {
        total += valor / c[i];
        valor %= c[i];
    }
    return valor == 0 ? total : -1;
}
`,
      },
      {
        why: "trata valor impossível como se custasse 0",
        swap: [["if (c > v || melhor[v - c] < 0) continue;", "if (c > v) continue;"]],
      },
      {
        why: "desiste quando um dos caminhos é impossível",
        swap: [
          [
            "if (c > v || melhor[v - c] < 0) continue;",
            "if (c > v) continue;\n            if (melhor[v - c] < 0) { melhor[v] = -1; break; }",
          ],
        ],
      },
    ],
  },
  "ordem-de-subida": {
    accept: [
      {
        // conjunto de pendências por serviço e TreeSet no lugar do heap
        answer: `import java.util.*;

static List<String> ordemDeSubida(Map<String, List<String>> dependeDe) {
    Map<String, Set<String>> pendencias = new TreeMap<>();
    Map<String, Set<String>> donos = new HashMap<>();
    dependeDe.forEach((s, antes) -> {
        pendencias.computeIfAbsent(s, k -> new HashSet<>()).addAll(antes);
        for (String a : antes) {
            pendencias.computeIfAbsent(a, k -> new HashSet<>());
            donos.computeIfAbsent(a, k -> new HashSet<>()).add(s);
        }
    });
    TreeSet<String> prontos = new TreeSet<>();
    pendencias.forEach((s, p) -> { if (p.isEmpty()) prontos.add(s); });
    List<String> ordem = new ArrayList<>();
    while (!prontos.isEmpty()) {
        String s = prontos.pollFirst();
        ordem.add(s);
        pendencias.remove(s);
        for (String d : donos.getOrDefault(s, Set.of())) {
            Set<String> p = pendencias.get(d);
            p.remove(s);
            if (p.isEmpty()) prontos.add(d);
        }
    }
    if (!pendencias.isEmpty())
        throw new IllegalStateException("não sobem: " + String.join(", ", pendencias.keySet()));
    return ordem;
}
`,
      },
    ],
    reject: [
      {
        why: "fila comum: ignora a ordem alfabética",
        swap: [["new PriorityQueue<>()", "new ArrayDeque<>()"]],
      },
      {
        why: "ignora quem só aparece como dependência",
        swap: [
          ["            faltam.putIfAbsent(antes, 0);\n", ""],
          [
            "faltam.merge(servico, 1, (a, b) -> a + b);",
            "if (dependeDe.containsKey(antes)) faltam.merge(servico, 1, (a, b) -> a + b);",
          ],
        ],
      },
      {
        why: "com ciclo devolve a lista incompleta",
        swap: [["if (!faltam.isEmpty()) {", "if (false) {"]],
      },
      {
        why: "os presos saem fora de ordem",
        swap: [
          [
            "new TreeSet<>(faltam.keySet())",
            "faltam.keySet().stream().sorted(Comparator.reverseOrder()).toList()",
          ],
        ],
      },
      {
        why: "percorre em ordem alfabética até o primeiro que pode, a cada passo",
        answer: `import java.util.*;

static List<String> ordemDeSubida(Map<String, List<String>> dependeDe) {
    TreeMap<String, List<String>> resta = new TreeMap<>(dependeDe);
    for (List<String> antes : dependeDe.values()) {
        for (String a : antes) resta.putIfAbsent(a, List.of());
    }
    Set<String> feitos = new HashSet<>();
    List<String> ordem = new ArrayList<>();
    while (!resta.isEmpty()) {
        String achado = null;
        for (String s : resta.keySet()) {
            if (feitos.containsAll(resta.get(s))) {
                achado = s;
                break;
            }
        }
        if (achado == null)
            throw new IllegalStateException("não sobem: " + String.join(", ", resta.keySet()));
        resta.remove(achado);
        feitos.add(achado);
        ordem.add(achado);
    }
    return ordem;
}
`,
      },
      {
        why: "ordena por nome sem olhar as dependências",
        answer: `import java.util.*;

static List<String> ordemDeSubida(Map<String, List<String>> dependeDe) {
    Set<String> todos = new TreeSet<>(dependeDe.keySet());
    for (List<String> l : dependeDe.values()) todos.addAll(l);
    return new ArrayList<>(todos);
}
`,
      },
    ],
  },
};
