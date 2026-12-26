#include <stdio.h>
static void (*cb)(int);
int main(void) {
    puts("antes");
    cb(3);
    return 0;
}
