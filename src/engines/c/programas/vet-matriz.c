#include <stdio.h>
void imprime(int m[][3], int l) { for (int i = 0; i < l; i++) { for (int j = 0; j < 3; j++) printf("%3d", m[i][j]); putchar('\n'); } }
int main(void) {
    int a[2][3] = {{1, 2, 3}, {4, 5, 6}}, b[3][2] = {1, 2, 3, 4, 5, 6}, c[2][2] = {0};
    for (int i = 0; i < 2; i++) for (int j = 0; j < 2; j++) for (int k = 0; k < 3; k++) c[i][j] += a[i][k] * b[k][j];
    printf("%d %d %d %d\n", c[0][0], c[0][1], c[1][0], c[1][1]);
    imprime(a, 2);
    printf("%zu %zu %zu\n", sizeof a, sizeof a[0], sizeof a[0][0]);
    int (*p)[3] = a;
    printf("%d %d\n", p[1][2], *(*(p + 1) + 1));
    int *q = &a[0][0];
    int s = 0;
    for (int i = 0; i < 3; i++) s += q[i];
    printf("%d\n", s);
    char nomes[3][6] = {"um", "dois", "tres"};
    for (int i = 0; i < 3; i++) printf("%s,", nomes[i]);
    putchar('\n');
    return 0;
}
