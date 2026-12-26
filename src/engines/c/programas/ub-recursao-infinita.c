#include <stdio.h>
int f(int n) {
    return n * f(n - 1);
}
int main(void) {
    printf("%d\n", f(5));
    return 0;
}
