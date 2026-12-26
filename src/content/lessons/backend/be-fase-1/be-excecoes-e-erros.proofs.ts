import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "traduza-a-falha": {
    accept: [
      {
        answer: `class LinhaInvalida extends IllegalStateException {
    private final int numero;

    LinhaInvalida(int linha, String motivo, Throwable causa) {
        super("linha %d: %s".formatted(linha, motivo));
        initCause(causa);
        numero = linha;
    }

    public int linha() { return numero; }
}

static long centavos(String texto, int linha) {
    if (linha <= 0) throw new IllegalArgumentException("linha");
    try {
        long valor = Long.valueOf(texto);
        if (valor < 0) throw new LinhaInvalida(linha, "valor negativo: " + texto, null);
        return valor;
    } catch (NumberFormatException falha) {
        throw new LinhaInvalida(linha, "não é número: " + texto, falha);
    }
}
`,
      },
    ],
    reject: [
      {
        why: "perde a causa",
        swap: [['"não é número: " + texto, e)', '"não é número: " + texto, null)']],
      },
      {
        why: "engole a falha e devolve 0",
        swap: [['throw new LinhaInvalida(linha, "não é número: " + texto, e);', "return 0;"]],
      },
      { why: "a mensagem não diz o valor", swap: [['"não é número: " + texto', '"não é número"']] },
      {
        why: "a mensagem não diz a linha",
        swap: [['super("linha " + linha + ": " + motivo, causa)', "super(motivo, causa)"]],
      },
      {
        why: "a exceção é verificada",
        swap: [
          [
            "static long centavos(String texto, int linha) {",
            "static long centavos(String texto, int linha) throws LinhaInvalida {",
          ],
          ["extends RuntimeException", "extends Exception"],
        ],
      },
      { why: "o valor só cabe em int", swap: [["Long.parseLong", "Integer.parseInt"]] },
      { why: "aceita negativo", swap: [["valor < 0", "valor < -1000"]] },
      { why: "não confere a linha", swap: [["linha < 1", "linha < 0"]] },
      {
        why: "captura a própria conferência da linha",
        answer: `static long centavos(String texto, int linha) {
    try {
        if (linha < 1) throw new IllegalArgumentException("linha " + linha);
        long valor = Long.parseLong(texto);
        if (valor >= 0) return valor;
    } catch (IllegalArgumentException e) {
        throw new LinhaInvalida(linha, "não é número: " + texto, e);
    }
    throw new LinhaInvalida(linha, "valor negativo: " + texto, null);
}

static class LinhaInvalida extends RuntimeException {
    private final int linha;
    LinhaInvalida(int linha, String motivo, Throwable causa) {
        super("linha " + linha + ": " + motivo, causa);
        this.linha = linha;
    }
    int linha() { return linha; }
}
`,
      },
    ],
  },
  "conte-e-feche": {
    accept: [
      {
        answer: `static int conta(String nome) {
    int total = 0;
    try (var arquivo = new Arquivo(nome)) {
        for (String linha = arquivo.proxima(); linha != null; linha = arquivo.proxima()) {
            if (linha.trim().isEmpty()) continue;
            total++;
        }
    }
    return total;
}
`,
      },
      // À mão, preservando a falha da leitura.
      {
        answer: `static int conta(String nome) {
    Arquivo arquivo = new Arquivo(nome);
    RuntimeException falha = null;
    int total = 0;
    try {
        String linha;
        while ((linha = arquivo.proxima()) != null) {
            if (!linha.isBlank()) total++;
        }
    } catch (RuntimeException e) {
        falha = e;
        throw e;
    } finally {
        try {
            arquivo.close();
        } catch (RuntimeException e) {
            if (falha == null) throw e;
            falha.addSuppressed(e);
        }
    }
    return total;
}
`,
      },
    ],
    reject: [
      {
        why: "só fecha quando dá certo",
        answer: `static int conta(String nome) {
    Arquivo arquivo = new Arquivo(nome);
    int linhas = 0;
    String linha = arquivo.proxima();
    while (linha != null) {
        if (!linha.isBlank()) linhas++;
        linha = arquivo.proxima();
    }
    arquivo.close();
    return linhas;
}
`,
      },
      {
        why: "a falha do fechamento toma o lugar da leitura",
        answer: `static int conta(String nome) {
    Arquivo arquivo = new Arquivo(nome);
    try {
        int linhas = 0;
        String linha = arquivo.proxima();
        while (linha != null) {
            if (!linha.isBlank()) linhas++;
            linha = arquivo.proxima();
        }
        return linhas;
    } finally {
        arquivo.close();
    }
}
`,
      },
      {
        why: "cala a falha do fechamento quando a leitura deu certo",
        answer: `static int conta(String nome) {
    Arquivo arquivo = new Arquivo(nome);
    int linhas = 0;
    try {
        String linha = arquivo.proxima();
        while (linha != null) {
            if (!linha.isBlank()) linhas++;
            linha = arquivo.proxima();
        }
    } finally {
        try {
            arquivo.close();
        } catch (IllegalStateException e) {
        }
    }
    return linhas;
}
`,
      },
      {
        why: "conta também as linhas em branco",
        swap: [["!linha.isBlank()", "!linha.isEmpty()"]],
      },
      {
        why: "engole a falha da leitura",
        swap: [
          [
            "        return linhas;\n    }\n",
            "        return linhas;\n    } catch (IllegalStateException e) {\n        return 0;\n    }\n",
          ],
        ],
      },
      {
        why: "lê duas vezes por volta",
        swap: [["if (!linha.isBlank()) {", "if (arquivo.proxima() != null && !linha.isBlank()) {"]],
      },
    ],
  },
  "tente-outra-vez": {
    accept: [
      {
        answer: `static int comTentativas(Consulta consulta, int maximo) {
    if (maximo <= 0) throw new IllegalArgumentException("maximo");
    FalhaTemporaria ultima = null;
    for (int i = 0; i < maximo; i++) {
        try {
            return consulta.executa();
        } catch (FalhaTemporaria e) {
            ultima = e;
        }
    }
    throw ultima;
}
`,
      },
      {
        answer: `static int comTentativas(Consulta consulta, int maximo) {
    if (maximo < 1) throw new IllegalArgumentException("maximo");
    try {
        return consulta.executa();
    } catch (FalhaTemporaria e) {
        if (maximo == 1) throw e;
    }
    return comTentativas(consulta, maximo - 1);
}
`,
      },
    ],
    reject: [
      {
        why: "repete qualquer erro",
        swap: [["catch (FalhaTemporaria e)", "catch (RuntimeException e)"]],
      },
      {
        why: "devolve 0 quando desiste",
        swap: [["                throw e;", "                return 0;"]],
      },
      { why: "faz uma tentativa a mais", swap: [["tentativa == maximo", "tentativa > maximo"]] },
      {
        why: "faz uma tentativa a menos",
        swap: [["tentativa == maximo", "tentativa >= maximo - 1"]],
      },
      { why: "chama o serviço mesmo com limite zero", swap: [["maximo < 1", "maximo < 0"]] },
      {
        why: "lança a primeira falha, não a última",
        answer: `static int comTentativas(Consulta consulta, int maximo) {
    if (maximo < 1) throw new IllegalArgumentException("maximo");
    FalhaTemporaria primeira = null;
    for (int i = 0; i < maximo; i++) {
        try {
            return consulta.executa();
        } catch (FalhaTemporaria e) {
            if (primeira == null) primeira = e;
        }
    }
    throw primeira;
}
`,
      },
    ],
  },
  "importador-que-conta-tudo": {
    accept: [
      {
        answer: `import java.util.*;

static Relatorio importa(String[] linhas) {
    List<Rejeitada> rejeitadas = new ArrayList<>();
    long total = 0;
    int aceitas = 0;
    int numero = 0;
    for (String linha : linhas) {
        numero++;
        if (linha.strip().isEmpty()) continue;
        try {
            total += le(linha);
            aceitas++;
        } catch (IllegalStateException e) {
            rejeitadas.add(new Rejeitada(numero, e.getMessage()));
        }
    }
    return new Relatorio(total, aceitas, rejeitadas);
}

static long le(String linha) {
    int primeiro = linha.indexOf(';');
    if (primeiro < 0 || primeiro != linha.lastIndexOf(';')) throw new IllegalStateException("campos");
    try {
        long valor = Long.parseLong(linha.substring(primeiro + 1));
        if (valor < 1) throw new IllegalStateException("valor");
        return valor;
    } catch (NumberFormatException e) {
        throw new IllegalStateException("valor", e);
    }
}
`,
      },
      // Tolera espaço em volta do valor: o enunciado não proíbe.
      { swap: [["valorOuZero(campos[1])", "valorOuZero(campos[1].strip())"]] },
    ],
    reject: [
      {
        why: "a primeira linha ruim abandona o arquivo",
        swap: [
          [
            '            rejeitadas.add(new Rejeitada(numero, "valor"));\n            continue;',
            '            rejeitadas.add(new Rejeitada(numero, "valor"));\n            break;',
          ],
        ],
      },
      {
        why: "ignora a linha ruim sem avisar",
        swap: [['            rejeitadas.add(new Rejeitada(numero, "valor"));\n', ""]],
      },
      { why: "a numeração começa em zero", swap: [["int numero = i + 1;", "int numero = i;"]] },
      { why: "o campo vazio do fim some", swap: [['split(";", -1)', 'split(";")']] },
      { why: "aceita campo sobrando", swap: [["campos.length != 2", "campos.length < 2"]] },
      { why: "aceita valor zero", swap: [["valor <= 0", "valor < 0"]] },
      {
        why: "linha em branco vira rejeitada",
        swap: [["if (linha.isBlank()) {", "if (linha.isEmpty()) {"]],
      },
      {
        why: "a linha em branco não conta na numeração",
        swap: [
          [
            "    for (int i = 0; i < linhas.length; i++) {",
            "    int vistas = 0;\n    for (int i = 0; i < linhas.length; i++) {",
          ],
          ["        int numero = i + 1;\n", ""],
          ["        String[] campos", "        int numero = ++vistas;\n        String[] campos"],
        ],
      },
      { why: "o valor só cabe em int", swap: [["Long.parseLong", "Integer.parseInt"]] },
      { why: "o total é int", swap: [["    long total = 0;", "    int total = 0;"]] },
    ],
  },
  "avisa-ou-trata": {
    accept: [
      { answer: ["throws", "catch", "IOException", "throw", "e", "IllegalStateException"] },
      { answer: ["throws", "catch", "IOException", "throw", "e", "RuntimeException"] },
    ],
    reject: [
      {
        why: "a exceção nova é verificada e cobra quem chama",
        answer: ["throws", "catch", "IOException", "throw", "e", "Exception"],
      },
      {
        why: "a falha original se perde",
        answer: ["throws", "catch", "IOException", "throw", "null", "RuntimeException"],
      },
      {
        why: "captura mais do que o método avisa",
        answer: ["throws", "catch", "Exception", "throw", "e", "RuntimeException"],
      },
    ],
  },
};
