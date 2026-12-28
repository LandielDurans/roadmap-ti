import type { LessonProofs } from "../../proofs";

const CRIADOR = (corpo: string) => `class Criador {\n${corpo}\n}\n`;

export const proofs: LessonProofs = {
  "um-roteador-pequeno": {
    accept: [
      {
        // Expressão regular no lugar da comparação por partes, e stream no lugar do laço.
        answer: `static Resposta atende(List<Rota> rotas, String metodo, String caminho) {
    List<Rota> casam = rotas.stream()
        .filter(r -> caminho.matches(r.modelo().replaceAll("\\\\{[^}]+}", "[^/]+")))
        .toList();
    if (casam.isEmpty()) return new Resposta(404, new HashMap<>(), "");
    Optional<Rota> melhor = casam.stream().filter(r -> r.metodo().equals(metodo))
        .min(Comparator.comparing((Rota r) -> r.modelo().contains("{")));
    if (melhor.isPresent()) return new Resposta(200, new HashMap<>(), melhor.get().nome());
    StringJoiner aceitos = new StringJoiner(", ");
    casam.stream().map(Rota::metodo).distinct().forEach(aceitos::add);
    Map<String, String> cabecalhos = new HashMap<>();
    cabecalhos.put("Allow", aceitos.toString());
    return new Resposta(405, cabecalhos, "");
}
`,
      },
      {
        // Duas passadas: primeiro as rotas inteiras, depois as com variável.
        answer: `static boolean casa(Rota r, String caminho) {
    List<String> m = Arrays.asList(r.modelo().split("/", -1)), c = Arrays.asList(caminho.split("/", -1));
    if (m.size() != c.size()) return false;
    for (int i = 0; i < m.size(); i++) {
        if (m.get(i).startsWith("{") && !c.get(i).isBlank()) continue;
        if (!m.get(i).equals(c.get(i))) return false;
    }
    return true;
}

static Resposta atende(List<Rota> rotas, String metodo, String caminho) {
    for (Rota r : rotas) if (r.metodo().equals(metodo) && r.modelo().equals(caminho)) return new Resposta(200, Map.of(), r.nome());
    String aceitos = "";
    for (Rota r : rotas) {
        if (!casa(r, caminho)) continue;
        if (r.metodo().equals(metodo)) return new Resposta(200, Map.of(), r.nome());
        if (!List.of(aceitos.split(", ")).contains(r.metodo())) aceitos += (aceitos.isEmpty() ? "" : ", ") + r.metodo();
    }
    return aceitos.isEmpty() ? new Resposta(404, Map.of(), "") : new Resposta(405, Map.of("Allow", aceitos), "");
}
`,
      },
    ],
    reject: [
      {
        why: "a primeira que casa vence, mesmo com variável",
        swap: [
          [
            `if (escolhida == null || !r.modelo().contains("{")) escolhida = r;`,
            "if (escolhida == null) escolhida = r;",
          ],
        ],
      },
      {
        why: "a última que casa vence",
        swap: [
          [`if (escolhida == null || !r.modelo().contains("{")) escolhida = r;`, "escolhida = r;"],
        ],
      },
      {
        why: "método errado vira 404",
        swap: [["if (aceitos.isEmpty()) return", "if (escolhida == null) return"]],
      },
      {
        why: "Allow repete o GET",
        swap: [
          [
            "Set<String> aceitos = new LinkedHashSet<>();",
            "List<String> aceitos = new ArrayList<>();",
          ],
        ],
      },
      {
        why: "Allow em ordem alfabética, e não na ordem da lista",
        swap: [["new LinkedHashSet<>()", "new TreeSet<>()"]],
      },
      {
        why: "caminho com partes a mais é aceito",
        swap: [
          ["if (m.length != c.length) return false;", "if (m.length > c.length) return false;"],
        ],
      },
      {
        why: "a variável aceita texto vazio",
        swap: [
          ["variavel ? c[i].isEmpty() : !m[i].equals(c[i])", "!variavel && !m[i].equals(c[i])"],
        ],
      },
      {
        why: "a rota inteira vence mesmo sem o método pedido",
        answer: `static boolean casa(String modelo, String caminho) {
    return caminho.matches(modelo.replaceAll("\\\\{[^}]+}", "[^/]+"));
}

static Resposta atende(List<Rota> rotas, String metodo, String caminho) {
    List<Rota> casam = new ArrayList<>(rotas.stream().filter(r -> r.modelo().equals(caminho)).toList());
    if (casam.isEmpty()) casam.addAll(rotas.stream().filter(r -> casa(r.modelo(), caminho)).toList());
    if (casam.isEmpty()) return new Resposta(404, Map.of(), "");
    for (Rota r : casam) if (r.metodo().equals(metodo)) return new Resposta(200, Map.of(), r.nome());
    Set<String> aceitos = new LinkedHashSet<>();
    rotas.stream().filter(r -> casa(r.modelo(), caminho)).forEach(r -> aceitos.add(r.metodo()));
    return new Resposta(405, Map.of("Allow", String.join(", ", aceitos)), "");
}
`,
      },
    ],
  },
  "campos-que-sobram": {
    accept: [{ answer: ["5", "6", "15"] }],
    reject: [
      { why: "tira o desconto também da resposta, que pode aparecer", answer: ["5", "6", "14"] },
      { why: "esquece a anotação interna", answer: ["5", "6"] },
    ],
  },
  "a-listagem-limitada": {
    accept: [
      { answer: ["GetMapping", "defaultValue", "Max", "required", "{id}", "PathVariable"] },
      {
        answer: ["GetMapping()", "defaultValue", "Max", "required", "{ id }", 'PathVariable("id")'],
      },
    ],
    reject: [
      {
        why: "lê o número do caminho como parâmetro de busca",
        answer: ["GetMapping", "defaultValue", "Max", "required", "{id}", "RequestParam"],
      },
      {
        why: "caminho sem variável",
        answer: ["GetMapping", "defaultValue", "Max", "required", "id", "PathVariable"],
      },
      {
        why: "lista com POST",
        answer: ["PostMapping", "defaultValue", "Max", "required", "{id}", "PathVariable"],
      },
    ],
  },
  "so-altere-se-for-esta": {
    accept: [
      {
        // Devolve a etiqueta atual também na recusa, para o cliente reler.
        swap: [
          [
            `return new Resposta(412, Map.of(), "");`,
            `return new Resposta(412, Map.of("ETag", etiqueta(atual.versao())), "");`,
          ],
        ],
      },
      {
        // Compara números depois de tirar as aspas, e recusa quem veio sem elas.
        answer: `static Resposta altera(Map<Long, Reserva> banco, long id, String ifMatch, String sala, int pessoas) {
    int status = 204;
    Map<String, String> cabecalhos = new TreeMap<>();
    if (!banco.containsKey(id)) status = 404;
    else if (ifMatch == null) status = 428;
    else if (!ifMatch.matches("\\"" + banco.get(id).versao() + "\\"")) status = 412;
    else {
        int v = banco.get(id).versao() + 1;
        banco.replace(id, new Reserva(id, sala, pessoas, v));
        cabecalhos.put("ETag", String.format("\\"%d\\"", v));
    }
    return new Resposta(status, cabecalhos, "");
}
`,
      },
    ],
    reject: [
      {
        why: "item 1: a falta do cabeçalho vem antes da existência",
        swap: [
          [
            `    if (atual == null) return new Resposta(404, Map.of(), "");\n    if (ifMatch == null) return new Resposta(428, Map.of(), "");`,
            `    if (ifMatch == null) return new Resposta(428, Map.of(), "");\n    if (atual == null) return new Resposta(404, Map.of(), "");`,
          ],
        ],
      },
      {
        why: "item 2: sem cabeçalho, grava",
        swap: [
          [
            `    if (ifMatch == null) return new Resposta(428, Map.of(), "");\n    if (!ifMatch.equals`,
            "    if (ifMatch != null && !ifMatch.equals",
          ],
        ],
      },
      {
        why: "item 3: aceita a versão sem aspas",
        swap: [
          [
            "!ifMatch.equals(etiqueta(atual.versao()))",
            `!ifMatch.replace("\\"", "").equals("" + atual.versao())`,
          ],
        ],
      },
      {
        why: "item 3: aceita qualquer versão que não seja mais nova",
        swap: [
          [
            "!ifMatch.equals(etiqueta(atual.versao()))",
            `Integer.parseInt(ifMatch.replace("\\"", "")) > atual.versao()`,
          ],
        ],
      },
      {
        why: "item 4: responde 204 com corpo",
        swap: [[`etiqueta(nova.versao())), "")`, `etiqueta(nova.versao())), "alterada")`]],
      },
      {
        why: "item 4: não soma a versão",
        swap: [["atual.versao() + 1", "atual.versao()"]],
      },
      {
        why: "item 4: devolve a etiqueta antiga",
        swap: [["etiqueta(nova.versao())", "etiqueta(atual.versao())"]],
      },
      {
        why: "grava antes de conferir a versão",
        answer: `static Resposta altera(Map<Long, Reserva> banco, long id, String ifMatch, String sala, int pessoas) {
    Reserva atual = banco.get(id);
    if (atual == null) return new Resposta(404, Map.of(), "");
    if (ifMatch == null) return new Resposta(428, Map.of(), "");
    String etiqueta = "\\"" + atual.versao() + "\\"";
    banco.put(id, new Reserva(id, sala, pessoas, atual.versao() + 1));
    if (!ifMatch.equals(etiqueta)) return new Resposta(412, Map.of(), "");
    return new Resposta(204, Map.of("ETag", "\\"" + (atual.versao() + 1) + "\\""), "");
}
`,
      },
    ],
  },
  "uma-chave-uma-reserva": {
    accept: [
      {
        // Dois mapas, e o pedido comparado como texto.
        answer: CRIADOR(`    private final Map<String, Resposta> respostas = new LinkedHashMap<>();
    private final Map<String, List<Object>> pedidos = new HashMap<>();
    private final List<String> reservas = new ArrayList<>();

    Resposta cria(String chave, String sala, int pessoas) {
        if (chave == null || chave.trim().isEmpty()) return new Resposta(400, Map.of(), "faltou a chave");
        List<Object> pedido = List.of(sala, pessoas);
        if (pedidos.containsKey(chave) && !pedidos.get(chave).equals(pedido)) return new Resposta(422, Map.of(), "");
        pedidos.put(chave, pedido);
        return respostas.computeIfAbsent(chave, k -> {
            reservas.add(sala);
            return new Resposta(201, Map.of("Location", "/reservas/" + reservas.size()), "");
        });
    }

    int total() { return reservas.size(); }`),
      },
    ],
    reject: [
      {
        why: "item 3: cria outra na repetição",
        swap: [
          [
            "return igual ? antes.resposta() : new",
            "if (igual) total++;\n            return igual ? antes.resposta() : new",
          ],
        ],
      },
      {
        why: "item 3: recalcula o endereço com o contador atual",
        swap: [
          [
            "igual ? antes.resposta() : new",
            `igual ? new Resposta(201, Map.of("Location", "/reservas/" + total), "") : new`,
          ],
        ],
      },
      {
        why: "item 4: ignora que as pessoas mudaram",
        swap: [
          ["antes.sala().equals(sala) && antes.pessoas() == pessoas", "antes.sala().equals(sala)"],
        ],
      },
      {
        why: "item 4: compara a sala com ==",
        swap: [["antes.sala().equals(sala)", "antes.sala() == sala"]],
      },
      {
        why: "item 4: compara sala e pessoas coladas, e Sala 1 com 12 fica igual a Sala 11 com 2",
        swap: [
          [
            "antes.sala().equals(sala) && antes.pessoas() == pessoas",
            "(antes.sala() + antes.pessoas()).equals(sala + pessoas)",
          ],
        ],
      },
      {
        why: "item 4: o pedido recusado toma o lugar do original",
        swap: [
          [
            "return igual ? antes.resposta() : new",
            "if (!igual) porChave.put(chave, new Guardada(sala, pessoas, antes.resposta()));\n            return igual ? antes.resposta() : new",
          ],
        ],
      },
      {
        why: "item 1: chave em branco cria",
        swap: [["chave == null || chave.isBlank()", "chave == null"]],
      },
      {
        why: "usa os dados como chave e junta reservas diferentes",
        answer: CRIADOR(`    private final Map<String, Resposta> vistas = new HashMap<>();
    private final Map<String, String> dados = new HashMap<>();

    Resposta cria(String chave, String sala, int pessoas) {
        if (chave == null || chave.isBlank()) return new Resposta(400, Map.of(), "");
        String d = sala + pessoas;
        if (!d.equals(dados.getOrDefault(chave, d))) return new Resposta(422, Map.of(), "");
        dados.put(chave, d);
        vistas.putIfAbsent(d, new Resposta(201, Map.of("Location", "/reservas/" + (vistas.size() + 1)), ""));
        return vistas.get(d);
    }

    int total() { return vistas.size(); }`),
      },
    ],
  },
  "quantos-ficam-esperando": {
    accept: [{ answer: "300" }],
    reject: [
      { why: "esquece as pausas", answer: "240" },
      { why: "conta uma tentativa só", answer: "80" },
      { why: "conta pausa também depois da última", answer: "380" },
    ],
  },
  "revise-o-controller": {
    accept: [{ answer: ["5", "10", "21", "25"] }],
    reject: [
      { why: "marca a criação, que está certa", answer: ["5", "10", "15", "25"] },
      {
        why: "marca quem usa o cliente, e não quem o cria sem limite",
        answer: ["10", "21", "25", "31"],
      },
    ],
  },
};
