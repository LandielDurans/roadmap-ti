#include <stdio.h>
#include <string.h>
int main(void) {
    char b[6] = "abc";
    strcat(b, "def");
    puts(b);
    return 0;
}
