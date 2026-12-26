#include <stdio.h>
#include <stdint.h>
#include <string.h>
static void put16(uint8_t *p, uint16_t v) { p[0] = v >> 8; p[1] = v & 0xFF; }
static void put32(uint8_t *p, uint32_t v) { for (int i = 3; i >= 0; i--, v >>= 8) p[i] = (uint8_t)v; }
static uint16_t get16(const uint8_t *p) { return (uint16_t)(p[0] << 8 | p[1]); }
static uint32_t get32(const uint8_t *p) { return (uint32_t)p[0] << 24 | (uint32_t)p[1] << 16 | (uint32_t)p[2] << 8 | p[3]; }
int main(void) {
    uint8_t q[16];
    memset(q, 0xEE, sizeof q);
    put16(q, 0xBEEF); put32(q + 2, 0xFEEDFACE); q[6] = (uint8_t)-1;
    for (size_t i = 0; i < 8; i++) printf("%02X%c", q[i], i == 7 ? '\n' : ' ');
    printf("%X %X\n", get16(q), get32(q + 2));
    int16_t t = (int16_t)get16((const uint8_t[]){0xFF, 0x9C});
    printf("%d\n", t);
    return 0;
}
