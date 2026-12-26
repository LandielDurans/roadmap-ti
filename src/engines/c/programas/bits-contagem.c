#include <stdio.h>
#include <stdint.h>
static int popcount(uint32_t x) { int n = 0; while (x) { x &= x - 1; n++; } return n; }
static uint8_t inverte(uint8_t b) {
    uint8_t r = 0;
    for (int i = 0; i < 8; i++) if (b & (1 << i)) r |= 1 << (7 - i);
    return r;
}
static int potencia2(uint32_t x) { return x && !(x & (x - 1)); }
static uint32_t troca(uint32_t v) { return (v >> 24) | ((v >> 8) & 0xFF00) | ((v << 8) & 0xFF0000) | (v << 24); }
int main(void) {
    printf("%d %d %d\n", popcount(0), popcount(0xFF00FF), popcount(~0u));
    printf("%02x %02x\n", inverte(0x01), inverte(0x1E));
    for (uint32_t i = 0; i < 10; i++) printf("%d", potencia2(i));
    printf("\n%08x\n", troca(0x12345678));
    printf("%d %d\n", __builtin_popcount(255), __builtin_popcount(8));
    return 0;
}
