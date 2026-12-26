#include <stdio.h>
typedef struct maq maq; typedef void *(*est)(maq *, int); struct maq { est atual; int n; };
static void *desl(maq *, int); static void *liga(maq *m, int ev) { m->n++; return ev ? (void *)desl : (void *)liga; } static void *desl(maq *m, int ev) { (void)m; return ev ? (void *)liga : (void *)desl; }
int main(void) { maq m = {desl, 0}; int ev[] = {0, 1, 0, 0, 1, 1}; for (int i = 0; i < 6; i++) { m.atual = (est)m.atual(&m, ev[i]); printf("%s ", m.atual == liga ? "on" : "off"); } printf("%d\n", m.n);
 int (*ops[])(int) = {putchar, putchar}; ops[0]('o'); (*ops[1])('k'); int (*(*pp)[2])(int) = &ops; (*pp)[0]('\n'); return 0; }
