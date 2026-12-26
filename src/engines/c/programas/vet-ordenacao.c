#include <stdio.h>
#include <string.h>
void bolha(int *v, int n) { for (int i = 0; i < n - 1; i++) for (int j = 0; j < n - 1 - i; j++) if (v[j] > v[j + 1]) { int t = v[j]; v[j] = v[j + 1]; v[j + 1] = t; } }
void insercao(int *v, int n) { for (int i = 1; i < n; i++) { int x = v[i], j = i - 1; while (j >= 0 && v[j] > x) { v[j + 1] = v[j]; j--; } v[j + 1] = x; } }
void rapido(int *v, int lo, int hi) { if (lo >= hi) return; int p = v[(lo + hi) / 2], i = lo, j = hi; while (i <= j) { while (v[i] < p) i++; while (v[j] > p) j--; if (i <= j) { int t = v[i]; v[i++] = v[j]; v[j--] = t; } } rapido(v, lo, j); rapido(v, i, hi); }
int busca(const int *v, int n, int x) { int lo = 0, hi = n - 1; while (lo <= hi) { int m = (lo + hi) / 2; if (v[m] == x) return m; if (v[m] < x) lo = m + 1; else hi = m - 1; } return -1; }
int main(void) {
    int base[] = {38, 27, 43, 3, 9, 82, 10, -5, 0, 27}, v[10];
    void (*f[])(int *, int) = {bolha, insercao};
    for (int k = 0; k < 2; k++) { memcpy(v, base, sizeof v); f[k](v, 10); for (int i = 0; i < 10; i++) printf("%d ", v[i]); putchar('\n'); }
    memcpy(v, base, sizeof base); rapido(v, 0, 9);
    for (int i = 0; i < 10; i++) printf("%d ", v[i]);
    printf("\n%d %d\n", busca(v, 10, 43), busca(v, 10, 44));
    return 0;
}
