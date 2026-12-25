#include <stdio.h>
#include <stdint.h>
#include <stdbool.h>
static bool par(uint8_t b) { b ^= b >> 4; b ^= b >> 2; b ^= b >> 1; return b & 1; }
static uint16_t quadro(uint8_t d) { return (uint16_t)((1u << 10) | ((unsigned)par(d) << 9) | ((unsigned)d << 1)); }
static int decod(uint16_t q, uint8_t *d) { if (q & 1) return -1; if (!(q >> 10 & 1)) return -2; *d = (uint8_t)(q >> 1); return par(*d) == ((q >> 9) & 1) ? 0 : -3; }
int main(void) {
    const uint8_t v[] = {0x55, 0x00, 0x07, 0xFE}; uint8_t r = 0;
    for (int i = 0; i < 4; i++) { uint16_t q = quadro(v[i]); for (int k = 0; k < 11; k++) putchar('0' + (q >> k & 1)); printf(" %d", decod(q, &r)); printf(" %02X %d\n", r, decod(q ^ 0x10, &r)); }
    printf("%d\n", 16000000 / 115200);
    double real = 16000000.0 / 139; printf("%.2f%%\n", (real - 115200) / 115200 * 100);
    return 0;
}
