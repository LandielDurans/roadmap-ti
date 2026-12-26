#include <stdio.h>
static int t(int v) { printf("%d ", v); return v; }
static int v[4];
static int *lug(int i) { printf("L%d ", i); return &v[i]; }
int main(void) {
    int r = t(1) + t(2) * t(3);
    printf("= %d\n", r);
    printf("%d %d\n", t(4), t(5));
    *lug(1) = t(9);
    putchar('\n');
    *lug(1) += t(1);
    printf("%d\n", v[1]);
    int a = t(0) && t(1);
    int b = t(1) || t(0);
    int c = t(1) ? t(7) : t(8);
    printf("%d %d %d\n", a, b, c);
    v[t(2)] = t(3) - t(1) - t(1);
    printf("%d\n", v[2]);
    return 0;
}
