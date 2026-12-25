#include <stdio.h>
#include <stdint.h>
int main(void) {
    int v[] = {0, 1, -1, 42, 2147483647, -2147483647 - 1};
    for (int i = 0; i < 6; i++) printf("[%d][%5d][%-5d][%05d][%+d][% d][%.3d][%8.3d][%x][%#x][%o][%#o][%X][%u]\n", v[i], v[i], v[i], v[i], v[i], v[i], v[i], v[i], v[i], v[i], v[i], v[i], v[i], v[i]);
    printf("%hhd %hhu %hd %hu\n", 300, 300, 70000, 70000);
    printf("%ld %lu %lld %llu %zu %jd\n", -5L, 5UL, -5LL, 5ULL, (size_t)9, (intmax_t)-9);
    printf("%*d|%-*d|\n", 6, 42, 6, 42);
    printf("%%|%c|%5c|%-3c|\n", 'x', 'y', 'z');
    printf("[%s][%8s][%-8s][%.2s][%8.2s]\n", "abc", "abc", "abc", "abc", "abc");
    printf("%08X %#010x\n", 0xCAFEu, 0xCAFEu);
    printf("%p %d\n", (void *)0, printf("abc\n"));
    printf("acentuação ok é ã\n");
    return 0;
}
