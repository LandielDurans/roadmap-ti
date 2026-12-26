#include <stdio.h>
#define N(a) (sizeof(a) / sizeof((a)[0]))
int maior(const int *v, int n) { int m = v[0]; for (int i = 1; i < n; i++) if (v[i] > m) m = v[i]; return m; }
void inverte(int v[], int n) { for (int i = 0, j = n - 1; i < j; i++, j--) { int t = v[i]; v[i] = v[j]; v[j] = t; } }
int main(void) {
    int v[] = {4, 8, 15, 16, 23, 42};
    printf("%zu %d\n", N(v), maior(v, N(v)));
    inverte(v, N(v));
    for (size_t i = 0; i < N(v); i++) printf("%d ", v[i]);
    putchar('\n');
    int z[5] = {1, 2};
    printf("%d %d\n", z[1], z[4]);
    int d[8] = {[2] = 5, 6, [6] = 9};
    for (int i = 0; i < 8; i++) printf("%d", d[i]);
    putchar('\n');
    printf("%d %d\n", 2[v], *(v + 1));
    return 0;
}
