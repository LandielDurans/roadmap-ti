#include <stdio.h>
#include <stdlib.h>
typedef struct T { int k; struct T *e, *d; } T;
T *ins(T *r, int k) { if (!r) { r = calloc(1, sizeof(T)); r->k = k; } else if (k < r->k) r->e = ins(r->e, k); else if (k > r->k) r->d = ins(r->d, k); return r; }
void ordem(T *r) { if (r) { ordem(r->e); printf("%d ", r->k); ordem(r->d); } }
int alt(T *r) { if (!r) return 0; int a = alt(r->e), b = alt(r->d); return 1 + (a > b ? a : b); }
void apaga(T *r) { if (r) { apaga(r->e); apaga(r->d); free(r); } }
int main(void) {
    T *r = NULL;
    int v[] = {50, 30, 70, 20, 40, 60, 80, 30, 10};
    for (int i = 0; i < 9; i++) r = ins(r, v[i]);
    ordem(r);
    printf("\n%d\n", alt(r));
    apaga(r);
    return 0;
}
