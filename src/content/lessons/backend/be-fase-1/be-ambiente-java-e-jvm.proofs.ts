import type { LessonProofs } from "../../proofs";

const EDITA_HOME = "sed -i 's|^export JAVA_HOME=.*|export JAVA_HOME=/opt/jdk-25|' ~/.profile";

export const proofs: LessonProofs = {
  "o-que-o-javac-aponta": {
    accept: [
      {
        answer: `public class Main {
    public static void main(String[] args) {
        int pedidos = 3;
        System.out.print("Caixa aberto\\n");
        System.out.println("Pedidos: " + pedidos);
        System.out.println("Caixa fechado");
    }
}
`,
      },
      {
        answer: `void main() {
    IO.println("Caixa aberto");
    IO.println("Pedidos: 3");
    IO.println("Caixa fechado");
}
`,
      },
    ],
    reject: [
      {
        why: "apagou a linha que dava erro",
        swap: [['        System.out.println("Pedidos: 3");\n', ""]],
      },
      {
        why: "trocou uma letra da saída",
        swap: [['"Caixa aberto"', '"caixa aberto"']],
      },
      {
        why: "tudo na mesma linha",
        swap: [['System.out.println("Caixa aberto")', 'System.out.print("Caixa aberto")']],
      },
    ],
  },
  "saudacao-por-nome": {
    accept: [
      {
        answer: `public class Saudacao {
    public static void main(String[] args) {
        if (args.length == 0) {
            System.out.println("Informe pelo menos um nome.");
            return;
        }
        for (int i = 0; i < args.length; i++) {
            System.out.println("Olá, " + args[i] + "!");
        }
    }
}
`,
      },
      {
        answer: `public class Saudacao {
    static void cumprimenta(String nome) {
        System.out.print("Olá, " + nome + "!\\n");
    }

    public static void main(String[] args) {
        if (args.length > 0) {
            for (String quem : args) cumprimenta(quem);
        } else {
            System.out.println("Informe pelo menos um nome.");
        }
    }
}
`,
      },
    ],
    reject: [
      {
        why: "os nomes do exemplo foram escritos no programa",
        swap: [
          [
            `        for (String nome : args) {
            System.out.println("Olá, " + nome + "!");
        }
`,
            `        if (args.length > 0) {
            System.out.println("Olá, Ana!");
            System.out.println("Olá, Beto!");
        }
`,
          ],
        ],
      },
      {
        why: "cumprimenta só o primeiro",
        swap: [
          [
            `        for (String nome : args) {
            System.out.println("Olá, " + nome + "!");
        }
`,
            `        if (args.length > 0) System.out.println("Olá, " + args[0] + "!");
`,
          ],
        ],
      },
      {
        why: "sem nomes, termina calado",
        swap: [['System.out.println("Informe pelo menos um nome.");', ""]],
      },
      {
        why: "o aviso aparece mesmo com nomes",
        swap: [["args.length == 0", "args.length >= 0"]],
      },
      { why: "falta o ponto de exclamação", swap: [['nome + "!"', "nome"]] },
      {
        why: "todos os nomes numa linha só",
        swap: [['println("Olá, "', 'print("Olá, "']],
      },
    ],
  },
  "paginas-da-lista": {
    accept: [
      {
        answer: `static int paginas(int itens) {
    return (itens + 19) / 20;
}

static int naUltima(int itens) {
    return itens == 0 ? 0 : (itens - 1) % 20 + 1;
}
`,
      },
      {
        answer: `int paginas(int itens) {
    int paginas = 0;
    while (itens > 0) {
        paginas++;
        itens -= 20;
    }
    return paginas;
}

int naUltima(int itens) {
    while (itens > 20) {
        itens -= 20;
    }
    return itens;
}
`,
      },
    ],
    reject: [
      {
        why: "a divisão exata ganha uma página vazia",
        swap: [["if (itens % 20 > 0)", "if (itens >= 0)"]],
      },
      {
        why: "lista vazia ganha uma página",
        swap: [["if (itens % 20 > 0)", "if (itens % 20 > 0 || itens == 0)"]],
      },
      {
        why: "a página cheia aparece com 0 produtos",
        swap: [["resto == 0 && itens > 0", "resto < 0"]],
      },
      {
        why: "lista vazia aparece com 20 produtos na última",
        swap: [["resto == 0 && itens > 0", "resto == 0"]],
      },
      {
        why: "só serve para o exemplo do enunciado",
        answer: `static int paginas(int itens) {
    return itens == 0 ? 0 : 3;
}

static int naUltima(int itens) {
    return itens == 0 ? 0 : 1;
}
`,
      },
    ],
  },
  "o-total-que-nao-fecha": {
    accept: [
      {
        answer: `static int total(int[] pedidos, int frete) {
    int total = 0;
    for (int valor : pedidos) {
        total += valor;
    }
    if (pedidos.length > 0) {
        total += frete;
    }
    return total;
}
`,
      },
      {
        answer: `static int total(int[] pedidos, int frete) {
    int total = 0;
    for (int i = 0; i < pedidos.length; i++) {
        total += pedidos[i];
        if (i == 0) total += frete;
    }
    return total;
}
`,
      },
    ],
    reject: [
      { why: "o primeiro pedido continua de fora", swap: [["int i = 0", "int i = 1"]] },
      {
        why: "o frete entra em cada pedido",
        swap: [
          ["int total = frete;", "int total = 0;"],
          ["total += pedidos[i];", "total += pedidos[i] + frete;"],
        ],
      },
      { why: "o frete não entra", swap: [["int total = frete;", "int total = 0;"]] },
      {
        why: "lista vazia paga frete",
        swap: [
          [
            `    if (pedidos.length == 0) {
        return 0;
    }
`,
            "",
          ],
        ],
      },
      {
        why: "decide o frete pela soma, e o pedido de valor 0 sai sem pagar",
        answer: `static int total(int[] pedidos, int frete) {
    int total = 0;
    for (int valor : pedidos) {
        total += valor;
    }
    return total == 0 ? 0 : total + frete;
}
`,
      },
      {
        why: "a resposta do exemplo foi escrita no método",
        swap: [["return total;", "return pedidos.length == 3 ? 9300 : frete;"]],
      },
    ],
  },
  "o-java-do-servidor": {
    accept: [
      // Acrescenta no fim do arquivo, sem apagar as linhas antigas.
      {
        answer: [
          "echo 'export JAVA_HOME=/opt/jdk-25' >> ~/.profile",
          "echo 'export PATH=$JAVA_HOME/bin:$PATH' >> ~/.profile",
        ],
      },
      // No .bashrc, que a sessão nova também lê.
      {
        answer: [
          "echo 'export JAVA_HOME=/opt/jdk-25/' >> ~/.bashrc",
          "echo 'export PATH=/opt/jdk-25/bin:$PATH' >> ~/.bashrc",
        ],
      },
      {
        answer: [
          `cat > ~/.profile <<'FIM'
export JAVA_HOME=/opt/jdk-25
export PATH="$JAVA_HOME/bin:$PATH"
FIM`,
        ],
      },
    ],
    reject: [
      {
        why: "vale só no terminal aberto, e a sessão nova volta ao que era",
        answer: ["export JAVA_HOME=/opt/jdk-25", "export PATH=$JAVA_HOME/bin:$PATH"],
      },
      {
        why: "o JDK novo entrou no fim do PATH, e o java antigo continua na frente",
        answer: [EDITA_HOME, "echo 'export PATH=$PATH:$JAVA_HOME/bin' >> ~/.profile"],
      },
      {
        why: "o PATH foi corrigido, e o JAVA_HOME continua com /bin a mais",
        answer: ["sed -i 's|/opt/jre-21/bin|/opt/jdk-25/bin|' ~/.profile"],
      },
      { why: "só o JAVA_HOME foi corrigido", answer: [EDITA_HOME] },
      {
        why: "apagou o jre-21, e o sistema de notas parou",
        answer: [
          EDITA_HOME,
          "sed -i 's|^export PATH=.*|export PATH=$JAVA_HOME/bin:$PATH|' ~/.profile",
          "sudo rm -rf /opt/jre-21",
        ],
      },
      {
        why: "pôs um link para o 25 no lugar do jre-21, e o sistema de notas trocou de versão",
        answer: [
          EDITA_HOME,
          "sed -i 's|^export PATH=.*|export PATH=$JAVA_HOME/bin:$PATH|' ~/.profile",
          "sudo rm -rf /opt/jre-21",
          "sudo ln -s /opt/jdk-25 /opt/jre-21",
        ],
      },
      {
        why: "forçou o caminho dentro do iniciar.sh e deixou a conta como estava",
        answer: ["sudo sed -i 's|\\$JAVA_HOME|/opt/jdk-25|' /srv/pedidos/iniciar.sh"],
      },
    ],
  },
};
