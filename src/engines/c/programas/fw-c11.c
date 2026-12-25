#include <stdio.h>
#include <stdint.h>
#include <stdalign.h>
#include <stdnoreturn.h>
#include <stdlib.h>
#define tipo(x) _Generic((x), int: "int", unsigned: "unsigned", float: "float", double: "double", char *: "texto", default: "outro")
static noreturn void morre(int c) { printf("saindo\n"); exit(c); }
typedef struct { alignas(8) uint8_t b[4]; uint8_t c; } Dma;
int main(void) {
    printf("%s %s %s %s %s\n", tipo(1), tipo(1u), tipo(1.0f), tipo("a"), tipo((short)1));
    printf("%zu %zu\n", sizeof(Dma), alignof(Dma));
    int soma = 0;
    for (const int *p = (const int[]){1, 2, 3, 0}; *p; p++) soma += *p;
    printf("%d\n", soma);
    struct { int a; struct { int b, c; }; } s = {1, {2, 3}};
    printf("%d\n", s.b + s.c);
    morre(0);
}
