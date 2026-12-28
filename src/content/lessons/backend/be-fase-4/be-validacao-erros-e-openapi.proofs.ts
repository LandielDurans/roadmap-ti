import type { LessonProofs } from "../../proofs";

const CONFERE = (corpo: string) => `static List<String> confere(Inscricao i) {\n${corpo}\n}\n`;
const QUEBRADAS = (corpo: string) =>
  `static List<String> quebradas(List<Operacao> antes, List<Operacao> depois) {\n${corpo}\n}\n`;
const TRADUZ = (corpo: string) =>
  `static Problema traduz(Exception e, String codigo, List<String> log) {\n${corpo}\n}\n`;

export const proofs: LessonProofs = {
  "onde-falta-o-gatilho": {
    accept: [{ answer: ["6", "22"] }],
    reject: [
      { why: "só vê o controller", answer: ["22"] },
      { why: "marca a lista que já desce para cada atleta", answer: ["11", "22"] },
    ],
  },
  "todos-os-problemas-de-uma-vez": {
    accept: [
      {
        // Conjunto, datas comparadas com plusYears e ordem diferente.
        answer: CONFERE(`    Set<String> ruins = new TreeSet<>();
    LocalDate n = i.nascimento(), prova = i.diaDaProva();
    if (n == null || n.plusYears(12).isAfter(prova)) ruins.add("nascimento");
    if (n != null && n.plusYears(18).isAfter(prova) && (i.responsavel() == null || i.responsavel().trim().isEmpty())) ruins.add("responsavel");
    String nome = Objects.requireNonNullElse(i.nome(), "");
    if (nome.isBlank() || nome.length() >= 81) ruins.add("nome");
    return new ArrayList<>(ruins);`),
      },
    ],
    reject: [
      {
        why: "para no primeiro problema",
        answer:
          CONFERE(`    if (i.nome() == null || i.nome().isBlank() || i.nome().length() > 80) return List.of("nome");
    if (i.nascimento() == null) return List.of("nascimento");
    int idade = Period.between(i.nascimento(), i.diaDaProva()).getYears();
    if (idade < 12) return List.of("nascimento");
    if (idade < 18 && (i.responsavel() == null || i.responsavel().isBlank())) return List.of("responsavel");
    return List.of();`),
      },
      {
        why: "conta só a diferença de anos",
        swap: [
          [
            "Period.between(i.nascimento(), i.diaDaProva()).getYears()",
            "i.diaDaProva().getYear() - i.nascimento().getYear()",
          ],
        ],
      },
      {
        why: "responsável só com espaços passa",
        swap: [
          ["emBranco(i.responsavel())", "(i.responsavel() == null || i.responsavel().isEmpty())"],
        ],
      },
      {
        why: "nome só com espaços passa",
        swap: [["emBranco(i.nome())", "(i.nome() == null || i.nome().isEmpty())"]],
      },
      { why: "aceita 81 caracteres", swap: [["length() > 80", "length() > 81"]] },
      { why: "recusa 80 caracteres", swap: [["length() > 80", "length() >= 80"]] },
      {
        why: "não confere a idade mínima",
        swap: [[`    if (idade < 12) problemas.add("nascimento");\n`, ""]],
      },
      { why: "cobra responsável de quem tem 18", swap: [["idade < 18", "idade <= 18"]] },
      {
        why: "sem nascimento, também cobra o responsável",
        swap: [
          [
            `problemas.add("nascimento");\n        return problemas;`,
            `problemas.add("nascimento");\n        if (emBranco(i.responsavel())) problemas.add("responsavel");\n        return problemas;`,
          ],
        ],
      },
      {
        why: "repete o campo",
        swap: [
          [
            `if (idade < 12) problemas.add("nascimento");`,
            `if (idade < 12) { problemas.add("nascimento"); problemas.add("nascimento"); }`,
          ],
        ],
      },
    ],
  },
  "as-vagas-acabaram": {
    accept: [
      { answer: ["problem+json", "type", "title", "status", "detail", "instance"] },
      { answer: ["Problem+JSON", " type ", "title", "status", "detail", "instance"] },
    ],
    reject: [
      {
        why: "troca título e detalhe",
        answer: ["problem+json", "type", "detail", "status", "title", "instance"],
      },
      {
        why: "manda como JSON comum",
        answer: ["json", "type", "title", "status", "detail", "instance"],
      },
    ],
  },
  "fala-demais-e-anota-de-menos": {
    accept: [{ answer: ["4", "8", "10"] }],
    reject: [
      { why: "não vê o nome da classe", answer: ["4", "8"] },
      { why: "acha que o código é vazamento", answer: ["8", "9", "10"] },
    ],
  },
  "o-que-esta-mudanca-quebra": {
    accept: [
      {
        // Stream e diferença de conjuntos.
        answer: QUEBRADAS(`    return antes.stream().filter(a -> depois.stream().noneMatch(d -> {
        if (!d.rota().equals(a.rota())) return false;
        Set<String> novas = new HashSet<>(d.exige());
        novas.removeAll(a.exige());
        Set<String> perdidas = new TreeSet<>(a.devolve());
        perdidas.removeAll(d.devolve());
        return novas.isEmpty() && perdidas.isEmpty();
    })).map(Operacao::rota).toList();`),
      },
    ],
    reject: [
      {
        why: "não vê a rota que sumiu",
        swap: [
          ["d != null\n", "d == null || true\n"],
          ["a.exige().containsAll(d.exige())", "(d == null || a.exige().containsAll(d.exige()))"],
          [
            "d.devolve().containsAll(a.devolve())",
            "(d == null || d.devolve().containsAll(a.devolve()))",
          ],
        ],
      },
      {
        why: "inverte a exigência",
        swap: [["a.exige().containsAll(d.exige())", "d.exige().containsAll(a.exige())"]],
      },
      {
        why: "inverte a resposta",
        swap: [["d.devolve().containsAll(a.devolve())", "a.devolve().containsAll(d.devolve())"]],
      },
      {
        why: "compara só a quantidade",
        swap: [["a.exige().containsAll(d.exige())", "a.exige().size() >= d.exige().size()"]],
      },
      {
        why: "não olha a resposta",
        swap: [["\n                && d.devolve().containsAll(a.devolve())", ""]],
      },
      {
        why: "repete a rota com dois problemas",
        answer: QUEBRADAS(`    List<String> r = new ArrayList<>();
    for (Operacao a : antes) {
        Operacao d = depois.stream().filter(x -> x.rota().equals(a.rota())).findFirst().orElse(null);
        if (d == null) { r.add(a.rota()); continue; }
        if (!a.exige().containsAll(d.exige())) r.add(a.rota());
        if (!d.devolve().containsAll(a.devolve())) r.add(a.rota());
    }
    return r;`),
      },
      {
        why: "devolve em ordem alfabética",
        swap: [["    return rotas;", "    Collections.sort(rotas);\n    return rotas;"]],
      },
    ],
  },
  "o-tradutor-de-erros": {
    accept: [
      {
        // Escada de instanceof, com outros textos.
        answer: TRADUZ(`    String base = "https://corrida.example/erros/";
    if (e instanceof EntradaInvalida) {
        Map<String, Object> extras = new HashMap<>();
        extras.put("campos", ((EntradaInvalida) e).campos);
        return new Problema(base + "entrada-invalida", "Inválido", 400, "Veja os campos.", extras);
    }
    if (e instanceof NaoEncontrado) return new Problema(base + "nao-encontrado", "Nada aqui", 404, e.getMessage(), new HashMap<>());
    if (e instanceof SemVagas sv) return new Problema(base + "sem-vagas", "Lotou", 409, sv.getMessage(), Map.of("codigo", codigo));
    log.add(e + " [" + codigo + "]");
    return new Problema("about:blank", "Erro nosso", 500, "Tente mais tarde.", Map.of("codigo", codigo));`),
      },
    ],
    reject: [
      {
        why: "item 3: a mensagem vaza no detalhe",
        swap: [[`" ao suporte."`, `" ao suporte. " + e.getMessage()`]],
      },
      {
        why: "item 3: o nome da classe vaza",
        swap: [
          [`Map.of("codigo", codigo)`, `Map.of("codigo", codigo, "tipo", e.getClass().getName())`],
        ],
      },
      {
        why: "item 4: o log não tem o código",
        swap: [[`"erro " + codigo + ": " + e.getMessage()`, `"erro: " + e.getMessage()`]],
      },
      {
        why: "item 4: o log não tem a mensagem",
        swap: [[`"erro " + codigo + ": " + e.getMessage()`, `"erro " + codigo`]],
      },
      {
        why: "item 4: escreve no log também os previstos",
        swap: [
          [
            "    return switch (e) {",
            `    if (e instanceof SemVagas) log.add(codigo);\n    return switch (e) {`,
          ],
        ],
      },
      {
        why: "item 1: só o primeiro campo",
        swap: [["x.campos)", "x.campos.subList(0, Math.min(1, x.campos.size())))"]],
      },
      {
        why: "item 2: sem vagas vira 400",
        swap: [[`"Vagas esgotadas", 409`, `"Vagas esgotadas", 400`]],
      },
      {
        why: "subclasse cai no inesperado",
        answer: TRADUZ(`    String base = "https://corrida.example/erros/";
    if (e.getClass() == EntradaInvalida.class) return new Problema(base + "entrada-invalida", "t", 400, "d", Map.of("campos", ((EntradaInvalida) e).campos));
    if (e.getClass() == NaoEncontrado.class) return new Problema(base + "nao-encontrado", "t", 404, e.getMessage(), Map.of());
    if (e.getClass() == SemVagas.class) return new Problema(base + "sem-vagas", "t", 409, e.getMessage(), Map.of());
    log.add(codigo + e.getMessage());
    return new Problema("about:blank", "t", 500, "d", Map.of("codigo", codigo));`),
      },
      {
        why: "subclasse de `NaoEncontrado` cai no inesperado",
        swap: [
          [
            "case NaoEncontrado x ->",
            "case NaoEncontrado x when x.getClass() == NaoEncontrado.class ->",
          ],
        ],
      },
      {
        why: "subclasse de `EntradaInvalida` cai no inesperado",
        swap: [
          [
            "case EntradaInvalida x ->",
            "case EntradaInvalida x when x.getClass() == EntradaInvalida.class ->",
          ],
        ],
      },
      {
        why: "detalhe vazio na entrada inválida",
        swap: [[`"Corrija os campos listados e envie de novo."`, `""`]],
      },
      {
        why: "item 3: sem o código para o suporte",
        swap: [[`Map.of("codigo", codigo)`, "Map.of()"]],
      },
    ],
  },
};
