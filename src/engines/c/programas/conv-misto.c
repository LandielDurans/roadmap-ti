#include <stdio.h>
#include <stdint.h>
int main(void) {
    int i = 7; unsigned u = 3; long l = -5; double d = 2.5; float f = 0.5f; uint8_t b = 9;
    printf("%f %f %ld %u\n", i / d, f * b, l * i, i - u * 3);
    printf("%d %d\n", (int)(f + 0.6), (int)(d * i));
    printf("%.3f\n", (float)i / u);
    printf("%ld\n", l + u);
    printf("%lu\n", l + 0ul);
    printf("%lld\n", (long long)u * -2);
    uint32_t a = 10, c = 20;
    printf("%d %u\n", (int)(a - c), a - c);
    printf("%d\n", a - c > 0);
    printf("%f\n", (double)(a - c));
    printf("%u\n", (unsigned)(int)-1.9);
    printf("%d\n", (uint8_t)300 + (int8_t)200);
    int16_t w = (int16_t)(b << 12);
    printf("%d\n", w);
    long long x = 1ll << 40;
    printf("%d %f\n", (int)x, (float)x);
    return 0;
}
