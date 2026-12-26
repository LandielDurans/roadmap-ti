import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "uma-betoneira-um-cliente": {
    accept: [
      // Guarda a situação em um campo à parte, sem deixar os dois discordarem.
      {
        answer: `class Equipamento {
    private final String codigo;
    private final int diaria;
    private boolean alugado = false;
    private String cliente;

    public Equipamento(String codigo, int diaria) {
        if (codigo == null) throw new IllegalArgumentException();
        if (codigo.trim().isEmpty()) throw new IllegalArgumentException();
        if (diaria < 1) throw new IllegalArgumentException();
        this.codigo = codigo;
        this.diaria = diaria;
    }

    public void aluga(String cliente) {
        if (alugado) throw new IllegalStateException("ocupado");
        alugado = true;
        this.cliente = cliente;
    }

    public void devolve() {
        if (!alugado) throw new IllegalStateException("livre");
        alugado = false;
        cliente = null;
    }

    public String cliente() { return cliente; }
    public boolean disponivel() { return !alugado; }
}
`,
      },
    ],
    reject: [
      {
        why: "aceita o segundo cliente",
        swap: [["if (!disponivel()) {", "if (cliente == null) {"]],
      },
      {
        why: "troca o cliente antes de recusar",
        swap: [
          [
            "        if (!disponivel()) {\n",
            "        boolean livre = disponivel();\n        String antes = this.cliente;\n        this.cliente = cliente;\n        if (!livre) {\n",
          ],
          [' já está com " + this.cliente', ' já está com " + antes'],
        ],
      },
      {
        why: "devolve em silêncio o que não saiu",
        swap: [
          [
            '        if (disponivel()) {\n            throw new IllegalStateException(codigo + " não está alugado");\n        }\n',
            "",
          ],
        ],
      },
      {
        why: "código null derruba com outra exceção",
        swap: [["codigo == null || codigo.isBlank()", "codigo.isBlank()"]],
      },
      { why: "aceita código só com espaços", swap: [["codigo.isBlank()", "codigo.isEmpty()"]] },
      { why: "aceita diária zero", swap: [["diaria <= 0", "diaria < 0"]] },
      {
        why: "usa a exceção errada na recusa",
        swap: [['IllegalStateException(codigo + " já', 'IllegalArgumentException(codigo + " já']],
      },
    ],
  },
  "duas-multas-um-caixa": {
    accept: [
      {
        answer: `class MultaFixa implements Multa {
    private final int valor;
    MultaFixa(int valor) { this.valor = valor; }
    public int calcula(int diaria, int dias) {
        if (dias == 0) return 0;
        return valor;
    }
}

class MultaPorDia implements Multa {
    private final int porcento;
    MultaPorDia(int porcento) { this.porcento = porcento; }
    public int calcula(int diaria, int dias) {
        return (int) ((long) dias * diaria * porcento / 100);
    }
}

class Caixa {
    private final Multa regra;
    Caixa(Multa regra) { this.regra = regra; }
    int total(int diaria, int dias, int atraso) {
        int aluguel = diaria * dias;
        int multa = regra.calcula(diaria, atraso);
        return aluguel + multa;
    }
}
`,
      },
    ],
    reject: [
      {
        why: "o caixa pergunta a classe da multa",
        swap: [
          [
            "        return diaria * dias + multa.calcula(diaria, atraso);",
            "        if (multa instanceof MultaFixa) return diaria * dias + multa.calcula(diaria, atraso);\n        if (multa instanceof MultaPorDia) return diaria * dias + multa.calcula(diaria, atraso);\n        return diaria * dias;",
          ],
        ],
      },
      { why: "a multa fixa cobra sem atraso", swap: [["diasDeAtraso > 0 ? valor : 0", "valor"]] },
      { why: "a multa fixa cresce com os dias", swap: [["? valor :", "? valor * diasDeAtraso :"]] },
      {
        why: "divide cedo demais",
        swap: [
          ["diaria * porcento * diasDeAtraso / 100", "diaria * porcento / 100 * diasDeAtraso"],
        ],
      },
      {
        why: "um campo static mistura as multas",
        swap: [
          ["    private final int valor;", "    private static int valor;"],
          ["this.valor = valor", "MultaFixa.valor = valor"],
        ],
      },
      { why: "o caixa esquece a multa", swap: [[" + multa.calcula(diaria, atraso)", ""]] },
      {
        why: "o caixa passa os dias do aluguel",
        swap: [["multa.calcula(diaria, atraso)", "multa.calcula(diaria, dias)"]],
      },
    ],
  },
  "multa-com-teto": {
    accept: [
      {
        answer: `class MultaComTeto implements Multa {
    private final Multa regra;
    private final int teto;

    MultaComTeto(Multa regra, int teto) {
        this.regra = regra;
        if (teto >= 0) this.teto = teto;
        else throw new IllegalArgumentException("teto");
    }

    public int calcula(int diaria, int dias) {
        int valor = regra.calcula(diaria, dias);
        if (valor > teto) return teto;
        return valor;
    }
}
`,
      },
      // Uma classe abstrata com um passo em aberto também cumpre o contrato.
      {
        answer: `abstract class MultaEmbrulhada implements Multa {
    protected final Multa original;
    MultaEmbrulhada(Multa original) { this.original = original; }
    abstract int ajusta(int valor);
    @Override
    public int calcula(int diaria, int dias) { return ajusta(original.calcula(diaria, dias)); }
}

class MultaComTeto extends MultaEmbrulhada {
    private final int teto;
    MultaComTeto(Multa original, int teto) {
        super(original);
        if (teto < 0) throw new IllegalArgumentException();
        this.teto = teto;
    }
    @Override
    int ajusta(int valor) { return Math.min(valor, teto); }
}
`,
      },
    ],
    reject: [
      {
        why: "refaz a conta em vez de repassar",
        swap: [["original.calcula(diaria, diasDeAtraso)", "300 * diasDeAtraso"]],
      },
      {
        why: "não aplica o teto",
        swap: [
          [
            "Math.min(original.calcula(diaria, diasDeAtraso), teto)",
            "original.calcula(diaria, diasDeAtraso)",
          ],
        ],
      },
      { why: "transforma o teto em piso", swap: [["Math.min", "Math.max"]] },
      {
        why: "troca a ordem dos parâmetros",
        swap: [
          ["original.calcula(diaria, diasDeAtraso)", "original.calcula(diasDeAtraso, diaria)"],
        ],
      },
      {
        why: "o teto é dividido por todos os objetos",
        swap: [["private final int teto;", "private static int teto;"]],
      },
      { why: "aceita teto negativo", swap: [["teto < 0", "teto < -1"]] },
      { why: "recusa teto zero", swap: [["teto < 0", "teto <= 0"]] },
    ],
  },
  "periodo-de-aluguel": {
    accept: [
      {
        answer: `class Periodo {
    private final int inicio, fim;

    Periodo(int inicio, int fim) {
        if (inicio > fim) throw new IllegalArgumentException("período invertido");
        this.inicio = inicio;
        this.fim = fim;
    }

    int dias() { return 1 + fim - inicio; }

    boolean conflita(Periodo outro) {
        boolean antes = fim < outro.inicio;
        boolean depois = inicio > outro.fim;
        return !antes && !depois;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (o == null || getClass() != o.getClass()) return false;
        Periodo p = (Periodo) o;
        return inicio == p.inicio && fim == p.fim;
    }

    @Override
    public int hashCode() { return 31 * inicio + fim; }

    @Override
    public String toString() { return "%d a %d".formatted(inicio, fim); }
}
`,
      },
      {
        answer: `record Periodo(int inicio, int fim) {
    Periodo {
        if (fim < inicio) throw new IllegalArgumentException();
    }
    int dias() { return fim - inicio + 1; }
    boolean conflita(Periodo outro) {
        return Math.max(inicio, outro.inicio) <= Math.min(fim, outro.fim);
    }
    @Override
    public String toString() { return inicio + " a " + fim; }
}
`,
      },
    ],
    reject: [
      { why: "esquece um dos extremos", swap: [["fim - inicio + 1", "fim - inicio"]] },
      { why: "aceita período invertido", swap: [["fim < inicio", "fim < 0"]] },
      { why: "recusa o período de um dia", swap: [["fim < inicio", "fim <= inicio"]] },
      {
        why: "o dia de troca não conta como conflito",
        swap: [
          [
            "inicio <= outro.fim && outro.inicio <= fim",
            "inicio < outro.fim && outro.inicio < fim",
          ],
        ],
      },
      {
        why: "não vê o período que contém o outro",
        swap: [
          [
            "inicio <= outro.fim && outro.inicio <= fim",
            "(inicio >= outro.inicio && inicio <= outro.fim) || (fim >= outro.inicio && fim <= outro.fim)",
          ],
        ],
      },
      {
        why: "compara só o início",
        swap: [[" && p.fim == fim", ""]],
      },
      {
        why: "equals sem hashCode",
        swap: [
          [
            "    @Override\n    public int hashCode() {\n        return Objects.hash(inicio, fim);\n    }\n\n",
            "",
          ],
        ],
      },
      {
        why: "equals não aceita null",
        swap: [
          [
            "        return outro instanceof Periodo p && p.inicio == inicio && p.fim == fim;",
            "        Periodo p = (Periodo) outro;\n        return p.inicio == inicio && p.fim == fim;",
          ],
        ],
      },
      {
        why: "sobrecarrega equals em vez de sobrescrever",
        swap: [
          [
            "    @Override\n    public boolean equals(Object outro) {\n        return outro instanceof Periodo p && p.inicio == inicio && p.fim == fim;\n    }\n\n    @Override\n    public int hashCode() {\n        return Objects.hash(inicio, fim);\n    }\n",
            "    boolean igual(Periodo p) {\n        return p.inicio == inicio && p.fim == fim;\n    }\n",
          ],
        ],
      },
    ],
  },
  "orcamento-que-nao-muda": {
    accept: [
      {
        answer: `import java.util.*;

class Orcamento {
    private final List<Integer> itens = new ArrayList<>();

    Orcamento(int[] itens) {
        for (int item : itens) this.itens.add(item);
    }

    int total() {
        int soma = 0;
        for (int item : itens) soma += item;
        return soma;
    }

    int[] itens() {
        int[] copia = new int[itens.size()];
        for (int i = 0; i < copia.length; i++) copia[i] = itens.get(i);
        return copia;
    }

    Orcamento com(int item) {
        Orcamento outro = new Orcamento(itens());
        outro.itens.add(item);
        return outro;
    }
}
`,
      },
      {
        swap: [
          [
            "        int[] novos = Arrays.copyOf(itens, itens.length + 1);\n",
            "        int[] novos = new int[itens.length + 1];\n        for (int i = 0; i < itens.length; i++) novos[i] = itens[i];\n",
          ],
        ],
      },
    ],
    reject: [
      {
        why: "guarda o array de quem chamou",
        swap: [["this.itens = itens.clone()", "this.itens = itens"]],
      },
      { why: "devolve o array de dentro", swap: [["return itens.clone()", "return itens"]] },
      {
        why: "o item novo substitui o último",
        swap: [
          ["Arrays.copyOf(itens, itens.length + 1)", "itens.clone()"],
          ["novos[itens.length] = item", "novos[itens.length - 1] = item"],
        ],
      },
      {
        why: "com() esquece o item",
        swap: [["        novos[itens.length] = item;\n", ""]],
      },
      {
        why: "com() altera o próprio orçamento",
        swap: [
          ["    private final int[] itens;", "    private int[] itens;"],
          ["        return new Orcamento(novos);", "        itens = novos;\n        return this;"],
        ],
      },
    ],
  },
  "a-locadora": {
    accept: [
      {
        answer: `class Cliente {
    private final String nome;
    private int saldo = 0;

    Cliente(String nome) { this.nome = nome; }

    int deve() { return -saldo; }
    boolean bloqueado() { return deve() != 0; }

    void cobra(int centavos) {
        if (centavos < 1) throw new IllegalArgumentException("cobrança");
        saldo = saldo - centavos;
    }

    void paga(int centavos) {
        if (centavos < 1 || centavos > deve()) throw new IllegalArgumentException("pagamento");
        saldo = saldo + centavos;
    }
}

class Aluguel {
    private final Cliente cliente;
    private final int diaria;
    private final Periodo periodo;
    private final Multa multa;
    private Integer devolvidoEm;

    Aluguel(Cliente cliente, int diaria, Periodo periodo, Multa multa) {
        this.cliente = cliente;
        this.diaria = diaria;
        this.periodo = periodo;
        this.multa = multa;
        if (cliente.bloqueado()) throw new IllegalStateException("bloqueado");
    }

    int devolve(int dia) {
        if (devolvidoEm != null) throw new IllegalStateException("já devolvido");
        if (periodo.inicio() > dia) throw new IllegalArgumentException("cedo demais");
        devolvidoEm = dia;
        cobraAtraso(dia);
        return periodo.dias() * diaria;
    }

    private void cobraAtraso(int dia) {
        if (dia <= periodo.fim()) return;
        int valor = multa.calcula(diaria, dia - periodo.fim());
        if (valor != 0) cliente.cobra(valor);
    }
}
`,
      },
    ],
    reject: [
      {
        why: "soma a multa ao preço",
        swap: [
          [
            "        int atraso = dia - periodo.fim();",
            "        int extra = 0;\n        int atraso = dia - periodo.fim();",
          ],
          ["                cliente.cobra(valor);", "                extra = valor;"],
          ["return diaria * periodo.dias();", "return diaria * periodo.dias() + extra;"],
        ],
      },
      {
        why: "cobra só os dias usados",
        swap: [
          [
            "return diaria * periodo.dias();",
            "return diaria * (Math.min(dia, periodo.fim()) - periodo.inicio() + 1);",
          ],
        ],
      },
      {
        why: "cobra multa de quem devolveu em dia",
        swap: [
          ["atraso > 0", "atraso >= 0"],
          ["multa.calcula(diaria, atraso)", "multa.calcula(diaria, atraso + 1)"],
        ],
      },
      {
        why: "multa zero derruba a devolução",
        swap: [["if (valor > 0) {", "if (valor >= 0) {"]],
      },
      {
        why: "aluga para quem deve",
        swap: [["if (cliente.bloqueado()) {", "if (cliente == null) {"]],
      },
      {
        why: "qualquer pagamento libera o cliente",
        swap: [
          ["    private int divida;", "    private int divida;\n    private boolean travado;"],
          ["return divida > 0;", "return travado;"],
          ["        divida += centavos;", "        divida += centavos;\n        travado = true;"],
          ["        divida -= centavos;", "        divida -= centavos;\n        travado = false;"],
        ],
      },
      {
        why: "aceita a segunda devolução",
        swap: [["        encerrado = true;\n", ""]],
      },
      {
        why: "marca como encerrado antes de conferir o dia",
        swap: [
          ["        encerrado = true;\n", ""],
          [
            "        if (dia < periodo.inicio()) {",
            "        encerrado = true;\n        if (dia < periodo.inicio()) {",
          ],
        ],
      },
      { why: "aceita devolver antes do início", swap: [["dia < periodo.inicio()", "dia < 0"]] },
      { why: "aceita valor zero", swap: [["centavos <= 0", "centavos < 0"]] },
      {
        why: "deixa pagar mais que a dívida",
        swap: [["centavos > divida", "centavos > divida + 100"]],
      },
      {
        why: "a dívida é da classe inteira",
        swap: [["private int divida;", "private static int divida;"]],
      },
    ],
  },
};
