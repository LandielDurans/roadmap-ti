#include <stdio.h>
#include <limits.h>
int main(void) {
    int x = INT_MIN;
    int y = -x;
    printf("%d\n", y);
    return 0;
}
