#include <stdio.h>
#include <string.h>
static void preenche(char *d, size_t n, char c) { for (size_t i = 0; i + 1 < n; i++) d[i] = c; if (n) d[n - 1] = '\0'; }
static int linhas(int n, int m[n][4]) { int s = 0; for (int i = 0; i < n; i++) for (int j = 0; j < 4; j++) s += m[i][j]; return s; }
static void copia(int dst[static 3], const int src[3]) { memcpy(dst, src, 3 * sizeof *dst); }
int main(void) {
    char b[6]; preenche(b, sizeof b, '#'); puts(b);
    int m[2][4] = {{1, 2, 3, 4}, {5, 6, 7, 8}};
    printf("%d\n", linhas(2, m));
    int a[3] = {4, 5, 6}, c[3]; copia(c, a);
    printf("%d%d%d\n", c[0], c[1], c[2]);
    return 0;
}
