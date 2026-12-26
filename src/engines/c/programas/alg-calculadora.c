#include <ctype.h>
#include <stdio.h>
#include <stdlib.h>
static const char *p;
static double expr(void);
static void ws(void) { while (isspace((unsigned char)*p)) p++; }
static double fator(void) { ws(); if (*p == '(') { p++; double v = expr(); ws(); if (*p == ')') p++; return v; } if (*p == '-') { p++; return -fator(); } char *f; double v = strtod(p, &f); p = f; return v; }
static double termo(void) { double v = fator(); for (;;) { ws(); if (*p == '*') { p++; v *= fator(); } else if (*p == '/') { p++; v /= fator(); } else return v; } }
static double expr(void) { double v = termo(); for (;;) { ws(); if (*p == '+') { p++; v += termo(); } else if (*p == '-') { p++; v -= termo(); } else return v; } }
int main(void) { const char *t[] = {"1 + 2 * 3", "(1+2)*3 - -4", "10 / 4 / 5", "2*(3+(4-1))*.5"}; for (int i = 0; i < 4; i++) { p = t[i]; printf("%s = %g\n", t[i], expr()); } return 0; }
