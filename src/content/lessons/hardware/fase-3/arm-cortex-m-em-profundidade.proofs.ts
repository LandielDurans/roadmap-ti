import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "parada-de-emergencia": {
    accept: [
      // Prioridades vizinhas, e o motor desligado pelo ODR.
      {
        swap: [
          ["NVIC_SetPriority(EXTI4_IRQn, 0);", "NVIC_SetPriority(EXTI4_IRQn, 1);"],
          ["NVIC_SetPriority(TIM2_IRQn, 5);", "NVIC_SetPriority(TIM2_IRQn, 2);"],
          ["    GPIOA->BRR = MOTOR;", "    GPIOA->ODR &= ~MOTOR;"],
        ],
      },
      // Só o TIM2 cede: a emergência já nasce em 0.
      { swap: [["    NVIC_SetPriority(EXTI4_IRQn, 0);\n", ""]] },
    ],
    reject: [
      {
        why: "nenhuma prioridade mudou, e a emergência espera a leitura",
        swap: [
          ["    NVIC_SetPriority(EXTI4_IRQn, 0);\n", ""],
          ["NVIC_SetPriority(TIM2_IRQn, 5);", "NVIC_SetPriority(TIM2_IRQn, 0);"],
        ],
      },
      {
        why: "a emergência ficou com o número maior",
        swap: [
          ["NVIC_SetPriority(EXTI4_IRQn, 0);", "NVIC_SetPriority(EXTI4_IRQn, 5);"],
          ["NVIC_SetPriority(TIM2_IRQn, 5);", "NVIC_SetPriority(TIM2_IRQn, 0);"],
        ],
      },
      {
        why: "a interrupção não foi habilitada",
        swap: [["    NVIC_EnableIRQ(EXTI4_IRQn);\n", ""]],
      },
      { why: "o pedido nunca é apagado", swap: [["    EXTI->PR = 1u << 4;\n", ""]] },
      { why: "o motor não é desligado", swap: [["    GPIOA->BRR = MOTOR;\n", ""]] },
      {
        why: "a leitura deixou de ser processada",
        swap: [["    processa_leitura();   // uns 6 ms\n", ""]],
      },
      {
        why: "a emergência desliga também o TIM2, e as leituras param",
        swap: [["    GPIOA->BRR = MOTOR;\n", "    GPIOA->BRR = MOTOR;\n    TIM2->CR1 = 0;\n"]],
      },
    ],
  },
  "ciclos-sem-dwt": {
    accept: [
      // Resto da divisão pela volta inteira.
      {
        answer: `#include <stdint.h>

uint32_t ciclos(uint32_t inicio, uint32_t fim, uint32_t load) {
    uint32_t volta = load + 1;
    return (inicio + volta - fim) % volta;
}
`,
      },
    ],
    reject: [
      {
        why: "conta como se o contador subisse",
        swap: [["return inicio - fim;", "return fim - inicio;"]],
      },
      {
        why: "a volta tem load ciclos, e não load + 1",
        swap: [["(load + 1u)", "load"]],
      },
      {
        why: "não trata a passagem pelo zero",
        swap: [["return inicio + (load + 1u) - fim;", "return 0;"]],
      },
      {
        why: "duas leituras iguais viram uma volta inteira",
        swap: [["fim <= inicio", "fim < inicio"]],
      },
    ],
  },
  "analisador-de-hardfault": {
    accept: [
      // Causa e pilha decididas sem variável extra, com os testes em outra ordem.
      {
        swap: [
          ["    bool pilha_ruim = false;\n", "    uint32_t bit = 32;\n"],
          [
            "            pilha_ruim = CAUSAS[i].bit == 12 || CAUSAS[i].bit == 4;\n",
            "            bit = CAUSAS[i].bit;\n",
          ],
          ["    if (!pilha_ruim) {", "    if (bit != 4 && bit != 12) {"],
          [
            "(f->exc_return & (1u << 2)) ? f->psp : f->msp",
            "(f->exc_return & 4u) == 0 ? f->msp : f->psp",
          ],
        ],
      },
    ],
    reject: [
      {
        why: "os bits 16 e 17 estão trocados",
        swap: [
          ['{16, "instrucao"}', '{17, "instrucao"}'],
          ['{17, "estado"}', '{16, "estado"}'],
        ],
      },
      {
        why: "a falha atrasada está no bit errado",
        swap: [['{10, "barramento atrasado"}', '{11, "barramento atrasado"}']],
      },
      { why: "o nome do bit 16 foi inventado", swap: [['{16, "instrucao"}', '{16, "opcode"}']] },
      { why: "a divisão por zero está no bit 24", swap: [["{25,", "{24,"]] },
      { why: "o bit 9 ficou de fora", swap: [['    {9, "barramento"},\n', ""]] },
      {
        why: "o bit 12 lê o quadro",
        swap: [["CAUSAS[i].bit == 12 || CAUSAS[i].bit == 4", "CAUSAS[i].bit == 4"]],
      },
      {
        why: "o bit 4 lê o quadro",
        swap: [["CAUSAS[i].bit == 12 || CAUSAS[i].bit == 4", "CAUSAS[i].bit == 12"]],
      },
      { why: "fica com o último item, e não com o primeiro", swap: [["            break;\n", ""]] },
      {
        why: "lê sempre a MSP",
        swap: [["(f->exc_return & (1u << 2)) ? f->psp : f->msp", "f->msp"]],
      },
      {
        why: "PC e LR estão trocados",
        swap: [
          ["r.lr = quadro[5];", "r.lr = quadro[6];"],
          ["r.pc = quadro[6];", "r.pc = quadro[5];"],
        ],
      },
      {
        why: "o bit 15 ganha do 7",
        swap: [
          ["if (f->cfsr & (1u << 7)) {", "if (f->cfsr & (1u << 15)) {"],
          ["r.endereco = f->mmfar;", "r.endereco = f->bfar; //"],
          ["} else if (f->cfsr & (1u << 15)) {", "} else if (f->cfsr & (1u << 7)) {"],
          [
            "        r.endereco = f->bfar;\n    }\n    return r;",
            "        r.endereco = f->mmfar;\n    }\n    return r;",
          ],
        ],
      },
      {
        why: "entrega BFAR mesmo sem o bit de validade",
        swap: [["} else if (f->cfsr & (1u << 15)) {", "} else {"]],
      },
      {
        why: "com a pilha ruim, joga fora também o endereço válido",
        swap: [
          ["    if (!pilha_ruim) {", "    if (pilha_ruim) {\n        return r;\n    } else {"],
        ],
      },
    ],
  },
};
