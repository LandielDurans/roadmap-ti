#include <stdio.h>
#include <stdint.h>
int main(void) {
    uint8_t u = 250; u += 10; printf("%d ", u); u -= 5; printf("%d ", u); u *= 2; printf("%d ", u); u <<= 1; printf("%d ", u); u |= 3; u &= ~1; u ^= 0xFF; printf("%d\n", u);
    int8_t s = 100; s += 100; printf("%d ", s); s /= 3; printf("%d ", s); s %= 5; printf("%d ", s); s >>= 1; printf("%d\n", s);
    int i = 10; i *= 1.5; printf("%d ", i); i /= 0.4; printf("%d ", i); i -= 0.5; printf("%d\n", i);
    float f = 1; f += 0.1; f *= 3; printf("%.9g\n", f);
    unsigned x = 5; x -= 6; printf("%u ", x); x /= 2; printf("%u ", x); x %= 1000; printf("%u\n", x);
    int64_t l = 1; for (int k = 0; k < 62; k++) l *= 2; printf("%lld\n", (long long)l);
    char c = 'a'; c++; c += 1; printf("%c\n", c);
    int v[3] = {0}; int k = 0; v[k++] += 5; v[k++] -= 1; v[k] = k; printf("%d %d %d %d\n", v[0], v[1], v[2], k);
    _Bool b = 5; b += 3; printf("%d %d\n", b, (_Bool)0.5);
    return 0;
}
