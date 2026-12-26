#include <stdio.h>
#include <math.h>
#include <float.h>
int main(void) {

    double inf = INFINITY, n = NAN;
    printf("%d %d %d\n", isinf(inf) != 0, isnan(n) != 0, n == n);
    printf("%f %f\n", inf, -inf);
    printf("%g %g\n", DBL_MAX, FLT_MAX);
    printf("%g\n", FLT_EPSILON);
    float acc = 0;
    for (int i = 0; i < 1000000; i++) acc += 0.1f;
    printf("%f\n", acc);
    float g = 16777216.0f;
    printf("%d\n", g + 1.0f == g);
    printf("%d\n", fabs(0.1 + 0.2 - 0.3) < 1e-9);
    return 0;
}
