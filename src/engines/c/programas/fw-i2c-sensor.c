#include <stdio.h>
#include <stdint.h>
#include <stdbool.h>
typedef struct { uint8_t end; uint8_t mem[256]; uint8_t ptr; int falha; } Disp;
static Disp bus = {.end = 0x76, .mem = {[0xD0] = 0x58, [0x88] = 0x70, 0x6B, 0x43, 0x67, 0x18, 0xFC, [0xFA] = 0x7E, 0xED, 0x00}};
static bool escreve(uint8_t e, const uint8_t *b, size_t n) { if (e != bus.end || bus.falha) return false; bus.ptr = b[0]; for (size_t i = 1; i < n; i++) bus.mem[bus.ptr++] = b[i]; return true; }
static bool le(uint8_t e, uint8_t *b, size_t n) { if (e != bus.end || bus.falha) return false; while (n--) *b++ = bus.mem[bus.ptr++]; return true; }
static bool reg_le(uint8_t r, uint8_t *b, size_t n) { return escreve(0x76, &r, 1) && le(0x76, b, n); }
int main(void) {
    uint8_t id; if (!reg_le(0xD0, &id, 1) || id != 0x58) { puts("sensor ausente"); return 1; }
    uint8_t c[6], r[3]; reg_le(0x88, c, 6); reg_le(0xFA, r, 3);
    uint16_t t1 = (uint16_t)(c[1] << 8 | c[0]); int16_t t2 = (int16_t)(c[3] << 8 | c[2]), t3 = (int16_t)(c[5] << 8 | c[4]);
    int32_t adc = (int32_t)r[0] << 12 | (int32_t)r[1] << 4 | r[2] >> 4;
    int32_t v1 = ((((adc >> 3) - ((int32_t)t1 << 1))) * ((int32_t)t2)) >> 11;
    int32_t v2 = (((((adc >> 4) - ((int32_t)t1)) * ((adc >> 4) - ((int32_t)t1))) >> 12) * ((int32_t)t3)) >> 14;
    int32_t t = ((v1 + v2) * 5 + 128) >> 8;
    printf("%u %d %d %d.%02d\n", t1, t2, t3, t / 100, t % 100);
    bus.falha = 1; printf("%d\n", reg_le(0xD0, &id, 1));
    return 0;
}
