#include <stddef.h>
#include <stdio.h>
#define container_of(p, T, m) ((T *)((char *)(p) - offsetof(T, m)))
typedef struct Lista { struct Lista *prox; } Lista;
typedef struct { int id; Lista no; const char *n; } Tarefa;
int main(void) {
    Tarefa a = {1, {0}, "adc"}, b = {2, {&a.no}, "uart"};
    for (Lista *l = &b.no; l; l = l->prox) { Tarefa *t = container_of(l, Tarefa, no); printf("%d %s\n", t->id, t->n); }
    return 0;
}
