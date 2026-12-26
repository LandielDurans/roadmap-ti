#include <stdio.h>
#include <string.h>
static int f(const char *n, int r) { printf("%s ", n); return r; }
int main(void) {
    int x = f("a", 1) && f("b", 0) && f("c", 1);
    printf("= %d\n", x);
    x = f("a", 0) || (f("b", 1) && !f("c", 0));
    printf("= %d\n", x);
    const char *p = NULL;
    if (p && *p == 'x') puts("nunca");
    if (!p || strlen(p) == 0) puts("vazio");
    int v[3] = {1, 0, 2}, i = 0;
    while (i < 3 && v[i]) i++;
    printf("%d\n", i);
    x = (f("e", 3), f("d", 4)) + (x ? f("t", 1) : f("n", 2));
    printf("= %d\n", x);
    for (int k = 0; f("cond", k < 2); k += f("pos", 1)) printf("corpo%d ", k);
    putchar('\n');
    return 0;
}
