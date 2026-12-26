#include <stdlib.h>
int main(void) {
    int v[2] = {1, 2};
    if (v[0] + v[1] == 3)
        *(volatile int *)0 = 1;
    return 0;
}
