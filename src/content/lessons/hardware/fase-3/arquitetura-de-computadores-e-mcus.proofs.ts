import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "led-por-endereco": {
    accept: [
      // Escreve os registradores inteiros, com as máscaras em hexadecimal.
      {
        answer: `#include <stdint.h>
#define REG(e) (*(volatile uint32_t *)(e))

int main(void) {
    REG(0x40021000) = 0x2;
    REG(0x48000400 + 0x00) = 0x40;
    REG(0x48000400 + 0x14) = 0x8;
    for (;;) {
    }
}
`,
      },
    ],
    reject: [
      {
        why: "o clock continua sendo o da porta A",
        swap: [["0x40021000 |= 1u << 1", "0x40021000 |= 1u << 0"]],
      },
      {
        why: "a porta A também foi ligada",
        swap: [["0x40021000 |= 1u << 1", "0x40021000 |= 3u"]],
      },
      { why: "o LED não está em nível alto", swap: [["0x48000414 |= 1u << 3", "0x48000414 = 0"]] },
      {
        why: "outros pinos da porta B viraram saída",
        swap: [["0x48000400 |= 1u << 6", "0x48000400 = 0x55555555"]],
      },
      {
        why: "o pino continua sendo o 5",
        swap: [
          ["0x48000400 |= 1u << 6", "0x48000400 |= 1u << 10"],
          ["0x48000414 |= 1u << 3", "0x48000414 |= 1u << 5"],
        ],
      },
    ],
  },
  "cpu-de-16-bits": {
    accept: [
      // Uma cadeia de `if` no lugar do `switch`, com um único retorno.
      {
        answer: `#include <stdbool.h>
#include <stdint.h>

enum { PARA, MOVI, LDR, STR, SOMA, DESVIA };

typedef struct {
    uint32_t r[16];
    uint32_t pc;
    uint32_t ciclos;
    uint32_t ram[16];
} Cpu;

bool passo(Cpu *c, const uint16_t *flash) {
    uint16_t i = flash[c->pc];
    uint32_t *d = &c->r[(i >> 8) & 15];
    uint32_t a = c->r[(i >> 4) & 15];
    uint32_t op = i >> 12;
    c->pc += 1;
    c->ciclos += 1;
    if (op == MOVI) *d = i & 0xFF;
    if (op == LDR) *d = c->ram[a];
    if (op == STR) c->ram[a] = *d;
    if (op == SOMA) *d = a + c->r[i & 15];
    if (op == DESVIA && *d) {
        c->pc = i & 0xFF;
        c->ciclos += 2;
    }
    return op != PARA;
}
`,
      },
    ],
    reject: [
      {
        why: "LDR usa o número do registrador como endereço",
        swap: [["c->r[d] = c->ram[c->r[a]];", "c->r[d] = c->ram[a];"]],
      },
      {
        why: "STR não grava na memória",
        swap: [["c->ram[c->r[a]] = c->r[d];", "c->r[a] = c->r[d];"]],
      },
      {
        why: "SOMA acumula em d e ignora b",
        swap: [["c->r[d] = c->r[a] + c->r[b];", "(void)b; c->r[d] += c->r[a];"]],
      },
      { why: "DESVIA salta quando r[d] é zero", swap: [["c->r[d] != 0", "c->r[d] == 0"]] },
      { why: "DESVIA soma imm ao pc", swap: [["c->pc = imm;", "c->pc += imm;"]] },
      { why: "o desvio tomado não custa a mais", swap: [["            c->ciclos += 2;\n", ""]] },
      {
        why: "o desvio não tomado também paga os 2 ciclos",
        swap: [
          ["            c->ciclos += 2;\n", ""],
          ["        if (c->r[d] != 0) {", "        c->ciclos += 2;\n        if (c->r[d] != 0) {"],
        ],
      },
      { why: "PARA não devolve false", swap: [["return false;", "return true;"]] },
    ],
  },
  "pedido-modbus": {
    accept: [
      // Monta por cima, com divisão e resto.
      {
        answer: `#include <stdint.h>

static void poe(uint8_t *p, uint16_t v) {
    p[0] = v / 256;
    p[1] = v % 256;
}

void monta_pedido(uint8_t q[8], uint8_t medidor, uint16_t inicio, uint16_t quantidade) {
    q[0] = medidor;
    q[1] = 3;
    poe(q + 2, inicio);
    poe(q + 4, quantidade);
    uint16_t crc = crc16(q, 6);
    q[6] = crc % 256;
    q[7] = crc / 256;
}
`,
      },
    ],
    reject: [
      {
        why: "o registrador vai com o byte baixo primeiro",
        swap: [
          ["q[2] = (uint8_t)(inicio >> 8);", "q[2] = (uint8_t)inicio;"],
          ["q[3] = (uint8_t)inicio;", "q[3] = (uint8_t)(inicio >> 8);"],
        ],
      },
      {
        why: "a quantidade vai com o byte baixo primeiro",
        swap: [
          ["q[4] = (uint8_t)(quantidade >> 8);", "q[4] = (uint8_t)quantidade;"],
          ["q[5] = (uint8_t)quantidade;", "q[5] = (uint8_t)(quantidade >> 8);"],
        ],
      },
      {
        why: "a quantidade perde o byte alto",
        swap: [["q[4] = (uint8_t)(quantidade >> 8);", "q[4] = 0;"]],
      },
      {
        why: "o registrador perde o byte alto",
        swap: [["q[2] = (uint8_t)(inicio >> 8);", "q[2] = 0;"]],
      },
      {
        why: "o CRC vai com o byte alto primeiro",
        swap: [
          ["q[6] = (uint8_t)crc;", "q[6] = (uint8_t)(crc >> 8);"],
          ["q[7] = (uint8_t)(crc >> 8);", "q[7] = (uint8_t)crc;"],
        ],
      },
      { why: "o CRC cobre o quadro errado", swap: [["crc16(q, 6)", "crc16(q, 5)"]] },
      { why: "a função não é a 0x03", swap: [["q[1] = 0x03;", "q[1] = 0x04;"]] },
    ],
  },
  "medidor-de-vazao": {
    accept: [
      // Grava os registradores inteiros e apaga o pedido no fim da função.
      {
        swap: [
          [
            "    EXTI->PR = 1u << 4;\n    litros++;",
            "    litros = litros + 1;\n    EXTI->PR = 0x10;",
          ],
          ["EXTI->EXTICR[1] = (EXTI->EXTICR[1] & ~0xFu) | 1u;", "EXTI->EXTICR[1] = 1;"],
          ["EXTI->FTSR |= 1u << 4;", "EXTI->FTSR = 0x10;"],
        ],
      },
    ],
    reject: [
      {
        why: "a interrupção está na subida",
        swap: [["EXTI->FTSR |= 1u << 4;", "EXTI->RTSR |= 1u << 4;"]],
      },
      {
        why: "a porta da linha 4 não foi escolhida",
        swap: [["    EXTI->EXTICR[1] = (EXTI->EXTICR[1] & ~0xFu) | 1u;\n", ""]],
      },
      { why: "o NVIC não foi liberado", swap: [["    NVIC_EnableIRQ(EXTI4_IRQn);\n", ""]] },
      { why: "o EXTI não pode pedir", swap: [["    EXTI->IMR |= 1u << 4;\n", ""]] },
      { why: "o pedido nunca é apagado", swap: [["    EXTI->PR = 1u << 4;\n", ""]] },
      {
        why: "conta sem interrupção, porque parou de desenhar a tela",
        answer: `#include <fsk32.h>

static volatile uint32_t litros;

int main(void) {
    RCC->AHBENR |= RCC_AHBENR_GPIOBEN;
    GPIOB->PUPDR = (GPIOB->PUPDR & ~(3u << 8)) | (1u << 8);
    uint32_t anterior = 1;
    while (1) {
        uint32_t agora = (GPIOB->IDR >> 4) & 1u;
        if (agora == 0 && anterior == 1) {
            litros++;
        }
        anterior = agora;
    }
}
`,
      },
      {
        why: "o laço continua contando junto com a interrupção",
        swap: [
          [
            "        desenha_tela();",
            "        if (!((GPIOB->IDR >> 4) & 1u)) {\n            litros++;\n        }\n        desenha_tela();",
          ],
        ],
      },
    ],
  },
  "serial-por-dma": {
    accept: [
      // Calcula a quantidade antes e copia por índice.
      {
        answer: `#include <stdint.h>

typedef struct {
    const uint8_t *buf;
    uint32_t tam;
    uint32_t lido;   // próxima posição a ler
} Leitor;

uint32_t leitor_puxa(Leitor *l, uint32_t ndtr, uint8_t *saida) {
    uint32_t escrito = l->tam - ndtr;
    if (escrito == l->tam) {
        escrito = 0;
    }
    uint32_t n = escrito >= l->lido ? escrito - l->lido : l->tam - l->lido + escrito;
    for (uint32_t i = 0; i < n; i++) {
        uint32_t p = l->lido + i;
        saida[i] = l->buf[p < l->tam ? p : p - l->tam];
    }
    l->lido = escrito;
    return n;
}
`,
      },
    ],
    reject: [
      {
        why: "não atualiza lido e repete os bytes",
        answer: `#include <stdint.h>

typedef struct {
    const uint8_t *buf;
    uint32_t tam;
    uint32_t lido;
} Leitor;

uint32_t leitor_puxa(Leitor *l, uint32_t ndtr, uint8_t *saida) {
    uint32_t escrito = (l->tam - ndtr) % l->tam;
    uint32_t n = 0;
    for (uint32_t p = l->lido; p != escrito; p = (p + 1) % l->tam) {
        saida[n++] = l->buf[p];
    }
    return n;
}
`,
      },
      {
        why: "NDTR em 0 vira uma posição fora do buffer",
        answer: `#include <stdint.h>

typedef struct {
    const uint8_t *buf;
    uint32_t tam;
    uint32_t lido;
} Leitor;

uint32_t leitor_puxa(Leitor *l, uint32_t ndtr, uint8_t *saida) {
    uint32_t escrito = l->tam - ndtr;
    uint32_t n = 0;
    while (n < l->tam && l->lido != escrito) {
        saida[n++] = l->buf[l->lido];
        l->lido = (l->lido + 1) % l->tam;
    }
    return n;
}
`,
      },
      {
        why: "não dá a volta no fim do buffer",
        swap: [["while (l->lido != escrito) {", "while (l->lido < escrito) {"]],
      },
      { why: "devolve a posição, e não quantos copiou", swap: [["return n;", "return escrito;"]] },
      {
        why: "a ordem de chegada se perde quando dá a volta",
        answer: `#include <stdint.h>

typedef struct {
    const uint8_t *buf;
    uint32_t tam;
    uint32_t lido;
} Leitor;

uint32_t leitor_puxa(Leitor *l, uint32_t ndtr, uint8_t *saida) {
    uint32_t escrito = (l->tam - ndtr) % l->tam;
    uint32_t n = 0;
    if (escrito < l->lido) {
        for (uint32_t p = 0; p < escrito; p++) saida[n++] = l->buf[p];
        for (uint32_t p = l->lido; p < l->tam; p++) saida[n++] = l->buf[p];
    } else {
        for (uint32_t p = l->lido; p < escrito; p++) saida[n++] = l->buf[p];
    }
    l->lido = escrito;
    return n;
}
`,
      },
    ],
  },
  "bootloader-confere-imagem": {
    accept: [
      // Laço para ler os bytes, e a faixa do reset conferida pela distância até a base.
      {
        answer: `#include <stdint.h>

typedef enum { IMG_OK, IMG_CURTA, IMG_TAMANHO, IMG_PILHA, IMG_RESET } Veredito;

Veredito confere_pacote(const uint8_t *p, uint32_t n) {
    uint32_t tam = 0, pilha = 0, reset = 0;
    if (n <= 11) return IMG_CURTA;
    for (int i = 0; i < 4; i++) {
        tam = tam * 256 + p[i];
        pilha += (uint32_t)p[4 + i] << (8 * i);
        reset += (uint32_t)p[8 + i] << (8 * i);
    }
    if (tam + 4 != n) return IMG_TAMANHO;
    uint32_t dist = pilha - 0x20000000u;
    if (dist == 0 || dist > 0x20000u || (pilha & 7u)) return IMG_PILHA;
    uint32_t pos = reset - 1u - 0x08008000u;
    if (!(reset & 1u) || pos < 8 || pos >= tam) return IMG_RESET;
    return IMG_OK;
}
`,
      },
    ],
    reject: [
      { why: "12 bytes contam como curto", swap: [["n < 12", "n < 13"]] },
      { why: "11 bytes já são analisados", swap: [["n < 12", "n < 11"]] },
      {
        why: "o tamanho é lido em 16 bits",
        swap: [
          [
            "((uint32_t)p[0] << 24) | ((uint32_t)p[1] << 16) | ((uint32_t)p[2] << 8) | p[3]",
            "((uint32_t)p[2] << 8) | p[3]",
          ],
        ],
      },
      {
        why: "o tamanho é lido em little-endian",
        swap: [["uint32_t tam = le_be32(p);", "uint32_t tam = le_le32(p);"]],
      },
      { why: "o tamanho conta os próprios 4 bytes", swap: [["tam != n - 4", "tam != n"]] },
      {
        why: "imagem que chegou com sobra passa",
        swap: [["tam != n - 4", "tam < n - 4"]],
      },
      { why: "pilha abaixo da SRAM passa", swap: [["pilha <= RAM_INICIO || ", ""]] },
      {
        why: "pilha no primeiro endereço da SRAM passa",
        swap: [["pilha <= RAM_INICIO", "pilha < RAM_INICIO"]],
      },
      {
        why: "o fim da SRAM, que vale, é recusado",
        swap: [["pilha > RAM_FIM", "pilha >= RAM_FIM"]],
      },
      { why: "pilha depois do fim passa", swap: [["pilha > RAM_FIM || ", ""]] },
      { why: "pilha múltipla só de 4 passa", swap: [["pilha % 8", "pilha % 4"]] },
      { why: "vetor de reset par passa", swap: [["(reset & 1u) == 0 || ", ""]] },
      {
        why: "reset nos 8 primeiros bytes passa",
        swap: [["alvo < BASE + 8", "alvo < BASE"]],
      },
      {
        why: "reset logo depois do fim passa",
        swap: [["alvo >= BASE + tam", "alvo > BASE + tam"]],
      },
      {
        why: "o reset é conferido antes da pilha",
        swap: [
          [
            "    uint32_t pilha = le_le32(p + 4);\n",
            "    if ((p[8] & 1u) == 0) {\n        return IMG_RESET;\n    }\n    uint32_t pilha = le_le32(p + 4);\n",
          ],
        ],
      },
    ],
  },
};
