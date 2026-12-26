#define _GNU_SOURCE
#include <stdio.h>
#include <math.h>
int main(void) {
    printf("%.4f %.4f %.4f\n", sqrt(2), pow(2, 10), pow(2, 0.5));
    printf("%.4f %.4f %.4f\n", sin(M_PI / 6), cos(0), tan(M_PI / 4));
    printf("%.4f %.4f %.4f\n", exp(1), log(10), log10(1000));
    printf("%g %g %g %g\n", floor(-2.5), ceil(-2.5), round(-2.5), trunc(-2.5));
    printf("%g %g\n", round(2.5), rint(2.5));
    printf("%g %g\n", fmod(10, 3), fmod(-10, 3));
    printf("%.4f %.4f\n", atan2(1, -1), hypot(3, 4));
    printf("%g %g %ld\n", fmax(1, 2), fmin(1, 2), lround(3.7));
    float f = sqrtf(3.0f);
    printf("%.8f\n", f);
    double ip, fp = modf(3.75, &ip);
    printf("%g %g\n", ip, fp);
    printf("%g\n", cbrt(27));
    return 0;
}
