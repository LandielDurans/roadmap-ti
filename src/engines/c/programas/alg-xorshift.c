#include <stdio.h>
#include <stdint.h>
static uint32_t s = 2463534242u;
static uint32_t prox(void) { s ^= s << 13; s ^= s >> 17; s ^= s << 5; return s; }
static uint64_t sm(uint64_t *x) { uint64_t z = (*x += 0x9E3779B97F4A7C15ull); z = (z ^ (z >> 30)) * 0xBF58476D1CE4E5B9ull; z = (z ^ (z >> 27)) * 0x94D049BB133111EBull; return z ^ (z >> 31); }
int main(void) {
    for (int i = 0; i < 4; i++) printf("%u ", prox());
    putchar('\n');
    uint64_t x = 42;
    for (int i = 0; i < 3; i++) printf("%016llx ", (unsigned long long)sm(&x));
    int d[6] = {0};
    for (int i = 0; i < 6000; i++) d[prox() % 6]++;
    putchar('\n');
    for (int i = 0; i < 6; i++) printf("%d ", d[i]);
    putchar('\n');
    return 0;
}
