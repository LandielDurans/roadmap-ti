#include <stdio.h>
int main(void) {
    int a = 5, b = 3, c = 2;
    printf("%d %d %d\n", a + b * c, (a + b) * c, a - b - c);
    printf("%d %d\n", a & b == 1, (a & b) == 1);
    printf("%d %d\n", a << 1 + 1, a >> 1 & 1);
    printf("%d %d %d\n", !a == 0, -a + b, ~a & 0xF);
    printf("%d\n", a > b == b > c);
    printf("%d %d\n", a | b ^ c & 1, a % b * c);
    a = b = c;
    printf("%d %d\n", a, b);
    a += b -= 1;
    printf("%d %d\n", a, b);
    int v[] = {1, 2, 3}, *p = v;
    printf("%d %d\n", *p + 1, *(p + 1));
    printf("%d\n", -*p++);
    printf("%zu\n", sizeof v / sizeof *v - 1);
    printf("%d\n", a ? b ? 1 : 2 : 3);
    return 0;
}
