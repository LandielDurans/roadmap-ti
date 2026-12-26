#include <stdio.h>
static int prox(void) { static int n = 100; return n++; }
static int total;
void soma(int v) { total += v; }
extern int externo;
int main(void) {
    prox(); prox();
    printf("%d\n", prox());
    soma(3); soma(4);
    printf("%d %d\n", total, externo);
    for (int i = 0; i < 3; i++) { static int s; int l = 0; s++; l++; printf("%d%d ", s, l); }
    putchar('\n');
    { int total = 9; printf("%d ", total); }
    printf("%d\n", total);
    return 0;
}
int externo = 42;
