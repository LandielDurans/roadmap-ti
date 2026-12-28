import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "reprove-os-fretes-errados": {
    accept: [
      {
        // compara com uma tabela, em laço
        answer: `static void testaFrete(Frete frete) {
    int[][] casos = { {1, 1500}, {1000, 1500}, {1001, 2500}, {5000, 2500}, {5001, 4000}, {20000, 4000} };
    for (int[] caso : casos) {
        assertEquals(caso[1], frete.centavos(caso[0]));
    }
    for (int peso : new int[] {0, -1, -500}) {
        var erro = assertThrows(IllegalArgumentException.class, () -> frete.centavos(peso));
        assertEquals(IllegalArgumentException.class, erro.getClass());
    }
}
`,
      },
      {
        // valores em `long` e mensagem no terceiro argumento, como o JUnit aceita
        answer: `static void testaFrete(Frete frete) {
    long barato = 1500L;
    assertEquals(barato, frete.centavos(1), "1 g");
    assertEquals(barato, frete.centavos(1000), "limite da primeira faixa");
    assertEquals(2500L, frete.centavos(1001));
    assertEquals(2500L, frete.centavos(5000));
    assertEquals(4000L, frete.centavos(5001), "logo depois do limite");
    assertThrows(IllegalArgumentException.class, () -> frete.centavos(0), "peso zero");
    assertThrows(IllegalArgumentException.class, () -> frete.centavos(-1), "peso negativo");
}
`,
      },
      {
        // sem assertThrows, com try e AssertionError
        swap: [
          [
            "    assertThrows(IllegalArgumentException.class, () -> frete.centavos(-1));\n",
            `    boolean recusou = false;
    try {
        frete.centavos(-10);
    } catch (IllegalArgumentException e) {
        recusou = true;
    }
    assertEquals(true, recusou);
`,
          ],
        ],
      },
    ],
    reject: [
      {
        why: "testa só o meio das faixas",
        answer: `static void testaFrete(Frete frete) {
    assertEquals(1500, frete.centavos(500));
    assertEquals(2500, frete.centavos(3000));
    assertEquals(4000, frete.centavos(9000));
    assertThrows(IllegalArgumentException.class, () -> frete.centavos(0));
    assertThrows(IllegalArgumentException.class, () -> frete.centavos(-1));
}
`,
      },
      {
        why: "olha um lado só de cada limite",
        swap: [
          ["    assertEquals(2500, frete.centavos(1001));\n", ""],
          ["    assertEquals(4000, frete.centavos(5001));\n", ""],
        ],
      },
      {
        why: "esquece o peso negativo",
        swap: [
          ["    assertThrows(IllegalArgumentException.class, () -> frete.centavos(-1));\n", ""],
        ],
      },
      {
        why: "esquece o peso zero",
        swap: [
          ["    assertThrows(IllegalArgumentException.class, () -> frete.centavos(0));\n", ""],
        ],
      },
      {
        why: "espera o valor errado no limite e reprova o frete certo",
        swap: [
          [
            "assertEquals(1500, frete.centavos(1000));",
            "assertEquals(2500, frete.centavos(1000));",
          ],
        ],
      },
      {
        why: "com `long` e mensagem, ainda espera o valor errado no limite",
        swap: [
          [
            "assertEquals(1500, frete.centavos(1000));",
            'assertEquals(2500L, frete.centavos(1000), "limite");',
          ],
        ],
      },
      {
        why: "quebra sempre, sem verificar nada",
        answer: `static void testaFrete(Frete frete) {
    throw new AssertionError("reprovado");
}
`,
      },
    ],
  },
  "a-tabela-dos-limites": {
    accept: [{ answer: ["CsvSource", "1500", "5001"] }],
    reject: [
      { why: "cobra o limite na faixa de cima", answer: ["CsvSource", "2500", "5001"] },
      { why: "não testa o vizinho do limite", answer: ["CsvSource", "1500", "5000"] },
      { why: "a origem não é um método", answer: ["MethodSource", "1500", "5001"] },
    ],
  },
  "o-cupom-com-relogio": {
    accept: [
      {
        answer: `import java.time.*;

class Cupom {
    private final Relogio relogio;
    private final LocalDate fim;

    Cupom(LocalDate fim, Relogio relogio) {
        this.fim = fim;
        this.relogio = relogio;
    }

    boolean valido() {
        LocalDate hoje = relogio.hoje();
        return hoje.isBefore(fim) || hoje.isEqual(fim);
    }

    int diasRestantes() {
        if (!valido()) return 0;
        return (int) (fim.toEpochDay() - relogio.hoje().toEpochDay());
    }
}
`,
      },
    ],
    reject: [
      {
        why: "lê a data uma vez, na criação",
        swap: [
          ["private final Relogio relogio;", "private final LocalDate criado;"],
          ["this.relogio = relogio;", "this.criado = relogio.hoje();"],
          ["!relogio.hoje().isAfter(ultimoDia)", "!criado.isAfter(ultimoDia)"],
          ["between(relogio.hoje(), ultimoDia)", "between(criado, ultimoDia)"],
        ],
      },
      {
        why: "`valido` ainda lê a data da máquina",
        swap: [["!relogio.hoje().isAfter(ultimoDia)", "!LocalDate.now().isAfter(ultimoDia)"]],
      },
      {
        why: "`diasRestantes` ainda lê a data da máquina",
        swap: [["between(relogio.hoje(), ultimoDia)", "between(LocalDate.now(), ultimoDia)"]],
      },
      {
        why: "o último dia fica de fora",
        swap: [["!relogio.hoje().isAfter(ultimoDia)", "relogio.hoje().isBefore(ultimoDia)"]],
      },
      {
        why: "conta só os dias que sobram depois dos meses",
        swap: [
          [
            "        long dias = ChronoUnit.DAYS.between(relogio.hoje(), ultimoDia);\n",
            "        int dias = Period.between(relogio.hoje(), ultimoDia).getDays();\n",
          ],
        ],
      },
      {
        why: "conta todo mês como 30 dias",
        swap: [
          [
            "        long dias = ChronoUnit.DAYS.between(relogio.hoje(), ultimoDia);\n",
            "        Period p = Period.between(relogio.hoje(), ultimoDia);\n        int dias = p.getMonths() * 30 + p.getDays();\n",
          ],
        ],
      },
      {
        why: "dias negativos depois de vencido",
        swap: [["Math.max(0, dias)", "dias"]],
      },
    ],
  },
  "a-verificacao-que-nao-verifica": {
    accept: [{ answer: ["15", "14"] }],
    reject: [
      { why: "acusa o total de avisos, que confere o resultado", answer: ["13", "15"] },
      { why: "não vê o acoplamento", answer: ["15"] },
      { why: "acusa o preparo", answer: ["8", "15"] },
    ],
  },
  "um-correio-de-mentira": {
    accept: [
      {
        answer: `import java.util.*;

class CorreioFalso implements Correio {
    record Envio(String para, String texto) { }

    private final List<Envio> feitos = new LinkedList<>();
    private final Map<String, Boolean> ruins = new TreeMap<>();

    public void envia(String para, String texto) {
        if (ruins.getOrDefault(para, false)) throw new IllegalStateException();
        feitos.add(new Envio(para, texto));
    }

    List<String> enviados() {
        return feitos.stream().map(e -> e.para() + ": " + e.texto()).toList();
    }

    void quebraPara(String endereco) {
        ruins.put(endereco, true);
    }
}
`,
      },
    ],
    reject: [
      {
        why: "guarda antes de lançar",
        swap: [
          ['        enviados.add(para + ": " + texto);\n', ""],
          [
            "        if (quebrados.contains(para)) {",
            '        enviados.add(para + ": " + texto);\n        if (quebrados.contains(para)) {',
          ],
        ],
      },
      {
        why: "um endereço quebrado derruba todos",
        swap: [["quebrados.contains(para)", "!quebrados.isEmpty()"]],
      },
      {
        why: "só lembra do último endereço quebrado",
        swap: [
          ["quebrados.add(endereco);", "quebrados.clear();\n        quebrados.add(endereco);"],
        ],
      },
      {
        why: "a memória é a mesma para todos os objetos",
        swap: [
          ["private final List<String> enviados", "private static final List<String> enviados"],
        ],
      },
      {
        why: "perde a ordem dos envios",
        swap: [["enviados.add(para", "enviados.add(0, para"]],
      },
      {
        why: "guarda só o endereço",
        swap: [['para + ": " + texto', "para"]],
      },
    ],
  },
  "o-teste-antes-do-desconto": {
    accept: [
      {
        answer: `import java.time.LocalDate;

static void confere(Desconto d, int paga, int valor, String cupom, int diaDeDezembro) {
    assertEquals(paga, d.total(valor, cupom, LocalDate.of(2026, 12, diaDeDezembro)));
}

static void testaDesconto(Desconto d) {
    confere(d, 777, 777, null, 1);
    confere(d, 777, 777, "natal", 1);
    confere(d, 9, 9, "NATAL10", 25);
    confere(d, 14, 15, "NATAL10", 25);
    confere(d, 15, 15, "NATAL10", 26);
    confere(d, 9999, 9999, "MENOS20", 31);
    confere(d, 8000, 10000, "MENOS20", 31);
    assertThrows(IllegalArgumentException.class, () -> d.total(-100, "NATAL10", LocalDate.of(2026, 1, 1)));
}

class Caixa implements Desconto {
    public int total(int centavos, String cupom, LocalDate hoje) {
        if (centavos < 0) throw new IllegalArgumentException();
        if (cupom == null) return centavos;
        return switch (cupom) {
            case "NATAL10" -> hoje.isBefore(LocalDate.of(2026, 12, 26)) ? centavos - centavos / 10 : centavos;
            case "MENOS20" -> centavos < 10_000 ? centavos : centavos - 2_000;
            default -> centavos;
        };
    }
}
`,
      },
    ],
    reject: [
      {
        why: "o teste não olha o arredondamento",
        swap: [['    assertEquals(1800, d.total(1999, "NATAL10", ultimoDia));\n', ""]],
      },
      {
        why: "o teste não olha o último dia",
        swap: [
          [
            '900, d.total(1000, "NATAL10", ultimoDia)',
            '900, d.total(1000, "NATAL10", ultimoDia.minusDays(5))',
          ],
          [
            '1800, d.total(1999, "NATAL10", ultimoDia)',
            '1800, d.total(1999, "NATAL10", ultimoDia.minusDays(5))',
          ],
        ],
      },
      {
        why: "o teste não experimenta sem cupom",
        swap: [["    assertEquals(5000, d.total(5000, null, ultimoDia));\n", ""]],
      },
      {
        why: "o teste não experimenta valor negativo",
        swap: [
          [
            "    assertThrows(IllegalArgumentException.class, () -> d.total(-1, null, ultimoDia));\n",
            "",
          ],
        ],
      },
      {
        why: "a `Caixa` arredonda para cima",
        swap: [["centavos - centavos / 10", "centavos * 90 / 100"]],
      },
      {
        why: "a `Caixa` nega o desconto em 10000 exatos",
        swap: [["centavos >= 10000", "centavos > 10000"]],
      },
      {
        why: "a `Caixa` ignora a data",
        swap: [
          ['"NATAL10".equals(cupom) && !hoje.isAfter(FIM_DO_NATAL10)', '"NATAL10".equals(cupom)'],
        ],
      },
      {
        why: "só escreveu a classe, com o teste do ponto de partida",
        answer: `import java.time.LocalDate;

static void testaDesconto(Desconto d) {
    assertEquals(900, d.total(1000, "NATAL10", LocalDate.of(2026, 12, 10)));
}

class Caixa implements Desconto {
    public int total(int centavos, String cupom, LocalDate hoje) {
        if (centavos < 0) throw new IllegalArgumentException();
        if ("NATAL10".equals(cupom) && !hoje.isAfter(LocalDate.of(2026, 12, 25))) return centavos - centavos / 10;
        if ("MENOS20".equals(cupom) && centavos >= 10000) return centavos - 2000;
        return centavos;
    }
}
`,
      },
    ],
  },
};
