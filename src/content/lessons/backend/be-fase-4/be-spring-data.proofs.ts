import type { LessonProofs } from "../../proofs";

const PAGINA = (corpo: string) =>
  `static Fatia pagina(Estante estante, int numero, int tamanho) {\n${corpo}\n}\n`;
const FECHA = (corpo: string) =>
  `static String fecha(Banco banco, int tentativas) {\n${corpo}\n}\n`;

export const proofs: LessonProofs = {
  "leia-o-nome-como-o-spring": {
    accept: [
      {
        // Monta os pedaços à mão, sem expressão regular.
        answer: `static String consulta(String nome) {
    String[] partes = nome.replace("findBy", "").split("OrderBy");
    StringBuilder sb = new StringBuilder();
    String r = partes[0];
    int inicio = 0;
    for (int i = 1; i < r.length() - 3; i++) {
        if (r.startsWith("And", i) && Character.isUpperCase(r.charAt(i + 3))) {
            sb.append(uma(r.substring(inicio, i))).append(" and ");
            inicio = i + 3;
        }
    }
    sb.append(uma(r.substring(inicio)));
    if (partes.length > 1) {
        boolean desc = partes[1].endsWith("Desc");
        String c = partes[1].substring(0, partes[1].length() - (desc ? 4 : 3));
        sb.append(" order by ").append(c.substring(0, 1).toLowerCase()).append(c.substring(1)).append(desc ? " desc" : " asc");
    }
    return sb.toString();
}

static String uma(String c) {
    Map<String, String> fins = new LinkedHashMap<>();
    fins.put("GreaterThan", " > ?");
    fins.put("LessThan", " < ?");
    fins.put("True", " = true");
    String fim = " = ?";
    for (var f : fins.entrySet()) {
        if (c.endsWith(f.getKey())) {
            c = c.substring(0, c.length() - f.getKey().length());
            fim = f.getValue();
            break;
        }
    }
    return c.substring(0, 1).toLowerCase() + c.substring(1) + fim;
}
`,
      },
    ],
    reject: [
      {
        why: "todo o campo em minúsculas",
        swap: [["Character.toLowerCase(s.charAt(0)) + s.substring(1)", "s.toLowerCase()"]],
      },
      { why: "quebra em qualquer And", swap: [[`"And(?=[A-Z])"`, `"And"`]] },
      {
        why: "não conhece LessThan",
        swap: [[`    if (c.endsWith("LessThan")) return semFim(c, "LessThan") + " < ?";\n`, ""]],
      },
      { why: "True vira parâmetro", swap: [[`" = true"`, `" = ?"`]] },
      {
        why: "ordem sempre crescente",
        swap: [[`semFim(o, "Desc") + " desc"`, `semFim(o, "Desc") + " asc"`]],
      },
      {
        why: "junta com vírgula",
        swap: [[`String.join(" and ", condicoes)`, `String.join(", ", condicoes)`]],
      },
      { why: "esquece a ordenação", swap: [["condicoes) + ordem;", "condicoes);"]] },
    ],
  },
  "o-repositorio-da-vitrine": {
    accept: [
      { answer: ["JpaRepository", "Query", "LivroNaVitrine", "EntityGraph", "autor", "false"] },
    ],
    reject: [
      {
        why: "vitrine devolve a entidade",
        answer: ["JpaRepository", "Query", "Livro", "EntityGraph", "autor", "false"],
      },
      {
        why: "carrega pela coluna, e não pelo campo",
        answer: ["JpaRepository", "Query", "LivroNaVitrine", "EntityGraph", "autor_id", "false"],
      },
      {
        why: "deixa a sessão aberta",
        answer: ["JpaRepository", "Query", "LivroNaVitrine", "EntityGraph", "autor", "true"],
      },
    ],
  },
  "um-a-mais": {
    accept: [
      {
        answer:
          PAGINA(`    var lidas = new ArrayList<>(estante.busca(tamanho * numero, 1 + tamanho));
    boolean sobrou = lidas.size() == tamanho + 1;
    if (sobrou) lidas.remove(lidas.size() - 1);
    return new Fatia(lidas, sobrou);`),
      },
      {
        answer: PAGINA(`    List<String> l = estante.busca(numero * tamanho, tamanho + 1);
    return new Fatia(l.stream().limit(tamanho).toList(), l.size() > tamanho);`),
      },
    ],
    reject: [
      {
        why: "conta a tabela",
        answer: PAGINA(
          `    return new Fatia(estante.busca(numero * tamanho, tamanho), (numero + 1) * tamanho < estante.conta());`,
        ),
      },
      {
        why: "página cheia promete outra",
        answer: PAGINA(`    List<String> l = estante.busca(numero * tamanho, tamanho);
    return new Fatia(l, l.size() == tamanho);`),
      },
      {
        why: "faz uma segunda busca",
        answer: PAGINA(`    List<String> l = estante.busca(numero * tamanho, tamanho);
    return new Fatia(l, !estante.busca((numero + 1) * tamanho, 1).isEmpty());`),
      },
      {
        why: "não corta o item extra",
        swap: [["temMais ? lidas.subList(0, tamanho) : lidas", "lidas"]],
      },
      {
        why: "pula com o limite aumentado",
        swap: [["numero * tamanho, tamanho + 1", "numero * (tamanho + 1), tamanho + 1"]],
      },
      {
        why: "lê a tabela inteira",
        answer: PAGINA(`    List<String> t = estante.busca(0, 1000000);
    int de = Math.min(numero * tamanho, t.size()), ate = Math.min(de + tamanho, t.size());
    return new Fatia(t.subList(de, ate), ate < t.size());`),
      },
    ],
  },
  "fora-da-transacao": {
    accept: [{ answer: ["6", "9"] }],
    reject: [
      { why: "acha que o histórico é outro sistema", answer: ["6", "8"] },
      { why: "só vê a cobrança", answer: ["6"] },
    ],
  },
  "conexoes-para-nao-travar": {
    accept: [{ answer: "21" }],
    reject: [
      { why: "duas para cada um: sobra, mas não é o menor", answer: "40" },
      { why: "uma para cada", answer: "20" },
    ],
  },
  "tente-de-novo-com-limite": {
    accept: [
      {
        // Recursão no lugar do laço.
        answer: FECHA(`    if (tentativas == 0) return "TENTE DE NOVO";
    var agora = banco.le();
    if (agora.estoque() <= 0) return "ESGOTADO";
    return banco.grava(agora.versao(), agora.estoque() - 1) ? "FECHADO" : fecha(banco, tentativas - 1);`),
      },
      {
        answer: FECHA(`    int restam = tentativas;
    while (restam-- > 0) {
        Livro l = banco.le();
        boolean tem = l.estoque() > 0;
        if (tem && banco.grava(l.versao(), l.estoque() - 1)) return "FECHADO";
        if (!tem) return "ESGOTADO";
    }
    return "TENTE DE NOVO";`),
      },
    ],
    reject: [
      {
        why: "item 1: lê uma vez só",
        answer: FECHA(`    Livro livro = banco.le();
    if (livro.estoque() == 0) return "ESGOTADO";
    for (int t = 0; t < tentativas; t++) if (banco.grava(livro.versao(), livro.estoque() - 1)) return "FECHADO";
    return "TENTE DE NOVO";`),
      },
      {
        why: "item 1: relê a versão, mas usa o estoque velho",
        answer: FECHA(`    int estoque = banco.le().estoque();
    for (int t = 0; t < tentativas; t++) {
        Livro l = banco.le();
        if (l.estoque() == 0) return "ESGOTADO";
        if (banco.grava(l.versao(), estoque - 1)) return "FECHADO";
    }
    return "TENTE DE NOVO";`),
      },
      {
        why: "item 2: vende o que não tem",
        swap: [[`        if (livro.estoque() == 0) return "ESGOTADO";\n`, ""]],
      },
      {
        why: "item 2: grava antes de conferir o estoque",
        answer: FECHA(`    for (int t = 0; t < tentativas; t++) {
        Livro l = banco.le();
        boolean foi = banco.grava(l.versao(), Math.max(0, l.estoque() - 1));
        if (l.estoque() == 0) return "ESGOTADO";
        if (foi) return "FECHADO";
    }
    return "TENTE DE NOVO";`),
      },
      {
        why: "item 3: ignora o que a gravação respondeu",
        swap: [
          [
            "if (banco.grava(livro.versao(), livro.estoque() - 1)) return",
            "banco.grava(livro.versao(), livro.estoque() - 1);\n        return",
          ],
        ],
      },
      {
        why: "item 4: ignora o parâmetro e tenta sempre três vezes",
        swap: [["t <= tentativas", "t <= 3"]],
      },
      {
        why: "item 4: uma tentativa a mais",
        swap: [["int t = 1; t <= tentativas", "int t = 0; t <= tentativas"]],
      },
      { why: "item 4: uma tentativa a menos", swap: [["t <= tentativas", "t < tentativas"]] },
      {
        why: "item 4: tenta para sempre",
        answer: FECHA(`    while (true) {
        Livro l = banco.le();
        if (l.estoque() == 0) return "ESGOTADO";
        if (banco.grava(l.versao(), l.estoque() - 1)) return "FECHADO";
    }`),
      },
    ],
  },
  "o-que-sobrou-nas-tabelas": {
    accept: [{ answer: "4 1 1\n3 2 2\n3 3 2\n2 4 2" }, { answer: "4 1 1 \n3 2 2\n3 3 2\n2 4 2\n" }],
    reject: [
      { why: "exceção verificada desfaz", answer: "4 1 1\n4 2 1\n4 3 1\n3 4 1" },
      { why: "a auditoria é desfeita junto", answer: "4 1 1\n3 2 2\n3 2 2\n2 3 2" },
      { why: "a chamada interna abre transação", answer: "4 1 1\n3 2 2\n3 3 2\n3 4 2" },
      { why: "sem transação, o ouvinte roda na hora", answer: "4 1 1\n3 2 2\n3 3 2\n2 4 3" },
    ],
  },
};
