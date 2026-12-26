#include <stdio.h>
#include <stdint.h>
#include <string.h>
typedef union { float f; uint32_t u; struct { uint32_t mant : 23, exp : 8, sinal : 1; } p; } fu;
typedef struct { uint8_t modo : 2, vel : 3, : 1, inv : 2; } cfg;
int main(void) { fu x = {.f = -6.25f}; printf("%08x %u %u %u\n", x.u, x.p.sinal, x.p.exp, x.p.mant); float g = 1.1f; uint32_t b; memcpy(&b, &g, 4); printf("%08x\n", b);
  cfg c = {.modo = 3, .vel = 5, .inv = 2}; uint8_t raw; memcpy(&raw, &c, 1); printf("%02x %zu\n", raw, sizeof c); c.vel++; c.vel += 3; printf("%u\n", c.vel);
  uint32_t v = 0x12345678; uint8_t *p = (uint8_t *)&v; printf("%02x%02x %08x\n", p[0], p[3], __builtin_bswap32(v)); uint32_t r = 0; for (int i = 0; i < 32; i++) r |= ((v >> i) & 1u) << (31 - i); printf("%08x\n", r); return 0; }
