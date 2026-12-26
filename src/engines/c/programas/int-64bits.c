#include <stdio.h>
#include <stdint.h>
int main(void) {
    uint64_t a = 0xFFFFFFFFFFFFFFFFull;
    uint64_t b = 3;
    printf("%llu\n", (unsigned long long)(a * b));
    printf("%llu\n", (unsigned long long)(a / b));
    printf("%llu\n", (unsigned long long)(a % 10));
    printf("%llx\n", (unsigned long long)(a >> 13));
    printf("%llx\n", (unsigned long long)(b << 60));
    int64_t s = -9000000000000000000ll;
    printf("%lld\n", (long long)(s / 7));
    printf("%lld\n", (long long)(s % 7));
    printf("%lld\n", (long long)(s >> 3));
    printf("%d\n", (int)(s & 0xff));
    uint32_t hi = 0x12345678, lo = 0x9abcdef0;
    uint64_t j = ((uint64_t)hi << 32) | lo;
    printf("%016llX\n", (unsigned long long)j);
    printf("%08X %08X\n", (unsigned)(j >> 32), (unsigned)j);
    uint64_t h = 14695981039346656037ull;
    for (const char *p = "firmware"; *p; p++) { h ^= (uint8_t)*p; h *= 1099511628211ull; }
    printf("%llu\n", (unsigned long long)h);
    return 0;
}
