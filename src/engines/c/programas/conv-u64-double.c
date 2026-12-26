#include <stdio.h>
#include <stdint.h>
int main(void) {
    uint64_t u = 18446744073709551615ull;
    int64_t i = -9223372036854775807ll - 1;
    printf("%.1f %.1f\n", (double)u, (double)i);
    printf("%.1f\n", (float)u);
    printf("%llu %lld\n", (unsigned long long)1e19, (long long)-1e18);
    printf("%d %d\n", u > i, (double)u == u);
    printf("%d\n", (int)(uint8_t)(u >> 60));
    uint64_t n = 1234567890123456789ull;
    printf("%llu %llu\n", (unsigned long long)(n / 1000000007), (unsigned long long)(n % 1000000007));
    printf("%llu\n", (unsigned long long)(n * n));
    printf("%d %d\n", (int)n, (int16_t)n);
    n ^= n << 7; n -= 5; n--;
    printf("%llu %d\n", (unsigned long long)n, n != 0);
    if (n) puts("verdadeiro");
    printf("%d\n", !n);
    return 0;
}
