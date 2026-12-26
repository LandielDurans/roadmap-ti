#include <stdio.h>
#include <stdlib.h>
int abre(int falha) {
    char *a = NULL, *b = NULL;
    int rc = -1;
    a = malloc(8);
    if (!a || falha == 1) goto fim;
    b = malloc(8);
    if (!b || falha == 2) goto fim;
    rc = 0;
fim:
    free(b);
    free(a);
    return rc;
}
int main(void) {
    printf("%d %d %d\n", abre(0), abre(1), abre(2));
    int i = 0;
de_novo:
    if (i < 3) { printf("%d ", i++); goto de_novo; }
    putchar('\n');
    return 0;
}
