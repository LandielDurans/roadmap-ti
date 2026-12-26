#include <stdint.h>
#include <stdio.h>
int main(void) {
    uint8_t a = 200, b = 100;
    uint8_t c = a + b;
    printf("%d %d\n", a + b, c);
    printf("%d\n", ~a);
    printf("%d\n", (uint8_t)~a);
    printf("%d\n", (a << 4) >> 4);
    printf("%d\n", (uint8_t)(a << 4) >> 4);
    int8_t s = -1;
    printf("%d %u\n", s, (unsigned)s);
    printf("%d\n", s == 0xFF);
    printf("%d\n", (uint8_t)s == 0xFF);
    uint16_t w = 65535;
    printf("%u\n", (unsigned)w * w);
    printf("%d\n", w + 1);
    return 0;
}
