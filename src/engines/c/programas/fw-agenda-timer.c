#include <stdio.h>
#include <stdint.h>
#include <stdbool.h>
#define N_TIMERS 3
typedef struct { uint32_t fim; bool ativo; void (*cb)(int); int arg; } Timer;
static Timer t[N_TIMERS];
static uint32_t agora;
static int abre(uint32_t ms, void (*cb)(int), int arg) { for (int i = 0; i < N_TIMERS; i++) if (!t[i].ativo) { t[i] = (Timer){agora + ms, true, cb, arg}; return i; } return -1; }
static void avisa(int a) { printf("%u:%d ", agora, a); if (a < 3) abre(10, avisa, a + 1); }
int main(void) {
    abre(5, avisa, 1); abre(7, avisa, 10); abre(9, avisa, 20);
    printf("%d\n", abre(1, avisa, 9));
    for (; agora < 40; agora++) for (int i = 0; i < N_TIMERS; i++) if (t[i].ativo && (int32_t)(agora - t[i].fim) >= 0) { t[i].ativo = false; t[i].cb(t[i].arg); }
    putchar('\n');
    return 0;
}
