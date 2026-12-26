#include <stdio.h>
int main(void) {
    float f = 0.1f;
    double d = 0.1;
    printf("%d\n", f == d);
    printf("%.10f %.10f\n", f, d);
    printf("%d\n", 0.1 + 0.2 == 0.3);
    printf("%.20f\n", 0.1 + 0.2);
    printf("%d\n", (int)3.99);
    printf("%d\n", (int)-3.99);
    printf("%f %f\n", 7 / 2.0, (double)(7 / 2));
    return 0;
}
