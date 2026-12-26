#include <stdio.h>
#include <stdint.h>
int main(void) {
    int64_t f = 1;
    for (int i = 1; i < 30; i++)
        f *= i;
    printf("%lld\n", (long long)f);
    return 0;
}
