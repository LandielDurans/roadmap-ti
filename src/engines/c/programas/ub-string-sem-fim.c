#include <stdio.h>
#include <string.h>
int main(void) {
    char *p = "ola";
    char b[3];
    memcpy(b, p, 3);
    printf("%zu\n", strlen(b));
    return 0;
}
