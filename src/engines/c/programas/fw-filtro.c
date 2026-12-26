#include <stdio.h>
#include <stdint.h>
#define N 4
static uint16_t media(uint16_t x) { static uint16_t b[N]; static uint32_t s; static uint8_t i; s -= b[i]; b[i] = x; s += x; i = (i + 1) % N; return s / N; }
static int32_t iir(int32_t y, int32_t x) { return y + ((x - y) >> 2); }
static uint16_t mediana(const uint16_t *v) { uint16_t a = v[0], b = v[1], c = v[2]; if (a > b) { uint16_t t = a; a = b; b = t; } if (b > c) b = c; return a > b ? a : b; }
int main(void) {
    static const uint16_t x[] = {100, 104, 98, 4095, 101, 99, 103, 100, 102, 98};
    int32_t y = 100 << 4;
    for (int i = 0; i < 10; i++) { y = iir(y, x[i] << 4); printf("%u/%d ", media(x[i]), y >> 4); }
    putchar('\n');
    for (int i = 0; i + 2 < 10; i++) printf("%u ", mediana(x + i));
    putchar('\n');
    return 0;
}
