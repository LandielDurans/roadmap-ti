import type { LessonProofs } from "../../proofs";

const ESCOLHE = (corpo: string) =>
  `static String escolhe(List<Candidato> candidatos, String parametro) {\n${corpo}\n}\n`;

const MONTA = (corpo: string) =>
  `import java.util.*;
import java.util.stream.*;

static Map<String, String> monta(List<String> obrigatorias, Map<String, String> argumentos,
                                 Map<String, String> ambiente, Map<String, String> arquivo) {
${corpo}
}
`;

export const proofs: LessonProofs = {
  "o-dado-de-quem": {
    accept: [{ answer: ["5", "13"] }],
    reject: [
      { why: "só o campo", answer: ["5"] },
      { why: "marca o relógio, que é ferramenta", answer: ["4", "13"] },
      { why: "marca quem lê, e não quem escreve", answer: ["5", "16"] },
    ],
  },
  "quem-fica-com-a-vaga": {
    accept: [
      {
        // Só laço e contagem, sem stream.
        answer: ESCOLHE(`    if (candidatos.size() == 1) return candidatos.get(0).nome();
    String primario = null, pelo = null;
    for (Candidato c : candidatos) {
        if (c.primario()) {
            if (primario != null) throw new IllegalStateException("dois");
            primario = c.nome();
        }
        if (c.nome().equals(parametro)) pelo = c.nome();
    }
    if (primario != null) return primario;
    if (pelo != null) return pelo;
    throw new IllegalStateException("ninguém");`),
      },
      {
        answer: ESCOLHE(`    long quantos = candidatos.stream().filter(c -> c.primario()).count();
    if (candidatos.isEmpty() || quantos > 1) throw new IllegalStateException();
    if (candidatos.size() == 1) return candidatos.getFirst().nome();
    return candidatos.stream()
        .filter(c -> quantos == 1 ? c.primario() : c.nome().equals(parametro))
        .map(Candidato::nome).findFirst().orElseThrow(IllegalStateException::new);`),
      },
    ],
    reject: [
      {
        why: "regra 2: o nome do parâmetro vence o primário",
        answer: ESCOLHE(`    if (candidatos.size() == 1) return candidatos.get(0).nome();
    for (Candidato c : candidatos) if (c.nome().equals(parametro)) return c.nome();
    List<String> p = candidatos.stream().filter(Candidato::primario).map(Candidato::nome).toList();
    if (p.size() == 1) return p.get(0);
    throw new IllegalStateException();`),
      },
      {
        why: "regra 4: com dois primários fica com o primeiro",
        answer: ESCOLHE(`    if (candidatos.size() == 1) return candidatos.get(0).nome();
    for (Candidato c : candidatos) if (c.primario()) return c.nome();
    for (Candidato c : candidatos) if (c.nome().equals(parametro)) return c.nome();
    throw new IllegalStateException();`),
      },
      {
        why: "regra 4: com dois primários cai no nome",
        swap: [["if (primarios.size() > 1) {", "if (primarios.size() > 9) {"]],
      },
      {
        why: "regra 1: exige nome igual mesmo com um só",
        swap: [["    if (candidatos.size() == 1) return candidatos.get(0).nome();\n", ""]],
      },
      {
        why: "regra 4: sem escolha devolve o primeiro",
        swap: [
          [
            `throw new IllegalStateException("nenhuma escolha possível entre " + candidatos);`,
            "return candidatos.get(0).nome();",
          ],
        ],
      },
      {
        why: "lista vazia estoura outra exceção",
        answer: ESCOLHE(`    Candidato unico = candidatos.get(0);
    if (candidatos.size() == 1) return unico.nome();
    List<String> p = candidatos.stream().filter(Candidato::primario).map(Candidato::nome).toList();
    if (p.size() == 1) return p.get(0);
    if (p.isEmpty()) for (Candidato c : candidatos) if (c.nome().equals(parametro)) return c.nome();
    throw new IllegalStateException();`),
      },
    ],
  },
  "por-fora-e-por-dentro": {
    accept: [{ answer: "1\n4" }],
    reject: [
      { why: "acha que o cache vale por dentro", answer: "1\n1" },
      { why: "acha que não há cache", answer: "2\n5" },
    ],
  },
  "a-configuracao-do-lembrete": {
    accept: [
      {
        answer: ["ConfigurationProperties", "NotBlank", "Max", "dias-antes", "LEMBRETE_DIASANTES"],
      },
      {
        answer: ["ConfigurationProperties", "NotBlank", "Max", "diasAntes", "LEMBRETE_DIAS_ANTES"],
      },
      {
        answer: ["ConfigurationProperties", "NotBlank", "Max", "dias_antes", "lembrete_diasantes"],
      },
    ],
    reject: [
      {
        why: "aceita só espaços",
        answer: ["ConfigurationProperties", "NotEmpty", "Max", "dias-antes", "LEMBRETE_DIASANTES"],
      },
      {
        why: "esquece o prefixo na variável",
        answer: ["ConfigurationProperties", "NotBlank", "Max", "dias-antes", "DIASANTES"],
      },
      {
        why: "usa ponto e hífen no nome da variável",
        answer: ["ConfigurationProperties", "NotBlank", "Max", "dias-antes", "lembrete.dias-antes"],
      },
    ],
  },
  "a-fonte-mais-forte": {
    accept: [
      {
        // Da mais forte para a mais fraca, com outra coleção.
        answer: MONTA(`    Map<String, String> pronta = new TreeMap<>();
    StringJoiner faltam = new StringJoiner(", ", "faltam: ", "").setEmptyValue("");
    for (String chave : obrigatorias) {
        String var = chave.toUpperCase().replaceAll("-", "").replaceAll("[.]", "_");
        String valor;
        if (argumentos.containsKey(chave)) valor = argumentos.get(chave);
        else if (ambiente.containsKey(var)) valor = ambiente.get(var);
        else valor = arquivo.getOrDefault(chave, "");
        if (valor.trim().isEmpty()) faltam.add(chave); else pronta.put(chave, valor);
    }
    if (!faltam.toString().isEmpty()) throw new IllegalStateException(faltam.toString());
    return pronta;`),
      },
      {
        // Tudo com stream.
        answer: MONTA(`    Map<String, String> tudo = new HashMap<>();
    for (String c : obrigatorias) {
        String v = argumentos.getOrDefault(c, ambiente.getOrDefault(c.replace("-", "").replace(".", "_").toUpperCase(), arquivo.getOrDefault(c, "")));
        tudo.put(c, v);
    }
    List<String> faltam = obrigatorias.stream().filter(c -> tudo.get(c).isBlank()).toList();
    if (faltam.size() > 0) throw new IllegalStateException(faltam.stream().collect(Collectors.joining(", ", "faltam: ", "")));
    return tudo;`),
      },
    ],
    reject: [
      {
        why: "devolve também as chaves do arquivo que ninguém pediu",
        swap: [["pronta = new LinkedHashMap<>()", "pronta = new LinkedHashMap<>(arquivo)"]],
      },
      {
        why: "devolve também o argumento que ninguém pediu",
        swap: [["pronta = new LinkedHashMap<>()", "pronta = new LinkedHashMap<>(argumentos)"]],
      },
      {
        why: "o arquivo vence o ambiente",
        swap: [
          [
            "if (ambiente.containsKey(variavel)) valor",
            "if (valor == null && ambiente.containsKey(variavel)) valor",
          ],
        ],
      },
      {
        why: "o ambiente vence o argumento",
        swap: [
          [
            "if (argumentos.containsKey(chave)) valor = argumentos.get(chave);",
            "if (argumentos.containsKey(chave) && !ambiente.containsKey(variavel)) valor = argumentos.get(chave);",
          ],
        ],
      },
      {
        why: "o hífen vira sublinhado em vez de sumir",
        swap: [[`.replace("-", "")`, `.replace("-", "_")`]],
      },
      {
        why: "valor vazio volta para a fonte mais fraca",
        swap: [
          [
            "if (ambiente.containsKey(variavel)) valor",
            `if (!ambiente.getOrDefault(variavel, "").isBlank()) valor`,
          ],
        ],
      },
      {
        why: "só espaços passa como valor",
        swap: [["valor.isBlank()", "valor.isEmpty()"]],
      },
      {
        why: "para na primeira que falta",
        swap: [["faltam.add(chave);", `throw new IllegalStateException("faltam: " + chave);`]],
      },
      {
        why: "lista as que faltam em ordem alfabética",
        swap: [
          [
            "    if (!faltam.isEmpty()) {",
            "    Collections.sort(faltam);\n    if (!faltam.isEmpty()) {",
          ],
        ],
      },
      {
        why: "não acusa o que falta",
        swap: [["if (!faltam.isEmpty()) {", "if (faltam.size() > 99) {"]],
      },
    ],
  },
  "o-arquivo-de-producao": {
    accept: [{ answer: ["12", "15", "18"] }],
    reject: [
      { why: "acha que a porta separada é o problema", answer: ["8", "12", "15"] },
      { why: "não vê o valor reserva da chave", answer: ["12", "15"] },
    ],
  },
  "um-container-em-miniatura": {
    accept: [
      {
        // O caminho viaja como parâmetro, e nada precisa ser limpo.
        answer: `import java.util.*;

class Container {
    private final List<Receita> receitas = new ArrayList<>();
    private final Map<String, Object> prontos = new TreeMap<>();

    void registra(Receita r) { receitas.add(r); }

    Object pega(String nome) { return pega(nome, List.of()); }

    private Object pega(String nome, List<String> caminho) {
        if (prontos.containsKey(nome)) return prontos.get(nome);
        List<String> agora = new ArrayList<>(caminho);
        agora.add(nome);
        if (caminho.contains(nome)) {
            throw new IllegalStateException("ciclo: " + String.join(" -> ", agora.subList(caminho.indexOf(nome), agora.size())));
        }
        for (Receita r : receitas) {
            if (!r.nome().equals(nome)) continue;
            Object[] partes = new Object[r.precisa().size()];
            for (int i = 0; i < partes.length; i++) partes[i] = pega(r.precisa().get(i), agora);
            prontos.put(nome, r.fabrica().apply(Arrays.asList(partes)));
            return prontos.get(nome);
        }
        throw new IllegalStateException("falta " + nome);
    }
}
`,
      },
      {
        // Conjunto ligado com limpeza por catch, e stream nas dependências.
        answer: `import java.util.*;

class Container {
    private final Map<String, Receita> receitas = new LinkedHashMap<>();
    private final Map<String, Object> prontos = new HashMap<>();
    private final LinkedHashSet<String> abertos = new LinkedHashSet<>();

    void registra(Receita r) { receitas.put(r.nome(), r); }

    Object pega(String nome) {
        Object pronto = prontos.get(nome);
        if (pronto != null) return pronto;
        if (!receitas.containsKey(nome)) throw new IllegalStateException("falta " + nome);
        if (!abertos.add(nome)) {
            StringBuilder s = new StringBuilder("ciclo: ");
            boolean dentro = false;
            for (String a : abertos) {
                if (a.equals(nome)) dentro = true;
                if (dentro) s.append(a).append(" -> ");
            }
            throw new IllegalStateException(s + nome);
        }
        try {
            List<Object> partes = receitas.get(nome).precisa().stream().map(this::pega).toList();
            pronto = receitas.get(nome).fabrica().apply(partes);
        } catch (IllegalStateException e) {
            abertos.remove(nome);
            throw e;
        }
        abertos.remove(nome);
        prontos.put(nome, pronto);
        return pronto;
    }
}
`,
      },
    ],
    reject: [
      {
        why: "regra 2: cria de novo a cada pedido",
        swap: [["            beans.put(nome, bean);\n", ""]],
      },
      {
        why: "regra 4: não percebe o ciclo e estoura a pilha",
        swap: [["if (inicio >= 0) {", "if (inicio >= 0 && nome.isEmpty()) {"]],
      },
      {
        why: "regra 4: o caminho traz quem só leva ao ciclo",
        swap: [["emCriacao.subList(inicio, emCriacao.size())", "emCriacao"]],
      },
      {
        why: "regra 4: o caminho não termina no bean repetido",
        swap: [["            volta.add(nome);\n", ""]],
      },
      {
        why: "regra 5: a marca de criação sobra depois do erro",
        swap: [
          [
            "            return bean;\n        } finally {\n            emCriacao.remove(emCriacao.size() - 1);\n        }",
            "            emCriacao.remove(emCriacao.size() - 1);\n            return bean;\n        } finally {\n        }",
          ],
        ],
      },
      {
        why: "regra 5: limpa quando falta um bean, mas não depois de um ciclo",
        swap: [
          [
            `if (r == null) throw new IllegalStateException("falta " + nome);`,
            `if (r == null) { emCriacao.clear(); throw new IllegalStateException("falta " + nome); }`,
          ],
          [
            "            return bean;\n        } finally {\n            emCriacao.remove(emCriacao.size() - 1);\n        }",
            "            emCriacao.remove(emCriacao.size() - 1);\n            return bean;\n        } finally {\n        }",
          ],
        ],
      },
      {
        why: "acusa ciclo quando dois beans dividem um terceiro",
        answer: `import java.util.*;

class Container {
    private final Map<String, Receita> receitas = new HashMap<>();

    void registra(Receita r) { receitas.put(r.nome(), r); }

    Object pega(String nome) { return cria(nome, new ArrayList<>()); }

    private Object cria(String nome, List<String> vistos) {
        if (vistos.contains(nome)) {
            throw new IllegalStateException("ciclo: " + String.join(" -> ", vistos.subList(vistos.indexOf(nome), vistos.size())) + " -> " + nome);
        }
        vistos.add(nome);
        Receita r = receitas.get(nome);
        if (r == null) throw new IllegalStateException("falta " + nome);
        List<Object> partes = new ArrayList<>();
        for (String p : r.precisa()) partes.add(cria(p, vistos));
        return r.fabrica().apply(partes);
    }
}
`,
      },
      {
        why: "regra 1: resolve as dependências de trás para a frente",
        swap: [
          [
            "for (String p : r.precisa()) prontos.add(pega(p));",
            "for (String p : r.precisa().reversed()) prontos.add(0, pega(p));",
          ],
        ],
      },
      {
        why: "regra 1: entrega os objetos fora da ordem",
        swap: [["r.fabrica().apply(prontos)", "r.fabrica().apply(prontos.reversed())"]],
      },
      {
        why: "regra 3: nomeia quem pediu, e não o que falta",
        swap: [
          [
            `if (r == null) throw new IllegalStateException("falta " + nome);`,
            `if (r == null) throw new IllegalStateException("falta " + (emCriacao.isEmpty() ? nome : emCriacao.get(emCriacao.size() - 1)));`,
          ],
        ],
      },
    ],
  },
};
