#include <stdio.h>
#include <stdint.h>
int main(void) {
    uint16_t a = 65535, b = 65535;
    uint32_t r;
    r = a * b;
    printf("%u\n", r);
    return 0;
}
