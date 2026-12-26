#define _GNU_SOURCE
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
typedef struct { int *d; size_t n, cap; } Vetor;
int push(Vetor *v, int x) { if (v->n == v->cap) { size_t c = v->cap ? v->cap * 2 : 2; int *p = realloc(v->d, c * sizeof *p); if (!p) return 0; v->d = p; v->cap = c; } v->d[v->n++] = x; return 1; }
int main(void) {
    Vetor v = {0};
    for (int i = 0; i < 20; i++) push(&v, i * 3);
    printf("%zu %zu %d\n", v.n, v.cap, v.d[19]);
    free(v.d);
    int *z = calloc(4, sizeof(int));
    printf("%d\n", z[0] + z[3]);
    free(z);
    char *s = strdup("copia"); s[0] = 'C'; puts(s); free(s);
    struct { int n; int v[]; } *f = malloc(sizeof(int) * 4);
    f->n = 3; for (int i = 0; i < 3; i++) f->v[i] = i + 1;
    printf("%d %zu\n", f->v[2], sizeof *f);
    free(f);
    free(NULL);
    return 0;
}
