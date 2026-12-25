#include <stdio.h>
#include <string.h>
int main(void) {
    char b[16] = "abcdefgh";
    int n = strlen(b);
    memcpy(b + 2, b, n);
    puts(b);
    return 0;
}
