#include <stdio.h>
typedef unsigned char byte;
typedef enum { VERDE = 1, AMARELO, VERMELHO = 5 } Cor;
enum { TAM = 4, DOBRO = TAM * 2 };
typedef int Vet[TAM];
typedef struct No No;
struct No { No *p; byte b; };
int main(void) {
    Cor c = AMARELO;
    c++;
    printf("%d %d %zu\n", c, VERMELHO, sizeof(Cor));
    Vet v = {1, 2, 3, 4};
    printf("%zu %d\n", sizeof(Vet), v[TAM - 1]);
    No a = {NULL, 255}, b = {&a, 1};
    a.b++;
    printf("%d %d\n", b.p->b, DOBRO);
    char buf[DOBRO];
    printf("%zu\n", sizeof buf);
    return 0;
}
