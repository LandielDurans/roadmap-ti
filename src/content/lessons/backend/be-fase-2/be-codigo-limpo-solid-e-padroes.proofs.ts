import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "os-comentarios-que-sobram": {
    accept: [{ answer: ["14", "2", "11"] }],
    reject: [
      { why: "apaga um motivo que o código não diz", answer: ["2", "11", "18"] },
      { why: "não percebe o comentário que mente", answer: ["2", "14"] },
      { why: "apaga também o motivo do arredondamento", answer: ["2", "11", "14", "18"] },
    ],
  },
  "inverta-o-import": {
    accept: [{ answer: [" interface ", "Pagamentos", "vendas", "implements"] }],
    reject: [
      {
        why: "o Caixa guarda o tipo do detalhe",
        answer: ["interface", "PagamentosPorHttp", "vendas", "implements"],
      },
      {
        why: "o contrato mora na infraestrutura",
        answer: ["interface", "Pagamentos", "infra", "implements"],
      },
      {
        why: "herda de classe em vez de implementar o contrato",
        answer: ["class", "Pagamentos", "vendas", "extends"],
      },
    ],
  },
  "monte-o-email": {
    accept: [
      {
        // mantém o texto padrão no campo e anota se alguém chamou assunto
        swap: [
          [
            "        private String assunto;\n",
            "        private String assunto = SEM_ASSUNTO;\n        private boolean temAssunto;\n",
          ],
          ["this.assunto = texto;", "this.assunto = texto; temAssunto = true;"],
          ["urgente && assunto == null", "urgente && !temAssunto"],
          ["assunto == null ? SEM_ASSUNTO : assunto", "assunto"],
          ["List.copyOf(anexos)", "new ArrayList<>(anexos)"],
        ],
      },
      {
        // cada passo devolve um Builder novo, sem alterar o anterior
        answer: `import java.util.*;

record Email(String para, String assunto, boolean urgente, List<String> anexos) {
    static Builder para(String endereco) {
        return new Builder(endereco, null, false, List.of());
    }

    record Builder(String para, String titulo, boolean pressa, List<String> arquivos) {
        Builder assunto(String texto) { return new Builder(para, texto, pressa, arquivos); }

        Builder urgente() { return new Builder(para, titulo, true, arquivos); }

        Builder anexa(String arquivo) {
            List<String> todos = new ArrayList<>(arquivos);
            todos.add(arquivo);
            return new Builder(para, titulo, pressa, todos);
        }

        Email monta() {
            if (pressa && titulo == null) throw new IllegalStateException();
            return new Email(para, Objects.requireNonNullElse(titulo, "(sem assunto)"), pressa, arquivos);
        }
    }
}
`,
      },
    ],
    reject: [
      {
        why: "o e-mail pronto divide a lista com o Builder",
        swap: [["List.copyOf(anexos)", "anexos"]],
      },
      {
        why: "a lista só parece protegida: a visão acompanha o Builder",
        swap: [["List.copyOf(anexos)", "Collections.unmodifiableList(anexos)"]],
      },
      {
        why: "não recusa urgente sem assunto",
        swap: [["urgente && assunto == null", "false"]],
      },
      {
        why: "recusa cedo demais, antes de o assunto chegar",
        swap: [
          [
            "            this.urgente = true;\n",
            '            if (assunto == null) throw new IllegalStateException("sem assunto");\n            this.urgente = true;\n',
          ],
        ],
      },
      {
        why: "recusa qualquer e-mail sem assunto",
        swap: [["urgente && assunto == null", "assunto == null"]],
      },
      {
        why: "guarda só o último anexo",
        swap: [["anexos.add(arquivo);", "anexos.clear(); anexos.add(arquivo);"]],
      },
      {
        why: "devolve um Builder novo e perde o que já foi preenchido",
        swap: [
          [
            "            this.assunto = texto;\n            return this;",
            "            Builder outro = new Builder(para);\n            outro.assunto = texto;\n            return outro;",
          ],
        ],
      },
    ],
  },
  "monte-a-cadeia": {
    accept: [
      {
        // recursão: o primeiro filtro chama a cadeia do resto
        answer: `static Destino monta(List<Filtro> filtros, Destino destino) {
    if (filtros.isEmpty()) return destino;
    Filtro primeiro = filtros.get(0);
    Destino resto = monta(filtros.subList(1, filtros.size()), destino);
    return pedido -> primeiro.passa(pedido, resto);
}
`,
      },
      {
        // índice para trás, classe no lugar da lambda
        answer: `static class Elo implements Destino {
    final Filtro filtro;
    final Destino proximo;
    Elo(Filtro filtro, Destino proximo) { this.filtro = filtro; this.proximo = proximo; }
    public String atende(String pedido) { return filtro.passa(pedido, proximo); }
}

static Destino monta(List<Filtro> filtros, Destino destino) {
    Destino atual = destino;
    for (int i = filtros.size() - 1; i >= 0; i--) atual = new Elo(filtros.get(i), atual);
    return atual;
}
`,
      },
    ],
    reject: [
      {
        why: "embrulha do começo e inverte a ordem",
        swap: [["filtros.reversed()", "filtros"]],
      },
      {
        why: "não monta cadeia: vai direto ao destino",
        swap: [["    return cadeia;", "    return destino;"]],
      },
      {
        why: "todo filtro chama o destino, e só o último embrulho vale",
        swap: [["Destino proximo = cadeia;", "Destino proximo = destino;"]],
      },
      {
        why: "guarda a posição e só atende um pedido",
        answer: `static Destino monta(List<Filtro> filtros, Destino destino) {
    Iterator<Filtro> fila = filtros.iterator();
    return new Destino() {
        public String atende(String pedido) {
            return fila.hasNext() ? fila.next().passa(pedido, this) : destino.atende(pedido);
        }
    };
}
`,
      },
      {
        why: "chama o destino mesmo quando o filtro já respondeu",
        answer: `static Destino monta(List<Filtro> filtros, Destino destino) {
    return pedido -> {
        for (Filtro f : filtros) f.passa(pedido, p -> p);
        return destino.atende(pedido);
    };
}
`,
      },
    ],
  },
  "quantas-transacoes-abriu": {
    accept: [{ answer: "1\n" }],
    reject: [
      { why: "conta as chamadas internas", answer: "3" },
      { why: "acha que nenhuma passa pela frente", answer: "0" },
      { why: "conta só as internas", answer: "2" },
    ],
  },
  "a-forma-nova-em-um-arquivo": {
    accept: [
      {
        // uma delas anônima
        swap: [
          [
            "new Boleto(), new Cartao()",
            'new Boleto(), new Cartao() { public String naNota() { return "Cartão de crédito"; } }',
          ],
        ],
      },
      {
        // procura na lista com stream, formas em record
        answer: `record Simples(String codigo, int porCento, int fixo, int dias, int meses, String naNota) implements Forma {
    public int taxa(int centavos) { return centavos * porCento / 100 + fixo; }
    public LocalDate recebeEm(LocalDate venda) { return venda.plusDays(dias).plusMonths(meses); }
}

static List<Forma> formas() {
    return List.of(
            new Simples("cartao", 4, 40, 0, 1, "Cartão de crédito"),
            new Simples("pix", 1, 0, 0, 0, "Pix"),
            new Simples("boleto", 0, 250, 2, 0, "Boleto bancário"));
}

static class Caixa {
    private final List<Forma> formas;

    Caixa(List<Forma> formas) { this.formas = List.copyOf(formas); }

    private Optional<Forma> busca(String codigo) {
        return formas.stream().filter(f -> f.codigo().equals(codigo)).findFirst();
    }

    private Forma exige(String codigo) {
        return busca(codigo).orElseThrow(() -> new IllegalArgumentException("forma desconhecida: " + codigo));
    }

    int taxa(String codigo, int centavos) { return exige(codigo).taxa(centavos); }

    LocalDate recebeEm(String codigo, LocalDate venda) { return exige(codigo).recebeEm(venda); }

    String naNota(String codigo) { return busca(codigo).map(Forma::naNota).orElse("Outros"); }
}
`,
      },
    ],
    reject: [
      {
        why: "a nota de um código desconhecido passa a lançar exceção",
        swap: [
          [
            '        Forma forma = porCodigo.get(codigo);\n        return forma == null ? "Outros" : forma.naNota();',
            "        return exige(codigo).naNota();",
          ],
        ],
      },
      {
        why: "código desconhecido vira NullPointerException",
        swap: [
          [
            '        if (forma == null) throw new IllegalArgumentException("forma desconhecida: " + codigo);\n',
            "",
          ],
        ],
      },
      {
        why: "muda o texto da exceção",
        swap: [["forma desconhecida: ", "forma inválida: "]],
      },
      {
        why: "troca um mês por 30 dias",
        swap: [["venda.plusMonths(1)", "venda.plusDays(30)"]],
      },
      {
        why: "aproveita para deixar a taxa do boleto proporcional",
        swap: [["return 250;", "return centavos == 0 ? 0 : 250;"]],
      },
      {
        why: "o Caixa ignora a lista que recebeu",
        swap: [
          ["for (Forma forma : formas) porCodigo", "for (Forma forma : Main.formas()) porCodigo"],
        ],
      },
      {
        why: "o Caixa soma as formas antigas à lista recebida",
        swap: [
          [
            "        for (Forma forma : formas) porCodigo.put(forma.codigo(), forma);",
            "        for (Forma forma : Main.formas()) porCodigo.put(forma.codigo(), forma);\n        for (Forma forma : formas) porCodigo.put(forma.codigo(), forma);",
          ],
        ],
      },
      {
        why: "esquece de entregar o cartão em formas()",
        swap: [["new Boleto(), new Cartao()", "new Boleto()"]],
      },
    ],
  },
};
