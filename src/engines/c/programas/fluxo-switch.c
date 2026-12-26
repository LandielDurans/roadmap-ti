#include <stdio.h>
enum Estado { PARADO, ANDANDO, ERRO = 10, FIM };
const char *nome(enum Estado e) {
    switch (e) {
    case PARADO: return "parado";
    case ANDANDO: return "andando";
    case ERRO: return "erro";
    default: return "?";
    }
}
int dias(int m) {
    switch (m) {
    case 2: return 28;
    case 4: case 6: case 9: case 11: return 30;
    default: return 31;
    }
}
int main(void) {
    printf("%s %s %s %s %d\n", nome(PARADO), nome(ANDANDO), nome(ERRO), nome(FIM), FIM);
    int s = 0;
    for (int m = 1; m <= 12; m++) s += dias(m);
    printf("%d\n", s);
    int x = 1;
    switch (x) { case 1: printf("um "); case 2: printf("dois "); break; case 3: printf("tres"); }
    putchar('\n');
    char op = '*';
    int r;
    switch (op) { case '+': r = 1; break; case '*': { int t = 6; r = t * 7; break; } default: r = -1; }
    printf("%d\n", r);
    switch (5) { case 1 ... 4: puts("a"); break; case 5 ... 9: puts("b"); break; }
    return 0;
}
