import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "o-orcamento-do-conteiner": {
    accept: [{ answer: "564" }, { answer: "564 MB" }],
    reject: [
      { why: "esquece a folga", answer: "664" },
      { why: "esquece as pilhas", answer: "684" },
      { why: "dá o limite inteiro ao heap", answer: "1024" },
      { why: "responde a parte de fora", answer: "460" },
    ],
  },
  "leia-o-log-de-coleta": {
    accept: [
      {
        // expressão regular e stream
        answer: `import java.util.*;
import java.util.regex.*;
import java.util.stream.*;

static final Pattern SETA = Pattern.compile("(\\\\d+)M->(\\\\d+)M\\\\((\\\\d+)M\\\\)");

static List<Integer> depoisDaColeta(List<String> log) {
    return log.stream().map(SETA::matcher).filter(Matcher::find).map(m -> Integer.valueOf(m.group(2))).toList();
}

static boolean suspeita(List<String> log) {
    List<Integer> d = depoisDaColeta(log);
    if (d.size() < 4) return false;
    List<Integer> ultimos = d.subList(d.size() - 4, d.size());
    return IntStream.range(1, 4).allMatch(i -> ultimos.get(i) > ultimos.get(i - 1));
}
`,
      },
      {
        // sem expressão regular: olha palavra por palavra
        answer: `import java.util.*;

static List<Integer> depoisDaColeta(List<String> log) {
    List<Integer> r = new ArrayList<>();
    for (String linha : log) {
        for (String palavra : linha.split(" ")) {
            int seta = palavra.indexOf("M->");
            int fim = palavra.indexOf("M(");
            if (seta > 0 && fim > seta) r.add(Integer.parseInt(palavra.substring(seta + 3, fim)));
        }
    }
    return r;
}

static boolean suspeita(List<String> log) {
    int subidas = 0, anterior = -1;
    for (int v : depoisDaColeta(log)) {
        subidas = v > anterior ? subidas + 1 : 1;
        anterior = v;
    }
    return subidas >= 4;
}
`,
      },
    ],
    reject: [
      {
        why: "pega o número antes da seta",
        swap: [
          [
            "linha.substring(seta + 3, fim)",
            "linha.substring(linha.lastIndexOf(' ', seta) + 1, seta)",
          ],
        ],
      },
      {
        why: "olha as quatro últimas linhas do log, e não as quatro últimas coletas",
        swap: [
          [
            "= depoisDaColeta(log);\n    int n",
            "= depoisDaColeta(log.subList(Math.max(0, log.size() - 4), log.size()));\n    int n",
          ],
        ],
      },
      {
        why: "corta em qualquer seta e quebra com as linhas de regiões e de metaspace",
        answer: `import java.util.*;

static List<Integer> depoisDaColeta(List<String> log) {
    List<Integer> depois = new ArrayList<>();
    for (String linha : log) {
        int seta = linha.indexOf("->");
        if (seta < 0) continue;
        int fim = linha.indexOf("M", seta);
        depois.add(Integer.parseInt(linha.substring(seta + 2, fim)));
    }
    return depois;
}

static boolean suspeita(List<String> log) {
    List<Integer> depois = depoisDaColeta(log);
    int n = depois.size();
    if (n < 4) return false;
    for (int i = n - 3; i < n; i++) {
        if (depois.get(i) <= depois.get(i - 1)) return false;
    }
    return true;
}
`,
      },
      {
        why: "olha o log inteiro, e a partida mascara a alta",
        swap: [["int i = n - 3; i < n", "int i = 1; i < n"]],
      },
      {
        why: "conclui com três coletas",
        swap: [
          ["if (n < 4) return false;", "if (n < 2) return false;"],
          ["int i = n - 3; i < n", "int i = Math.max(1, n - 3); i < n"],
        ],
      },
      {
        why: "aceita valor repetido como alta",
        swap: [["depois.get(i) <= depois.get(i - 1)", "depois.get(i) < depois.get(i - 1)"]],
      },
      {
        why: "compara só o primeiro com o último",
        answer: `import java.util.*;
import java.util.regex.*;

static List<Integer> depoisDaColeta(List<String> log) {
    List<Integer> r = new ArrayList<>();
    for (String linha : log) {
        Matcher m = Pattern.compile("(\\\\d+)M->(\\\\d+)M\\\\(").matcher(linha);
        if (m.find()) r.add(Integer.parseInt(m.group(2)));
    }
    return r;
}

static boolean suspeita(List<String> log) {
    List<Integer> d = depoisDaColeta(log);
    return d.size() >= 4 && d.get(d.size() - 1) > d.get(d.size() - 4);
}
`,
      },
      {
        why: "olha só as três últimas",
        swap: [["int i = n - 3; i < n", "int i = n - 2; i < n"]],
      },
    ],
  },
  "o-cache-com-fim": {
    accept: [
      {
        // LinkedHashMap em ordem de acesso, com removeEldestEntry
        answer: `import java.util.*;
import java.util.function.*;

class Cache {
    private final Map<String, String> guardados;

    Cache(int limite) {
        guardados = new LinkedHashMap<>(16, 0.75f, true) {
            @Override
            protected boolean removeEldestEntry(Map.Entry<String, String> maisAntiga) {
                return size() > limite;
            }
        };
    }

    String busca(String chave, Function<String, String> carrega) {
        return guardados.computeIfAbsent(chave, carrega);
    }

    int tamanho() { return guardados.size(); }
}
`,
      },
      {
        // mapa e lista de uso à parte
        answer: `import java.util.*;
import java.util.function.*;

class Cache {
    private final Map<String, String> valores = new HashMap<>();
    private final Deque<String> uso = new ArrayDeque<>();
    private final int limite;

    Cache(int limite) { this.limite = limite; }

    String busca(String chave, Function<String, String> carrega) {
        if (valores.containsKey(chave)) {
            uso.remove(chave);
            uso.addLast(chave);
            return valores.get(chave);
        }
        if (valores.size() == limite) valores.remove(uso.removeFirst());
        String novo = carrega.apply(chave);
        valores.put(chave, novo);
        uso.addLast(chave);
        return novo;
    }

    int tamanho() { return valores.size(); }
}
`,
      },
    ],
    reject: [
      {
        why: "sai a que entrou primeiro, mesmo usada há pouco",
        answer: `import java.util.*;
import java.util.function.*;

class Cache {
    private final Map<String, String> guardados = new LinkedHashMap<>();
    private final int limite;

    Cache(int limite) { this.limite = limite; }

    String busca(String chave, Function<String, String> carrega) {
        String valor = guardados.get(chave);
        if (valor != null) return valor;
        valor = carrega.apply(chave);
        if (guardados.size() >= limite) guardados.remove(guardados.keySet().iterator().next());
        guardados.put(chave, valor);
        return valor;
    }

    int tamanho() { return guardados.size(); }
}
`,
      },
      {
        why: "passa do limite em um",
        swap: [["guardados.size() >= limite", "guardados.size() > limite"]],
      },
      {
        why: "esvazia tudo quando enche",
        swap: [
          [
            "                String maisAntiga = guardados.keySet().iterator().next();\n                guardados.remove(maisAntiga);\n",
            "                guardados.clear();\n",
          ],
        ],
      },
      {
        why: "não guarda nada e carrega sempre",
        swap: [["        guardados.put(chave, valor);\n", ""]],
      },
      {
        why: "quando enche, para de guardar as novas",
        swap: [
          [
            "                String maisAntiga = guardados.keySet().iterator().next();\n                guardados.remove(maisAntiga);\n",
            "                return valor;\n",
          ],
        ],
      },
    ],
  },
  "o-compose-que-termina-em-137": {
    accept: [{ answer: ["12", "9"] }],
    reject: [
      { why: "acusa o limite em vez do heap", answer: ["4", "12"] },
      { why: "acusa a opção que faz o despejo", answer: ["9", "11"] },
      { why: "acusa o log de coleta, que está na pasta certa", answer: ["9", "10"] },
    ],
  },
  "a-partida-e-o-plantao": {
    accept: [
      {
        answer: ["60.0", "G1", "HeapDumpOnOutOfMemoryError", "class_histogram", "start", "print"],
      },
    ],
    reject: [
      {
        why: "esquece a folga",
        answer: ["68", "G1", "HeapDumpOnOutOfMemoryError", "class_histogram", "start", "print"],
      },
      {
        why: "dá o contêiner inteiro ao heap",
        answer: ["100", "G1", "HeapDumpOnOutOfMemoryError", "class_histogram", "start", "print"],
      },
      {
        why: "escolhe o coletor de máquina mínima",
        answer: ["60", "Serial", "HeapDumpOnOutOfMemoryError", "class_histogram", "start", "print"],
      },
      {
        why: "tira o despejo inteiro antes do histograma",
        answer: ["60", "G1", "HeapDumpOnOutOfMemoryError", "heap_dump", "start", "print"],
      },
    ],
  },
};
