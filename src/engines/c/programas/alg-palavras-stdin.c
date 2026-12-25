#include <stdio.h>
#include <ctype.h>
int main(void) {
    int c, l = 0, p = 0, n = 0, dentro = 0;
    while ((c = getchar()) != EOF) { n++; if (c == '\n') l++; if (isspace(c)) dentro = 0; else if (!dentro) { dentro = 1; p++; } }
    printf("%d %d %d\n", l, p, n);
    return 0;
}
