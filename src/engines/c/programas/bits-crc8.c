#include <stdio.h>
#include <stdint.h>
#include <stddef.h>
uint8_t crc8(const uint8_t *d, size_t n) {
    uint8_t c = 0xFF;
    while (n--) {
        c ^= *d++;
        for (int i = 0; i < 8; i++) c = (c & 0x80) ? (uint8_t)((c << 1) ^ 0x31) : (uint8_t)(c << 1);
    }
    return c;
}
uint16_t crc16(const uint8_t *d, size_t n) {
    uint16_t c = 0xFFFF;
    for (size_t i = 0; i < n; i++) {
        c ^= d[i];
        for (int k = 0; k < 8; k++) c = c & 1 ? (c >> 1) ^ 0xA001 : c >> 1;
    }
    return c;
}
uint32_t crc32(const uint8_t *d, size_t n) {
    uint32_t c = ~0u;
    while (n--) { c ^= *d++; for (int k = 0; k < 8; k++) c = (c >> 1) ^ (0xEDB88320u & -(c & 1)); }
    return ~c;
}
int main(void) {
    uint8_t q[] = {0x01, 0x03, 0x00, 0x00, 0x00, 0x0A};
    printf("%02X %04X\n", crc8(q, sizeof q), crc16(q, sizeof q));
    printf("%08X\n", crc32((const uint8_t *)"123456789", 9));
    return 0;
}
