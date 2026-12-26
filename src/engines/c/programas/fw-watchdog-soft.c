#include <stdio.h>
#include <stdint.h>
enum { T_ADC, T_UART, T_UI, T_N };
static uint8_t vivos;
#define VIVO(t) (vivos |= (uint8_t)(1u << (t)))
static int checa(void) { const uint8_t todos = (1u << T_N) - 1; int ok = (vivos & todos) == todos; for (int i = 0; !ok && i < T_N; i++) if (!(vivos >> i & 1)) printf("tarefa %d travou ", i); vivos = 0; return ok; }
int main(void) { VIVO(T_ADC); VIVO(T_UART); VIVO(T_UI); printf("%d\n", checa()); VIVO(T_UART); printf("%d\n", checa()); return 0; }
