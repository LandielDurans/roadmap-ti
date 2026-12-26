#include <stdio.h>
int soma(int n, int v[n]) { int s = 0; for (int i = 0; i < n; i++) s += v[i]; return s; }
int main(void) {
    int n = 5;
    int v[n];
    for (int i = 0; i < n; i++) v[i] = i * i;
    printf("%d %zu\n", soma(n, v), sizeof v);
    for (int k = 1; k < 4; k++) { char b[k + 1]; for (int i = 0; i < k; i++) b[i] = '*'; b[k] = 0; puts(b); }
    return 0;
}
