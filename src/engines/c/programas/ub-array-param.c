#include <stdio.h>
void zera(int v[], int n) {
    for (int i = 0; i <= n; i++)
        v[i] = 0;
}
int main(void) {
    int a[3];
    zera(a, 3);
    printf("%d\n", a[0]);
    return 0;
}
