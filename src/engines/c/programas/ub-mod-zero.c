#include <stdio.h>
int main(void) {
    int v[1] = {0};
    int s = 7;
    s %= v[0];
    printf("%d\n", s);
    return 0;
}
