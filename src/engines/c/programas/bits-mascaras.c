#include <stdio.h>
#include <stdint.h>
#define BIT(n) (1u << (n))
#define SET(r, n) ((r) |= BIT(n))
#define CLR(r, n) ((r) &= ~BIT(n))
#define TGL(r, n) ((r) ^= BIT(n))
#define TST(r, n) (((r) >> (n)) & 1u)
int main(void) {
    uint32_t reg = 0;
    SET(reg, 5); SET(reg, 0); TGL(reg, 7); CLR(reg, 0);
    printf("0x%02X %u %u\n", reg, TST(reg, 5), TST(reg, 0));
    reg &= ~(3u << 10);
    reg |= 1u << 10;
    printf("0x%08X\n", reg);
    uint32_t moder = 0xABFFFFFF;
    moder = (moder & ~(0x3u << (2 * 13))) | (0x1u << (2 * 13));
    printf("0x%08X\n", moder);
    uint8_t p = 0xF0;
    p &= ~0x30;
    printf("%d\n", p);
    if (!(p & 0x10)) puts("bit 4 apagado");
    return 0;
}
