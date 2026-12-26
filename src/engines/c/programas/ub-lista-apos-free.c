#include <stdlib.h>
typedef struct No { int v; struct No *p; } No;
int main(void) {
    No *l = NULL;
    for (int i = 0; i < 3; i++) { No *n = malloc(sizeof *n); n->v = i; n->p = l; l = n; }
    while (l) {
        free(l);
        l = l->p;
    }
    return 0;
}
