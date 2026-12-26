#include <stdint.h>
#include <stdio.h>
typedef struct { uint32_t id; uint32_t a : 3, b : 9; uint8_t x; uint16_t c : 4, d : 12; int8_t e : 2; } R;
typedef struct { uint8_t v : 4, h : 4; uint8_t tos; uint16_t len; uint8_t flags : 3; uint8_t resto : 5; } Ip;
static R g = {.id = 1, .b = 300, .d = 0xABC, .e = -1};
int main(void) {
    R l = {7, .c = 5, 9, 1};
    printf("%u %u %u %u %u %u %d\n", g.id, g.a, g.b, g.x, g.c, g.d, g.e);
    printf("%u %u %u %u %u %d %zu\n", l.id, l.a, l.b, l.c, l.d, l.e, sizeof(R));
    l.d--; l.a = 9; l.e = 1; l.b ^= 0x1FF;
    printf("%u %u %u %d\n", l.d, l.a, l.b, l.e);
    Ip p = {.h = 4, .v = 5, .len = 60, .flags = 2, .resto = 31};
    const uint8_t *b = (const uint8_t *)&p;
    printf("%02X %02X %02X%02X %02X %zu\n", b[0], b[1], b[2], b[3], b[4], sizeof p);
    return 0;
}
