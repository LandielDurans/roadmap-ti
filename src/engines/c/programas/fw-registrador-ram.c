#include <stdio.h>
#include <stdint.h>
typedef struct { volatile uint32_t MODER, OTYPER, ODR, BSRR; } GPIO;
static GPIO porta;
#define GPIOX (&porta)
static void bsrr(GPIO *g) { g->ODR = (g->ODR | (g->BSRR & 0xFFFF)) & ~(g->BSRR >> 16); g->BSRR = 0; }
static void saida(GPIO *g, unsigned p) { g->MODER = (g->MODER & ~(3u << (p * 2))) | (1u << (p * 2)); }
int main(void) {
    GPIOX->MODER = 0xFFFFFFFF;
    saida(GPIOX, 5); saida(GPIOX, 13);
    printf("%08X\n", GPIOX->MODER);
    GPIOX->BSRR = 1u << 5; bsrr(GPIOX);
    GPIOX->BSRR = (1u << 13) | (1u << (5 + 16)); bsrr(GPIOX);
    printf("%04X\n", GPIOX->ODR);
    GPIOX->ODR ^= 1u << 13;
    printf("%04X\n", GPIOX->ODR);
    return 0;
}
