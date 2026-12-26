#include <stdio.h>
#include <stdint.h>
#include <string.h>
typedef enum { T_INT, T_FLT, T_TXT } Tipo;
typedef struct { Tipo t; union { int i; float f; char s[8]; }; } Valor;
void mostra(const Valor *v) { switch (v->t) { case T_INT: printf("int %d\n", v->i); break; case T_FLT: printf("float %.2f\n", v->f); break; case T_TXT: printf("texto %s\n", v->s); } }
int main(void) {
    Valor v[3] = {{T_INT, {.i = 7}}, {T_FLT, {.f = 2.5f}}, {.t = T_TXT, .s = "abc"}};
    for (int i = 0; i < 3; i++) mostra(&v[i]);
    union { float f; uint32_t u; } c = {.f = 1.0f};
    printf("%08x\n", c.u);
    c.u = 0x40490fdb;
    printf("%.5f\n", c.f);
    float g = -2.0f; uint32_t w; memcpy(&w, &g, 4);
    printf("%d %d %x\n", w >> 31, (w >> 23) & 0xFF, w & 0x7FFFFF);
    union { uint16_t h; uint8_t b[2]; } e = {0x0102};
    puts(e.b[0] == 2 ? "little endian" : "big endian");
    return 0;
}
