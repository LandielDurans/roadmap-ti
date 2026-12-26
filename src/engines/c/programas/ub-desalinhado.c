#include <stdio.h>
#include <stdint.h>
static uint32_t le(const uint8_t *p) {
    return *(const uint32_t *)p;
}
int main(void) {
    _Alignas(4) uint8_t b[8] = {1, 2, 3, 4, 5, 6, 7, 8};
    printf("%x\n", le(b));
    printf("%x\n", le(b + 1));
    return 0;
}
