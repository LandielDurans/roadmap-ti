#include <stdio.h>
int main(void) {
    int reg = 0;
    int bit = 31;
    reg |= 1 << bit;
    printf("%x\n", (unsigned)reg);
    return 0;
}
