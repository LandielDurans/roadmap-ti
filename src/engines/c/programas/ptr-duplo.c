#include <stdio.h>
#include <stdlib.h>
#include <string.h>
int **matriz(int l, int c) { int **m = malloc(l * sizeof *m); for (int i = 0; i < l; i++) { m[i] = malloc(c * sizeof **m); for (int j = 0; j < c; j++) m[i][j] = i * c + j; } return m; }
int aloca(char **out, const char *s) { *out = malloc(strlen(s) + 1); if (!*out) return 0; strcpy(*out, s); return 1; }
int main(void) {
    int **m = matriz(3, 4), s = 0;
    for (int i = 0; i < 3; i++) { for (int j = 0; j < 4; j++) s += m[i][j]; free(m[i]); }
    free(m);
    printf("%d\n", s);
    char *t;
    if (aloca(&t, "alocado")) { puts(t); free(t); }
    const char *nomes[] = {"zeta", "alfa", "beta"};
    const char **p = nomes;
    printf("%s %s %c\n", *p, *(p + 1), **(p + 2));
    char *argv[] = {"prog", "-v", NULL};
    int argc = 0;
    while (argv[argc]) argc++;
    printf("%d\n", argc);
    return 0;
}
