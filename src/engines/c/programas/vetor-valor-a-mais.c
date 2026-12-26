#include <stdio.h>
int main(void) {
    int v[2] = {1, 2, 3};
    printf("%d %zu\n", v[1], sizeof v / sizeof v[0]);
    return 0;
}
