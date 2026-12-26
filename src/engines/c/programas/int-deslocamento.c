#include <stdio.h>
#include <stdint.h>
int main(void) {
    uint32_t r = 0;
    r |= 1u << 31;
    printf("%08x\n", r);
    r >>= 4;
    printf("%08x\n", r);
    int32_t s = (int32_t)0x80000000u;
    s >>= 4;
    printf("%08x\n", (unsigned)s);
    uint8_t b = 0x81;
    b = (uint8_t)((b << 1) | (b >> 7));
    printf("%02x\n", b);
    for (int i = 7; i >= 0; i--) putchar((0xA5 >> i) & 1 ? '1' : '0');
    putchar('\n');
    printf("%d\n", 1 << 3 + 1);
    printf("%d\n", 5 & 3 == 3);
    return 0;
}
