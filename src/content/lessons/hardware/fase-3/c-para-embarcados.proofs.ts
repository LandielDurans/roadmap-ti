import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "decimos-de-grau": {
    accept: [
      {
        answer: `#include <stdint.h>

int16_t decimos_de_grau(uint8_t msb, uint8_t lsb) {
    int32_t passos = msb * 16 + lsb / 16;
    if (passos >= 2048) passos -= 4096;
    return passos * 10 / 16;
}
`,
      },
      {
        answer: `#include <stdint.h>

int16_t decimos_de_grau(uint8_t msb, uint8_t lsb) {
    int16_t junto = (int16_t)((msb << 8) | lsb);
    return (junto >> 4) * 10 / 16;
}
`,
      },
    ],
    reject: [
      { why: "não estende o sinal", swap: [["        cru |= 0xF000u;\n", ""]] },
      {
        why: "estende o sinal e esquece de converter antes da conta",
        swap: [["(int16_t)((int16_t)cru * 10 / 16)", "cru * 10 / 16"]],
      },
      { why: "olha o bit errado para o sinal", swap: [["cru & 0x800u", "cru & 0x8000u"]] },
      { why: "o lixo entra na conta", swap: [["(msb << 4) | (lsb >> 4)", "(msb << 4) | lsb"]] },
      {
        why: "junta os 16 bits, e o lixo pesa abaixo de zero",
        answer: `#include <stdint.h>

int16_t decimos_de_grau(uint8_t msb, uint8_t lsb) {
    int16_t junto = (int16_t)((msb << 8) | lsb);
    return junto * 10 / 256;
}
`,
      },
      { why: "ignora `lsb`", swap: [["(msb << 4) | (lsb >> 4)", "msb << 4"]] },
      {
        why: "devolve graus, e não décimos",
        swap: [["(int16_t)cru * 10 / 16", "(int16_t)cru / 16"]],
      },
      {
        why: "divide antes de multiplicar e perde o meio grau",
        swap: [["(int16_t)cru * 10 / 16", "(int16_t)cru / 16 * 10"]],
      },
      {
        why: "tira o sinal do número",
        swap: [["        cru |= 0xF000u;", "        cru = 4096u - cru;"]],
      },
    ],
  },
  "grava-campo": {
    accept: [
      {
        answer: `#include <stdint.h>

void campo_grava(volatile uint32_t *reg, uint8_t pos, uint8_t largura, uint32_t valor) {
    uint32_t v = *reg;
    for (uint8_t i = 0; i < largura; i++) {
        uint32_t m = 1u << (pos + i);
        if (valor & (1u << i)) v |= m;
        else v &= ~m;
    }
    *reg = v;
}
`,
      },
      {
        swap: [
          ["(largura == 32) ? UINT32_MAX : (1u << largura) - 1u", "UINT32_MAX >> (32 - largura)"],
        ],
      },
    ],
    reject: [
      {
        why: "só liga bits: o campo não é limpo antes",
        swap: [["(*reg & ~(mascara << pos))", "*reg"]],
      },
      {
        why: "apaga os vizinhos",
        swap: [["(*reg & ~(mascara << pos)) | ", ""]],
      },
      {
        why: "valor grande demais vaza para o vizinho",
        swap: [["((valor & mascara) << pos)", "(valor << pos)"]],
      },
      {
        why: "valor grande demais é ignorado, e não cortado",
        swap: [["    *reg = ", "    if (valor > mascara) return;\n    *reg = "]],
      },
      {
        why: "a máscara não aguenta 32 bits",
        swap: [["(largura == 32) ? UINT32_MAX : (1u << largura) - 1u", "(1u << largura) - 1u"]],
      },
      {
        why: "conta com sinal: o bit 31 não cabe no `int`",
        swap: [
          [
            "uint32_t mascara = (largura == 32) ? UINT32_MAX : (1u << largura) - 1u;",
            "int mascara = (largura == 32) ? -1 : (1 << largura) - 1;",
          ],
        ],
      },
      {
        why: "a máscara tem um bit a mais",
        swap: [["(1u << largura) - 1u", "(2u << largura) - 1u"]],
      },
      {
        why: "conta `pos` a partir do bit 31",
        swap: [["    *reg = ", "    pos = 32 - pos - largura;\n    *reg = "]],
      },
    ],
  },
  "valida-quadro": {
    accept: [
      {
        answer: `#include <stddef.h>
#include <stdint.h>

const uint8_t *quadro_dados(const uint8_t *buf, size_t n, uint8_t *tam) {
    if (n >= 3 && buf[0] == 0xAA && n - 3 >= buf[1]) {
        unsigned total = 0;
        const uint8_t *p = buf + 2;
        while (p < buf + 2 + buf[1]) total += *p++;
        if ((total & 0xFFu) == *p) {
            *tam = buf[1];
            return buf + 2;
        }
    }
    return NULL;
}
`,
      },
    ],
    reject: [
      { why: "não confere o `0xAA`", swap: [["n < 3 || buf[0] != 0xAA", "n < 3"]] },
      {
        why: "acredita no tamanho e lê fora do vetor",
        swap: [["    if (n < (size_t)tamanho + 3) {\n        return NULL;\n    }\n", ""]],
      },
      {
        why: "esquece o byte da soma no tamanho do quadro",
        swap: [["(size_t)tamanho + 3", "(size_t)tamanho + 2"]],
      },
      {
        why: "faz a conta do tamanho em 8 bits, e 255 + 3 vira 2",
        swap: [["n < (size_t)tamanho + 3", "n < (uint8_t)(tamanho + 3)"]],
      },
      {
        why: "recusa quadro seguido de outros bytes",
        swap: [["n < (size_t)tamanho + 3", "n != (size_t)tamanho + 3"]],
      },
      { why: "recusa quadro sem dados", swap: [["n < 3 ||", "n < 4 ||"]] },
      { why: "lê `buf[0]` sem nenhum byte", swap: [["n < 3 || buf[0] != 0xAA", "buf[0] != 0xAA"]] },
      { why: "lê o tamanho que ainda não chegou", swap: [["n < 3 ||", "n < 1 ||"]] },
      {
        why: "não confere a soma",
        swap: [["    if (soma != dados[tamanho]) {\n        return NULL;\n    }\n", ""]],
      },
      {
        why: "compara a soma inteira, e não os 8 bits",
        swap: [["uint8_t soma = 0", "int soma = 0"]],
      },
      {
        why: "soma também o tamanho",
        swap: [["uint8_t soma = 0", "uint8_t soma = tamanho"]],
      },
      {
        why: "grava `*tam` antes de conferir a soma",
        swap: [
          [
            "    const uint8_t *dados = buf + 2;",
            "    *tam = tamanho;\n    const uint8_t *dados = buf + 2;",
          ],
          ["\n    *tam = tamanho;\n    return dados;", "\n    return dados;"],
        ],
      },
      {
        why: "zera `*tam` no quadro recusado",
        swap: [["    if (n < 3", "    *tam = 0;\n    if (n < 3"]],
      },
      { why: "não grava o tamanho", swap: [["    *tam = tamanho;\n", ""]] },
      { why: "devolve o começo do quadro", swap: [["return dados;", "return buf;"]] },
    ],
  },
  "tempo-pela-interrupcao": {
    accept: [
      {
        swap: [
          [
            `        GPIOA->BSRR = 1u << 5;
        espera(250);
        GPIOA->BRR = 1u << 5;
        espera(250);`,
            `        GPIOA->ODR ^= 1u << 5;
        espera(250);`,
          ],
        ],
      },
      { swap: [["GPIOA->BRR = 1u << 5", "GPIOA->BSRR = 1u << 21"]] },
    ],
    reject: [
      {
        why: "falta `volatile` em `ms`",
        swap: [["static volatile uint32_t ms", "static uint32_t ms"]],
      },
      { why: "não conta os milissegundos", swap: [["    ms++;\n", ""]] },
      { why: "nunca apaga", swap: [["        GPIOA->BRR = 1u << 5;\n", ""]] },
      {
        why: "apaga e acende na mesma hora",
        swap: [["BRR = 1u << 5;\n        espera(250);", "BRR = 1u << 5;"]],
      },
      {
        why: "meio segundo de cada lado",
        swap: [
          ["BSRR = 1u << 5;\n        espera(250);", "BSRR = 1u << 5;\n        espera(500);"],
          ["BRR = 1u << 5;\n        espera(250);", "BRR = 1u << 5;\n        espera(500);"],
        ],
      },
      {
        why: "conta de dois em dois e dobra a espera para compensar",
        swap: [
          ["ms++", "ms += 2"],
          ["ms - inicio < n", "ms - inicio < 2 * n"],
        ],
      },
      { why: "pisca outro pino", swap: [["BSRR = 1u << 5", "BSRR = 1u << 6"]] },
    ],
  },
  "um-botao-tres-modos": {
    accept: [
      // Filtro mais lento, e o aperto contado desde o primeiro contato.
      { swap: [["agora - mudou_em >= 20u", "agora - mudou_em >= 30u"]] },
      { swap: [["            apertou_em = agora;", "            apertou_em = mudou_em;"]] },
      {
        answer: `#include <fsk32.h>
#include <stdbool.h>

typedef enum { DESLIGADO, LIGADO, PISCANDO, N_ESTADOS } Estado;
typedef enum { TOQUE, SEGUROU, N_EVENTOS, NENHUM } Evento;

static volatile uint32_t ms;

void SysTick_Handler(void) {
    ms++;
}

static void led(bool aceso) {
    GPIOA->BSRR = aceso ? (1u << 5) : (1u << 21);
}

static bool botao_apertado(void) {
    return (GPIOC->IDR & (1u << 13)) == 0;
}

// O botão também é uma máquina de estados.
static Evento botao_passo(uint32_t agora) {
    static enum { SOLTO, APERTADO, AVISOU } fase = SOLTO;
    static uint32_t igual_desde, inicio;
    bool quer = fase == SOLTO;

    if (botao_apertado() != quer) {
        igual_desde = agora;
    } else if (agora - igual_desde >= 20u) {
        igual_desde = agora;
        if (fase == SOLTO) {
            fase = APERTADO;
            inicio = agora;
            return NENHUM;
        }
        Evento e = fase == APERTADO ? TOQUE : NENHUM;
        fase = SOLTO;
        return e;
    }
    if (fase == APERTADO && agora - inicio >= 800u) {
        fase = AVISOU;
        return SEGUROU;
    }
    return NENHUM;
}

static const Estado TABELA[N_ESTADOS][N_EVENTOS] = {
    {LIGADO, PISCANDO},
    {DESLIGADO, PISCANDO},
    {DESLIGADO, PISCANDO},
};

int main(void) {
    RCC->AHBENR |= RCC_AHBENR_GPIOAEN | RCC_AHBENR_GPIOCEN;
    GPIOA->MODER = (GPIOA->MODER & ~(3u << 10)) | (1u << 10);
    GPIOC->PUPDR = (GPIOC->PUPDR & ~(3u << 26)) | (1u << 26);
    SysTick_Config(SystemCoreClock / 1000u);

    Estado estado = DESLIGADO;
    uint32_t entrou_em = 0;

    while (1) {
        uint32_t agora = ms;
        Evento e = botao_passo(agora);
        if (e != NENHUM) {
            estado = TABELA[estado][e];
            entrou_em = agora;
        }
        bool fase_acesa = ((agora - entrou_em) / 100u) % 2u == 0;
        led(estado == LIGADO || (estado == PISCANDO && fase_acesa));
        __WFI();
    }
}
`,
      },
    ],
    reject: [
      {
        why: "um toque não desliga",
        swap: [["[LIGADO]    = {[TOQUE] = DESLIGADO,", "[LIGADO]    = {[TOQUE] = LIGADO,"]],
      },
      {
        why: "no modo pisca, um toque só acende",
        swap: [["[PISCANDO]  = {[TOQUE] = DESLIGADO,", "[PISCANDO]  = {[TOQUE] = LIGADO,"]],
      },
      {
        why: "segurar com a luz apagada não faz nada",
        swap: [
          [
            "[TOQUE] = LIGADO,    [SEGUROU] = PISCANDO",
            "[TOQUE] = LIGADO,    [SEGUROU] = DESLIGADO",
          ],
        ],
      },
      {
        why: "segurar com a luz acesa não entra no pisca",
        swap: [
          [
            "[LIGADO]    = {[TOQUE] = DESLIGADO, [SEGUROU] = PISCANDO}",
            "[LIGADO]    = {[TOQUE] = DESLIGADO, [SEGUROU] = LIGADO}",
          ],
        ],
      },
      {
        why: "esquece a casa de segurar no pisca, e ela vale DESLIGADO",
        swap: [
          [
            "[PISCANDO]  = {[TOQUE] = DESLIGADO, [SEGUROU] = PISCANDO}",
            "[PISCANDO]  = {[TOQUE] = DESLIGADO}",
          ],
        ],
      },
      { why: "não filtra a trepidação", swap: [["agora - mudou_em >= 20u", "true"]] },
      {
        why: "aceita depois de 10 ms, e o esbarrão vira toque",
        swap: [["agora - mudou_em >= 20u", "agora - mudou_em >= 10u"]],
      },
      {
        why: "conta o tempo de filtro desde a primeira mudança, sem recomeçar",
        swap: [
          [
            "    if (cru != anterior) {\n        anterior = cru;\n        mudou_em = agora;\n    }",
            "    if (cru != aceito && anterior == aceito) {\n        mudou_em = agora;\n    }\n    anterior = cru;",
          ],
          [
            "    if (cru != aceito && agora - mudou_em >= 20u)",
            "    if (cru != aceito && agora - mudou_em >= 5u)",
          ],
        ],
      },
      {
        why: "o toque sai ao apertar, e segurar também liga",
        swap: [
          [
            "            segurou = false;\n        } else if (!segurou) {\n            return TOQUE;\n        }",
            "            segurou = false;\n            return TOQUE;\n        }",
          ],
        ],
      },
      {
        why: "soltar depois de segurar vira toque",
        swap: [["} else if (!segurou) {", "} else {"]],
      },
      {
        why: "só percebe que segurou na hora de soltar",
        swap: [
          [
            "        } else if (!segurou) {\n            return TOQUE;",
            "        } else {\n            return agora - apertou_em >= 800u ? SEGUROU : TOQUE;",
          ],
          [
            "    if (aceito && !segurou && agora - apertou_em >= 800u) {\n        segurou = true;\n        return SEGUROU;\n    }\n",
            "",
          ],
        ],
      },
      {
        why: "avisa que segurou a cada milissegundo",
        swap: [["        segurou = true;\n        return SEGUROU;", "        return SEGUROU;"]],
      },
      {
        why: "entra no pisca com 600 ms",
        swap: [["agora - apertou_em >= 800u", "agora - apertou_em >= 600u"]],
      },
      {
        why: "entra no pisca com 1 segundo",
        swap: [["agora - apertou_em >= 800u", "agora - apertou_em >= 1000u"]],
      },
    ],
  },
};
