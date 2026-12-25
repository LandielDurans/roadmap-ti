#include <stdio.h>
int fat(int n) {
    if (n <= 1) return 1;
    return n * fat(n - 1);
}
int main(void) {
    printf("%d\n", fat(12));
    printf("%d\n", fat(13));
    return 0;
}
