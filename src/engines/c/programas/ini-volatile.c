#include <stdio.h>
#include <stdint.h>
static volatile uint32_t ticks;
static volatile int flag;
void isr(void) { ticks++; if (ticks == 3) flag = 1; }
int main(void) {
    while (!flag) isr();
    printf("%u\n", ticks);
    volatile const int k = 4;
    register int r = k;
    printf("%d\n", r);
    auto int w = 2;
    printf("%d\n", w);
    return 0;
}
