import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "desmonta-um-addi": {
    accept: [
      // Sobe o campo até o topo e desce de volta, sem máscara.
      {
        answer: `#include <stdint.h>

typedef struct {
    uint32_t destino, origem;
    int32_t constante;
} Addi;

Addi separa(uint32_t i) {
    int32_t k = (int32_t)(i >> 20);
    if (k > 2047) {
        k -= 4096;
    }
    return (Addi){i << 20 >> 27, i << 12 >> 27, k};
}
`,
      },
    ],
    reject: [
      {
        why: "o destino leva os campos vizinhos",
        swap: [["(instrucao >> 7) & 0x1Fu", "instrucao >> 7"]],
      },
      {
        why: "a origem leva os campos vizinhos",
        swap: [["(instrucao >> 15) & 0x1Fu", "instrucao >> 15"]],
      },
      {
        why: "o destino é cortado em 4 bits",
        swap: [["(instrucao >> 7) & 0x1Fu", "(instrucao >> 7) & 0xFu"]],
      },
      {
        why: "a origem é cortada em 4 bits",
        swap: [["(instrucao >> 15) & 0x1Fu", "(instrucao >> 15) & 0xFu"]],
      },
      { why: "a constante perde o sinal", swap: [["(int32_t)instrucao >> 20", "instrucao >> 20"]] },
    ],
  },
  "para-onde-o-pc-vai": {
    accept: [
      // Sai cedo nos casos que vão para a base e desloca no lugar de multiplicar.
      {
        answer: `#include <stdint.h>

uint32_t destino(uint32_t mtvec, uint32_t mcause) {
    if ((mtvec & 1u) == 0 || (mcause & 0x80000000u) == 0) {
        return mtvec & 0xFFFFFFFCu;
    }
    return (mtvec - 1u) + (mcause << 2);
}
`,
      },
    ],
    reject: [
      { why: "a base leva os bits do modo", swap: [["mtvec & ~3u", "mtvec"]] },
      { why: "o modo direto também espalha", swap: [["modo == 1 && interrupcao", "interrupcao"]] },
      {
        why: "as exceções também são espalhadas",
        swap: [["modo == 1 && interrupcao", "modo == 1"]],
      },
      { why: "cada posição tem 1 byte, e não 4", swap: [["base + 4u * numero", "base + numero"]] },
      { why: "tudo vai para a base", swap: [["return base + 4u * numero;", "return base;"]] },
    ],
  },
  "alarme-sem-alarme-falso": {
    accept: [
      // Empurra a metade alta para o infinito, e não a baixa.
      {
        swap: [
          [
            "    escreve_cmp(0, 0xFFFFFFFFu);   // nunca antes do valor antigo\n",
            "    escreve_cmp(1, UINT32_MAX);\n",
          ],
          [
            "    escreve_cmp(1, (uint32_t)(quando >> 32));\n    escreve_cmp(0, (uint32_t)quando);\n",
            "    escreve_cmp(0, (uint32_t)quando);\n    escreve_cmp(1, (uint32_t)(quando >> 32));\n",
          ],
        ],
      },
    ],
    reject: [
      {
        why: "a baixa entra primeiro e dispara quando a alta muda",
        swap: [
          ["    escreve_cmp(0, 0xFFFFFFFFu);   // nunca antes do valor antigo\n", ""],
          [
            "    escreve_cmp(1, (uint32_t)(quando >> 32));\n    escreve_cmp(0, (uint32_t)quando);\n",
            "    escreve_cmp(0, (uint32_t)quando);\n    escreve_cmp(1, (uint32_t)(quando >> 32));\n",
          ],
        ],
      },
      {
        why: "a alta entra primeiro e dispara com um alarme antigo distante",
        swap: [["    escreve_cmp(0, 0xFFFFFFFFu);   // nunca antes do valor antigo\n", ""]],
      },
      {
        why: "o alarme não termina no instante pedido",
        swap: [["    escreve_cmp(0, (uint32_t)quando);\n", ""]],
      },
      {
        why: "a metade alta fica com o valor antigo",
        swap: [["    escreve_cmp(1, (uint32_t)(quando >> 32));\n", ""]],
      },
      {
        why: "começa zerando a baixa, que dispara na hora",
        swap: [["escreve_cmp(0, 0xFFFFFFFFu);", "escreve_cmp(0, 0);"]],
      },
    ],
  },
  "tratador-de-traps": {
    accept: [
      // Separa interrupção e número, com um único retorno.
      {
        answer: `#include <stdint.h>

#define PERIODO 1000u

uint32_t plic_claim(void);
void plic_complete(uint32_t n);
void atende(uint32_t n);
void panico(uint32_t mcause, uint32_t mepc);

uint32_t trata_trap(uint32_t mcause, uint32_t mepc, uint32_t x[32]) {
    int interrupcao = (int32_t)mcause < 0;
    uint32_t numero = mcause & 0x7FFFFFFFu;
    uint32_t volta = mepc;

    if (interrupcao) {
        if (numero == 7) {
            mtimecmp = mtimecmp + PERIODO;
            ticks += 1;
        } else if (numero == 11) {
            for (uint32_t n = plic_claim(); n; n = plic_claim()) {
                atende(n);
                plic_complete(n);
            }
        }
    } else if (numero == 8) {
        x[10] = (uint32_t)-1;
        if (x[17] == 1) {
            x[10] = ticks;
        }
        volta += 4;
    } else {
        panico(mcause, mepc);
    }
    return volta;
}
`,
      },
    ],
    reject: [
      {
        why: "atende sempre o pedido 0",
        swap: [["            atende(n);\n", "            atende(0);\n"]],
      },
      {
        why: "avisa que terminou antes de atender",
        swap: [
          [
            "            atende(n);\n            plic_complete(n);\n",
            "            plic_complete(n);\n            atende(n);\n",
          ],
        ],
      },
      { why: "não avisa o PLIC que terminou", swap: [["            plic_complete(n);\n", ""]] },
      {
        why: "atende um pedido só",
        swap: [["while ((n = plic_claim()) != 0) {", "if ((n = plic_claim()) != 0) {"]],
      },
      {
        why: "o pânico não recebe o endereço",
        swap: [["panico(mcause, mepc);", "panico(mcause, 0);"]],
      },
      {
        why: "o pânico não recebe o motivo",
        swap: [["panico(mcause, mepc);", "panico(0, mepc);"]],
      },
      {
        why: "a interrupção externa pula uma instrução",
        swap: [
          [
            "        }\n        return mepc;\n    }\n    case 8:",
            "        }\n        return mepc + 4;\n    }\n    case 8:",
          ],
        ],
      },
      {
        why: "o temporizador pula uma instrução",
        swap: [
          [
            "        mtimecmp += PERIODO;\n        return mepc;",
            "        mtimecmp += PERIODO;\n        return mepc + 4;",
          ],
        ],
      },
      { why: "o ecall volta nele mesmo", swap: [["return mepc + 4;", "return mepc;"]] },
      { why: "o próximo alarme não é marcado", swap: [["        mtimecmp += PERIODO;\n", ""]] },
      {
        why: "o alarme é cortado em 32 bits",
        swap: [["mtimecmp += PERIODO;", "mtimecmp = (uint32_t)mtimecmp + PERIODO;"]],
      },
      { why: "o tique não é contado", swap: [["        ticks++;\n", ""]] },
      {
        why: "todo serviço devolve ticks",
        swap: [["x[A7] == 1 ? ticks : 0xFFFFFFFFu", "ticks"]],
      },
      { why: "o resultado sai em a1", swap: [["A0 = 10", "A0 = 11"]] },
      {
        why: "exceção com o mesmo número vira interrupção",
        swap: [
          [
            "switch (mcause) {",
            "switch (mcause == 7 || mcause == 11 ? mcause | INTERRUPCAO : mcause) {",
          ],
        ],
      },
      {
        why: "interrupção desconhecida vira pânico",
        swap: [
          [
            "        if ((mcause & INTERRUPCAO) == 0) {\n            panico(mcause, mepc);\n        }\n",
            "        panico(mcause, mepc);\n",
          ],
        ],
      },
    ],
  },
};
