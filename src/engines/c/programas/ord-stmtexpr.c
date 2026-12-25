#include <stdio.h>
#define ABS(x) ({ int _v = (x); _v < 0 ? -_v : _v; })
int main(void) {
    printf("%d %d\n", ABS(-3), ABS(4) + ABS(-1));
    int s = ({ int t = 0; for (int i = 0; i < 5; i++) t += i; t; });
    printf("%d\n", s);
    return 0;
}
