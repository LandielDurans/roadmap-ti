#include <stdio.h>
#include <stdint.h>
typedef struct { uint32_t en : 1, modo : 2, div : 5, : 8, val : 16; } Ctrl;
typedef union { Ctrl b; uint32_t w; uint8_t y[4]; } Reg;
struct S { int a : 4; unsigned b : 4; int c : 1; };
int main(void) {
    Reg r = {.w = 0};
    r.b.en = 1; r.b.modo = 2; r.b.div = 17; r.b.val = 0xBEEF;
    printf("%08x %zu\n", r.w, sizeof(Ctrl));
    printf("%02x %02x %02x %02x\n", r.y[0], r.y[1], r.y[2], r.y[3]);
    r.b.div += 20;
    printf("%d %08x\n", r.b.div, r.w);
    struct S s = {.a = 7, .b = 15};
    s.a++; s.b++; s.c = 1;
    printf("%d %d %d\n", s.a, s.b, s.c);
    r.w = 0x12340007;
    printf("%d %d %d %x\n", r.b.en, r.b.modo, r.b.div, r.b.val);
    return 0;
}
