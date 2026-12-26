#include <stdio.h>
#include <stdlib.h>
#include <string.h>
typedef struct { char n[8]; int i; } P;
static int por_idade(const void *a, const void *b) { const P *x = a, *y = b; return (x->i > y->i) - (x->i < y->i); }
static int por_nome(const void *a, const void *b) { return strcmp(((const P *)a)->n, ((const P *)b)->n); }
static int cint(const void *a, const void *b) { int x = *(const int *)a, y = *(const int *)b; return (x > y) - (x < y); }
int main(void) {
    P v[] = {{"rui", 40}, {"ana", 22}, {"leo", 31}, {"bia", 22}};
    qsort(v, 4, sizeof(P), por_idade);
    for (int i = 0; i < 4; i++) printf("%d ", v[i].i);
    qsort(v, 4, sizeof *v, por_nome);
    for (int i = 0; i < 4; i++) printf("%s ", v[i].n);
    putchar('\n');
    int w[] = {1, 3, 5, 7, 9}, k = 7, z = 4;
    int *p = bsearch(&k, w, 5, sizeof *w, cint);
    printf("%td %d\n", p - w, bsearch(&z, w, 5, sizeof *w, cint) == NULL);
    return 0;
}
