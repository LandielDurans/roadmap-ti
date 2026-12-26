#include <stdio.h>
#include <string.h>
int main(void) {
    int n, s = 0;
    if (scanf("%d", &n) != 1) return 1;
    for (int i = 0; i < n; i++) { int x; if (scanf("%d", &x) == 1) s += x; }
    printf("soma %d\n", s);
    char nome[20], linha[40]; float f;
    printf("%d\n", scanf("%19s %f", nome, &f));
    printf("%s %.1f\n", nome, f);
    getchar();
    while (fgets(linha, sizeof linha, stdin)) { linha[strcspn(linha, "\n")] = 0; printf("[%s]%zu ", linha, strlen(linha)); }
    printf("%d\n", getchar() == EOF);
    return 0;
}
