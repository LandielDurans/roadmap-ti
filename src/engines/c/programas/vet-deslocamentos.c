#include <stdio.h>
#include <string.h>
static void gira(int *v, int n, int k) { k %= n; while (k--) { int u = v[n - 1]; memmove(v + 1, v, (n - 1) * sizeof *v); v[0] = u; } }
static int unicos(int *v, int n) { int k = 0; for (int i = 0; i < n; i++) { int j; for (j = 0; j < k; j++) if (v[j] == v[i]) break; if (j == k) v[k++] = v[i]; } return k; }
int main(void) {
    int v[] = {1, 2, 3, 4, 5}; gira(v, 5, 7);
    for (int i = 0; i < 5; i++) printf("%d ", v[i]);
    int w[] = {3, 1, 3, 2, 1}; int n = unicos(w, 5);
    printf("| %d:", n); for (int i = 0; i < n; i++) printf(" %d", w[i]);
    putchar('\n');
    int hist[5] = {0}; const char *s = "aabbbcddddde";
    for (; *s; s++) hist[*s - 'a']++;
    for (int i = 0; i < 5; i++) { printf("%c ", 'a' + i); for (int j = 0; j < hist[i]; j++) putchar('='); putchar('\n'); }
    return 0;
}
