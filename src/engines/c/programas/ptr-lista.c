#include <stdio.h>
#include <stdlib.h>
typedef struct No { int v; struct No *prox; } No;
No *insere(No *l, int v) { No *n = malloc(sizeof *n); if (!n) exit(1); n->v = v; n->prox = l; return n; }
No *inverte(No *l) { No *a = NULL; while (l) { No *p = l->prox; l->prox = a; a = l; l = p; } return a; }
void remove_(No **l, int v) { while (*l) { if ((*l)->v == v) { No *m = *l; *l = m->prox; free(m); return; } l = &(*l)->prox; } }
void mostra(const No *l) { for (; l; l = l->prox) printf("%d -> ", l->v); puts("NULL"); }
void libera(No *l) { while (l) { No *p = l->prox; free(l); l = p; } }
int main(void) {
    No *l = NULL;
    for (int i = 1; i <= 5; i++) l = insere(l, i * i);
    mostra(l);
    l = inverte(l);
    mostra(l);
    remove_(&l, 9); remove_(&l, 1); remove_(&l, 99);
    mostra(l);
    libera(l);
    return 0;
}
