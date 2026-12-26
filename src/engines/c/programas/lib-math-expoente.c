#include <math.h>
#include <stdio.h>

int main(void) {
  int e;
  double m = frexp(-10.5, &e);
  printf("%g %d %g\n", m, e, ldexp(m, e));
  printf("%g %g %g\n", ldexp(1, -1074), ldexp(1, 1023), frexp(0.0, &e));
  printf("%.12g %.12g %.12g %.12g %.12g\n", log1p(1e-9), expm1(1e-9), asinh(1), acosh(2), atanh(0.5));
  return 0;
}
