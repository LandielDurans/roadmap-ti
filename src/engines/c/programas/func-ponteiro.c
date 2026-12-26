#include <stdio.h>
typedef int (*Op)(int, int);
int soma(int a, int b) { return a + b; }
int sub(int a, int b) { return a - b; }
int mul(int a, int b) { return a * b; }
int aplica(Op f, int a, int b) { return f(a, b); }
Op escolhe(char c) { return c == '+' ? soma : c == '-' ? &sub : mul; }
struct Cmd { const char *nome; Op f; };
int main(void) {
    Op t[] = {soma, sub, mul};
    for (int i = 0; i < 3; i++) printf("%d ", t[i](7, 3));
    printf("%d %d\n", aplica(soma, 1, 2), (*escolhe('-'))(9, 4));
    struct Cmd c[] = {{"soma", soma}, {"mul", mul}, {NULL, NULL}};
    for (struct Cmd *p = c; p->nome; p++) printf("%s=%d ", p->nome, p->f(6, 7));
    int (*g)(const char *) = puts;
    g("ok");
    int (*vet[2])(int, int) = {soma, mul};
    printf("%d %d\n", vet[1](3, 4), escolhe('+') == soma);
    return 0;
}
