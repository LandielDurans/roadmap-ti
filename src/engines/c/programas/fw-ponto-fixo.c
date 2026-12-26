#include <stdio.h>
#include <stdint.h>
typedef int32_t q16;
static int abs_(int v) { return v < 0 ? -v : v; }
#define Q(x) ((q16)((x) * 65536.0 + ((x) >= 0 ? 0.5 : -0.5)))
static q16 qmul(q16 a, q16 b) { return (q16)(((int64_t)a * b) >> 16); }
static q16 qdiv(q16 a, q16 b) { return (q16)(((int64_t)a * 65536) / b); }
int main(void) {
    q16 a = Q(3.25), b = Q(-1.5);
    printf("%d %d\n", a, b);
    printf("%.4f %.4f\n", qmul(a, b) / 65536.0, qdiv(a, Q(2)) / 65536.0);
    int16_t raw = (int16_t)0xFF38;
    int32_t mg = ((int32_t)raw * 625) / 10;
    printf("%d %s%d.%02d\n", raw, mg < 0 ? "-" : "", abs_(mg) / 1000, abs_(mg) % 1000 / 10);
    return 0;
}
