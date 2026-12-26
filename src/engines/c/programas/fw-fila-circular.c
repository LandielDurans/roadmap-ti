#include <stdio.h>
#include <stdint.h>
#include <stdbool.h>
#define TAM 8u
#define MASC (TAM - 1u)
typedef struct { volatile uint8_t d[TAM]; volatile uint8_t ini, fim; } Fila;
static Fila f;
bool fila_poe(Fila *q, uint8_t v) { uint8_t p = (q->fim + 1u) & MASC; if (p == q->ini) return false; q->d[q->fim] = v; q->fim = p; return true; }
bool fila_tira(Fila *q, uint8_t *v) { if (q->ini == q->fim) return false; *v = q->d[q->ini]; q->ini = (q->ini + 1u) & MASC; return true; }
uint8_t fila_n(const Fila *q) { return (q->fim - q->ini) & MASC; }
int main(void) {
    int ok = 0;
    for (int i = 0; i < 10; i++) ok += fila_poe(&f, i * 10);
    uint8_t v;
    printf("%d %u\n", ok, fila_n(&f));
    for (int i = 0; i < 3 && fila_tira(&f, &v); i++) printf("%u ", v);
    fila_poe(&f, 200); fila_poe(&f, 201);
    printf("%u\n", fila_n(&f));
    while (fila_tira(&f, &v)) printf("%u ", v);
    printf("%d\n", fila_tira(&f, &v));
    return 0;
}
