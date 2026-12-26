#include <stdio.h>
int main(void) {
    int v[4] = {1, 2, 3, 4};
    int i = 0;
    i--;
    v[i] = 9;
    printf("%d\n", v[0]);
    return 0;
}
