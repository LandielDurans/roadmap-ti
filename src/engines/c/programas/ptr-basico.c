#include <stdio.h>
void troca(int *a, int *b) { int t = *a; *a = *b; *b = t; }
int divide(int a, int b, int *q, int *r) { if (b == 0) return -1; *q = a / b; *r = a % b; return 0; }
int main(void) {
    int x = 3, y = 9;
    int *p = &x;
    *p += 1;
    printf("%d %d\n", x, *p);
    troca(&x, &y);
    printf("%d %d\n", x, y);
    int q, r;
    if (divide(17, 5, &q, &r) == 0) printf("%d %d\n", q, r);
    printf("%d\n", divide(1, 0, &q, &r));
    int **pp = &p;
    **pp = 77;
    *pp = &y;
    printf("%d %d\n", x, *p);
    int v[] = {10, 20, 30};
    p = v;
    printf("%d ", *p++); printf("%d ", *p); printf("%d ", (*p)++); printf("%d ", ++*p); printf("%d\n", *++p);
    printf("%d\n", (int)(p - v));
    printf("%d %d\n", p > v, p == &v[2]);
    return 0;
}
