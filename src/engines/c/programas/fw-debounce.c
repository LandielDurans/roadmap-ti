#include <stdio.h>
#include <stdint.h>
#include <stdbool.h>
typedef struct { bool estavel, ultimo; uint32_t t0; } Botao;
static bool botao(Botao *b, bool leitura, uint32_t agora) {
    if (leitura != b->ultimo) { b->ultimo = leitura; b->t0 = agora; }
    if (agora - b->t0 >= 20 && b->estavel != b->ultimo) { b->estavel = b->ultimo; return b->estavel; }
    return false;
}
int main(void) {
    const char *onda = "0010110111111111111111111111111100101100000000000000000000000000001111111111111111111111111";
    Botao b = {0};
    int n = 0;
    uint32_t t = 0xFFFFFFF0u;
    for (const char *p = onda; *p; p++, t += 2) if (botao(&b, *p == '1', t)) { n++; printf("aperto em %u\n", t); }
    printf("%d\n", n);
    return 0;
}
