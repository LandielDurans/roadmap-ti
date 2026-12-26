import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "o-recorde-do-ano": {
    accept: [
      {
        answer: `static long faturamento(int[] centavos) {
    long soma = 0L;
    for (int i = 0; i < centavos.length; i++) {
        soma = Math.addExact(soma, (long) centavos[i]);
    }
    return soma;
}

static int estoque(int atual, int chegada) {
    long soma = (long) atual + chegada;
    if (soma > Integer.MAX_VALUE) {
        throw new ArithmeticException("estoque não cabe em um int");
    }
    return (int) soma;
}
`,
      },
      {
        swap: [
          [
            "    return Math.addExact(atual, chegada);",
            "    int soma = atual + chegada;\n    if (soma < 0) throw new ArithmeticException();\n    return soma;",
          ],
        ],
      },
      { swap: [["Math.addExact(atual, chegada)", "Math.toIntExact((long) atual + chegada)"]] },
    ],
    reject: [
      { why: "a soma continua em int", swap: [["long total = 0", "int total = 0"]] },
      {
        why: "a exceção derruba o ano do recorde",
        swap: [
          ["long total = 0", "int total = 0"],
          ["total += valor", "total = Math.addExact(total, valor)"],
        ],
      },
      {
        why: "o estoque dá a volta calado",
        swap: [["Math.addExact(atual, chegada)", "atual + chegada"]],
      },
      {
        why: "devolve o limite em vez de lançar",
        swap: [
          [
            "Math.addExact(atual, chegada)",
            "(int) Math.min(Integer.MAX_VALUE, (long) atual + chegada)",
          ],
        ],
      },
      {
        why: "recusa o maior int, que ainda cabe",
        swap: [
          [
            "    return Math.addExact(atual, chegada);",
            "    if ((long) atual + chegada >= Integer.MAX_VALUE) throw new ArithmeticException();\n    return atual + chegada;",
          ],
        ],
      },
    ],
  },
  "mesmo-pedido": {
    accept: [
      {
        answer:
          "static boolean mesmoPedido(Integer a, Integer b) {\n    return a != null && a.equals(b);\n}\n",
      },
      {
        answer: `static boolean mesmoPedido(Integer a, Integer b) {
    if (a == null || b == null) return false;
    return a.intValue() == b.intValue();
}
`,
      },
      {
        answer: `import java.util.*;

static boolean mesmoPedido(Integer a, Integer b) {
    return a != null && Objects.equals(a, b);
}
`,
      },
    ],
    reject: [
      { why: "compara endereços", swap: [["a.equals(b)", "a == b"]] },
      {
        why: "lança exceção quando o primeiro é null",
        answer: "static boolean mesmoPedido(Integer a, Integer b) {\n    return a.equals(b);\n}\n",
      },
      {
        why: "dois pedidos sem número viram o mesmo pedido",
        answer: `import java.util.*;

static boolean mesmoPedido(Integer a, Integer b) {
    return Objects.equals(a, b);
}
`,
      },
      {
        why: "lança exceção quando o segundo é null",
        swap: [["a.equals(b)", "a.intValue() == b.intValue()"]],
      },
    ],
  },
  "boleto-em-atraso": {
    accept: [
      {
        answer: `import java.math.BigDecimal;
import java.math.RoundingMode;

static BigDecimal total(String valor, String taxaDiaria, int dias) {
    BigDecimal zero = BigDecimal.ZERO;
    BigDecimal v = new BigDecimal(valor);
    BigDecimal t = new BigDecimal(taxaDiaria);
    if (dias < 0) throw new IllegalArgumentException("dias");
    if (v.compareTo(zero) < 0) throw new IllegalArgumentException("valor");
    if (t.compareTo(zero) < 0) throw new IllegalArgumentException("taxa");
    BigDecimal fator = BigDecimal.ONE.add(t.multiply(BigDecimal.valueOf(dias)));
    return v.multiply(fator).setScale(2, RoundingMode.HALF_UP);
}
`,
      },
      // Soma o juro dia a dia, sem arredondar no caminho.
      {
        swap: [
          [
            "    BigDecimal juro = v.multiply(taxa).multiply(new BigDecimal(dias));\n",
            '    BigDecimal juro = new BigDecimal("0");\n    for (int i = 0; i < dias; i++) juro = juro.add(v.multiply(taxa));\n',
          ],
        ],
      },
    ],
    reject: [
      {
        why: "faz a conta em double",
        answer: `import java.math.*;

static BigDecimal total(String valor, String taxaDiaria, int dias) {
    double v = Double.parseDouble(valor);
    double taxa = Double.parseDouble(taxaDiaria);
    if (v < 0 || taxa < 0 || dias < 0) throw new IllegalArgumentException("negativo");
    return new BigDecimal(v + v * taxa * dias).setScale(2, RoundingMode.HALF_UP);
}
`,
      },
      { why: "arredonda o meio para o vizinho par", swap: [["HALF_UP", "HALF_EVEN"]] },
      { why: "corta em vez de arredondar", swap: [["HALF_UP", "DOWN"]] },
      {
        why: "arredonda o juro de cada dia",
        swap: [
          [
            "v.multiply(taxa).multiply(new BigDecimal(dias))",
            "v.multiply(taxa).setScale(2, RoundingMode.HALF_UP).multiply(new BigDecimal(dias))",
          ],
        ],
      },
      {
        why: "tira os zeros do fim",
        swap: [
          [
            "setScale(2, RoundingMode.HALF_UP)",
            "setScale(2, RoundingMode.HALF_UP).stripTrailingZeros()",
          ],
        ],
      },
      { why: "aceita dias negativos", swap: [[" || dias < 0", ""]] },
      { why: "aceita valor negativo", swap: [["v.signum() < 0 || ", ""]] },
      { why: "aceita taxa negativa", swap: [["taxa.signum() < 0 || ", ""]] },
      { why: "recusa atraso zero", swap: [["dias < 0", "dias <= 0"]] },
      { why: "recusa valor zero", swap: [["v.signum() < 0", "v.signum() <= 0"]] },
      { why: "recusa taxa zero", swap: [["taxa.signum() < 0", "taxa.signum() <= 0"]] },
      { why: "devolve só o juro", swap: [["v.add(juro)", "juro"]] },
    ],
  },
  "linha-da-planilha": {
    accept: [
      {
        answer: `static String linha(String[] campos) {
    String[] limpos = new String[campos.length];
    for (int i = 0; i < campos.length; i++) {
        String campo = campos[i].trim();
        limpos[i] = campo.isEmpty() ? "-" : campo;
    }
    return String.join(";", limpos);
}
`,
      },
      {
        answer: `static String linha(String[] campos) {
    String linha = "";
    for (String campo : campos) {
        String limpo = campo.strip();
        if (limpo.equals("")) limpo = "-";
        linha += limpo + ";";
    }
    if (linha.isEmpty()) return "";
    return linha.substring(0, linha.length() - 1);
}
`,
      },
    ],
    reject: [
      {
        why: "os espaços das pontas continuam",
        swap: [["campos[i].strip()", "campos[i]"]],
      },
      {
        why: "tira também os espaços do meio",
        swap: [["campos[i].strip()", 'campos[i].replace(" ", "")']],
      },
      {
        why: "campo só com espaços sai em branco",
        swap: [["campos[i].isBlank()", "campos[i].isEmpty()"]],
      },
      {
        why: "campo vazio é pulado",
        swap: [['linha.append("-");', ""]],
      },
      {
        why: "sobra um ponto e vírgula no fim",
        swap: [["return linha.toString();", 'return linha.append(";").toString();']],
      },
      {
        why: "sem campos, corta um caractere que não existe",
        answer: `static String linha(String[] campos) {
    String linha = "";
    for (String campo : campos) {
        linha += (campo.isBlank() ? "-" : campo.strip()) + ";";
    }
    return linha.substring(0, linha.length() - 1);
}
`,
      },
    ],
  },
  "o-mais-barato": {
    accept: [
      {
        answer: `static int maisBarato(int primeiro, int... outros) {
    int menor = Integer.MAX_VALUE;
    if (primeiro != 0) menor = primeiro;
    for (int i = 0; i < outros.length; i++) {
        if (outros[i] != 0) menor = Math.min(menor, outros[i]);
    }
    return menor == Integer.MAX_VALUE ? 0 : menor;
}
`,
      },
      {
        answer: `import java.util.*;

static int maisBarato(int primeiro, int... outros) {
    int[] todos = Arrays.copyOf(outros, outros.length + 1);
    todos[outros.length] = primeiro;
    Arrays.sort(todos);
    for (int preco : todos) {
        if (preco > 0) return preco;
    }
    return 0;
}
`,
      },
    ],
    reject: [
      {
        why: "o preço indisponível vence",
        swap: [["        if (preco == 0) continue;\n", ""]],
      },
      {
        why: "com o primeiro indisponível, devolve 0",
        swap: [["menor == 0 || preco < menor", "preco < menor"]],
      },
      {
        why: "fica com o último disponível",
        swap: [["menor == 0 || preco < menor", "true"]],
      },
      {
        why: "olha só o primeiro da lista extra",
        swap: [["menor = preco;\n", "menor = preco;\n        break;\n"]],
      },
      {
        why: "para no primeiro indisponível",
        swap: [["continue;", "break;"]],
      },
    ],
  },
};
