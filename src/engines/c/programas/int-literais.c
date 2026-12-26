#include <stdio.h>
int main(void) {
    printf("%d %d %d %d\n", 010, 0x1F, 'A', '\n');
    printf("%u\n", 4294967295u);
    printf("%ld\n", 2147483648);
    printf("%zu %zu %zu\n", sizeof 2147483647, sizeof 2147483648, sizeof 0x80000000);
    printf("%d\n", 0xFFFFFFFF == -1);
    printf("%d %d\n", '\x41', '\101');
    printf("%d\n", 'a' - 'A');
    printf("%g %g %g\n", 1e3, .5, 0x1.8p1);
    printf("%s\n", "junta" "do" " aqui");
    printf("%d\n", (int)sizeof "abc");
    return 0;
}
