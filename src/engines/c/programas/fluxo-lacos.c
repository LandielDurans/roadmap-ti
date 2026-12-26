#include <stdio.h>
int main(void) {
    for (int i = 1; i <= 15; i++) {
        if (i % 15 == 0) puts("FizzBuzz");
        else if (i % 3 == 0) puts("Fizz");
        else if (i % 5 == 0) puts("Buzz");
        else printf("%d\n", i);
    }
    int n = 27, passos = 0;
    while (n != 1) { n = n % 2 ? 3 * n + 1 : n / 2; passos++; }
    printf("%d\n", passos);
    int k = 0;
    do { k += 3; if (k == 6) continue; if (k > 12) break; printf("%d ", k); } while (k < 100);
    putchar('\n');
    for (int i = 0, j = 10; i < j; i++, j--) printf("%d-%d ", i, j);
    putchar('\n');
    for (int i = 0; i < 3; i++) { for (int j = 0; j < 3; j++) { if (j == 1) continue; if (i == 2) break; printf("%d%d ", i, j); } }
    putchar('\n');
    return 0;
}
