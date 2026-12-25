#include <stdio.h>
typedef void (*Cb)(void *ctx, int v);
static void acumula(void *c, int v) { *(int *)c += v; }
static void maior(void *c, int v) { int *m = c; if (v > *m) *m = v; }
static void percorre(const int *v, int n, Cb f, void *ctx) { for (int i = 0; i < n; i++) f(ctx, v[i]); }
struct Drv { int (*le)(struct Drv *); void (*grava)(struct Drv *, int); int reg; };
static int le(struct Drv *d) { return d->reg; }
static void grava(struct Drv *d, int v) { d->reg = v; }
int main(void) {
    int v[] = {3, 9, 2}, s = 0, m = v[0];
    percorre(v, 3, acumula, &s); percorre(v, 3, maior, &m);
    printf("%d %d\n", s, m);
    struct Drv d = {.le = le, .grava = grava};
    d.grava(&d, 42);
    printf("%d\n", d.le(&d));
    static Cb tab[2]; tab[1] = acumula;
    if (!tab[0] && tab[1]) tab[1](&s, 1);
    printf("%d\n", s);
    return 0;
}
