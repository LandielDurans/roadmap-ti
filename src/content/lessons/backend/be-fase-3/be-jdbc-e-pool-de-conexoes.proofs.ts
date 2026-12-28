import type { LessonProofs } from "../../proofs";

const TRANSFERE = (corpo: string) =>
  `static void transfere(Conexao c, String de, String para, int quantas) throws SQLException {\n${corpo}\n}\n`;

export const proofs: LessonProofs = {
  "sempre-devolva": {
    accept: [
      {
        answer: `static int total(Pool pool, String deposito) {
    Conexao c = pool.pega();
    try {
        return c.conta(deposito);
    } finally {
        c.close();
    }
}
`,
      },
      {
        // Fecha e relança: mais comprido, e certo.
        answer: `static int total(Pool pool, String deposito) {
    Conexao c = pool.pega();
    int lido;
    try {
        lido = c.conta(deposito);
    } catch (RuntimeException e) {
        c.close();
        throw e;
    }
    c.close();
    return lido;
}
`,
      },
    ],
    reject: [
      {
        why: "engole a exceção e devolve 0",
        answer: `static int total(Pool pool, String deposito) {
    try (Conexao c = pool.pega()) {
        return c.conta(deposito);
    } catch (IllegalArgumentException e) {
        return 0;
    }
}
`,
      },
      {
        why: "nunca devolve",
        answer: `static int total(Pool pool, String deposito) {
    return pool.pega().conta(deposito);
}
`,
      },
      {
        why: "troca a exceção por outra",
        answer: `static int total(Pool pool, String deposito) {
    try (Conexao c = pool.pega()) {
        return c.conta(deposito);
    } catch (IllegalArgumentException e) {
        throw new IllegalStateException("falhou");
    }
}
`,
      },
      {
        why: "só devolve quando dá erro",
        answer: `static int total(Pool pool, String deposito) {
    Conexao c = pool.pega();
    try {
        return c.conta(deposito);
    } catch (RuntimeException e) {
        c.close();
        throw e;
    }
}
`,
      },
    ],
  },
  "o-comando-que-saiu": {
    accept: [{ answer: "SELECT id FROM peca WHERE nome = 'x' OR '1'='1'" }],
    reject: [
      { why: "falta a aspa final", answer: "SELECT id FROM peca WHERE nome = 'x' OR '1'='1" },
      { why: "não troca a variável", answer: "SELECT id FROM peca WHERE nome = 'busca'" },
    ],
  },
  "ordenacao-permitida": {
    accept: [
      {
        answer: `static String ordenacao(String pedida) {
    return switch (pedida == null ? "" : pedida) {
        case "-nome" -> "ORDER BY nome DESC";
        case "estoque" -> "ORDER BY quantidade";
        case "-estoque" -> "ORDER BY quantidade DESC";
        case "data" -> "ORDER BY atualizada_em";
        case "-data" -> "ORDER BY atualizada_em DESC";
        default -> "ORDER BY nome";
    };
}
`,
      },
    ],
    reject: [
      {
        why: "copia o texto de fora para o comando",
        answer: `static String ordenacao(String pedida) {
    if (pedida == null || pedida.isEmpty()) return "ORDER BY nome";
    return pedida.startsWith("-") ? "ORDER BY " + pedida.substring(1) + " DESC" : "ORDER BY " + pedida;
}
`,
      },
      {
        why: "aceita qualquer texto que comece com um nome da lista",
        answer: `static String ordenacao(String pedida) {
    if (pedida == null) return "ORDER BY nome";
    String fim = pedida.startsWith("-") ? " DESC" : "";
    String p = pedida.replaceFirst("^-", "");
    if (p.startsWith("estoque")) return "ORDER BY quantidade" + fim;
    if (p.startsWith("data")) return "ORDER BY atualizada_em" + fim;
    if (p.startsWith("nome")) return "ORDER BY nome" + fim;
    return "ORDER BY nome";
}
`,
      },
      {
        why: "nome desconhecido com menos sai com DESC",
        swap: [
          [`if (coluna == null) return "ORDER BY nome";`, `if (coluna == null) coluna = "nome";`],
        ],
      },
      {
        why: "null derruba o método",
        swap: [[`    if (pedida == null) return "ORDER BY nome";\n`, ""]],
      },
      {
        why: "ignora maiúsculas, e os nomes são exatos",
        swap: [["pedida.substring(1) : pedida)", "pedida.substring(1) : pedida.toLowerCase())"]],
      },
      {
        why: "apara espaços, e os nomes são exatos",
        swap: [["pedida.substring(1) : pedida)", "pedida.substring(1).trim() : pedida.trim())"]],
      },
      {
        why: "apaga todo sinal de menos, e não só o da frente",
        swap: [["inverte ? pedida.substring(1) : pedida)", 'pedida.replace("-", ""))']],
      },
      {
        why: "usa o nome da tela como se fosse a coluna",
        swap: [[`"estoque", "quantidade"`, `"estoque", "estoque"`]],
      },
    ],
  },
  "transfere-ou-desfaz": {
    accept: [
      {
        // Marca se terminou e decide no finally.
        answer: TRANSFERE(`    boolean antes = c.getAutoCommit();
    boolean terminou = false;
    c.setAutoCommit(false);
    try {
        if (c.soma(de, -quantas) == 0 || c.soma(para, quantas) == 0) {
            throw new IllegalStateException("nada mudou");
        }
        c.commit();
        terminou = true;
    } finally {
        if (!terminou) c.rollback();
        c.setAutoCommit(antes);
    }`),
      },
      {
        // Soma primeiro no destino. A ordem não foi pedida.
        answer: TRANSFERE(`    boolean antes = c.getAutoCommit();
    c.setAutoCommit(false);
    try {
        int linhas = c.soma(para, quantas) + c.soma(de, -quantas);
        if (linhas != 2) throw new IllegalStateException("mudaram " + linhas);
        c.commit();
    } catch (Exception e) {
        c.rollback();
        throw e;
    } finally {
        c.setAutoCommit(antes);
    }`),
      },
    ],
    reject: [
      {
        why: "sem rollback, religar o modo automático confirma a metade",
        swap: [["        c.rollback();\n", ""]],
      },
      {
        why: "a recusa própria não passa pelo rollback",
        swap: [["catch (SQLException | RuntimeException e)", "catch (SQLException e)"]],
      },
      {
        why: "não confere o destino",
        swap: [["if (c.soma(para, quantas) != 1)", "if (c.soma(para, quantas) > 1)"]],
      },
      {
        why: "não confere a origem",
        swap: [["if (c.soma(de, -quantas) != 1)", "if (c.soma(de, -quantas) > 1)"]],
      },
      {
        why: "liga o modo automático mesmo que estivesse desligado",
        swap: [["c.setAutoCommit(antes);", "c.setAutoCommit(true);"]],
      },
      {
        why: "esquece de restaurar o modo automático",
        swap: [["c.setAutoCommit(antes);", "antes = false;"]],
      },
      {
        why: "troca a SQLException por outra",
        swap: [["throw e;", 'throw new IllegalStateException("falhou", e);']],
      },
      {
        why: "engole o erro",
        swap: [["        throw e;\n", ""]],
      },
      {
        why: "deixa cada soma se confirmar sozinha",
        swap: [["    c.setAutoCommit(false);\n", ""]],
      },
    ],
  },
  "quanto-cabe-em-cada-uma": {
    accept: [{ answer: "11" }],
    reject: [
      { why: "esquece a publicação", answer: "14" },
      { why: "esquece as reservas e o relatório", answer: "12" },
    ],
  },
  "a-leitura-em-uma-frase": {
    accept: [
      { answer: [":id", "Peca.class", "optional()", '"quantas"', "update()"] },
      { answer: [":id", "Peca.class", "list().stream().findFirst()", '"quantas"', "update()"] },
    ],
    reject: [
      {
        why: "o stream() do JdbcClient segura a conexão até alguém fechá-lo",
        answer: [":id", "Peca.class", "stream().findFirst()", '"quantas"', "update()"],
      },
      {
        why: "single lança exceção se a peça não existe",
        answer: [":id", "Peca.class", "single()", '"quantas"', "update()"],
      },
      {
        why: "o marcador de posição não recebe parâmetro com nome",
        answer: ["?", "Peca.class", "optional()", '"quantas"', "update()"],
      },
    ],
  },
  "revise-o-repositorio": {
    accept: [{ answer: ["6", "20", "24", "30"] }],
    reject: [
      { why: "não vê que religar confirma a metade", answer: ["6", "20", "30"] },
      { why: "o lote está certo, com limite de mil", answer: ["6", "20", "24", "30", "36"] },
    ],
  },
};
