#include <stdio.h>
#include <stdint.h>
#include <stddef.h>
struct A { uint8_t a; uint32_t b; uint8_t c; };
struct B { uint32_t b; uint8_t a, c; };
struct __attribute__((packed)) P { uint8_t a; uint32_t b; uint8_t c; };
struct C { char a; double d; char v[3]; short s; };
#pragma pack(push, 1)
struct Q { uint8_t t; uint16_t l; uint32_t v; };
#pragma pack(pop)
struct R { uint8_t t; uint16_t l; };
int main(void) {
    printf("%zu %zu %zu %zu %zu %zu\n", sizeof(struct A), sizeof(struct B), sizeof(struct P), sizeof(struct C), sizeof(struct Q), sizeof(struct R));
    printf("%zu %zu %zu %zu\n", offsetof(struct A, b), offsetof(struct A, c), offsetof(struct P, b), offsetof(struct C, s));
    struct P p = {1, 0x04030201, 9};
    uint8_t *b = (uint8_t *)&p;
    for (size_t i = 0; i < sizeof p; i++) printf("%d ", b[i]);
    putchar('\n');
    p.b++;
    printf("%x\n", p.b);
    printf("%zu %zu\n", _Alignof(uint32_t), _Alignof(struct B));
    return 0;
}
