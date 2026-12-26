#include <stdio.h>
typedef struct { int dia, mes; } Data;
typedef struct { Data ini, fim; struct { int cod; char tag; } x; int v[3]; } Reg;
static const Reg R = {{1, 2}, {3, 4}, {5, 'z'}, {6, 7, 8}};
Reg g[2];
Reg faz(int k) { Reg r = {0}; r.ini.dia = k; r.v[2] = k * k; return r; }
int main(void) {
    printf("%d %d %d %c %d\n", R.ini.dia, R.fim.mes, R.x.cod, R.x.tag, R.v[1]);
    g[1] = faz(6);
    printf("%d %d %d\n", g[1].ini.dia, g[1].v[2], g[0].v[2]);
    printf("%d\n", faz(9).v[2]);
    Reg *p = &g[1];
    int *q = p->v;
    q[0] = 11;
    printf("%d %d\n", g[1].v[0], p->v[0] + p[-1].v[0]);
    Reg m[] = {1, 2, 3, 4, 5, 'a', 6, 7, 8, [2] = {.v = {[1] = 3}}};
    printf("%zu %d %d\n", sizeof m / sizeof *m, m[0].v[2], m[2].v[1]);
    return 0;
}
