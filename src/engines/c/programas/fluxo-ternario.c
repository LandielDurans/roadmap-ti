#include <stdio.h>
int chamou;
int f(int v) { chamou++; return v; }
int main(void) {
    int a = 5;
    printf("%s\n", a > 3 ? a > 4 ? "maior" : "quatro" : "menor");
    if (f(0) && f(1)) puts("nao");
    printf("%d\n", chamou);
    if (f(1) || f(1)) puts("sim");
    printf("%d\n", chamou);
    int x = (a++, a * 2);
    printf("%d %d\n", x, a);
    printf("%d %d %d\n", !5, !!5, !0);
    printf("%d\n", 3 > 2 > 1);
    a = a == 6 ? 0 : 1;
    printf("%d\n", a);
    printf("%zu\n", sizeof(1 ? 1 : 2.0));
    return 0;
}
