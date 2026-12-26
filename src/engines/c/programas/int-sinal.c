#include <stdio.h>
#include <stdint.h>
int main(void) {
    unsigned u = 1;
    int i = -2;
    if (u + i > 0) puts("soma vira positiva");
    if (i > (int)u) puts("nunca"); else puts("comparacao com cast");
    if ((unsigned)i > u) puts("-2 sem sinal e enorme");
    printf("%u\n", u + i);
    printf("%d\n", -7 / 2);
    printf("%d\n", -7 % 2);
    printf("%d\n", 7 % -2);
    printf("%d\n", -8 >> 1);
    printf("%u\n", (unsigned)-8 >> 1);
    int64_t big = -1;
    printf("%d\n", big < 1u);
    printf("%d\n", -1 < 1u);
    size_t n = 0;
    printf("%d\n", n - 1 > 100);
    return 0;
}
