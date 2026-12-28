import type { LessonProofs } from "../../proofs";

const NOMES = (corpo: string) =>
  `static Map<String, String> nomes(List<Voo> voos, Companhias companhias) {\n${corpo}\n}\n`;
const PROF = (corpo: string) => `static int profundidade(String consulta) {\n${corpo}\n}\n`;

export const proofs: LessonProofs = {
  "busque-em-lote": {
    accept: [
      {
        answer:
          NOMES(`    Set<String> codigos = voos.stream().map(Voo::companhia).collect(java.util.stream.Collectors.toSet());
    Map<String, String> r = new TreeMap<>();
    if (codigos.isEmpty()) return r;
    var achadas = companhias.porCodigos(codigos);
    voos.forEach(v -> {
        String nome = achadas.get(v.companhia());
        r.put(v.numero(), nome == null ? "desconhecida" : nome);
    });
    return r;`),
      },
    ],
    reject: [
      {
        why: "uma ida por voo",
        answer: NOMES(`    Map<String, String> r = new HashMap<>();
    for (Voo v : voos) {
        String n = companhias.porCodigo(v.companhia());
        r.put(v.numero(), n == null ? "desconhecida" : n);
    }
    return r;`),
      },
      {
        why: "uma ida por companhia diferente",
        answer: NOMES(`    Map<String, String> memoria = new HashMap<>(), r = new HashMap<>();
    for (Voo v : voos) {
        if (!memoria.containsKey(v.companhia())) memoria.put(v.companhia(), Objects.requireNonNullElse(companhias.porCodigo(v.companhia()), "desconhecida"));
        r.put(v.numero(), memoria.get(v.companhia()));
    }
    return r;`),
      },
      {
        why: "vai ao banco com a lista vazia",
        swap: [["    if (voos.isEmpty()) return Map.of();\n", ""]],
      },
      {
        why: "companhia desconhecida vira nulo",
        swap: [
          [`achadas.getOrDefault(v.companhia(), "desconhecida")`, "achadas.get(v.companhia())"],
        ],
      },
      {
        why: "o voo de companhia desconhecida some",
        swap: [
          [
            "for (Voo v : voos) r.put(",
            "for (Voo v : voos) if (achadas.containsKey(v.companhia())) r.put(",
          ],
        ],
      },
    ],
  },
  "quao-fundo-ela-vai": {
    accept: [
      {
        // Limpa textos e argumentos antes, com expressão regular repetida.
        answer: PROF(`    String s = consulta.replaceAll("\\"[^\\"]*\\"", "");
    while (s.contains("(")) s = s.replaceAll("\\\\([^()]*\\\\)", "");
    int maior = 0, n = 0;
    for (int i = 0; i < s.length(); i++) {
        if (s.charAt(i) == '{') n++;
        else if (s.charAt(i) == '}') n--;
        if (n > maior) maior = n;
    }
    return maior;`),
      },
    ],
    reject: [
      { why: "não desce ao fechar", swap: [["        if (c == '}') nivel--;\n", ""]] },
      { why: "devolve o nível do fim", swap: [["    return maior;", "    return nivel;"]] },
      {
        why: "conta as chaves do argumento",
        swap: [["        if (parenteses > 0) continue;\n", ""]],
      },
      { why: "olha dentro do texto", swap: [["        if (texto) continue;\n", ""]] },
      {
        why: "fica com o último ramo, e não com o mais fundo",
        swap: [["maior = Math.max(maior, ++nivel)", "maior = ++nivel"]],
      },
    ],
  },
  "o-que-a-tela-antiga-leu": {
    accept: [{ answer: 'numero: "1010"\natraso_minutos: 25\nportao: "7"' }],
    reject: [
      { why: "acha que o nome viaja", answer: 'numero: "1010"\natraso_minutos: 25\nesteira: "7"' },
      { why: "acha que o campo é descartado", answer: 'numero: "1010"\natraso_minutos: 25' },
      {
        why: "acha que o valor vem vazio",
        answer: 'numero: "1010"\natraso_minutos: 25\nportao: ""',
      },
    ],
  },
  "de-onde-parou": {
    accept: [
      {
        // Mapa ordenado, com os antigos removidos pela menor chave.
        answer: `class Canal {
    final TreeMap<Integer, String> m = new TreeMap<>();
    final int max;
    int n;

    Canal(int guarda) { max = guarda; }

    void publica(String texto) {
        n = n + 1;
        m.put(n, "data: " + texto.replace("\\n", "\\ndata: ") + "\\n\\n");
        while (m.size() > max) m.remove(m.firstKey());
    }

    String abre(String ultimoId) {
        int de = ultimoId == null ? 0 : Integer.valueOf(ultimoId);
        String r = "";
        if (ultimoId != null && !m.isEmpty() && de + 1 < m.firstKey()) r += "event: recarregue\\ndata: faltou\\n\\n";
        for (var e : m.tailMap(de, false).entrySet()) r += "id: " + e.getKey() + "\\n" + e.getValue();
        return r;
    }
}
`,
      },
    ],
    reject: [
      {
        why: "item 1: sem a linha vazia",
        swap: [
          [`            sb.append("\\n");\n        }\n        return`, "        }\n        return"],
        ],
      },
      {
        why: "item 1: várias linhas num data só",
        swap: [
          [
            `for (String linha : e.texto().split("\\n")) sb.append("data: ").append(linha).append("\\n");`,
            `sb.append("data: ").append(e.texto()).append("\\n");`,
          ],
        ],
      },
      {
        why: "item 1: numera pela posição",
        swap: [
          ["new Evento(++ultimo, texto)", "new Evento(guardados.size() + 1, texto)"],
          ["int esquecidos = ultimo - guardados.size();", "int esquecidos = 0;"],
        ],
      },
      {
        why: "item 3: repete o último recebido",
        swap: [["if (e.id() <= visto) continue;", "if (e.id() < visto) continue;"]],
      },
      {
        why: "item 3: ignora o Last-Event-ID",
        swap: [["ultimoId == null ? 0 : Integer.parseInt(ultimoId)", "0"]],
      },
      {
        why: "item 4: esquece sem avisar",
        swap: [
          [
            `        if (ultimoId != null && visto < esquecidos) sb.append("event: recarregue\\ndata: faltou\\n\\n");\n`,
            "",
          ],
        ],
      },
      {
        why: "item 4: avisa quem não perdeu nada",
        swap: [["visto < esquecidos", "visto <= esquecidos"]],
      },
      {
        why: "item 4: avisa na primeira conexão",
        swap: [["ultimoId != null && visto < esquecidos", "visto < esquecidos"]],
      },
      {
        why: "guarda tudo para sempre",
        swap: [["        if (guardados.size() > guarda) guardados.removeFirst();\n", ""]],
      },
    ],
  },
  "a-revisao-do-aeroporto": {
    accept: [{ answer: ["5", "14", "22", "28", "33"] }],
    reject: [
      { why: "marca o campo novo, que está certo", answer: ["6", "14", "22", "28", "33"] },
      { why: "marca o limite da lista, que já existe", answer: ["5", "12", "22", "28", "33"] },
      { why: "não vê o evento sem número", answer: ["5", "14", "22", "28"] },
    ],
  },
};
