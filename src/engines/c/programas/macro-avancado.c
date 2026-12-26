#include <stdio.h>
#define ERROS X(OK, "certo") X(TIMEOUT, "tempo") X(CRC, "soma")
enum {
#define X(n, t) E_##n,
    ERROS
#undef X
    E_TOTAL
};
static const char *const nomes[] = {
#define X(n, t) [E_##n] = t,
    ERROS
#undef X
};
#define REG(base, off) ((base) + (off))
#define UART(n) REG(0x40000000u, 0x400u * (n))
#define NARG(...) NARG_(__VA_ARGS__, 4, 3, 2, 1, 0)
#define NARG_(a, b, c, d, n, ...) n
#define max(a, b) ({ __typeof__(a) _a = (a); __typeof__(b) _b = (b); _a > _b ? _a : _b; })
#if defined(__STDC_VERSION__) && __STDC_VERSION__ >= 201112L
#define C11 1
#else
#define C11 0
#endif
int f(int x) { return x * 2; }
#define f(x) (x + f(x))
int main(void) {
    for (int i = 0; i < E_TOTAL; i++) printf("%d=%s ", i, nomes[i]);
    printf("\n%x %d %d\n", UART(3), NARG(a, b, c), C11);
    int k = 3;
    printf("%d %d\n", max(k++, 2), f(5));
    printf("%d\n", k);
    return 0;
}
