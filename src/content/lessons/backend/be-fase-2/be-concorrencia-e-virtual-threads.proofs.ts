import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "a-ordem-que-quebra": {
    accept: [
      {
        // B inteiro antes de A gravar, e B sai na frente
        answer: `static List<String> ordem() {
    return List.of("B lê", "A lê", "B confere", "B grava", "A confere", "A grava");
}
`,
      },
      {
        // B entra e termina no meio de A
        answer: `static List<String> ordem() {
    return Arrays.asList("A lê", "B lê", "B confere", "B grava", "A confere", "A grava");
}
`,
      },
    ],
    reject: [
      {
        why: "um saque termina antes de o outro ler",
        answer: `static List<String> ordem() {
    return List.of("B lê", "B confere", "B grava", "A lê", "A confere", "A grava");
}
`,
      },
      {
        why: "B só lê depois que A gravou",
        answer: `static List<String> ordem() {
    return List.of("A lê", "A confere", "A grava", "B lê", "B confere", "B grava");
}
`,
      },
      {
        why: "muda a sequência dentro do saque B",
        answer: `static List<String> ordem() {
    return List.of("A lê", "A confere", "B confere", "B lê", "A grava", "B grava");
}
`,
      },
      {
        why: "deixa um passo de fora",
        answer: `static List<String> ordem() {
    return List.of("A lê", "B lê", "A confere", "B confere", "A grava");
}
`,
      },
    ],
  },
  "o-saque-sem-trava": {
    accept: [
      {
        // do/while com a troca na condição
        answer: `static boolean saca(Celula saldo, int valor) {
    int atual;
    do {
        atual = saldo.le();
        if (atual - valor < 0) return false;
    } while (!saldo.troca(atual, atual - valor));
    return true;
}
`,
      },
      {
        // recursão
        answer: `static boolean saca(Celula saldo, int valor) {
    int visto = saldo.le();
    return visto >= valor && (saldo.troca(visto, visto - valor) || saca(saldo, valor));
}
`,
      },
    ],
    reject: [
      {
        why: "tenta uma vez só e desiste",
        answer: `static boolean saca(Celula saldo, int valor) {
    int atual = saldo.le();
    return atual >= valor && saldo.troca(atual, atual - valor);
}
`,
      },
      {
        why: "repete a troca com o valor velho",
        answer: `static boolean saca(Celula saldo, int valor) {
    int atual = saldo.le();
    if (atual < valor) return false;
    while (!saldo.troca(atual, atual - valor)) { }
    return true;
}
`,
      },
      {
        why: "lê de novo, mas não confere de novo, e o saldo fica negativo",
        answer: `static boolean saca(Celula saldo, int valor) {
    int atual = saldo.le();
    if (atual < valor) return false;
    while (!saldo.troca(atual, atual - valor)) atual = saldo.le();
    return true;
}
`,
      },
      {
        why: "tenta duas vezes, e a terceira mexida escapa",
        answer: `static boolean saca(Celula saldo, int valor) {
    for (int i = 0; i < 2; i++) {
        int atual = saldo.le();
        if (atual < valor) return false;
        if (saldo.troca(atual, atual - valor)) return true;
    }
    return false;
}
`,
      },
      {
        why: "desiste depois de cinco tentativas, com saldo disponível",
        answer: `static boolean saca(Celula saldo, int valor) {
    for (int i = 0; i < 5; i++) {
        int atual = saldo.le();
        if (atual < valor) return false;
        if (saldo.troca(atual, atual - valor)) return true;
    }
    return false;
}
`,
      },
      {
        why: "não deixa sacar o último centavo",
        swap: [["atual < valor", "atual <= valor"]],
      },
    ],
  },
  "transfira-sem-travar": {
    accept: [
      {
        // Math.min e um finally só, que solta o que foi pego
        answer: `static void transfere(Conta de, Conta para, int valor) {
    List<Conta> contas = new ArrayList<>(List.of(de, para));
    contas.sort(Comparator.comparingInt(c -> c.numero));
    contas.forEach(c -> c.trava.lock());
    try {
        if (de.saldo() < valor) throw new IllegalStateException("sem saldo");
        de.soma(-valor);
        para.soma(valor);
    } finally {
        contas.forEach(c -> c.trava.unlock());
    }
}
`,
      },
      {
        // dois caminhos escritos por extenso
        answer: `static void transfere(Conta de, Conta para, int valor) {
    if (de.numero < para.numero) { de.trava.lock(); para.trava.lock(); }
    else { para.trava.lock(); de.trava.lock(); }
    try {
        int saldo = de.saldo();
        if (valor > saldo) throw new IllegalStateException();
        de.soma(-valor);
        para.soma(valor);
    } finally {
        de.trava.unlock();
        para.trava.unlock();
    }
}
`,
      },
    ],
    reject: [
      {
        why: "a ordem depende de quem paga",
        swap: [["de.numero < para.numero ? de : para", "de"]],
      },
      {
        why: "pega a de maior número primeiro",
        swap: [["de.numero < para.numero", "de.numero > para.numero"]],
      },
      {
        why: "não solta as travas quando falta saldo",
        answer: `static void transfere(Conta de, Conta para, int valor) {
    Conta primeira = de.numero < para.numero ? de : para;
    Conta segunda = primeira == de ? para : de;
    primeira.trava.lock();
    segunda.trava.lock();
    if (de.saldo() < valor) throw new IllegalStateException("saldo insuficiente");
    de.soma(-valor);
    para.soma(valor);
    segunda.trava.unlock();
    primeira.trava.unlock();
}
`,
      },
      {
        why: "sem saldo, sai calado em vez de lançar",
        swap: [['throw new IllegalStateException("saldo insuficiente");', "return;"]],
      },
      {
        why: "credita antes de conferir",
        swap: [
          [
            "            if (de.saldo() < valor) {",
            "            para.soma(valor);\n            if (de.saldo() < valor) {",
          ],
          [
            "            de.soma(-valor);\n            para.soma(valor);",
            "            de.soma(-valor);",
          ],
        ],
      },
      {
        why: "trava só a conta que paga",
        answer: `static void transfere(Conta de, Conta para, int valor) {
    de.trava.lock();
    try {
        if (de.saldo() < valor) throw new IllegalStateException("saldo insuficiente");
        de.soma(-valor);
        para.soma(valor);
    } finally {
        de.trava.unlock();
    }
}
`,
      },
    ],
  },
  "quanto-tempo-o-pool-leva": {
    accept: [{ answer: "15" }, { answer: "15,0" }, { answer: "15 s" }],
    reject: [
      { why: "multiplica tudo, como se houvesse uma thread só", answer: "600" },
      { why: "acha que tudo espera junto", answer: "0,2" },
      { why: "responde o número de rodadas", answer: "75" },
      { why: "responde em milissegundos", answer: "15000" },
    ],
  },
  "a-pagina-em-fila": {
    accept: [{ answer: ["9", "7"] }],
    reject: [
      { why: "acusa os join do fim, que estão certos", answer: ["7", "16"] },
      { why: "acusa o tempo limite", answer: ["8", "9"] },
      { why: "não vê a falta do executor", answer: ["9"] },
    ],
  },
  "vinte-vagas-no-parceiro": {
    accept: [
      { answer: [" 20 ", "acquire", "release", "newVirtualThreadPerTaskExecutor"] },
      { answer: ["20", "acquire()", "release()", "newVirtualThreadPerTaskExecutor()"] },
    ],
    reject: [
      {
        why: "limita as threads em vez do parceiro",
        answer: ["20", "acquire", "release", "newFixedThreadPool"],
      },
      {
        why: "tenta pegar a vaga e segue mesmo sem ela",
        answer: ["20", "tryAcquire", "release", "newVirtualThreadPerTaskExecutor"],
      },
      {
        why: "uma vaga só",
        answer: ["1", "acquire", "release", "newVirtualThreadPerTaskExecutor"],
      },
    ],
  },
  "o-despejo-das-tres-da-manha": {
    accept: [{ answer: ["24", "23", "5", "4"] }],
    reject: [
      { why: "inclui quem só está na fila", answer: ["4", "5", "11", "23", "24"] },
      { why: "marca só as esperas", answer: ["4", "23"] },
      { why: "troca pix-2 pela thread do extrato", answer: ["4", "5", "11"] },
      { why: "marca os estados em vez das travas", answer: ["2", "21"] },
    ],
  },
};
