#include <stdio.h>
#include <stdint.h>
typedef struct { void (*fn)(void); uint32_t per, prox; } Tarefa;
static uint32_t tick;
static int na, nb;
static void a(void) { na++; }
static void b(void) { nb++; if (nb == 2) printf("b em %u\n", tick); }
static Tarefa ts[] = {{a, 10, 0}, {b, 35, 5}};
int main(void) {
    for (tick = 0; tick < 100; tick++)
        for (unsigned i = 0; i < 2; i++)
            if ((int32_t)(tick - ts[i].prox) >= 0) { ts[i].prox += ts[i].per; ts[i].fn(); }
    printf("%d %d\n", na, nb);
    return 0;
}
