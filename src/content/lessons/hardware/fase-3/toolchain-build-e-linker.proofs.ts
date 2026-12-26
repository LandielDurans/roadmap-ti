import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "prepara-a-memoria": {
    accept: [
      // `while` com dois ponteiros, e o tamanho calculado pela diferença entre os símbolos.
      {
        answer: `#include <stdint.h>
#include <string.h>

void prepara_memoria(void) {
    memcpy(&_sdata, &_sidata, (size_t)(&_edata - &_sdata) * sizeof(uint32_t));
    uint32_t *p = &_sbss;
    while (p != &_ebss) {
        *p++ = 0;
    }
}
`,
      },
    ],
    reject: [
      {
        why: "copia só a primeira variável",
        swap: [["p < &_edata; p++", "p < &_sdata + 1; p++"]],
      },
      {
        why: "copia sempre do mesmo lugar",
        swap: [["*p = *origem++;", "*p = *origem;"]],
      },
      {
        why: ".bss não é zerada",
        swap: [["        *p = 0;\n", "        (void)*p;\n"]],
      },
      { why: "invade a pilha depois de .bss", swap: [["p < &_ebss", "p <= &_ebss"]] },
      {
        why: "escreve os tamanhos à mão",
        answer: `#include <stdint.h>

void prepara_memoria(void) {
    const uint32_t *origem = &_sidata;
    uint32_t *ram = &_sdata;
    for (int i = 0; i < 3; i++) {
        ram[i] = origem[i];
        ram[3 + i] = 0;
    }
}
`,
      },
    ],
  },
  "endereco-vira-funcao": {
    accept: [
      // Percorre de trás para a frente e compara com o fim calculado.
      {
        swap: [
          ["    uint32_t alvo = pc & ~1u;\n", "    pc -= pc % 2;\n"],
          ["for (uint32_t i = 0; i < N; i++) {", "for (uint32_t i = N; i-- > 0;) {"],
          [
            "if (alvo >= TABELA[i].inicio && alvo - TABELA[i].inicio < TABELA[i].tam) {",
            "if (TABELA[i].inicio <= pc && pc < TABELA[i].inicio + TABELA[i].tam) {",
          ],
          ["*desloc = alvo - TABELA[i].inicio;", "*desloc = pc - TABELA[i].inicio;"],
        ],
      },
    ],
    reject: [
      { why: "não ignora o bit 0", swap: [["pc & ~1u", "pc"]] },
      {
        why: "o byte depois do fim ainda conta como da função",
        swap: [
          ["alvo - TABELA[i].inicio < TABELA[i].tam", "alvo - TABELA[i].inicio <= TABELA[i].tam"],
        ],
      },
      {
        why: "o primeiro byte fica de fora",
        swap: [["alvo >= TABELA[i].inicio", "alvo > TABELA[i].inicio"]],
      },
      {
        why: "ignora o tamanho e entrega o símbolo anterior",
        answer: `#include <stdint.h>

typedef struct {
    uint32_t inicio;
    uint32_t tam;
    const char *nome;
} Simbolo;

static const Simbolo TABELA[] = {
    {0x08000010, 0x44, "main"},
    {0x08000054, 0x30, "sensor_le"},
    {0x08000084, 0x20, "sensor_guarda"},
    {0x080000A4, 0x26, "sensor_media"},
    {0x080000CC, 0x02, "Default_Handler"},
    {0x080000D0, 0x56, "Reset_Handler"},
};
#define N (sizeof TABELA / sizeof TABELA[0])

const char *onde(uint32_t pc, uint32_t *desloc) {
    const char *nome = "?";
    pc &= ~1u;
    for (uint32_t i = 0; i < N; i++) {
        if (pc >= TABELA[i].inicio) {
            nome = TABELA[i].nome;
            *desloc = pc - TABELA[i].inicio;
        }
    }
    return nome;
}
`,
      },
      {
        why: "mexe em *desloc mesmo sem achar a função",
        swap: [
          ["    uint32_t alvo = pc & ~1u;\n", "    uint32_t alvo = pc & ~1u;\n    *desloc = 0;\n"],
        ],
      },
    ],
  },
};
