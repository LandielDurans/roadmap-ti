#include <stdio.h>
#include <stdint.h>
int main(void) {
    uint8_t b[4] = {0x12, 0x34, 0x56, 0xF0};
    uint32_t v = b[0] | b[1] << 8 | b[2] << 16
        | b[3] << 24;
    printf("%08x\n", v);
    return 0;
}
