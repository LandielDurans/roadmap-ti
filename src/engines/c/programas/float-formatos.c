#include <stdio.h>
int main(void) {
    double v[] = {0, 1, -1, 0.5, 1.5, 2.5, 1e-5, 123456789, 1e15, 1e16, 1e100, 3.14159265358979, 0.0001, 0.00001234, 99999.95, 999999.5};
    for (unsigned i = 0; i < sizeof v / sizeof v[0]; i++)
        printf("%f|%.0f|%e|%g|%.3g|%10.2f|%-10.1e|%+g\n", v[i], v[i], v[i], v[i], v[i], v[i], v[i], v[i]);
    printf("%.0f %.0f %.0f %.0f\n", 0.5, 1.5, 2.5, 3.5);
    printf("%.2f %.2f %.1f\n", 1.005, 2.675, 0.25);
    printf("%#.0f %#g %05.1f % .2f\n", 3.0, 1.0, 2.5, 1.5);
    printf("%G %E\n", 1e-10, 12345.678);
    printf("%.*f\n", 3, 2.0 / 3);
    return 0;
}
