#include <stdio.h>
#include <stdint.h>
static inline uint8_t satura(int v) { return v < 0 ? 0 : v > 255 ? 255 : (uint8_t)v; }
int soma(int, int);
double metade(double);
int main(void) {
    printf("%u %u %u\n", satura(-5), satura(300), satura(77));
    printf("%d %.2f\n", soma(2, 3), metade(5));
    printf("%g\n", metade('A'));
    extern int tarde;
    printf("%d\n", tarde);
    printf("%s\n", __func__);
    return 0;
}
int soma(int a, int b) { return a + b; }
double metade(double x) { return x / 2; }
int tarde = 8;
