#include <stdio.h>
#include <stdint.h>
int zero;
static float fz;
static int v[3];
int a = 3 * 4 + 1;
int *pa = &a;
static int vetor[4] = {1, 2, 3, 4};
int *meio = &vetor[2], *fim = vetor + 4;
const uint8_t tab[] = {1 << 0, 1 << 1, 1 << 2};
double d = 1.0 / 4;
unsigned long tam = sizeof(vetor) / sizeof(vetor[0]);
static struct { int *p; const char *n; } r = {&a, "nome"};
int main(void) {
    printf("%d %g %d\n", zero, fz, v[2]);
    printf("%d %d %d %td\n", a, *pa, *meio, fim - vetor);
    printf("%d %g %lu %d %s\n", tab[2], d, tam, *r.p, r.n);
    return 0;
}
