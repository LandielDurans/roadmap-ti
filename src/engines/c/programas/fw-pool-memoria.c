#include <stdio.h>
#include <stdint.h>
#include <stddef.h>
#define BLOCOS 4
typedef union Bloco { union Bloco *prox; uint8_t dado[24]; } Bloco;
static Bloco pool[BLOCOS];
static Bloco *livre;
static void inicia(void) { for (int i = 0; i < BLOCOS - 1; i++) pool[i].prox = &pool[i + 1]; pool[BLOCOS - 1].prox = NULL; livre = pool; }
static void *pega(void) { Bloco *b = livre; if (b) livre = b->prox; return b; }
static void solta(void *p) { Bloco *b = p; b->prox = livre; livre = b; }
int main(void) {
    inicia(); void *v[5]; int n = 0;
    for (int i = 0; i < 5; i++) { v[i] = pega(); if (v[i]) n++; }
    printf("%d %d\n", n, v[4] == NULL);
    solta(v[1]); solta(v[3]);
    printf("%d %d\n", pega() == v[3], pega() == v[1]);
    printf("%td %zu\n", (Bloco *)v[2] - pool, sizeof(Bloco));
    return 0;
}
