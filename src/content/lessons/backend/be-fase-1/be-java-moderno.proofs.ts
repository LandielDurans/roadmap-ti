import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "cupom-que-se-valida": {
    accept: [
      // Construtor completo em vez do compacto.
      {
        answer: `import java.util.*;

record Cupom(String codigo, int porcento, List<String> categorias) {
    Cupom(String codigo, int porcento, List<String> categorias) {
        String limpo = codigo == null ? "" : codigo.trim().toUpperCase();
        if (limpo.isEmpty()) throw new IllegalArgumentException("código");
        if (!(porcento >= 1 && porcento <= 100)) throw new IllegalArgumentException("porcento");
        this.codigo = limpo;
        this.porcento = porcento;
        this.categorias = categorias == null
            ? List.of()
            : Collections.unmodifiableList(new ArrayList<>(categorias));
    }

    int desconto(String categoria, int total) {
        boolean vale = categorias.isEmpty() || categorias.stream().anyMatch(c -> c.equals(categoria));
        return vale ? total * porcento / 100 : 0;
    }
}
`,
      },
    ],
    reject: [
      { why: "guarda o código como veio", swap: [["codigo = codigo.strip().toUpperCase();", ""]] },
      { why: "esquece as maiúsculas", swap: [[".strip().toUpperCase()", ".strip()"]] },
      {
        why: "código null derruba com outra exceção",
        swap: [["codigo == null || codigo.isBlank()", "codigo.isBlank()"]],
      },
      { why: "aceita código em branco", swap: [["codigo.isBlank()", "codigo.isEmpty()"]] },
      { why: "aceita porcento zero", swap: [["porcento < 1", "porcento < 0"]] },
      { why: "recusa porcento 100", swap: [["porcento > 100", "porcento >= 100"]] },
      { why: "guarda a lista de quem chamou", swap: [["List.copyOf(categorias)", "categorias"]] },
      {
        why: "a cópia ainda aceita alteração",
        swap: [["List.copyOf(categorias)", "new ArrayList<>(categorias)"]],
      },
      {
        why: "a lista protegida ainda enxerga a original",
        swap: [["List.copyOf(categorias)", "Collections.unmodifiableList(categorias)"]],
      },
      {
        why: "categorias null derruba",
        swap: [
          ["categorias == null ? List.of() : List.copyOf(categorias)", "List.copyOf(categorias)"],
        ],
      },
      {
        why: "dá desconto em qualquer categoria",
        swap: [["categorias.isEmpty() || categorias.contains(categoria)", "total > 0"]],
      },
      { why: "lista vazia deixa de valer para tudo", swap: [["categorias.isEmpty() || ", ""]] },
      {
        why: "divide antes de multiplicar",
        swap: [["total * porcento / 100", "total / 100 * porcento"]],
      },
    ],
  },
  "tire-o-default": {
    accept: [
      {
        answer: `static boolean podeEnviar(Pagamento pagamento) {
    return pagamento instanceof Aprovado;
}

static String mensagem(Pagamento pagamento) {
    return switch (pagamento) {
        case Aprovado(String codigo) -> "Pago";
        case Recusado(String motivo) -> "Recusado: " + motivo;
        case EmAnalise(int horas) -> "Em análise por até %d h".formatted(horas);
        case Estornado(var codigo) -> "Valor devolvido";
    };
}
`,
      },
      // O `default` que sobrou passa: os testes não enxergam essa linha, e o enunciado avisa.
      {
        swap: [
          ["        case Estornado e -> false;\n", "        default -> false;\n"],
          ['        case Aprovado a -> "Pago";\n', ""],
          [
            '        case Estornado e -> "Valor devolvido";\n',
            '        case Estornado e -> "Valor devolvido";\n        default -> "Pago";\n',
          ],
        ],
      },
    ],
    reject: [
      {
        why: "o default continua liberando a análise",
        swap: [
          [
            "        case Aprovado a -> true;\n        case Recusado r -> false;\n        case EmAnalise e -> false;\n        case Estornado e -> false;\n",
            "        case Recusado r -> false;\n        case Estornado e -> false;\n        default -> true;\n",
          ],
        ],
      },
      {
        why: "estornado conta como pago",
        swap: [["case Estornado e -> false;", "case Estornado e -> true;"]],
      },
      { why: "as horas ficam fixas", swap: [["e.horas()", "24"]] },
      { why: "estornado diz que foi pago", swap: [['"Valor devolvido"', '"Pago"']] },
      { why: "o motivo some", swap: [['"Recusado: " + r.motivo()', '"Recusado"']] },
    ],
  },
  "a-cidade-do-cliente": {
    accept: [
      {
        answer: `import java.util.*;

static Optional<Cliente> busca(Map<String, Cliente> clientes, String id) {
    if (!clientes.containsKey(id)) return Optional.empty();
    return Optional.of(clientes.get(id));
}

static String cidade(Map<String, Cliente> clientes, String id) {
    Cliente cliente = clientes.get(id);
    if (cliente == null || cliente.endereco() == null) return "não informada";
    String cidade = cliente.endereco().cidade();
    if (cidade == null || cidade.isBlank()) return "não informada";
    return cidade;
}

static Cliente exige(Map<String, Cliente> clientes, String id) {
    Optional<Cliente> achado = busca(clientes, id);
    if (achado.isEmpty()) throw new NoSuchElementException("cliente " + id + " não existe");
    return achado.get();
}
`,
      },
    ],
    reject: [
      { why: "Optional.of não aceita null", swap: [["Optional.ofNullable", "Optional.of"]] },
      {
        why: "cidade em branco passa",
        swap: [["        .filter(cidade -> !cidade.isBlank())\n", ""]],
      },
      {
        why: "sem endereço, derruba",
        swap: [
          [
            "        .map(Cliente::endereco)\n        .map(Endereco::cidade)\n",
            "        .map(cliente -> cliente.endereco().cidade())\n",
          ],
        ],
      },
      {
        why: "a falta do cliente não diz qual",
        swap: [
          [
            '.orElseThrow(() -> new NoSuchElementException("cliente " + id + " não existe"))',
            ".get()",
          ],
        ],
      },
      {
        why: "exige devolve null",
        swap: [
          [
            '.orElseThrow(() -> new NoSuchElementException("cliente " + id + " não existe"))',
            ".orElse(null)",
          ],
        ],
      },
    ],
  },
  "a-resposta-do-cartao": {
    accept: [
      {
        answer: `import java.util.*;

sealed interface Resultado {
}

record Aprovado(String codigo, int centavos) implements Resultado {
    Aprovado(String codigo, int centavos) {
        if (codigo == null || codigo.trim().isEmpty() || centavos <= 0) {
            throw new IllegalArgumentException("aprovado inválido");
        }
        this.codigo = codigo;
        this.centavos = centavos;
    }
}

record Recusado(String motivo) implements Resultado {
    Recusado {
        motivo = Optional.ofNullable(motivo).filter(m -> !m.isBlank()).orElse("não informado");
    }
}

record Pendente(int horas) implements Resultado {
    Pendente {
        if (horas <= 0) throw new IllegalArgumentException("horas");
    }

    String prazo() {
        if (horas <= 24) return horas + " h";
        int dias = horas / 24;
        if (horas % 24 > 0) dias++;
        return dias + " dias";
    }
}

static Resultado interpreta(String situacao, String detalhe, int centavos) {
    if (situacao.equals("aprovado")) return new Aprovado(detalhe, centavos);
    if (situacao.equals("recusado")) return new Recusado(detalhe);
    if (situacao.equals("em_analise")) return new Pendente(Integer.parseInt(detalhe));
    throw new IllegalStateException("situação desconhecida: " + situacao);
}

static String mensagem(Resultado resultado) {
    return switch (resultado) {
        case Aprovado(String codigo, int centavos) -> "Aprovado, código " + codigo;
        case Recusado(String motivo) -> "Recusado: " + motivo;
        case Pendente p -> "Em análise: até " + p.prazo();
    };
}

static Optional<String> codigoDe(Resultado resultado) {
    if (resultado instanceof Aprovado aprovado) return Optional.of(aprovado.codigo());
    return Optional.empty();
}
`,
      },
    ],
    reject: [
      {
        why: "a interface fica aberta, e o compilador não sabe que são só três",
        swap: [
          [
            "sealed interface Resultado permits Aprovado, Recusado, Pendente {}",
            "interface Resultado {}",
          ],
          [
            '        case Pendente p -> "Em análise: até " + p.horas() + " h";\n',
            '        case Pendente p -> "Em análise: até " + p.horas() + " h";\n        default -> throw new IllegalStateException("tipo desconhecido");\n',
          ],
          [
            "        case Pendente p -> Optional.empty();\n",
            "        default -> Optional.empty();\n",
          ],
        ],
      },
      {
        why: "os records ficam dentro da interface, e o enunciado pede no mesmo nível",
        swap: [
          [
            "sealed interface Resultado permits Aprovado, Recusado, Pendente {}\n",
            "sealed interface Resultado {\n",
          ],
          ["static Resultado interpreta(", "}\n\nstatic Resultado interpreta("],
          // Dentro de interface todo record é público, e o construtor dele também precisa ser.
          ["    Aprovado {", "    public Aprovado {"],
          ["    Recusado {", "    public Recusado {"],
          ["    Pendente {", "    public Pendente {"],
          ["new Aprovado(detalhe", "new Resultado.Aprovado(detalhe"],
          ["new Recusado(detalhe", "new Resultado.Recusado(detalhe"],
          ["new Pendente(Integer", "new Resultado.Pendente(Integer"],
          ['case Aprovado a -> "Aprovado', 'case Resultado.Aprovado a -> "Aprovado'],
          ['case Recusado r -> "Recusado', 'case Resultado.Recusado r -> "Recusado'],
          ["case Pendente p when", "case Resultado.Pendente p when"],
          ['case Pendente p -> "Em', 'case Resultado.Pendente p -> "Em'],
          ["case Aprovado a -> Optional", "case Resultado.Aprovado a -> Optional"],
          ["case Recusado r -> Optional", "case Resultado.Recusado r -> Optional"],
          ["case Pendente p -> Optional", "case Resultado.Pendente p -> Optional"],
        ],
      },
      {
        why: "situação desconhecida vira aprovado",
        swap: [
          [
            'default -> throw new IllegalStateException("situação desconhecida: " + situacao);',
            "default -> new Aprovado(detalhe, centavos);",
          ],
        ],
      },
      {
        why: "a exceção não diz o que veio",
        swap: [['"situação desconhecida: " + situacao', '"situação desconhecida"']],
      },
      {
        why: "aceita código em branco",
        swap: [["codigo == null || codigo.isBlank()", "codigo == null"]],
      },
      { why: "aceita valor zero", swap: [["centavos < 1", "centavos < 0"]] },
      { why: "recusa um centavo", swap: [["centavos < 1", "centavos <= 1"]] },
      { why: "aceita prazo zero", swap: [["horas < 1", "horas < 0"]] },
      {
        why: "o motivo ausente aparece como null",
        swap: [["motivo == null || motivo.isBlank()", "motivo != null && motivo.isBlank()"]],
      },
      { why: "24 horas viram dias", swap: [["p.horas() > 24", "p.horas() >= 24"]] },
      { why: "arredonda os dias para baixo", swap: [["(p.horas() + 23) / 24", "p.horas() / 24"]] },
      { why: "soma um dia sempre", swap: [["(p.horas() + 23) / 24", "(p.horas() / 24 + 1)"]] },
      {
        why: "recusado também tem código",
        swap: [
          ["case Recusado r -> Optional.empty();", "case Recusado r -> Optional.of(r.motivo());"],
        ],
      },
    ],
  },
};
