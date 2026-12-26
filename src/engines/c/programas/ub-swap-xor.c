#include <stdio.h>
int main(void) {
    int a = 3, b = 4;
    a ^= b ^= a ^= b;
    printf("%d %d\n", a, b);
    return 0;
}
