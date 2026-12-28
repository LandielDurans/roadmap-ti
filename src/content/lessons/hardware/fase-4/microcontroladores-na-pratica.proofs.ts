import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "roteiro-do-botao": {
    accept: [{ answer: ["1", "'60ms'", "0", '"500ms"', "expect-pin", "1"] }],
    reject: [
      {
        why: "não solta o botão",
        answer: ["1", "60ms", "1", "500ms", "expect-pin", "1"],
      },
      {
        why: "espera que o LED esteja apagado",
        answer: ["1", "60ms", "0", "500ms", "expect-pin", "0"],
      },
      {
        why: "segura meio segundo e espera 60 ms",
        answer: ["1", "500ms", "0", "60ms", "expect-pin", "1"],
      },
    ],
  },
  "pll-do-rp2040": {
    accept: [{ answer: "128" }],
    reject: [
      { why: "produto 12, que deixa o VCO em 1152 MHz", answer: "96" },
      { why: "produto 14: VCO de 1344 MHz, ainda não é o mais alto", answer: "112" },
      { why: "produto 15: VCO de 1440 MHz", answer: "120" },
      { why: "respondeu o VCO", answer: "1536" },
      { why: "o teto da faixa sem conferir se dá 96 MHz", answer: "133" },
    ],
  },
  "tres-toques": {
    accept: [
      // Estado e aviso num só lugar: o laço compara o pino e zera o relógio quando nada mudou.
      {
        answer: `#include <fsk32.h>

volatile uint32_t ms;
volatile uint32_t borda;
uint32_t toques;
static int solto = 1;

void SysTick_Handler(void) { ms++; }
void EXTI4_IRQHandler(void) {
    borda = ms;
    EXTI->PR = 1u << 4;
}

int main(void) {
    RCC->AHBENR |= RCC_AHBENR_GPIOBEN;
    GPIOB->PUPDR |= 1u << 8;
    EXTI->EXTICR[1] = 1u;
    EXTI->RTSR |= 1u << 4;
    EXTI->FTSR |= 1u << 4;
    EXTI->IMR |= 1u << 4;
    NVIC_EnableIRQ(EXTI4_IRQn);
    SysTick_Config(SystemCoreClock / 1000);
    while (1) {
        int agora = (GPIOB->IDR >> 4) & 1u;
        if (agora != solto && ms - borda >= 20) {
            solto = agora;
            if (!agora) toques++;
        }
        desenha_tela();
    }
}
`,
      },
      // Espera um pouco mais que 20 ms.
      { swap: [["ms - mudou_em >= 20", "ms - mudou_em > 25"]] },
    ],
    reject: [
      {
        why: "conta também quando o botão é solto",
        swap: [["if (agora && !apertado)", "if (agora != apertado)"]],
      },
      {
        why: "conta as solturas no lugar dos apertos",
        swap: [["(GPIOB->IDR & BOTAO) == 0", "(GPIOB->IDR & BOTAO) != 0"]],
      },
      {
        why: "conta na interrupção, com trava por tempo: o quique de soltar vira toque",
        swap: [
          ["    mudou_em = ms;\n", "    if (ms - mudou_em > 20) toques++;\n    mudou_em = ms;\n"],
          ["                toques++;\n", ""],
        ],
      },
      { why: "não espera o pino ficar quieto", swap: [["ms - mudou_em >= 20", "1"]] },
      {
        why: "5 ms não bastam: o pulso de 6 ms passa",
        swap: [["ms - mudou_em >= 20", "ms - mudou_em >= 5"]],
      },
      {
        why: "espera demais e perde o aperto de 40 ms",
        swap: [["ms - mudou_em >= 20", "ms - mudou_em >= 60"]],
      },
      {
        why: "ignora o estado anterior: soltar rápido repete a contagem",
        swap: [["if (agora && !apertado)", "if (!apertado)"]],
      },
      {
        why: "deixou de desenhar a tela",
        swap: [["        desenha_tela();\n", ""]],
      },
    ],
  },
  "bomba-pelo-potenciometro": {
    accept: [
      // Sem divisor, com o máximo de degraus.
      {
        swap: [
          ["TIM3->PSC = 16 - 1;", "TIM3->PSC = 0;"],
          ["TIM3->ARR = 2000 - 1;", "TIM3->ARR = 31999;"],
          ["leitura * 2000 / 4095", "leitura * (TIM3->ARR + 1) / 4095"],
        ],
      },
      // Mapeia por 4096 e trata o fim de curso.
      {
        swap: [["leitura * 2000 / 4095", "leitura >= 4095 ? 2000 : leitura * 2000 / 4096"]],
      },
    ],
    reject: [
      {
        why: "esqueceu o -1 do divisor",
        swap: [["TIM3->PSC = 16 - 1;", "TIM3->PSC = 16;"]],
      },
      {
        why: "só 100 degraus",
        swap: [
          ["TIM3->PSC = 16 - 1;", "TIM3->PSC = 320 - 1;"],
          ["TIM3->ARR = 2000 - 1;", "TIM3->ARR = 100 - 1;"],
          ["leitura * 2000 / 4095", "leitura * 100 / 4095"],
        ],
      },
      {
        why: "lê o botão uma vez só",
        swap: [
          [
            "    while (1) {\n        uint32_t leitura = adc_le();",
            "    uint32_t leitura = adc_le();\n    while (1) {",
          ],
        ],
      },
      { why: "o pino ficou como entrada", swap: [["| (2u << 12)", ""]] },
      {
        why: "no fim do curso sobra um degrau desligado",
        swap: [["leitura * 2000", "leitura * 1999"]],
      },
      { why: "PWM invertido", swap: [["6u << 4", "7u << 4"]] },
      {
        why: "divide antes de multiplicar",
        swap: [["leitura * 2000 / 4095", "leitura / 4095 * 2000"]],
      },
    ],
  },
  "prazo-da-metade": {
    accept: [{ answer: "10 ms" }, { answer: "10,0" }],
    reject: [
      { why: "esqueceu que são 3 canais", answer: "30" },
      { why: "usou o buffer inteiro", answer: "20" },
      { why: "os dois erros juntos", answer: "60" },
    ],
  },
  "tres-paginas": {
    accept: [{ answer: "1800 60\n2200 60\n1800 60\n" }],
    reject: [
      {
        why: "o período da versão 1 lido da flash apagada",
        answer: "1800 60\n2200 65535\n1800 60",
      },
      { why: "leu a versão 3 como se fosse a 2", answer: "1800 60\n2200 60\n900 15" },
      { why: "a flash apagada virou configuração", answer: "65535 65535\n2200 60\n1800 60" },
    ],
  },
  "irrigador-que-nao-alaga": {
    accept: [
      // Divisor 4, bomba desligada pelo próprio pino e volta segura sem WFI.
      {
        swap: [
          [
            "    IWDG->PR = 1;         // 32 kHz / 8: 4 contagens por milissegundo\n    IWDG->RLR = 1200 - 1;\n",
            "    IWDG->PR = 0;\n    IWDG->RLR = 2399;\n",
          ],
          [
            "        TIM3->CCR1 = 0;\n",
            "        GPIOA->MODER = (GPIOA->MODER & ~(3u << 12)) | (1u << 12);\n",
          ],
          [
            "        GPIOA->BSRR = FALHA;\n",
            "        GPIOA->ODR |= FALHA;\n        RCC->CSR = RCC_CSR_RMVF;\n",
          ],
          ["            __WFI();\n", ""],
          ["secura_le() * 1000 / 4095", "secura_le() * (TIM3->ARR + 1) / 4095"],
        ],
      },
      // A causa lida antes de ligar qualquer coisa.
      {
        swap: [
          ["int main(void) {\n", "int main(void) {\n    uint32_t causa = RCC->CSR;\n"],
          ["if (RCC->CSR & RCC_CSR_IWDGRSTF) {", "if ((causa & RCC_CSR_IWDGRSTF) != 0) {"],
        ],
      },
      // O TIM2 continua dando o ritmo ao sensor, e o resto foi enxugado.
      {
        swap: [
          ["    TIM2->SR &= ~TIM_SR_UIF;\n", "    TIM2->SR = 0;\n"],
          [
            "            IWDG->KR = 0xAAAA;\n            __WFI();\n",
            "            IWDG->KR = 0xAAAA;\n",
          ],
        ],
      },
    ],
    reject: [
      {
        why: "a interrupção continua alimentando o watchdog",
        swap: [
          [
            "    TIM2->SR &= ~TIM_SR_UIF;\n",
            "    TIM2->SR &= ~TIM_SR_UIF;\n    IWDG->KR = 0xAAAA;\n",
          ],
        ],
      },
      {
        why: "o laço não alimenta, e um firmware são é reiniciado",
        swap: [["/ 4095;\n        IWDG->KR = 0xAAAA;\n", "/ 4095;\n"]],
      },
      {
        why: "a bomba gira sempre igual",
        swap: [["secura_le() * 1000 / 4095;", "300;\n        secura_le();"]],
      },
      {
        why: "deixou a bomba em 50%, como na partida",
        swap: [
          ["TIM3->CCR1 = secura_le() * 1000 / 4095;", "secura_le();\n        TIM3->CCR1 = 500;"],
        ],
      },
      { why: "prazo de 1 s", swap: [["IWDG->RLR = 1200 - 1;", "IWDG->RLR = 4095;"]] },
      { why: "prazo de 200 ms", swap: [["IWDG->RLR = 1200 - 1;", "IWDG->RLR = 800 - 1;"]] },
      {
        why: "não há modo seguro: volta a travar",
        swap: [["if (RCC->CSR & RCC_CSR_IWDGRSTF)", "if (0)"]],
      },
      {
        why: "no modo seguro ninguém alimenta o watchdog",
        swap: [["            IWDG->KR = 0xAAAA;\n", ""]],
      },
      {
        why: "a bomba fica ligada no modo seguro",
        swap: [["        TIM3->CCR1 = 0;\n", "        TIM3->CCR1 = 300;\n"]],
      },
      {
        why: "acende a falha também na partida normal",
        swap: [
          ["        GPIOA->BSRR = FALHA;\n", ""],
          ["    watchdog_inicia();\n\n", "    watchdog_inicia();\n    GPIOA->BSRR = FALHA;\n\n"],
        ],
      },
      { why: "modo seguro sem avisar ninguém", swap: [["        GPIOA->BSRR = FALHA;\n", ""]] },
    ],
  },
};
