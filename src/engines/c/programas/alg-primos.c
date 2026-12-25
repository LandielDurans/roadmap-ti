#include <stdio.h>
#include <string.h>
#include <stdbool.h>
#define N 2000
int main(void) {
    static bool c[N + 1];
    memset(c, 1, sizeof c); c[0] = c[1] = false;
    for (int i = 2; i * i <= N; i++) if (c[i]) for (int j = i * i; j <= N; j += i) c[j] = false;
    int n = 0, s = 0, u = 0;
    for (int i = 0; i <= N; i++) if (c[i]) { n++; s += i; u = i; }
    printf("%d %d %d\n", n, s, u);
    return 0;
}
