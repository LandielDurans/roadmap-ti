#include <stdio.h>
#include <stdint.h>
uint8_t dec2bcd(uint8_t v) { return ((v / 10) << 4) | (v % 10); }
uint8_t bcd2dec(uint8_t v) { return (v >> 4) * 10 + (v & 0x0F); }
int main(void) {
    for (int i = 0; i < 60; i += 13) printf("%d=%02X ", i, dec2bcd(i));
    printf("\n%d\n", bcd2dec(0x59));
    uint8_t h = 23, m = 59, s = 58;
    uint32_t t = (uint32_t)h * 3600 + m * 60 + s;
    printf("%u\n", t);
    return 0;
}
