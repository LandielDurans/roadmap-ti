#include <stdio.h>
#include <stdint.h>
int main(void) {
    char c = (char)0xE9;
    printf("%d %d\n", c, (unsigned char)c);
    printf("%d\n", c == 0xE9);
    char d = '7';
    printf("%d %c\n", d - '0', d + 1);
    unsigned char u = 'A' + 2;
    printf("%c %d %#x\n", u, u, u);
    char v[] = {72, 105, 0};
    puts(v);
    int8_t t = (int8_t)0x80;
    printf("%d %d %d\n", t, (int8_t)-t, t / -1);
    printf("%d\n", (char)('z' + 10) < 0);
    signed char s = 127; s++;
    printf("%d\n", s);
    return 0;
}
