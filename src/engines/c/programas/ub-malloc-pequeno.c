#include <stdlib.h>
#include <string.h>
#include <stdio.h>
int main(void) {
    const char *s = "firmware";
    char *c = malloc(strlen(s));
    strcpy(c, s);
    puts(c);
    free(c);
    return 0;
}
