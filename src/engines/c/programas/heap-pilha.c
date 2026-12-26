#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>
#define MAX 16
typedef struct { double d[MAX]; int t; } Pilha;
static bool push(Pilha *p, double v) { if (p->t >= MAX) return false; p->d[p->t++] = v; return true; }
static double pop(Pilha *p) { return p->t > 0 ? p->d[--p->t] : 0; }
double rpn(const char *s) {
    Pilha p = {.t = 0};
    while (*s) {
        if (*s >= '0' && *s <= '9') { char *f; push(&p, strtod(s, &f)); s = f; continue; }
        if (*s != ' ') { double b = pop(&p), a = pop(&p); switch (*s) { case '+': push(&p, a + b); break; case '-': push(&p, a - b); break; case '*': push(&p, a * b); break; case '/': push(&p, a / b); break; } }
        s++;
    }
    return pop(&p);
}
int main(void) { printf("%g %g\n", rpn("3 4 + 2 *"), rpn("5 1 2 + 4 * + 3 -")); return 0; }
