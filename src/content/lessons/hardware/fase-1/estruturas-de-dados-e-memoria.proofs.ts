import type { LessonProofs } from "../../proofs";

const FILA = `#include <stdbool.h>
#include <stdint.h>

#define RB_TAM 8

typedef struct {
    uint8_t dados[RB_TAM];
    uint32_t entrou;
    uint32_t saiu;
} Fila;
`;

export const proofs: LessonProofs = {
  "quando-o-relogio-da-a-volta": {
    accept: [{ answer: "49,7" }, { answer: "49.71 dias" }, { answer: "49,71027" }],
    reject: [
      { why: "usou o máximo com sinal", answer: "24,9" },
      { why: "contou centésimos em vez de milissegundos", answer: "497,1" },
      { why: "não pôs a casa decimal pedida", answer: "50" },
      { why: "respondeu em horas", answer: "1193" },
    ],
  },
  "a-maior-onda-de-calor": {
    accept: [
      // Compara dentro do `if`: só há recorde quando a onda cresce.
      {
        answer: `int maior_sequencia(const int *v, int n, int limite) {
    int atual = 0, maior = 0;
    for (int i = 0; i < n; i++) {
        if (v[i] > limite) {
            atual++;
            if (atual > maior) maior = atual;
        } else atual = 0;
    }
    return maior;
}
`,
      },
      // Mantém a comparação na queda e repete depois do laço.
      {
        answer: `int maior_sequencia(const int *v, int n, int limite) {
    int atual = 0;
    int maior = 0;
    for (int i = 0; i < n; i++) {
        if (v[i] > limite) {
            atual++;
        } else {
            if (atual > maior) {
                maior = atual;
            }
            atual = 0;
        }
    }
    if (atual > maior) {
        maior = atual;
    }
    return maior;
}
`,
      },
    ],
    reject: [
      { why: "não zera a onda: soma todas", swap: [["atual = 0;\n        }\n", "}\n"]] },
      {
        why: "esquece a onda que acaba no fim da lista",
        swap: [
          [
            "atual = 0;\n        }\n        if (atual > maior) {\n            maior = atual;\n        }",
            "if (atual > maior) maior = atual;\n            atual = 0;\n        }",
          ],
        ],
      },
      { why: "igual ao limite contou", swap: [["v[i] > limite", "v[i] >= limite"]] },
      { why: "olha um item além do fim", swap: [["i < n", "i <= n"]] },
      { why: "pula a primeira leitura", swap: [["int i = 0", "int i = 1"]] },
    ],
  },
  "o-quadro-do-medidor": {
    accept: [
      {
        answer: `#include <stdint.h>

int tampa_aberta(const uint8_t *q) {
    return (q[0] & (1u << 3)) != 0;
}

uint32_t pulsos(const uint8_t *q) {
    uint32_t total = 0;
    for (int i = 4; i >= 1; i--) {
        total = total * 256 + q[i];
    }
    return total;
}

int16_t corrente(const uint8_t *q) {
    uint16_t cru = (uint16_t)(q[5] * 256 + q[6]);
    return cru >= 32768 ? (int16_t)(cru - 65536) : (int16_t)cru;
}
`,
      },
      { swap: [["(q[0] >> 3) & 1", "q[0] & 8 ? 1 : 0"]] },
    ],
    reject: [
      { why: "a tampa devolve 8, e não 1", swap: [["(q[0] >> 3) & 1", "q[0] & 8"]] },
      { why: "a tampa olha se há qualquer bit", swap: [["(q[0] >> 3) & 1", "q[0] != 0"]] },
      { why: "não apaga os bits acima do 3", swap: [["(q[0] >> 3) & 1", "q[0] >> 3"]] },
      {
        why: "pulsos na ordem contrária",
        swap: [
          ["(uint32_t)q[1]\n", "(uint32_t)q[4]\n"],
          ["(uint32_t)q[4] << 24", "(uint32_t)q[1] << 24"],
          ["(uint32_t)q[2] << 8", "(uint32_t)q[3] << 8 "],
          ["(uint32_t)q[3] << 16", "(uint32_t)q[2] << 16"],
        ],
      },
      { why: "junta só dois bytes dos pulsos", swap: [["(uint32_t)q[4] << 24", "0"]] },
      { why: "empurra sem converter", swap: [["(uint32_t)q[4] << 24", "q[4] << 24"]] },
      {
        why: "corrente na ordem dos pulsos",
        swap: [["(q[5] << 8) | q[6]", "(q[6] << 8) | q[5]"]],
      },
      {
        why: "corrente sem sinal",
        swap: [
          ["int16_t corrente", "uint16_t corrente"],
          ["(int16_t)((q[5]", "(uint16_t)((q[5]"],
        ],
      },
    ],
  },
  "o-hidrometro-que-parou": {
    accept: [{ answer: "16777216\ndiferente" }, { answer: "16.777.216\ndiferente\n" }],
    reject: [
      { why: "somou como inteiro", answer: "16777220\ndiferente" },
      { why: "achou que dez décimos fecham 1", answer: "16777216\nigual" },
      { why: "achou que nada soma", answer: "16777210\ndiferente" },
    ],
  },
  "o-maior-pedido-que-cabe": {
    accept: [{ answer: "1096" }, { answer: "1.096 bytes" }],
    reject: [
      { why: "somou os dois buracos", answer: "2096" },
      { why: "esqueceu a sobra do fim", answer: "1000" },
      { why: "olhou só a sobra", answer: "96" },
    ],
  },
  "os-dois-lacos-escondidos": {
    accept: [{ answer: ["14", "3"] }],
    reject: [
      { why: "não viu o `strcat`", answer: ["3"] },
      { why: "marcou o `for` do relatório, que só conta até n", answer: ["3", "13"] },
      { why: "acusou a soma, que olha cada item uma vez", answer: ["3", "14", "21"] },
    ],
  },
  "a-faixa-da-calibracao": {
    accept: [
      // Limites inclusivos e resposta guardada pelo caminho.
      {
        answer: `int faixa(int n, int x) {
    int a = 0, b = n - 1, resp = -1;
    while (a <= b) {
        int m = (a + b) / 2;
        if (le(m) <= x) { resp = m; a = m + 1; }
        else b = m - 1;
    }
    return resp;
}
`,
      },
      // Recursiva.
      {
        answer: `static int procura(int a, int b, int x) {
    if (a == b) return a - 1;
    int m = a + (b - a) / 2;
    return le(m) <= x ? procura(m + 1, b, x) : procura(a, m, x);
}
int faixa(int n, int x) { return procura(0, n, x); }
`,
      },
    ],
    reject: [
      {
        why: "linear, parando cedo: certa e lenta",
        answer: `int faixa(int n, int x) {
    int i = 0;
    while (i < n && le(i) <= x) i++;
    return i - 1;
}
`,
      },
      {
        why: "para no primeiro igual que achar",
        swap: [
          [
            "if (le(meio) <= x)",
            "int y = le(meio);\n        if (y == x) return meio;\n        if (y <= x)",
          ],
        ],
      },
      { why: "igual fica de fora", swap: [["le(meio) <= x", "le(meio) < x"]] },
      {
        why: "faz conta com o valor, que só serve para a tabela de dez em dez",
        answer: `int faixa(int n, int x) {
    if (n == 1000) return x < 0 ? -1 : x > 9990 ? 999 : x / 10;
    int i = 0;
    while (i < n && le(i) <= x) i++;
    return i - 1;
}
`,
      },
      { why: "devolve o primeiro maior", swap: [["return ini - 1", "return ini"]] },
      {
        why: "devolve 0 quando todos são maiores",
        swap: [["return ini - 1", "return ini > 0 ? ini - 1 : 0"]],
      },
      { why: "lê a posição n", swap: [["int fim = n;", "int fim = n + 1;"]] },
    ],
  },
  "a-fila-da-serial": {
    accept: [
      // Resto da divisão no lugar da máscara, e sem chamar rb_count.
      {
        answer: `${FILA}
uint32_t rb_count(const Fila *f) { return f->entrou - f->saiu; }

bool rb_push(Fila *f, uint8_t b) {
    if (f->entrou - f->saiu >= 8u) return false;
    f->dados[f->entrou++ % 8] = b;
    return true;
}

bool rb_pop(Fila *f, uint8_t *b) {
    if (f->entrou == f->saiu) return false;
    *b = f->dados[f->saiu++ % 8];
    return true;
}
`,
      },
    ],
    reject: [
      {
        why: "a máscara foi para o contador, e a fila cheia parece vazia",
        swap: [
          ["f->entrou++;", "f->entrou = (f->entrou + 1) & (RB_TAM - 1);"],
          ["f->saiu++;", "f->saiu = (f->saiu + 1) & (RB_TAM - 1);"],
        ],
      },
      {
        why: "conta numa variável global, que duas filas dividiriam",
        answer: `#include <stdbool.h>
#include <stdint.h>
#define RB_TAM 8
typedef struct {
    uint8_t dados[RB_TAM];
    uint32_t entrou;
    uint32_t saiu;
} Fila;
static uint32_t n;
uint32_t rb_count(const Fila *f) { return n; }
bool rb_push(Fila *f, uint8_t b) {
    if (n == 8) return false;
    f->dados[f->entrou % 8] = b;
    f->entrou++;
    n++;
    return true;
}
bool rb_pop(Fila *f, uint8_t *b) {
    if (n == 0) return false;
    *b = f->dados[f->saiu % 8];
    f->saiu++;
    n--;
    return true;
}
`,
      },
      {
        why: "põe um campo a mais para contar",
        answer: `#include <stdbool.h>
#include <stdint.h>
#define RB_TAM 8
typedef struct {
    uint8_t dados[RB_TAM];
    uint32_t entrou;
    uint32_t saiu;
    uint32_t n;
} Fila;
uint32_t rb_count(const Fila *f) { return f->n; }
bool rb_push(Fila *f, uint8_t b) {
    if (f->n == 8) return false;
    f->dados[f->entrou % 8] = b;
    f->entrou++;
    f->n++;
    return true;
}
bool rb_pop(Fila *f, uint8_t *b) {
    if (f->n == 0) return false;
    *b = f->dados[f->saiu % 8];
    f->saiu++;
    f->n--;
    return true;
}
`,
      },
      { why: "guarda só 7", swap: [["rb_count(f) == RB_TAM", "rb_count(f) == RB_TAM - 1"]] },
      { why: "não confere se está cheia", swap: [["rb_count(f) == RB_TAM", "false"]] },
      { why: "não confere se está vazia", swap: [["rb_count(f) == 0", "false"]] },
      {
        why: "zera `*b` quando está vazia",
        swap: [["if (rb_count(f) == 0) {", "if (rb_count(f) == 0) {\n        *b = 0;"]],
      },
      {
        why: "grava antes de recusar e estraga o mais antigo",
        swap: [
          [
            "if (rb_count(f) == RB_TAM) {",
            "f->dados[f->entrou & (RB_TAM - 1)] = b;\n    if (rb_count(f) == RB_TAM) {",
          ],
        ],
      },
      {
        why: "compara com menor, e quebra quando o contador enche",
        swap: [
          ["return f->entrou - f->saiu;", "return f->entrou < f->saiu ? 0 : f->entrou - f->saiu;"],
        ],
      },
      {
        why: "pilha: devolve o último que entrou",
        swap: [
          ["f->dados[f->saiu & (RB_TAM - 1)]", "f->dados[(f->entrou - 1) & (RB_TAM - 1)]"],
          ["f->saiu++;", "f->entrou--;"],
        ],
      },
    ],
  },
};
