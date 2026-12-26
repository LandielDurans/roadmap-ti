#include <stdio.h>
int main(void) {
    int *p;
    {
        int x = 5;
        p = &x;
    }
    *p = 6;
    return 0;
}
