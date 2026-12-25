#include <stdio.h>
#include <stdint.h>
int main(void) {
    uint32_t v[4] = {0x11223344, 0x55667788, 0, 0xFFFFFFFF};
    uint8_t *b = (uint8_t *)v;
    for (int i = 0; i < 8; i++) printf("%02x ", b[i]);
    putchar('\n');
    uint32_t *fim = v + 4;
    int n = 0;
    for (uint32_t *p = v; p < fim; ++p) n += *p != 0;
    printf("%d %td\n", n, fim - v);
    uint16_t *h = (uint16_t *)(void *)v;
    printf("%x %x\n", h[0], h[1]);
    const char *s = "abcdef";
    const char *m = s + 3;
    printf("%c %c %s\n", *m, m[-1], m);
    char *q = NULL;
    printf("%d\n", q == 0);
    int a[5] = {1, 2, 3, 4, 5};
    int *u = &a[4];
    while (u >= a) { printf("%d", *u); if (u == a) break; u--; }
    putchar('\n');
    return 0;
}
