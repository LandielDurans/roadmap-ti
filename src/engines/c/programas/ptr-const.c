#include <stdio.h>
size_t tam(const char *s) { const char *p = s; while (*p) p++; return p - s; }
int main(void) {
    int a = 1, b = 2;
    const int *p = &a;
    int *const q = &a;
    p = &b;
    *q = 5;
    printf("%d %d\n", *p, a);
    const int *const r = &b;
    printf("%d %zu\n", *r, tam("quinze letras!!"));
    static const unsigned char T[4] = {1, 2, 4, 8};
    int s = 0;
    for (const unsigned char *i = T; i != T + 4; i++) s += *i;
    printf("%d\n", s);
    return 0;
}
