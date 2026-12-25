#include <stdio.h>
static int v[4];
static int soma(const int *p, int n) {
    int s = 0;
    for (int i = 0; i < n; i++)
        s += p[i];
    return s;
}
int main(void) {
    printf("%d\n", soma(v, 5));
    return 0;
}
