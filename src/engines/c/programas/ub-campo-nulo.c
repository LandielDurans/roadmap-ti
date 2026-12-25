#include <stdio.h>
struct N{int v; struct N*prox;};
int main(void){ struct N a={1,NULL};
 printf("%d\n", a.prox->v); return 0; }
