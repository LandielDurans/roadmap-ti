#include <stdio.h>
#include <stdlib.h>
int main(void) {
    for (int i = 0; i < 5; i++) printf("%d ", rand() % 100);
    putchar('\n');
    srand(42);
    for (int i = 0; i < 5; i++) printf("%d ", rand());
    putchar('\n');
    srand(42);
    printf("%d %d\n", rand(), RAND_MAX);
    return 0;
}
