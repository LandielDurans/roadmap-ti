import type { LessonProofs } from "../../proofs";

const ATENDE = (corpo: string) =>
  `static int atende(Token token, long id, Map<Long, Boleto> boletos, long agora) {\n${corpo}\n}\n`;

export const proofs: LessonProofs = {
  "a-primeira-que-casa": {
    accept: [
      {
        // Stream com findFirst, e o caminho comparado com uma barra no fim.
        answer: `static int decide(List<Regra> regras, String metodo, String caminho, Set<String> papeis) {
    Optional<Regra> achada = regras.stream()
        .filter(r -> r.metodo().equals("*") || r.metodo().equals(metodo))
        .filter(r -> r.caminho().endsWith("/**")
            ? (caminho + "/").startsWith(r.caminho().replace("**", ""))
            : r.caminho().equals(caminho))
        .findFirst();
    int negado = papeis == null ? 401 : 403;
    if (achada.isEmpty()) return negado;
    String exige = achada.get().exige();
    if (exige.equals("todos")) return 200;
    if (papeis == null) return negado;
    return exige.equals("logado") || papeis.contains(exige) ? 200 : negado;
}
`,
      },
    ],
    reject: [
      {
        why: "item 1: continua procurando depois da primeira",
        swap: [
          [
            "        break;\n    }\n    if (pode)",
            "        if (pode) break;\n    }\n    if (pode)",
          ],
        ],
      },
      { why: "item 1: a última que casa decide", swap: [["        break;\n", ""]] },
      {
        why: "item 1: /boletos/** aceita /boletos-antigos",
        swap: [[`caminho.startsWith(base + "/")`, "caminho.startsWith(base)"]],
      },
      { why: "item 1: /boletos/** não aceita /boletos", swap: [["caminho.equals(base) || ", ""]] },
      {
        why: "item 1: ignora o método",
        swap: [
          [`    if (!r.metodo().equals("*") && !r.metodo().equals(metodo)) return false;\n`, ""],
        ],
      },
      {
        why: "item 1: caminho exato aceita o que vem abaixo",
        swap: [["return r.caminho().equals(caminho);", "return caminho.startsWith(r.caminho());"]],
      },
      {
        why: "item 2: conjunto vazio vira anônimo",
        swap: [
          [
            `case "logado" -> papeis != null;`,
            `case "logado" -> papeis != null && !papeis.isEmpty();`,
          ],
        ],
      },
      {
        why: "item 3: sem regra, libera quem está logado",
        swap: [["boolean pode = false;", "boolean pode = papeis != null;"]],
      },
      { why: "item 4: sempre 403", swap: [["papeis == null ? 401 : 403", "403"]] },
    ],
  },
  "a-tabela-vazou": {
    accept: [{ answer: ["3", "4", "5"] }],
    reject: [
      { why: "não vê a senha no log", answer: ["4", "5"] },
      { why: "marca a troca, que está certa", answer: ["3", "5", "11"] },
    ],
  },
  "ligue-o-servidor-de-recursos": {
    accept: [{ answer: ["issuer-uri", "audiences", "SCOPE", "denyAll", "oauth2ResourceServer"] }],
    reject: [
      {
        why: "libera o que ninguém lembrou",
        answer: ["issuer-uri", "audiences", "SCOPE", "permitAll", "oauth2ResourceServer"],
      },
      {
        why: "rota sem regra abre para qualquer pessoa logada",
        answer: ["issuer-uri", "audiences", "SCOPE", "authenticated", "oauth2ResourceServer"],
      },
      {
        why: "trata escopo como papel",
        answer: ["issuer-uri", "audiences", "ROLE", "denyAll", "oauth2ResourceServer"],
      },
      {
        why: "configura login em vez de API",
        answer: ["issuer-uri", "audiences", "SCOPE", "denyAll", "oauth2Login"],
      },
    ],
  },
  "o-dono-na-consulta": {
    accept: [{ answer: ["MoradorId", "AuthenticationPrincipal", "getSubject", "NOT_FOUND"] }],
    reject: [
      {
        why: "aceita o morador que o cliente mandar",
        answer: ["MoradorId", "RequestParam", "getSubject", "NOT_FOUND"],
      },
      {
        why: "403 conta que o boleto existe",
        answer: ["MoradorId", "AuthenticationPrincipal", "getSubject", "FORBIDDEN"],
      },
    ],
  },
  "a-guarda-dos-boletos": {
    accept: [
      {
        // Uma recusa por linha e Optional no fim.
        answer: ATENDE(`    if (token == null || !token.assinaturaConfere()) return 401;
    if (!Objects.equals(token.alg(), "RS256")) return 401;
    if (!Objects.equals(token.iss(), "https://login.condominio.example")) return 401;
    if (token.aud().stream().noneMatch(a -> a.equals("boletos-api"))) return 401;
    if (token.exp() == null || token.exp() + 60 < agora) return 401;
    Set<String> e = token.escopos();
    if (!e.contains("boletos.ler") && !e.contains("boletos.todos")) return 403;
    return Optional.ofNullable(boletos.get(id))
        .filter(b -> e.contains("boletos.todos") || b.dono().equals(token.sub()))
        .map(b -> 200).orElse(404);`),
      },
    ],
    reject: [
      {
        why: "item 1: não confere o algoritmo",
        swap: [[`            && "RS256".equals(t.alg())\n`, ""]],
      },
      {
        why: "item 1: só recusa none",
        swap: [[`"RS256".equals(t.alg())`, `!"none".equals(t.alg()) && t.alg() != null`]],
      },
      {
        why: "item 1: não confere a assinatura",
        swap: [["            && t.assinaturaConfere()\n", ""]],
      },
      {
        why: "item 1: emissor pelo começo do texto",
        swap: [
          [
            `"https://login.condominio.example".equals(t.iss())`,
            `t.iss() != null && t.iss().startsWith("https://login.condominio.example")`,
          ],
        ],
      },
      {
        why: "item 1: não confere a audiência",
        swap: [[`            && t.aud().contains("boletos-api")\n`, ""]],
      },
      {
        why: "item 1: audiência precisa ser só a sua",
        swap: [[`t.aud().contains("boletos-api")`, `t.aud().equals(List.of("boletos-api"))`]],
      },
      {
        why: "item 2: token sem prazo vale para sempre",
        swap: [
          [
            "t.exp() != null\n            && agora - t.exp() <= 60",
            "(t.exp() == null || agora - t.exp() <= 60)",
          ],
        ],
      },
      { why: "item 2: sem folga", swap: [["agora - t.exp() <= 60", "agora <= t.exp()"]] },
      {
        why: "item 2: folga de 60 exclusiva",
        swap: [["agora - t.exp() <= 60", "agora - t.exp() < 60"]],
      },
      {
        why: "item 3: procura o boleto antes do escopo",
        answer:
          ATENDE(`    if (token == null || !"RS256".equals(token.alg()) || !token.assinaturaConfere()
        || !"https://login.condominio.example".equals(token.iss()) || !token.aud().contains("boletos-api")
        || token.exp() == null || agora - token.exp() > 60) return 401;
    Boleto b = boletos.get(id);
    if (b == null) return 404;
    boolean todos = token.escopos().contains("boletos.todos");
    if (!todos && !token.escopos().contains("boletos.ler")) return 403;
    return todos || b.dono().equals(token.sub()) ? 200 : 404;`),
      },
      {
        why: "item 3: exige os dois escopos",
        swap: [["if (!todos && !token", "if (!todos || !token"]],
      },
      {
        why: "item 4: não confere o dono",
        swap: [["todos || boleto.dono().equals(token.sub()) ? 200 : 404", "200"]],
      },
      {
        why: "item 4: a administradora só lê os dela",
        swap: [["todos || boleto.dono()", "boleto.dono()"]],
      },
      { why: "item 5: 403 entrega que o boleto existe", swap: [["? 200 : 404", "? 200 : 403"]] },
      {
        why: "item 6: emissor nulo estoura",
        swap: [
          [
            `"https://login.condominio.example".equals(t.iss())`,
            `t.iss().equals("https://login.condominio.example")`,
          ],
        ],
      },
    ],
  },
};
